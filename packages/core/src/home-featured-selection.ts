import {
  defaultFeaturedConfig,
  type EntryKind,
  type EntryStatus,
  FeaturedCard,
  FeaturedConfig,
  type FeaturedLocale,
  type Liveness,
} from "@tgbox/shared";
import type { z } from "zod";

type Card = z.infer<typeof FeaturedCard>;
type Locale = z.infer<typeof FeaturedLocale>;
const kinds: EntryKind[] = ["channel", "bot", "group"];

/** Internal authority input, populated from D1 and the confirmed deployment manifest by the publisher.
 * Cards must contain build-precomputed localizations; no OpenCC runs in a Worker.
 */
export type FeaturedCandidate = {
  id: number;
  username: string;
  kind: EntryKind;
  status: EntryStatus;
  liveness: Liveness;
  identityReview: boolean;
  description: string;
  lang: string | null;
  activityTier: number | null;
  promoted: boolean;
  listedAt: number;
  homeOverlap: boolean;
  /** Null = no confirmed static detail page with localized card data for this language. */
  cards: Record<Locale, Card | null>;
};
export type FeaturedSelectionRule = {
  entryId: number;
  username: string;
  kind: EntryKind;
  locale: Locale;
  mode: "manual" | "excluded";
};

/** Largest remainder with a fixed tie order; allocations always sum to count. */
export function featuredQuotas(
  count: number,
  weights: FeaturedConfig["quotas"],
): Record<EntryKind, number> {
  const config = FeaturedConfig.parse({ ...defaultFeaturedConfig, count, quotas: weights });
  const allocations = kinds.map((kind, order) => {
    const scaled = config.count * config.quotas[kind];
    return { kind, order, count: Math.floor(scaled / 100), remainder: scaled % 100 };
  });
  let rest = count - allocations.reduce((sum, item) => sum + item.count, 0);
  for (const item of [...allocations].sort(
    (a, b) => b.remainder - a.remainder || a.order - b.order,
  )) {
    if (rest-- > 0) item.count++;
  }
  return Object.fromEntries(allocations.map((item) => [item.kind, item.count])) as Record<
    EntryKind,
    number
  >;
}

/** Source language only. Translated descriptions and website locale are never evidence. */
export function featuredLanguageTier(
  lang: string | null,
  locale: Locale,
  chineseFallback: boolean,
): number | null {
  const code = lang?.trim().toLowerCase().replaceAll("_", "-");
  if (locale === "en") return code === "en" || code?.startsWith("en-") ? 0 : null;
  if (code === "zh") return 0; // Existing detector cannot distinguish scripts.
  const simplified = code === "zh-hans" || code === "zh-cn" || code === "zh-sg";
  const traditional =
    code === "zh-hant" || code === "zh-tw" || code === "zh-hk" || code === "zh-mo";
  if (!simplified && !traditional) return null;
  if ((locale === "zh" && simplified) || (locale === "zh-hant" && traditional)) return 0;
  return chineseFallback ? 1 : null;
}

function hash(value: string) {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++) result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}

