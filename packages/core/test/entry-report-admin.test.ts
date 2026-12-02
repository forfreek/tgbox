import { env } from "cloudflare:workers";
import { loadEntryReportSettings, saveEntryReportSettings, submitEntryReport } from "@tgbox/core";
import {
  handleEntryReportBatch,
  insertApprovedEntry,
  listEntryReportDetails,
  listEntryReportGroups,
} from "@tgbox/db";
import { disabledEntryReportSettings } from "@tgbox/shared";
import { beforeEach, expect, test } from "vitest";
import { db, NOW, setup } from "./fake.ts";

let ctx: Awaited<ReturnType<typeof setup>>["ctx"];
let entryId: number;
const policy = {
  enabled: true,
  telegramDaily: 5,
  anonymousDaily: 2,
  ipDaily: 100,
  globalDaily: 1000,
  cooldownMs: 1000,
};
beforeEach(async () => {
  await env.DB.prepare("DELETE FROM entry_report_notices").run();
  await env.DB.prepare("DELETE FROM entry_reports").run();
  ({ ctx } = await setup());
  entryId = (
    await insertApprovedEntry(db, {
      entry: {
        username: "admin_report",
        kind: "channel",
        categoryId: 1,
        title: "<Title>",
        listedAt: NOW,
      },
      stats: { statsWrittenAt: NOW },
      tagIds: [],
      now: NOW,
    })
  ).id;
});
async function report(i: number) {
  const r = await submitEntryReport(
    ctx,
    { requestId: crypto.randomUUID(), entryId, reason: "gone", note: `<script>${i}</script>` },
    {
      policy,
      principal: { kind: "telegram", userId: 1000 + i },
      trustedIp: `192.0.2.${i % 250}`,
      identitySecret: "test-report-identity-secret-at-least32",
    },
  );
  expect(r.ok).toBe(true);
  return r.ok ? r.id : "";
}
const group = async () => {
  const row = (await listEntryReportGroups(db, "pending")).rows[0];
  if (!row) throw new Error("Expected a report group");
  return row;
};
test("group/detail DTOs contain counts and snapshots, never reporter secrets", async () => {
  await report(1);
  await report(2);
  const g = await group();
  expect(g).toMatchObject({ reports: 2, pending: 2, miniapp: 2, web: 0 });
  const d = await listEntryReportDetails(db, g.subject_key);
  expect(d.rows).toHaveLength(2);
  expect(d.rows[0]?.note).toContain("<script>");
  expect(JSON.stringify(d)).not.toMatch(/identity_key|ip_key|request_id|192\.0\.2/);
});
test("same batch has one winner, transactional audit and no publication side effects", async () => {
  await report(1);
  const g = await group();
  const input = {
    subject: g.subject_key,
    through: g.through_seq,
    status: "resolved" as const,
    actor: "tg:900",
    resolution: "checked",
    now: NOW + 1,
  };
  const results = await Promise.all([
    handleEntryReportBatch(db, input),
    handleEntryReportBatch(db, { ...input, status: "dismissed", actor: "tg:901" }),
  ]);
  expect(results.sort()).toEqual([0, 1]);
  expect(
    await env.DB.prepare(
      "SELECT count(*) n FROM audit_log WHERE action='entry_report.handle'",
    ).first(),
  ).toEqual({ n: 1 });
  expect(
    await env.DB.prepare("SELECT status FROM entries WHERE id=?").bind(entryId).first(),
  ).toEqual({ status: "approved" });
  expect(await listEntryReportGroups(db, "pending")).toMatchObject({ rows: [] });
});
test("watermark protects reports arriving after administrator opened the batch", async () => {
  await report(1);
  const g = await group();
  await report(2);
  expect(
    await handleEntryReportBatch(db, {
      subject: g.subject_key,
      through: g.through_seq,
      status: "resolved",
      actor: "tg:900",
      resolution: "checked",
      now: NOW + 1,
    }),
  ).toBe(1);
  expect((await group()).pending).toBe(1);
});
test("details pagination covers 27 rows once and actions reject empty explanations", async () => {
  for (let i = 0; i < 27; i++) await report(i);
  const g = await group(),
    first = await listEntryReportDetails(db, g.subject_key);
  expect(first.rows).toHaveLength(25);
  expect(first.next).not.toBeNull();
  const second = await listEntryReportDetails(db, g.subject_key, first.next ?? undefined);
  expect(second.rows).toHaveLength(2);
  expect(second.next).toBeNull();
  expect(new Set([...first.rows, ...second.rows].map((r) => r.id)).size).toBe(27);
  expect(
    await handleEntryReportBatch(db, {
      subject: g.subject_key,
      through: g.through_seq,
      status: "resolved",
      actor: "tg:900",
      resolution: " ",
      now: NOW,
    }),
  ).toBe(0);
});
test("settings persist independently, turnstile may be disabled without removing limits", async () => {
  const s = {
    ...disabledEntryReportSettings,
    enabled: true,
    origins: ["https://site.example"],
    limits: {
      telegramDaily: 5,
      anonymousDaily: 2,
      ipDaily: 20,
      globalDaily: 100,
      cooldownMs: 60000,
    },
    attempts: { ipPerMinute: 5, globalPerMinute: 50 },
  };
  const secrets = { identitySecret: "i".repeat(32), sessionSecret: "s".repeat(32) };
  expect(await saveEntryReportSettings(ctx, s, "tg:900", {})).toEqual({
    ok: false,
    error: "not_configured",
  });
  expect(await saveEntryReportSettings(ctx, s, "tg:900", secrets, null)).toEqual({ ok: true });
  const saved = await loadEntryReportSettings(ctx);
  expect(saved.value).toEqual(s);
  expect(
    await saveEntryReportSettings(ctx, { ...s, enabled: false }, "tg:901", secrets, null),
  ).toEqual({ ok: false, error: "conflict" });
  expect(
    await saveEntryReportSettings(ctx, { ...s, enabled: false }, "tg:900", secrets, saved.raw),
  ).toEqual({ ok: true });
  expect((await loadEntryReportSettings(ctx)).value.limits).toEqual(s.limits);
  expect(
    await env.DB.prepare(
      "SELECT count(*) n FROM audit_log WHERE target='settings:entry_report'",
    ).first(),
  ).toEqual({ n: 2 });
});
test("large batches handle at most 100 reports and leave a recoverable remainder", async () => {
  for (let i = 0; i < 103; i++) await report(i);
  const g = await group();
  expect(
    await handleEntryReportBatch(db, {
      subject: g.subject_key,
      through: g.through_seq,
      status: "resolved",
      actor: "tg:900",
      resolution: "checked",
      now: NOW,
    }),
  ).toBe(100);
  expect((await group()).pending).toBe(3);
});

