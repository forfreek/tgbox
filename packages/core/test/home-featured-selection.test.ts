import { defaultFeaturedConfig, type EntryKind } from "@tgbox/shared";
import { expect, test } from "vitest";
import {
  type FeaturedCandidate,
  featuredLanguageTier,
  featuredQuotas,
  selectFeaturedResources,
} from "../src/home-featured-selection.ts";

const now = 1_800_000_000_000;
function candidates(size = 150): FeaturedCandidate[] {
  const kinds: EntryKind[] = ["channel", "bot", "group"];
  return Array.from({ length: size }, (_, i) => {
    const kind = kinds[i % kinds.length];
    if (!kind) throw new Error("Missing fixture kind");
    const card = {
      username: `entry_${i}`,
      kind,
      title: `Resource ${i}`,
      category: `topic-${i % 20}`,
      categoryName: `Topic ${i % 20}`,
      avatar: null,
      verified: false,
    };
    return {
      id: i + 1,
      username: card.username,
      kind,
      status: "approved",
      liveness: "active",
      identityReview: false,
      description: "A reviewed resource with a useful description.",
      lang: "zh",
      activityTier: null,
      promoted: false,
      listedAt: now - 40 * 86_400_000,
      homeOverlap: false,
      cards: { zh: { ...card }, "zh-hant": { ...card }, en: { ...card } },
    };
  });
}
function input(pool = candidates()) {
  return {
    config: { ...structuredClone(defaultFeaturedConfig), enabled: true },
    locale: "zh" as const,
    now,
    cycleStartedAt: now,
    seed: "cycle-1",
    candidates: pool,
    rules: [],
    previousCycle: [],
  };
}
test("largest remainder is deterministic and always allocates the exact total", () => {
  for (let count = 2; count <= 60; count++) {
    const quota = featuredQuotas(count, { channel: 40, bot: 40, group: 20 });
    expect(Object.values(quota).reduce((a, b) => a + b, 0)).toBe(count);
  }
  expect(featuredQuotas(30, defaultFeaturedConfig.quotas)).toEqual({
    channel: 12,
    bot: 12,
    group: 6,
  });
  expect(featuredQuotas(3, { channel: 50, bot: 50, group: 0 })).toEqual({
    channel: 2,
    bot: 1,
    group: 0,
  });
  expect(() => featuredQuotas(30, { channel: 40, bot: 40, group: 30 })).toThrow();
});
test("full pool meets type quotas and topic cap without duplicates", () => {
  const data = input();
  data.config.quotaFallback = false;
  const result = selectFeaturedResources(data);
  expect(result.cards).toHaveLength(30);
  expect(new Set(result.cards.map((card) => card.username)).size).toBe(30);
  expect(result.cards.filter((card) => card.kind === "channel")).toHaveLength(12);
  expect(result.cards.filter((card) => card.kind === "bot")).toHaveLength(12);
  expect(result.cards.filter((card) => card.kind === "group")).toHaveLength(6);
  for (const card of result.cards)
    expect(
      result.cards.filter((other) => other.category === card.category).length,
    ).toBeLessThanOrEqual(3);
});
test("cycle seed gives stable results independent of input order or safety renewal time", () => {
  const data = input();
  const first = selectFeaturedResources(data);
  expect(selectFeaturedResources({ ...data, candidates: [...data.candidates].reverse() })).toEqual(
    first,
  );
  expect(selectFeaturedResources({ ...data, now: now + 5 * 60_000 })).toEqual(first);
  expect(selectFeaturedResources({ ...data, seed: "manual-rotation-2" }).cards).not.toEqual(
    first.cards,
  );
  expect(data.candidates).toEqual(candidates());
});
test("unknown source language is not inferred from translated cards or bot kind", () => {
  for (const lang of [null, "ru", "multi", "und"]) {
    const pool = candidates(3).map((c) => ({ ...c, lang }));
    expect(selectFeaturedResources({ ...input(pool), locale: "en" }).cards).toHaveLength(0);
  }
  expect(featuredLanguageTier("en-US", "en", true)).toBe(0);
  expect(featuredLanguageTier("zh", "zh-hant", false)).toBe(0);
  expect(featuredLanguageTier("zh-hans", "zh-hant", true)).toBe(1);
  expect(featuredLanguageTier("zh-hans", "zh-hant", false)).toBeNull();
  expect(featuredLanguageTier("en", "zh", true)).toBeNull();
});
test("English and Traditional results use their actual localized card data", () => {
  const pool = candidates(3).map((c) => ({ ...c, lang: "en" }));
  for (const c of pool) if (c.cards.en) c.cards.en.title = "English title";
  const english = selectFeaturedResources({ ...input(pool), locale: "en" });
  expect(english.cards.length).toBeGreaterThan(0);
  expect(english.cards.every((c) => c.title === "English title")).toBe(true);
  const chinese = candidates(3);
  for (const c of chinese) if (c.cards["zh-hant"]) c.cards["zh-hant"].categoryName = "預先轉換";
  expect(
    selectFeaturedResources({ ...input(chinese), locale: "zh-hant" }).cards.every(
      (c) => c.categoryName === "預先轉換",
    ),
  ).toBe(true);
});
test.each([
  { status: "removed" as const },
  { status: "hidden_by_admin" as const },
  { liveness: "banned" as const },
  { liveness: "not_found" as const },
  { liveness: "type_changed" as const },
  { description: "too short" },
  { identityReview: true },
  { promoted: true },
  { listedAt: now + 1 },
])("manual recommendation cannot bypass safety %j", (change) => {
  const pool = candidates(1).map((c) => ({ ...c, ...change }));
  const rules = [
    {
      entryId: 1,
      username: "entry_0",
      kind: "channel" as const,
      locale: "zh" as const,
      mode: "manual" as const,
    },
  ];
  expect(selectFeaturedResources({ ...input(pool), rules }).cards).toHaveLength(0);
});
test("missing pages and mismatched published identity are never selected", () => {
  const pool = candidates(3);
  const [first, second, third] = pool;
  if (!first || !second || !third || !second.cards.zh || !third.cards.zh)
    throw new Error("Missing fixtures");
  first.cards.zh = null;
  second.cards.zh.username = "wrong_identity";
  third.cards.zh.kind = "channel";
  expect(selectFeaturedResources(input(pool)).cards).toHaveLength(0);
});
test("known dormant channels are excluded; unknown activity is preserved", () => {
  const pool = candidates(1);
  for (const c of pool) {
    c.liveness = "unknown";
    c.activityTier = null;
  }
  expect(selectFeaturedResources(input(pool)).cards).toHaveLength(1);
  for (const c of pool) c.activityTier = 0;
  expect(selectFeaturedResources(input(pool)).cards).toHaveLength(0);
});
test("exclusions dominate manual rules even in conflicting input order", () => {
  const base = { entryId: 1, username: "entry_0", kind: "channel" as const, locale: "zh" as const };
  const rules = [
    { ...base, mode: "excluded" as const },
    { ...base, mode: "manual" as const },
  ];
  expect(selectFeaturedResources({ ...input(candidates(1)), rules }).cards).toHaveLength(0);
  expect(
    selectFeaturedResources({ ...input(candidates(1)), rules: [...rules].reverse() }).cards,
  ).toHaveLength(0);
});
test("manual overflow is explicit and deterministic; stale identity is not manual", () => {
  const pool = candidates(90);
  const rules = pool.map((c) => ({
    entryId: c.id,
    username: c.username,
    kind: c.kind,
    locale: "zh" as const,
    mode: "manual" as const,
  }));
  const result = selectFeaturedResources({ ...input(pool), rules });
  expect(result).toMatchObject({ manualEligible: 90, manualOverflow: 60 });
  expect(result.cards).toHaveLength(30);
  expect(selectFeaturedResources({ ...input(pool), rules: [...rules].reverse() })).toEqual(result);
  expect(
    selectFeaturedResources({
      ...input(pool),
      rules: rules.map((r) => ({ ...r, username: "stale" })),
    }).manualEligible,
  ).toBe(0);
});
test("shortage relaxes topic/type quotas only when allowed, never safety", () => {
  const pool = candidates(9).filter((c) => c.kind === "bot");
  for (const c of pool) if (c.cards.zh) c.cards.zh.category = "one-topic";
  const data = input(pool);
  data.config.categoryLimit = 1;
  expect(selectFeaturedResources(data)).toMatchObject({ relaxed: true });
  expect(selectFeaturedResources(data).cards).toHaveLength(3);
  data.config.quotaFallback = false;
  expect(selectFeaturedResources(data).cards).toHaveLength(1);
  for (const c of pool) c.liveness = "banned";
  data.config.quotaFallback = true;
  expect(selectFeaturedResources(data).cards).toHaveLength(0);
});
test("previous-cycle and existing-home overlap penalties reduce repetition", () => {
  const data = input();
  const previousCycle = selectFeaturedResources(data).cards.map((c) => c.username);
  const next = selectFeaturedResources({ ...data, seed: "next-cycle", previousCycle });
  expect(next.cards.some((c) => previousCycle.includes(c.username))).toBe(false);
  for (const c of data.candidates) c.homeOverlap = previousCycle.includes(c.username);
  expect(selectFeaturedResources(data).cards.some((c) => previousCycle.includes(c.username))).toBe(
    false,
  );
});
test("disabled, empty and duplicate authority pools fail predictably", () => {
  const data = input();
  data.config.enabled = false;
  expect(selectFeaturedResources(data).cards).toEqual([]);
  expect(selectFeaturedResources(input([])).candidateCount).toBe(0);
  const duplicate = candidates(1);
  expect(() => selectFeaturedResources(input([...duplicate, ...duplicate]))).toThrow(
    "Duplicate authority",
  );
});
