import { describe, expect, test } from "vitest";
import {
  defaultFeaturedConfig,
  FeaturedConfig,
  FeaturedDeployment,
  FeaturedPage,
  FeaturedPayload,
  HOME_FEATURED_MAX_AGE_MS,
  parseFeaturedPayload,
} from "./home-featured.ts";

const now = 1_800_000_000_000;
test("manifest contracts do not accept a client-supplied deployment confirmation", () => {
  const manifest = {
    id: "build-a",
    buildRevision: "a".repeat(40),
    expectedCount: 3,
    createdAt: now,
  };
  expect(FeaturedDeployment.safeParse(manifest).success).toBe(true);
  expect(FeaturedDeployment.safeParse({ ...manifest, confirmedAt: now }).success).toBe(false);
  expect(FeaturedDeployment.safeParse({ ...manifest, expectedCount: 20001 }).success).toBe(false);
  expect(
    FeaturedPage.safeParse({ entryId: 1, username: "test_bot", kind: "bot", locale: "en" }).success,
  ).toBe(true);
  expect(
    FeaturedPage.safeParse({ entryId: 1, username: "../x", kind: "bot", locale: "en" }).success,
  ).toBe(false);
});
function payload() {
  return {
    schemaVersion: 1,
    configVersion: 1,
    configRevision: 0,
    generation: 1,
    enabled: true,
    deploymentId: "test-build",
    authorityCheckedAt: now,
    validUntil: now + HOME_FEATURED_MAX_AGE_MS,
    generatedAt: now,
    nextRotationAt: now + 86_400_000,
    display: structuredClone(defaultFeaturedConfig.display),
    locales: {
      zh: [
        {
          username: "test_bot",
          kind: "bot",
          title: "<test & text>",
          category: "tools",
          categoryName: "工具",
          verified: false,
          avatar: "https://media.example/avatars/test_bot.jpg?v=1",
        },
      ],
      "zh-hant": [],
      en: [],
    },
  };
}
const parse = (value: unknown, time = now) =>
  parseFeaturedPayload(JSON.stringify(value), time, "https://media.example", "test-build");

test("defaults are disabled, complete and independently clonable", () => {
  expect(FeaturedConfig.parse(defaultFeaturedConfig)).toEqual(defaultFeaturedConfig);
  expect(defaultFeaturedConfig.enabled).toBe(false);
});
test.each([
  { count: 0 },
  { count: 61 },
  { rotationHours: 0 },
  { categoryLimit: 0 },
  { quotas: { channel: 40, bot: 40, group: 21 } },
  { display: { ...defaultFeaturedConfig.display, resumeDelayMs: -1 } },
  { display: { ...defaultFeaturedConfig.display, mobileSpeed: [Infinity, 18] } },
  { bypassSafety: true },
])("rejects unsafe or invalid configuration %j", (change) => {
  expect(FeaturedConfig.safeParse({ ...defaultFeaturedConfig, ...change }).success).toBe(false);
});
test("valid payload keeps text as text; rendering must escape it", () => {
  expect(parse(payload())?.locales.zh[0]?.title).toBe("<test & text>");
});
test("deployment identity must match the consuming static build", () => {
  const raw = JSON.stringify(payload());
  expect(parseFeaturedPayload(raw, now, "https://media.example", "other-build")).toBeNull();
  expect(parseFeaturedPayload(raw, now, "https://media.example", "")).toBeNull();
  expect(parse({ ...payload(), deploymentId: null })).toBeNull();
});
test("expiry is absolute and cannot be extended by reads", () => {
  expect(parse(payload(), now + HOME_FEATURED_MAX_AGE_MS - 1)).not.toBeNull();
  expect(parse(payload(), now + HOME_FEATURED_MAX_AGE_MS)).toBeNull();
  expect(parse(payload(), now - 1)).toBeNull();
  expect(parse(payload(), NaN)).toBeNull();
});
test("disabled, unknown schema/config versions and private fields fail closed", () => {
  for (const change of [
    { enabled: false },
    { schemaVersion: 2 },
    { configVersion: 2 },
    { actor: "private" },
  ]) {
    expect(parse({ ...payload(), ...change })).toBeNull();
  }
  expect(
    FeaturedPayload.safeParse({
      ...payload(),
      enabled: false,
      locales: { zh: [], "zh-hant": [], en: [] },
    }).success,
  ).toBe(true);
});
test("invalid times cannot create a longer or future safety lease", () => {
  for (const change of [
    { validUntil: now + HOME_FEATURED_MAX_AGE_MS + 1 },
    { generatedAt: now - 1 },
    { nextRotationAt: now },
    { generatedAt: now + HOME_FEATURED_MAX_AGE_MS },
  ]) {
    expect(parse({ ...payload(), ...change })).toBeNull();
  }
});
test.each([
  "javascript:alert(1)",
  "http://media.example/avatars/a.jpg",
  "https://evil.example/avatars/a.jpg",
  "https://x@media.example/avatars/a.jpg",
  "https://media.example/not-avatar.svg",
  "https://media.example/avatars/a.jpg#x",
])("rejects unsafe avatar %s", (avatar) => {
  const p = payload();
  for (const card of p.locales.zh) card.avatar = avatar;
  expect(parse(p)).toBeNull();
});
test("duplicate identities, arbitrary links and incomplete locale bundles are invalid", () => {
  const p = payload();
  const card = p.locales.zh[0];
  if (!card) throw new Error("Missing test card");
  p.locales.zh.push({ ...card, username: "TEST_BOT" });
  expect(parse(p)).toBeNull();
  expect(parse({ ...payload(), locales: { zh: [] } })).toBeNull();
  const q = payload();
  for (const item of q.locales.zh) Object.assign(item, { href: "https://evil.example" });
  expect(parse(q)).toBeNull();
});
describe("bounded input", () => {
  test("rejects malformed and oversized input without throwing", () => {
    expect(parseFeaturedPayload("{", now, "https://media.example", "test-build")).toBeNull();
    expect(
      parseFeaturedPayload(" ".repeat(262145), now, "https://media.example", "test-build"),
    ).toBeNull();
    expect(
      parseFeaturedPayload(
        JSON.stringify("中".repeat(100000)),
        now,
        "https://media.example",
        "test-build",
      ),
    ).toBeNull();
  });
});

test("build rollover admits only cards whose locale detail exists in the serving build", () => {
  const raw = JSON.stringify(payload());
  expect(parseFeaturedPayload(raw, now, "https://media.example", "new-build")).toBeNull();
  const proof = { locale: "zh" as const, usernames: new Set(["test_bot"]) };
  expect(
    parseFeaturedPayload(raw, now, "https://media.example", "new-build", proof)?.locales.zh,
  ).toHaveLength(1);
  expect(
    parseFeaturedPayload(raw, now, "https://media.example", "new-build", {
      ...proof,
      usernames: new Set(),
    })?.locales.zh,
  ).toHaveLength(0);
  expect(
    parseFeaturedPayload(
      raw,
      now + HOME_FEATURED_MAX_AGE_MS,
      "https://media.example",
      "new-build",
      proof,
    ),
  ).toBeNull();
  expect(
    parseFeaturedPayload(
      JSON.stringify({ ...payload(), enabled: false, locales: { zh: [], "zh-hant": [], en: [] } }),
      now,
      "https://media.example",
      "new-build",
      proof,
    ),
  ).toBeNull();
});
