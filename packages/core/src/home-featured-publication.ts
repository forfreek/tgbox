import {
  canPublishFeatured,
  claimFeaturedGeneration,
  type Db,
  failFeaturedPublication,
  finishFeaturedPublication,
  readFeaturedAuthority,
  readFeaturedConfig,
  readFeaturedRepair,
  stageFeaturedPublication,
} from "@tgbox/db";
import {
  EntryKind,
  EntryStatus,
  FeaturedCard,
  FeaturedLocale,
  FeaturedPayload,
  FeaturedRuleInput,
  HOME_FEATURED_KEY,
  HOME_FEATURED_MAX_BYTES,
  Liveness,
  parseFeaturedPayload,
} from "@tgbox/shared";
import { z } from "zod";
import {
  type FeaturedCandidate,
  type FeaturedSelectionRule,
  selectFeaturedResources,
} from "./home-featured-selection.ts";

export const FEATURED_CRON = "*/5 * * * *";
const locales = ["zh", "zh-hant", "en"] as const;
const previousSchema = z.strictObject({
  zh: z.array(z.string()).max(60),
  "zh-hant": z.array(z.string()).max(60),
  en: z.array(z.string()).max(60),
});
const pageSchema = z.object({
  entry_id: z.number().int().positive(),
  locale: FeaturedLocale,
  card_json: z.string(),
  username: z.string(),
  kind: EntryKind,
  status: EntryStatus,
  liveness: Liveness,
  description: z.string(),
  lang: z.string().nullable(),
  listed_at: z.number().int().nonnegative(),
  activity_tier: z.number().int().min(0).max(4).nullable(),
  identity_review: z.union([z.literal(0), z.literal(1)]),
  promoted: z.union([z.literal(0), z.literal(1)]),
});
const homeRowSchema = z.object({ id: z.number().int().positive() });
const ruleRowSchema = z.object({
  entry_id: z.number().int().positive(),
  username: z.string(),
  kind: EntryKind,
  locale: FeaturedLocale,
  mode: z.enum(["manual", "excluded"]),
});
export type FeaturedCacheWriter = {
  put(key: string, value: string, options: { expiration: number }): Promise<void>;
};

function validateBundle(raw: string, now: number, mediaOrigin: string) {
  if (new TextEncoder().encode(raw).byteLength > HOME_FEATURED_MAX_BYTES)
    throw new Error("Oversized featured payload");
  const p = FeaturedPayload.parse(JSON.parse(raw));
  if (p.authorityCheckedAt > now || p.generatedAt > now || p.validUntil <= now + 65_000)
    throw new Error("Expired featured payload");
  if (p.enabled && !parseFeaturedPayload(raw, now, mediaOrigin, p.deploymentId ?? ""))
    throw new Error("Invalid featured media policy");
  return p;
}

function historicalBundle(raw: string | null) {
  try {
    return raw === null ? null : (FeaturedPayload.safeParse(JSON.parse(raw)).data ?? null);
  } catch {
    return null;
  }
}

