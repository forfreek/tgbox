import type { Db } from "@tgbox/db";
import { defaultFeaturedConfig } from "@tgbox/shared";
import { beforeEach, expect, test, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  saveFeaturedConfig: vi.fn(),
  saveFeaturedRule: vi.fn(),
  readFeaturedConfig: vi.fn(),
}));
vi.mock("@tgbox/db", () => mocks);

import { changeAdminFeatured, FeaturedAdminQuery, readAdminFeatured } from "./home-featured.ts";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readFeaturedConfig.mockResolvedValue({ revision: 8 });
});
const forbidden = {} as Db;
test.each([
  { kind: "config", expectedRevision: -1, config: defaultFeaturedConfig },
  {
    kind: "config",
    expectedRevision: 7,
    config: { ...defaultFeaturedConfig, quotas: { channel: 90, bot: 90, group: 0 } },
  },
  { kind: "config", expectedRevision: 7, config: defaultFeaturedConfig, actor: "system" },
  {
    kind: "rule",
    expectedRevision: 7,
    rule: { entryId: 1, username: "../x", kind: "bot", locale: "en", mode: "manual" },
  },
])("invalid commands fail before writes %#", async (input) => {
  await expect(changeAdminFeatured(forbidden, input, "email:test", 10)).rejects.toThrow();
  expect(mocks.saveFeaturedConfig).not.toHaveBeenCalled();
  expect(mocks.saveFeaturedRule).not.toHaveBeenCalled();
});
test.each(["saved", "unchanged", "conflict"])(
  "preserves config CAS result %s and authenticated actor",
  async (status) => {
    mocks.saveFeaturedConfig.mockResolvedValue(status);
    expect(
      await changeAdminFeatured(
        forbidden,
        { kind: "config", expectedRevision: 7, config: defaultFeaturedConfig },
        "email:admin",
        123,
      ),
    ).toEqual({ status, revision: 8 });
    expect(mocks.saveFeaturedConfig).toHaveBeenCalledWith(
      forbidden,
      defaultFeaturedConfig,
      7,
      "email:admin",
      123,
    );
  },
);
test.each([true, false])(
  "rule save reports applied=%s without pretending a duplicate is a conflict",
  async (applied) => {
    mocks.saveFeaturedRule.mockResolvedValue(applied);
    const rule = { entryId: 1, username: "test_bot", kind: "bot", locale: "en", mode: null };
    expect(
      await changeAdminFeatured(
        forbidden,
        { kind: "rule", expectedRevision: 7, rule },
        "tg:1",
        123,
      ),
    ).toEqual({ status: applied ? "saved" : "not_applied", revision: 8 });
    expect(mocks.saveFeaturedRule).toHaveBeenCalledWith(forbidden, rule, 7, "tg:1", 123);
  },
);
function fixture(results: unknown[], row?: unknown) {
  const bind = vi.fn(() => statement);
  const statement = { bind, all: vi.fn(async () => ({ results })), first: vi.fn(async () => row) };
  const prepare = vi.fn((_sql: string) => statement);
  return { db: { $client: { prepare } } as unknown as Db, prepare, bind };
}
test("search is literal, parameterized, bounded and projects private fields away", async () => {
  const row = {
    id: 1,
    username: "a_bot",
    title: "A",
    kind: "bot",
    category: "tools",
    lang: "en",
    status: "approved",
    liveness: "alive",
    secret: "never",
  };
  const f = fixture(Array.from({ length: 51 }, () => row));
  const result = await readAdminFeatured(
    f.db,
    { kind: "search", query: "%' OR 1=1--", offset: 50 },
    "https://media.example",
  );
  expect(f.bind).toHaveBeenCalledWith("%' OR 1=1--", "%' OR 1=1--", 50);
  expect(f.prepare.mock.calls[0]?.[0]).toContain("LIMIT 51 OFFSET ?");
  expect(result.kind === "search" && result.rows).toHaveLength(50);
  expect(result.kind !== "state" && result.hasMore).toBe(true);
  expect(JSON.stringify(result)).not.toContain("never");
});
test("state exposes last confirmation metadata, not internal leases or pending data", async () => {
  const f = fixture([], {
    revision: 7,
    config_json: JSON.stringify(defaultFeaturedConfig),
    status: "saved",
    generation: 4,
    published_generation: 3,
    kv_written_at: 100,
    authority_checked_at: 90,
    next_rotation_at: 900,
    active_deployment: null,
    published_json: null,
    lease_token: "private",
    pending_json: "private",
  });
  const result = await readAdminFeatured(f.db, { kind: "state" }, "https://media.example");
  expect(result.kind === "state" && result.publishedGeneration).toBe(3);
  expect(result.kind === "state" && result.confirmed).toBeNull();
  expect(JSON.stringify(result)).not.toContain("private");
});
test("missing control never falls back to enabled defaults", async () => {
  await expect(
    readAdminFeatured(fixture([]).db, { kind: "state" }, "https://media.example"),
  ).rejects.toThrow("Missing featured control");
});
test("query bounds and strict input reject before database access", () => {
  for (const query of [
    { kind: "search", query: "x" },
    { kind: "rules", offset: 60_001 },
    { kind: "state", sql: "private" },
  ])
    expect(FeaturedAdminQuery.safeParse(query).success).toBe(false);
});
