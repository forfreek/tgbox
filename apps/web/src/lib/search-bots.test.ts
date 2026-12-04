import { EmptySearchBots, SearchSettings } from "@tgbox/search-analytics/config";
import { describe, expect, it, vi } from "vitest";
import { searchBotsResponse } from "../pages/api/search-bots.ts";

describe("empty search bots", () => {
  const bot = { name: "Search", username: "example_bot" };
  it("defaults older settings to an empty list", () =>
    expect(SearchSettings.parse({}).emptySearchBots).toEqual([]));
  it("accepts four ordered bots", () =>
    expect(
      EmptySearchBots.parse(
        Array.from({ length: 4 }, (_, i) => ({ ...bot, username: `example${i}bot` })),
      ),
    ).toHaveLength(4));
  it("rejects excess, duplicates, unsafe links and incomplete rows", () => {
    for (const value of [
      Array(5).fill(bot),
      [bot, { ...bot, username: "EXAMPLE_BOT" }],
      [{ ...bot, username: "javascript:alert(1)" }],
      [{ ...bot, name: "" }],
      [{ ...bot, username: "ab" }],
      [{ ...bot, username: "a".repeat(33) }],
    ])
      expect(EmptySearchBots.safeParse(value).success).toBe(false);
  });
  it("accepts legacy, short bot and 32-character usernames using the site rules", () => {
    for (const username of ["gif", "vid", "Abot", "abcde", "a".repeat(32)])
      expect(EmptySearchBots.parse([{ ...bot, username }])[0]?.username).toBe(username);
  });
  it("returns empty without bindings", async () =>
    expect(await (await searchBotsResponse({})).json()).toEqual({ items: [] }));
  it("returns empty on database failure", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const db = {
      prepare: vi.fn(() => {
        throw Error("offline");
      }),
      batch: vi.fn(),
    };
    expect(await (await searchBotsResponse({ ANALYTICS_DB: db, DB: db })).json()).toEqual({
      items: [],
    });
    vi.restoreAllMocks();
  });
  it("only publishes bot fields with bounded cache lifetime", async () => {
    const db = {
      prepare: vi.fn(() => ({
        all: async () => ({
          results: [
            { version: 1, rules_revision: 0, value: JSON.stringify({ emptySearchBots: [bot] }) },
          ],
          meta: { rows_read: 1, rows_written: 0 },
        }),
      })),
      batch: vi.fn(),
    };
    const core = {
      prepare: vi.fn((_sql: string) => ({
        bind: vi.fn(() => ({
          all: async () => ({ results: [{ username: bot.username, start_payload: "ref_123" }] }),
        })),
      })),
    };
    const response = await searchBotsResponse({
      ANALYTICS_DB: db,
      DB: core,
    } as unknown as Parameters<typeof searchBotsResponse>[0]);
    expect(await response.json()).toEqual({
      items: [{ ...bot, goQuery: "u=example_bot&kind=bot&start=ref_123" }],
    });
    expect(response.headers.get("cache-control")).toContain("max-age=60");
    expect(core.prepare.mock.calls[0]?.[0]).toContain("status='approved'");
  });
});