/** Same entry for cron and authenticated admin callers. No real resources are used by unit fixtures. */
export async function refreshFeaturedPublication(
  runtime: {
    db: Db;
    cache: FeaturedCacheWriter;
    now: () => number;
    mediaOrigin: string;
    expected?: { revision: number; generation: number; actor: string };
  },
  kind: "cron" | "refresh" | "rotate",
) {
  const { db, cache, now, mediaOrigin } = runtime;
  const start = now();
  let lease: Awaited<ReturnType<typeof claimFeaturedGeneration>> = null;
  let phase = "authority";
  try {
    const { config, revision } = await readFeaturedConfig(db);
    if (!config.enabled && kind === "cron") {
      const prior = await readFeaturedRepair(db);
      const bundle = historicalBundle(prior?.pending_json ?? null);
      if (
        prior?.status === "kv_written" &&
        prior.revision === revision &&
        bundle?.configRevision === revision &&
        bundle.generation === prior.generation &&
        !bundle.enabled
      )
        return { status: "disabled" as const };
    }
    if (runtime.expected && runtime.expected.revision !== revision)
      return { status: "stale" as const };
    lease = await claimFeaturedGeneration(db, revision, start, runtime.expected);
    if (!lease) return { status: "busy" as const };
    const snapshot = await readFeaturedAuthority(db, start, config.enabled);
    const control = snapshot.control;
    if (!Object.hasOwn(control, "published_sources_json"))
      throw new Error("Missing featured provenance migration");
    if (
      control.revision !== revision ||
      control.generation !== lease.generation ||
      control.lease_token !== lease.token
    ) {
      return { status: "stale" as const };
    }
    const sameCycle =
      kind !== "rotate" &&
      control.cycle_revision === revision &&
      control.cycle_seed !== null &&
      control.cycle_started_at !== null &&
      control.next_rotation_at !== null &&
      control.next_rotation_at > start;
    const old = historicalBundle(control.selection_json);
    const previous = sameCycle
      ? previousSchema.parse(JSON.parse(control.previous_cycle_json))
      : {
          zh: old?.locales.zh.map((c) => c.username) ?? [],
          "zh-hant": old?.locales["zh-hant"].map((c) => c.username) ?? [],
          en: old?.locales.en.map((c) => c.username) ?? [],
        };
    const seed = sameCycle
      ? (control.cycle_seed ?? "")
      : `${start}:${lease.generation}:${revision}`;
    const cycleStart = sameCycle ? (control.cycle_started_at ?? start) : start;
    const nextRotation = sameCycle
      ? (control.next_rotation_at ?? start)
      : start + config.rotationHours * 3_600_000;
    const { candidates, selectionRules } = featuredSelectionInputs(snapshot);
    phase = "generate";
    const results = Object.fromEntries(
      locales.map((locale) => [
        locale,
        selectFeaturedResources({
          config,
          locale,
          seed,
          now: start,
          cycleStartedAt: cycleStart,
          candidates: [...candidates.values()],
          rules: selectionRules,
          previousCycle: previous[locale],
          currentCycle: sameCycle ? (old?.locales[locale].map((c) => c.username) ?? []) : [],
        }),
      ]),
    );
    const payload = FeaturedPayload.parse({
      schemaVersion: 1,
      configVersion: 1,
      configRevision: revision,
      generation: lease.generation,
      enabled: config.enabled,
      deploymentId: control.active_deployment,
      authorityCheckedAt: start,
      generatedAt: now(),
      validUntil: lease.lease_until,
      nextRotationAt: nextRotation,
      display: config.display,
      locales: Object.fromEntries(locales.map((locale) => [locale, results[locale]?.cards ?? []])),
    });
    const raw = JSON.stringify(payload);
    validateBundle(raw, now(), mediaOrigin);
    phase = "stage";
    if (
      !(await stageFeaturedPublication(
        db,
        lease,
        payload,
        { seed, startedAt: cycleStart, previousJson: JSON.stringify(previous) },
        now(),
      ))
    ) {
      await failFeaturedPublication(db, lease, "expired_or_stale");
      return { status: "stale" as const };
    }
    if (!(await canPublishFeatured(db, lease, raw, now()))) {
      await failFeaturedPublication(db, lease, "stale_before_write");
      return { status: "stale" as const };
    }
    phase = "kv_write";
    await cache.put(HOME_FEATURED_KEY, raw, { expiration: Math.floor(payload.validUntil / 1000) });
    phase = "commit";
    const sources = {
      generation: lease.generation,
      deploymentId: payload.deploymentId,
      locales: Object.fromEntries(
        locales.map((locale) => [
          locale,
          featuredSources(candidates.values(), selectionRules, locale, payload.locales[locale]),
        ]),
      ) as Record<(typeof locales)[number], Record<string, "manual" | "automatic">>,
    };
    if (!(await finishFeaturedPublication(db, lease, now(), sources))) {
      // A suspended writer may have overwritten a newer bundle. Best-effort repair never renews it.
      const latest = await readFeaturedRepair(db);
      if (latest?.pending_json) {
        const repair = validateBundle(latest.pending_json, now(), mediaOrigin);
        if (
          repair.configRevision === latest.revision &&
          repair.generation === latest.generation &&
          repair.deploymentId === latest.active_deployment &&
          repair.authorityCheckedAt === latest.authority_checked_at
        ) {
          await cache.put(HOME_FEATURED_KEY, latest.pending_json, {
            expiration: Math.floor(repair.validUntil / 1000),
          });
        }
      }
      await failFeaturedPublication(db, lease, "stale_after_write");
      return { status: "stale" as const };
    }
    return {
      status: "kv_written" as const,
      generation: lease.generation,
      propagation: "pending" as const,
      counts: Object.fromEntries(locales.map((l) => [l, results[l]?.candidateCount ?? 0])),
    };
  } catch {
    if (lease) await failFeaturedPublication(db, lease, phase).catch(() => undefined);
    return { status: "failed" as const, phase };
  }
}

