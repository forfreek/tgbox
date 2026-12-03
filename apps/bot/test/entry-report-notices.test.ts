import { env } from "cloudflare:workers";
import { submitEntryReport } from "@tgbox/core";
import {
  createDb,
  getEntryReportNotice,
  handleEntryReportBatch,
  insertApprovedEntry,
  syncTaxonomy,
  upsertSetting,
} from "@tgbox/db";
import { settingsDefaults } from "@tgbox/shared";
import { beforeEach, expect, test } from "vitest";
import { createApp } from "../src/bot/index.ts";
import { REPORT_NOTICE_BUDGET, runEntryReportNotices } from "../src/entry-report-notices.ts";
import { ADMIN, ADMIN_CHAT_ID, startHarness } from "./bot/harness.ts";

const db = createDb(env.DB),
  T = Date.UTC(2026, 11, 2);
let now = T,
  entryId: number;
let calls: Record<string, unknown>[] = [];
let respond: (b: Record<string, unknown>) => Response;
const app = () =>
  createApp(
    Object.assign({}, env, {
      ADMIN_IDS: "10,20,30",
      ADMIN_CHAT_ID: String(ADMIN_CHAT_ID),
      ADMIN_URL: "https://admin.example",
    }),
    {
      now: () => now,
      fetch: async (_input, init) => {
        const b = JSON.parse(String(init?.body));
        calls.push(b);
        return respond(b);
      },
    },
  );
beforeEach(async () => {
  await env.DB.batch(
    [
      "entry_report_notices",
      "entry_reports",
      "audit_log",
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
  entryId = (
    await insertApprovedEntry(db, {
      entry: {
        username: "notice_report",
        kind: "channel",
        title: "<plain title>",
        categoryId: 1,
        listedAt: T,
      },
      stats: { statsWrittenAt: T },
      tagIds: [],
      now: T,
    })
  ).id;
});
async function report(i: number) {
  const a = app();
  expect(
    await submitEntryReport(
      a.core,
      { requestId: crypto.randomUUID(), entryId, reason: "gone", note: "private note" },
      {
        policy: {
          enabled: true,
          telegramDaily: 5,
          anonymousDaily: 2,
          ipDaily: 100,
          globalDaily: 1000,
          cooldownMs: 1000,
        },
        principal: { kind: "telegram", userId: 1000 + i },
        trustedIp: `192.0.2.${i}`,
        identitySecret: "test-identity-secret-at-least-32-characters",
      },
    ),
  ).toMatchObject({ ok: true });
}
const notice = () =>
  env.DB.prepare("SELECT * FROM entry_report_notices LIMIT 1").first<{
    token: string;
    status: string;
    subject_key: string;
    through_seq: number;
    attempts: number;
  }>();
const callback = () =>
  String(
    (calls[0]?.reply_markup as { inline_keyboard: { callback_data: string }[][] } | undefined)
      ?.inline_keyboard[0]?.[0]?.callback_data,
  );
test("reports persist without sends; one tick coalesces and replay does not send again", async () => {
  await report(1);
  await report(2);
  expect(calls).toHaveLength(0);
  const first = await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(first.sent).toBe(1);
  expect(first.subrequests).toBeLessThanOrEqual(REPORT_NOTICE_BUDGET);
  expect(String(calls[0]?.text)).toContain("累计 2 次");
  expect(JSON.stringify(calls)).not.toContain("private note");
  expect(callback()).toMatch(/^er:r:/);
  expect(callback().length).toBeLessThanOrEqual(64);
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(1);
  await report(3);
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(1);
  now += 3_600_001;
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(2);
});
test("parallel dispatchers claim one recipient only once", async () => {
  await report(1);
  await Promise.all([
    runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now),
    runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now),
  ]);
  expect(calls).toHaveLength(1);
});
test("explicit 429 retries after delay at most three times", async () => {
  await report(1);
  respond = () =>
    Response.json(
      {
        ok: false,
        error_code: 429,
        description: "Too Many Requests",
        parameters: { retry_after: 120 },
      },
      { status: 429 },
    );
  for (let i = 0; i < 3; i++) {
    await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
    now += 120001;
  }
  expect(calls).toHaveLength(3);
  expect(await notice()).toMatchObject({ status: "failed", attempts: 3 });
  now += 86400000;
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(3);
});
test("ambiguous transport result never automatically repeats a possibly delivered message", async () => {
  await report(1);
  respond = () => {
    throw new Error("connection lost");
  };
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(await notice()).toMatchObject({ status: "uncertain" });
  now += 86400000;
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(1);
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_reports").first()).toEqual({ n: 1 });
});
test("new incident may notify after an uncertain old batch was handled manually", async () => {
  await report(1);
  respond = () => {
    throw new Error("connection lost");
  };
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  const n = await notice();
  if (!n) throw new Error("Expected a durable notice");
  await handleEntryReportBatch(db, {
    subject: n.subject_key,
    through: n.through_seq,
    status: "resolved",
    actor: "tg:900",
    resolution: "checked",
    now,
  });
  await report(2);
  now += 3_600_001;
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(calls).toHaveLength(2);
});
test("private admin copies rotate within the same nine-subrequest allowance", async () => {
  await upsertSetting(
    db,
    "bot",
    JSON.stringify({ ...settingsDefaults.bot, reviewMode: "admins" }),
    now,
  );
  await report(1);
  const first = await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(first.sent).toBe(2);
  expect(first.subrequests).toBe(9);
  now += 300000;
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => now);
  expect(new Set(calls.map((c) => c.chat_id)).size).toBe(3);
  expect(calls).toHaveLength(3);
});

test("insufficient budget performs no queries or sends", async () => {
  await report(1);
  expect(await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET - 1, () => now)).toEqual({
    subrequests: 0,
    sent: 0,
    failed: 0,
  });
  expect(calls).toHaveLength(0);
});
test("bot feedback callbacks authorize administrators, bind recipient, expire and audit once", async () => {
  const h = await startHarness(); // Reset common fixtures before arranging our reports.
  entryId = (
    await insertApprovedEntry(db, {
      entry: {
        username: "callback_report",
        kind: "channel",
        title: "Callback",
        categoryId: 1,
        listedAt: T,
      },
      stats: { statsWrittenAt: T },
      tagIds: [],
      now: T,
    })
  ).id;
  await report(1);
  await runEntryReportNotices(app(), REPORT_NOTICE_BUDGET, () => Date.now());
  const data = callback();
  const msg = {
    message_id: 77,
    date: 0,
    chat: { id: ADMIN_CHAT_ID, type: "supergroup" as const, title: "Admins" },
    text: "Report",
  };
  await h.callback({ id: 44, is_bot: false, first_name: "Other" }, data, msg);
  expect(h.calls("answerCallbackQuery").at(-1)?.payload.text).toBe("无权限");
  await h.callback(ADMIN, data, { ...msg, chat: { ...msg.chat, id: -123 } });
  expect(h.calls("answerCallbackQuery").at(-1)?.payload.text).toContain("失效");
  await h.callback(ADMIN, data, msg);
  await h.callback(ADMIN, data, msg);
  expect(
    await env.DB.prepare(
      "SELECT count(*) n FROM audit_log WHERE action='entry_report.handle'",
    ).first(),
  ).toEqual({ n: 1 });
  expect(h.calls("answerCallbackQuery").at(-1)?.payload.text).toBe("本批已处理");
  expect(await getEntryReportNotice(db, data.slice(5), Date.now() + 8 * 86400000)).toBeNull();
  expect(h.dispatches).toHaveLength(0);
});