test("an audit write failure rolls back both report handling and settings saving", async () => {
  await report(1);
  const g = await group();
  await env.DB.prepare(`CREATE TRIGGER test_report_audit_failure BEFORE INSERT ON audit_log
 WHEN NEW.action IN ('entry_report.handle','settings.update') BEGIN SELECT RAISE(ABORT,'test audit unavailable'); END`).run();
  try {
    await expect(
      handleEntryReportBatch(db, {
        subject: g.subject_key,
        through: g.through_seq,
        status: "resolved",
        actor: "tg:900",
        resolution: "checked",
        now: NOW,
      }),
    ).rejects.toThrow();
    expect((await group()).pending).toBe(1);
    await expect(
      saveEntryReportSettings(ctx, disabledEntryReportSettings, "tg:900", {}, null),
    ).rejects.toThrow();
    expect((await loadEntryReportSettings(ctx)).raw).toBeNull();
  } finally {
    await env.DB.prepare("DROP TRIGGER test_report_audit_failure").run();
  }
});

test("secret fields and incomplete enabling settings cannot persist", async () => {
  expect(
    await saveEntryReportSettings(
      ctx,
      { ...disabledEntryReportSettings, REPORT_TURNSTILE_SECRET: "leak" },
      "tg:900",
      {},
    ),
  ).toEqual({ ok: false, error: "invalid" });
  expect(
    await saveEntryReportSettings(
      ctx,
      { ...disabledEntryReportSettings, enabled: true },
      "tg:900",
      {},
    ),
  ).toEqual({ ok: false, error: "invalid" });
  expect((await loadEntryReportSettings(ctx)).raw).toBeNull();
});