export function selectFeaturedResources(input: {
  config: FeaturedConfig;
  locale: Locale;
  /** Persisted cycle seed; renewal must reuse it. Manual rotation supplies a new seed. */
  seed: string;
  now: number;
  cycleStartedAt: number;
  candidates: FeaturedCandidate[];
  rules: FeaturedSelectionRule[];
  /** Only the previous cycle, never the current cycle's selection. */
  previousCycle: readonly string[];
  /** Confirmed current-cycle identities; publisher supplies this only for the same config/cycle. */
  currentCycle?: readonly string[];
}) {
  const config = FeaturedConfig.parse(input.config);
  const empty = {
    cards: [] as Card[],
    candidateCount: 0,
    manualEligible: 0,
    manualOverflow: 0,
    relaxed: false,
  };
  if (!config.enabled) return empty;
  if (
    !Number.isSafeInteger(input.now) ||
    input.now < 0 ||
    !Number.isSafeInteger(input.cycleStartedAt) ||
    input.cycleStartedAt < 0 ||
    input.cycleStartedAt > input.now ||
    !input.seed ||
    input.seed.length > 200
  )
    throw new Error("Invalid featured selection clock/seed");
  if (input.candidates.length > 20_000 || input.rules.length > 60_000)
    throw new Error("Featured candidate bound exceeded");
  const previous = new Set(input.previousCycle.map((name) => name.toLowerCase()));
  const rules = new Map<string, "manual" | "excluded">();
  for (const rule of input.rules) {
    if (rule.locale !== input.locale) continue;
    const key = `${rule.entryId}:${rule.username.toLowerCase()}:${rule.kind}`;
    // Defensive exclusion precedence, even if an upstream adapter supplied conflicting rows.
    if (rules.get(key) !== "excluded") rules.set(key, rule.mode);
  }
  const seen = new Set<string>();
  const eligible = input.candidates
    .flatMap((candidate) => {
      const key = candidate.username.toLowerCase();
      const mode = rules.get(`${candidate.id}:${key}:${candidate.kind}`);
      const tier = featuredLanguageTier(candidate.lang, input.locale, config.chineseFallback);
      const parsed = FeaturedCard.safeParse(candidate.cards[input.locale]);
      if (
        !Number.isSafeInteger(candidate.id) ||
        candidate.id < 1 ||
        !Number.isSafeInteger(candidate.listedAt) ||
        candidate.listedAt < 0 ||
        candidate.listedAt > input.now ||
        candidate.status !== "approved" ||
        !["active", "unknown"].includes(candidate.liveness) ||
        candidate.identityReview ||
        (candidate.kind === "channel" && candidate.activityTier === 0) ||
        candidate.description.trim().length < 20 ||
        (config.excludePromoted && candidate.promoted) ||
        mode === "excluded" ||
        tier === null ||
        !parsed.success ||
        parsed.data.username.toLowerCase() !== key ||
        parsed.data.kind !== candidate.kind
      )
        return [];
      if (seen.has(key)) throw new Error("Duplicate authority candidate identity");
      seen.add(key);
      const recent = input.cycleStartedAt - candidate.listedAt < 30 * 86_400_000;
      // Alternate deterministic lanes for recent and long-tail entries without inventing quality scores.
      const lane = hash(`${input.seed}:${input.locale}:lane`) % 2;
      return [
        {
          candidate,
          card: parsed.data,
          manual: mode === "manual",
          tier,
          repeated: previous.has(key) ? 1 : 0,
          overlap: candidate.homeOverlap ? 1 : 0,
          lanePenalty: Number(recent) === lane ? 0 : 1,
          rank: hash(`${input.seed}:${input.locale}:${key}`),
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(b.manual) - Number(a.manual) ||
        a.tier - b.tier ||
        a.repeated - b.repeated ||
        a.overlap - b.overlap ||
        a.lanePenalty - b.lanePenalty ||
        a.rank - b.rank ||
        a.candidate.username.toLowerCase().localeCompare(b.candidate.username.toLowerCase(), "en"),
    );

  const quotas = featuredQuotas(config.count, config.quotas);
  const used: Record<EntryKind, number> = { channel: 0, bot: 0, group: 0 };
  const categories = new Map<string, number>();
  const chosen = new Set<string>();
  const cards: Card[] = [];
  if ((input.currentCycle?.length ?? 0) > config.count)
    throw new Error("Invalid current cycle capacity");
  const eligibleByName = new Map(
    eligible.map((item) => [item.card.username.toLowerCase(), item.card]),
  );
  for (const name of input.currentCycle ?? []) {
    const key = name.toLowerCase();
    const card = eligibleByName.get(key);
    if (!card || chosen.has(key)) continue;
    cards.push(card);
    chosen.add(key);
    used[card.kind]++;
    categories.set(card.category, (categories.get(card.category) ?? 0) + 1);
  }
  const pick = (relaxCategory: boolean, relaxType: boolean, manualOnly = false) => {
    for (const item of eligible) {
      if (cards.length >= config.count) break;
      if (manualOnly && !item.manual) continue;
      const card = item.card;
      const key = card.username.toLowerCase();
      if (
        chosen.has(key) ||
        (!relaxCategory && (categories.get(card.category) ?? 0) >= config.categoryLimit) ||
        (!relaxType && used[card.kind] >= quotas[card.kind])
      )
        continue;
      cards.push(card);
      chosen.add(key);
      used[card.kind]++;
      categories.set(card.category, (categories.get(card.category) ?? 0) + 1);
    }
  };
  pick(false, false, true);
  pick(false, false);
  let relaxed = false;
  if (cards.length < config.count && config.quotaFallback) {
    const size = cards.length;
    pick(false, true);
    pick(true, true);
    relaxed = cards.length > size;
  }
  // Interleave selected types/categories; every row is later formed from this one deduplicated list.
  const mixed: Card[] = [];
  const rest = [...cards];
  while (rest.length) {
    const last = mixed.at(-1);
    const next = rest.findIndex(
      (card) => card.kind !== last?.kind && card.category !== last?.category,
    );
    mixed.push(...rest.splice(Math.max(next, 0), 1));
  }
  const manualEligible = eligible.filter((item) => item.manual).length;
  return {
    cards: mixed,
    candidateCount: eligible.length,
    manualEligible,
    manualOverflow: Math.max(0, manualEligible - config.count),
    relaxed,
  };
}