/** Shared decoding for publication and side-effect-free admin previews. */
export function featuredSelectionInputs(snapshot: {
  home: unknown[];
  pages: unknown[];
  rules: unknown[];
}) {
  const overlap = new Set(snapshot.home.map((r) => homeRowSchema.parse(r).id));
  const candidates = new Map<number, FeaturedCandidate>();
  for (const raw of snapshot.pages) {
    const row = pageSchema.parse(raw);
    let card: z.infer<typeof FeaturedCard>;
    try {
      card = FeaturedCard.parse(JSON.parse(row.card_json));
    } catch {
      continue;
    }
    const candidate = candidates.get(row.entry_id) ?? {
      id: row.entry_id,
      username: row.username,
      kind: row.kind,
      status: row.status,
      liveness: row.liveness,
      identityReview: row.identity_review === 1,
      description: row.description,
      lang: row.lang,
      activityTier: row.activity_tier,
      promoted: row.promoted === 1,
      listedAt: row.listed_at,
      homeOverlap: overlap.has(row.entry_id),
      cards: { zh: null, "zh-hant": null, en: null },
    };
    candidate.cards[row.locale] = card;
    candidates.set(row.entry_id, candidate);
  }
  const rules = snapshot.rules.map((raw) => {
    const row = ruleRowSchema.parse(raw);
    return FeaturedRuleInput.parse({
      entryId: row.entry_id,
      username: row.username,
      kind: row.kind,
      locale: row.locale,
      mode: row.mode,
    });
  });
  // Nullable mode exists only on write requests; persisted rules must always have a mode.
  const selectionRules = rules.flatMap((r) => (r.mode === null ? [] : [{ ...r, mode: r.mode }]));
  return { candidates, selectionRules };
}

/** Same identity-bound rule classification for preview and persisted publication provenance. */
export function featuredSources(
  candidates: Iterable<FeaturedCandidate>,
  rules: FeaturedSelectionRule[],
  locale: (typeof locales)[number],
  cards: FeaturedPayload["locales"]["zh"],
) {
  const identities = new Map(
    [...candidates].map((c) => [`${c.username.toLowerCase()}:${c.kind}`, c.id]),
  );
  const manual = new Set(
    rules
      .filter((r) => r.mode === "manual" && r.locale === locale)
      .map((r) => `${r.entryId}:${r.username.toLowerCase()}:${r.kind}`),
  );
  return Object.fromEntries(
    cards.map((c) => [
      c.username,
      manual.has(
        `${identities.get(`${c.username.toLowerCase()}:${c.kind}`)}:${c.username.toLowerCase()}:${c.kind}`,
      )
        ? ("manual" as const)
        : ("automatic" as const),
    ]),
  );
}
