import { env } from "cloudflare:workers";
import {
  createDb,
  insertApprovedEntry,
  recordHealthObservation,
  syncTaxonomy,
  upsertSetting,
} from "@tgbox/db";
import { HEALTH_POLICY_VERSION, settingsDefaults } from "@tgbox/shared";
import { beforeEach, expect, test, vi } from "vitest";
import { createApp } from "../src/bot/index.ts";
import { HEALTH_NOTICE_BUDGET, healthNoticeText, runHealthNotices } from "../src/health-notices.ts";
import { startHarness } from "./bot/harness.ts";

const db = createDb(env.DB),
  T = Date.UTC(2026, 11, 2);
let now = T;
let calls: Record<string, unknown>[];
let respond: (body: Record<string, unknown>) => Response;
const makeApp = () =>
  createApp(
    Object.assign({}, env, {
      ADMIN_IDS: "10,20",
      ADMIN_CHAT_ID: "-100",
      ADMIN_URL: "https://admin.example",
    }),
    {
      now: () => now,
      fetch: async (_input, init) => {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        calls.push(body);
        return respond(body);
      },
    },
  );
async function incident() {
  const { id } = await insertApprovedEntry(db, {
    entry: { username: "sample_bot", kind: "bot", categoryId: 1, title: "Sample", listedAt: T },
    stats: { statsWrittenAt: T },
    tagIds: [],
    now: T,
  });
  await recordHealthObservation(db, id, {
    observationId: crypto.randomUUID(),
    targetUsername: "sample_bot",
    expectedKind: "bot",
    startedAt: T,
    completedAt: T + 1,
    parserVersion: "test-v1",
    policyVersion: HEALTH_POLICY_VERSION,
    outcome: "identity_changed",
    reason: "kind_mismatch",
    httpStatus: 200,
    pageShape: "entity",
    detectedKind: "channel",
    previewUnavailable: false,
  });
}
beforeEach(async () => {
  await env.DB.batch(
    [
      "health_notice_subjects",
      "site_state",
      "settings",
      "entry_tags",
      "entry_stats",
      "entries_fts",
      "entries",
    ].map((t) => env.DB.prepare(`DELETE FROM ${t}`)),
  );
  await syncTaxonomy(db);
  now = T;
  calls = [];
  respond = (b) =>
    Response.json({
      ok: true,
      result: { message_id: 1, date: 0, chat: { id: b.chat_id, type: "private" }, text: b.text },
    });
});

test("source recovery text describes the recovery rather than the previous failure", () => {
  const text = healthNoticeText(
    {
      event_id: "source:recovery",
      chat_id: "10",
      subject: "health_source_v1:tme_profile",
      binding: "health_source_v1:tme_profile",
      state: "accessible",
      reason: "source_health",
      first_at: T,
      last_at: T + 1,
      attempts: 0,
    },
    "https://admin.example",
  );
  expect(text).toContain("检查来源恢复正常解析");
  expect(text).not.toContain("连续失败");
});

test("uses the configured review chat and sends each event once", async () => {
  await upsertSetting(
    db,
    "bot",
    JSON.stringify({ ...settingsDefaults.bot, reviewMode: "chat", reviewChatId: "-999" }),
    T,
  );
  await incident();
  const result = await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now);
  expect(result).toMatchObject({ sent: 1, failed: 0 });
  expect(result.subrequests).toBeLessThanOrEqual(HEALTH_NOTICE_BUDGET);
  expect(calls.map((x) => x.chat_id)).toEqual(["-999"]);
  expect(String(calls[0]?.text)).toContain("身份或类型待复核");
  expect(String(calls[0]?.text)).toContain("https://admin.example/entries");
  await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(1);
});

test("per-admin delivery retries only the failed recipient", async () => {
  await upsertSetting(
    db,
    "bot",
    JSON.stringify({ ...settingsDefaults.bot, reviewMode: "admins" }),
    T,
  );
  await incident();
  const success = respond;
  respond = (b) =>
    b.chat_id === "20"
      ? Response.json({ ok: false, error_code: 403, description: "Forbidden" })
      : success(b);
  expect(await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now)).toMatchObject({
    sent: 1,
    failed: 1,
  });
  now += 119_999;
  await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(2);
  now++;
  respond = success;
  expect(await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now)).toMatchObject({
    sent: 1,
    failed: 0,
  });
  expect(calls.map((x) => x.chat_id)).toEqual(["10", "20", "20"]);
});

test("429 persists a global pause, stops this run, and honors retry_after", async () => {
  await upsertSetting(
    db,
    "bot",
    JSON.stringify({ ...settingsDefaults.bot, reviewMode: "admins" }),
    T,
  );
  await incident();
  const success = respond;
  respond = () =>
    Response.json({
      ok: false,
      error_code: 429,
      description: "Too Many Requests",
      parameters: { retry_after: 3600 },
    });
  const result = await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now);
  expect(result).toMatchObject({ sent: 0, failed: 1 });
  expect(result.subrequests).toBeLessThanOrEqual(HEALTH_NOTICE_BUDGET);
  expect(calls).toHaveLength(1);
  now += 3_599_999;
  respond = success;
  await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(1);
  now++;
  expect(await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET, () => now)).toMatchObject({
    sent: 2,
    failed: 0,
  });
});

test("insufficient budget performs no work", async () => {
  await incident();
  expect(await runHealthNotices(makeApp(), HEALTH_NOTICE_BUDGET - 1, () => now)).toMatchObject({
    deferred: true,
    subrequests: 0,
  });
  expect(calls).toEqual([]);
  expect(await env.DB.prepare("SELECT count(*) n FROM health_notice_deliveries").first("n")).toBe(
    0,
  );
});

test("no recipients keeps the event available for later configuration", async () => {
  await incident();
  const app = makeApp();
  app.env.ADMIN_IDS = "";
  app.env.ADMIN_CHAT_ID = "";
  expect(await runHealthNotices(app, HEALTH_NOTICE_BUDGET, () => now)).toMatchObject({
    deferred: true,
    sent: 0,
  });
  expect(await env.DB.prepare("SELECT count(*) n FROM health_notice_events").first("n")).toBe(1);
});

test("the actual scheduled handler dispatches health notices through the existing chat", async () => {
  const h = await startHarness();
  await incident();
  const log = vi.spyOn(console, "log");
  try {
    await h.scheduled(T, "*/5 * * * *");
    const refresh = log.mock.calls.find((call) => call[0] === "refresh");
    expect(refresh).toBeDefined();
    expect(JSON.parse(String(refresh?.[1])).subrequests).toBeLessThanOrEqual(45);
  } finally {
    log.mockRestore();
  }
  const notices = h
    .calls("sendMessage")
    .filter((c) => String(c.payload.text).includes("条目身份或类型待复核"));
  expect(notices).toHaveLength(1);
  expect(String(notices[0]?.payload.chat_id)).toBe("-100500");
});
