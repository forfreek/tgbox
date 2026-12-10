import { type Db, readFeaturedConfig, saveFeaturedConfig, saveFeaturedRule } from "@tgbox/db";
import { FeaturedConfig, FeaturedRuleInput, parseFeaturedPayload } from "@tgbox/shared";
import { z } from "zod";

const revision = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const offset = z.number().int().min(0).max(60_000).default(0);
export const FeaturedAdminQuery = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("state") }),
  z.strictObject({ kind: z.literal("rules"), offset }),
  z.strictObject({ kind: z.literal("search"), query: z.string().trim().min(2).max(80), offset }),
]);
export const FeaturedAdminCommand = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("config"), expectedRevision: revision, config: FeaturedConfig }),
  z.strictObject({ kind: z.literal("rule"), expectedRevision: revision, rule: FeaturedRuleInput }),
]);

/** Private admin reads. Only explicit projections leave D1; no lease tokens or pending payloads. */
export async function readAdminFeatured(
  db: Db,
  raw: unknown,
  mediaOrigin: string,
  now = Date.now(),
  jobsEnabled = false,
  siteUrl = "https://tgsearch.app",
) {
  const input = FeaturedAdminQuery.parse(raw);
  if (input.kind === "state") {
    const row = await db.$client
      .prepare(`SELECT revision,config_json,status,generation,
      published_generation,kv_written_at,authority_checked_at,next_rotation_at,
      active_deployment,published_json,published_sources_json,json_extract(selection_json,'$.generatedAt') AS generated_at FROM home_featured_control WHERE id=1`)
      .first<{
        revision: number;
        config_json: string;
        status: string;
        generation: number;
        published_generation: number | null;
        kv_written_at: number | null;
        authority_checked_at: number | null;
        next_rotation_at: number | null;
        active_deployment: string | null;
        published_json: string | null;
        generated_at: number | null;
        published_sources_json: string | null;
      }>();
    if (!row) throw new Error("Missing featured control");
    const config = FeaturedConfig.parse(JSON.parse(row.config_json));
    const confirmed =
      row.published_json && row.active_deployment
        ? parseFeaturedPayload(row.published_json, now, mediaOrigin, row.active_deployment)
        : null;
    const confirmedSources = readConfirmedSources(row.published_sources_json, confirmed);
    return {
      kind: "state" as const,
      revision: row.revision,
      config,
      status: row.status,
      generation: row.generation,
      publishedGeneration: row.published_generation,
      kvWrittenAt: row.kv_written_at,
      authorityCheckedAt: row.authority_checked_at,
      generatedAt: row.generated_at ?? null,
      nextRotationAt: row.next_rotation_at,
      deploymentId: row.active_deployment,
      // Last confirmed write is not a globally synchronized live KV read.
      confirmed,
      confirmedSources,
      confirmedMatchesSaved: confirmed?.configRevision === row.revision,
      jobsEnabled,
      siteUrl:
        new URL(siteUrl).protocol === "https:" ? new URL(siteUrl).origin : "https://tgsearch.app",
    };
  }
  if (input.kind === "rules") {
    const rows = await db.$client
      .prepare(`SELECT entry_id,username,kind,locale,mode
      FROM home_featured_rules ORDER BY entry_id,locale LIMIT 51 OFFSET ?`)
      .bind(input.offset)
      .all<{
        entry_id: number;
        username: string;
        kind: string;
        locale: string;
        mode: string;
      }>();
    return {
      kind: "rules" as const,
      offset: input.offset,
      hasMore: rows.results.length > 50,
      rows: rows.results.slice(0, 50).map((r) =>
        FeaturedRuleInput.parse({
          entryId: r.entry_id,
          username: r.username,
          kind: r.kind,
          locale: r.locale,
          mode: r.mode,
        }),
      ),
    };
  }
  // Literal substring, not a SQL wildcard search. Parameters never become SQL source.
  const rows = await db.$client
    .prepare(`SELECT e.id,e.username,e.title,e.kind,c.slug AS category,e.lang,e.status,e.liveness
    FROM entries e JOIN categories c ON c.id=e.category_id
    WHERE instr(lower(e.username),lower(?))>0 OR instr(lower(e.title),lower(?))>0
    ORDER BY e.username COLLATE NOCASE,e.id LIMIT 51 OFFSET ?`)
    .bind(input.query, input.query, input.offset)
    .all<{
      id: number;
      username: string;
      title: string;
      kind: string;
      category: string;
      lang: string | null;
      status: string;
      liveness: string;
    }>();
  return {
    kind: "search" as const,
    offset: input.offset,
    hasMore: rows.results.length > 50,
    rows: rows.results.slice(0, 50).map((r) => ({
      id: r.id,
      username: r.username,
      title: r.title,
      kind: r.kind,
      category: r.category,
      lang: r.lang,
      status: r.status,
      liveness: r.liveness,
    })),
  };
}

/** Saving never publishes, rotates or bypasses quality/deployment gates. Actor comes from auth. */
export async function changeAdminFeatured(db: Db, raw: unknown, actor: string, now = Date.now()) {
  const input = FeaturedAdminCommand.parse(raw);
  const status =
    input.kind === "config"
      ? await saveFeaturedConfig(db, input.config, input.expectedRevision, actor, now)
      : (await saveFeaturedRule(db, input.rule, input.expectedRevision, actor, now))
        ? "saved"
        : "not_applied";
  return { status, revision: (await readFeaturedConfig(db)).revision };
}

const sourceMap = z
  .record(z.string().regex(/^[A-Za-z0-9_]{1,64}$/), z.enum(["manual", "automatic"]))
  .refine((v) => Object.keys(v).length <= 60);
const sourcesSchema = z.strictObject({
  generation: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  deploymentId: z.string().nullable(),
  locales: z.strictObject({ zh: sourceMap, "zh-hant": sourceMap, en: sourceMap }),
});
function readConfirmedSources(
  raw: string | null,
  payload: import("@tgbox/shared").FeaturedPayload | null,
) {
  type Source = "manual" | "automatic" | "unknown";
  let metadata: z.infer<typeof sourcesSchema> | null = null;
  try {
    if (raw && raw.length <= 65536) metadata = sourcesSchema.parse(JSON.parse(raw));
  } catch {
    /* Legacy or invalid provenance stays unknown. */
  }
  const locales = ["zh", "zh-hant", "en"] as const;
  const valid = Boolean(
    payload &&
      metadata &&
      metadata.generation === payload.generation &&
      metadata.deploymentId === payload.deploymentId &&
      locales.every(
        (locale) =>
          Object.keys(metadata.locales[locale]).length === payload.locales[locale].length &&
          payload.locales[locale].every((card) =>
            Object.hasOwn(metadata.locales[locale], card.username),
          ),
      ),
  );
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      Object.fromEntries(
        (payload?.locales[locale] ?? []).map((card) => [
          card.username,
          valid ? (metadata?.locales[locale][card.username] ?? "unknown") : "unknown",
        ]),
      ),
    ]),
  ) as Record<(typeof locales)[number], Record<string, Source>>;
}
