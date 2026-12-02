import { env } from "cloudflare:workers";
import { submitEntryReport } from "@tgbox/core";
import {
  entryReportStats,
  finishEntryReport,
  insertApprovedEntry,
  pruneEntryReports,
} from "@tgbox/db";
import { beforeEach, expect, test } from "vitest";
import { db, NOW, setup } from "./fake.ts";

let ctx: Awaited<ReturnType<typeof setup>>["ctx"];
let entryId: number;
const policy = {
  enabled: true,
  telegramDaily: 5,
  anonymousDaily: 2,
  ipDaily: 20,
  globalDaily: 100,
  cooldownMs: 60000,
};
const options = {
  policy,
  principal: { kind: "telegram" as const, userId: 42 },
  trustedIp: "192.0.2.1",
  identitySecret: "test-only-identity-secret-at-least-32-bytes",
};
beforeEach(async () => {
  await env.DB.prepare("DELETE FROM entry_reports").run();
  ({ ctx } = await setup());
  entryId = (
    await insertApprovedEntry(db, {
      entry: {
        username: "report_target",
        kind: "channel",
        categoryId: 1,
        title: "Target",
        listedAt: NOW,
      },
      stats: { statsWrittenAt: NOW },
      tagIds: [],
      now: NOW,
    })
  ).id;
});
const input = () => ({
  requestId: crypto.randomUUID(),
  entryId,
  reason: "gone",
  note: "<b>plain text</b>",
});
const count = async () =>
  (await env.DB.prepare("SELECT count(*) AS n FROM entry_reports").first<{ n: number }>())?.n;

test("saves snapshot and hashed identities without dispatch or fetch", async () => {
  ctx.fetch = async () => {
    throw new Error("unexpected network");
  };
  expect(await submitEntryReport(ctx, input(), options)).toMatchObject({
    ok: true,
    duplicate: false,
  });
  const row = await env.DB.prepare("SELECT * FROM entry_reports").first();
  expect(row).toMatchObject({
    username: "report_target",
    title: "Target",
    status: "pending",
    note: "<b>plain text</b>",
  });
  expect(row?.identity_key).toMatch(/^[a-f0-9]{64}$/);
  expect(JSON.stringify(row)).not.toContain(options.trustedIp);
  expect(await env.DB.prepare("SELECT count(*) AS n FROM audit_log").first()).toMatchObject({
    n: 0,
  });
});
test("idempotent parallel requests produce exactly one report", async () => {
  const request = input();
  const results = await Promise.all(
    Array.from({ length: 8 }, () => submitEntryReport(ctx, request, options)),
  );
  expect(results.every((r) => r.ok)).toBe(true);
  expect(results.filter((r) => r.ok && !r.duplicate)).toHaveLength(1);
  expect(new Set(results.map((r) => r.ok && r.id)).size).toBe(1);
  expect(await count()).toBe(1);
  expect(await submitEntryReport(ctx, { ...request, note: "changed" }, options)).toMatchObject({
    error: "request_conflict",
  });
});
test("different request IDs cannot bypass the per-entry 24h guard", async () => {
  const results = await Promise.all(
    Array.from({ length: 8 }, () => submitEntryReport(ctx, input(), options)),
  );
  expect(results.filter((r) => r.ok)).toHaveLength(1);
  expect(await count()).toBe(1);
});
test("global quota is atomic across different identities", async () => {
  const results = await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      submitEntryReport(ctx, input(), {
        ...options,
        principal: { kind: "telegram", userId: 100 + i },
        policy: { ...policy, globalDaily: 2 },
      }),
    ),
  );
  expect(results.filter((r) => r.ok)).toHaveLength(2);
});
test("IP limit applies across identities", async () => {
  const results = await Promise.all(
    Array.from({ length: 5 }, (_, i) =>
      submitEntryReport(ctx, input(), {
        ...options,
        principal: { kind: "telegram", userId: 100 + i },
        policy: { ...policy, ipDaily: 1 },
      }),
    ),
  );
  expect(results.filter((r) => r.ok)).toHaveLength(1);
});
test("rolling window permits submission at exactly 24h", async () => {
  expect((await submitEntryReport(ctx, input(), options)).ok).toBe(true);
  ctx.now = () => NOW + 86400000 - 1;
  expect((await submitEntryReport(ctx, input(), options)).ok).toBe(false);
  ctx.now = () => NOW + 86400000;
  expect((await submitEntryReport(ctx, input(), options)).ok).toBe(true);
});
test("cooldown and identity quota cover different entries", async () => {
  await submitEntryReport(ctx, input(), options);
  const second = (
    await insertApprovedEntry(db, {
      entry: {
        username: "second_target",
        kind: "bot",
        categoryId: 1,
        title: "Second",
        listedAt: NOW,
      },
      stats: { statsWrittenAt: NOW },
      tagIds: [],
      now: NOW,
    })
  ).id;
  expect((await submitEntryReport(ctx, { ...input(), entryId: second }, options)).ok).toBe(false);
  ctx.now = () => NOW + 60000;
  expect(
    (
      await submitEntryReport(
        ctx,
        { ...input(), entryId: second },
        { ...options, policy: { ...policy, telegramDaily: 1 } },
      )
    ).ok,
  ).toBe(false);
  expect((await submitEntryReport(ctx, { ...input(), entryId: second }, options)).ok).toBe(true);
});
test.each(["missing", "hidden", "blacklisted"])("rejects %s without writes", async (mode) => {
  if (mode === "missing") entryId = 999999;
  if (mode === "hidden")
    await env.DB.prepare("UPDATE entries SET status='hidden' WHERE id=?").bind(entryId).run();
  if (mode === "blacklisted")
    await env.DB.prepare(
      "INSERT INTO blacklist(type,value,reason,created_at) VALUES ('user','42','test',?)",
    )
      .bind(NOW)
      .run();
  expect(await submitEntryReport(ctx, input(), options)).toMatchObject({ ok: false });
  expect(await count()).toBe(0);
});
test("closed or malformed requests do not write", async () => {
  expect(
    await submitEntryReport(ctx, input(), { ...options, policy: { ...policy, enabled: false } }),
  ).toMatchObject({ error: "closed" });
  for (const request of [
    { ...input(), note: "x".repeat(501) },
    { ...input(), reason: "unknown" },
    { ...input(), entryId: "https://example.com" },
    { ...input(), extra: "identity" },
  ]) {
    expect(await submitEntryReport(ctx, request, options)).toMatchObject({ error: "invalid" });
  }
  expect(
    await submitEntryReport(ctx, input(), { ...options, identitySecret: "short" }),
  ).toMatchObject({ error: "invalid" });
  expect(await count()).toBe(0);
});
test("anonymous session is validated and separated from Telegram identity", async () => {
  expect(
    await submitEntryReport(ctx, input(), {
      ...options,
      principal: { kind: "anonymous", sessionId: "short" },
    }),
  ).toMatchObject({ error: "invalid" });
  expect(
    (
      await submitEntryReport(ctx, input(), {
        ...options,
        principal: { kind: "anonymous", sessionId: "a".repeat(32) },
      })
    ).ok,
  ).toBe(true);
  expect((await submitEntryReport(ctx, input(), options)).ok).toBe(true);
  expect(await entryReportStats(db, entryId)).toMatchObject([{ status: "pending", reports: 2 }]);
});
test("resolution is compare-and-set and deletion retains the snapshot", async () => {
  const result = await submitEntryReport(ctx, input(), options);
  if (!result.ok) throw new Error("expected report");
  const action = {
    id: result.id,
    status: "resolved" as const,
    actor: "email:admin@example.com",
    resolution: "checked",
    now: NOW + 1,
  };
  const results = await Promise.all([
    finishEntryReport(db, action),
    finishEntryReport(db, { ...action, status: "dismissed" }),
  ]);
  expect(results.filter(Boolean)).toHaveLength(1);
  expect(await finishEntryReport(db, { ...action, actor: "" })).toBe(false);
  await env.DB.prepare("DELETE FROM entries WHERE id=?").bind(entryId).run();
  expect(
    await env.DB.prepare("SELECT username,title FROM entry_reports WHERE id=?")
      .bind(result.id)
      .first(),
  ).toMatchObject({ username: "report_target", title: "Target" });
});
test("bounded retention prunes old records without touching entry publication", async () => {
  await submitEntryReport(ctx, input(), options);
  await pruneEntryReports(db, NOW + 31 * 86400000);
  expect(await count()).toBe(0);
  expect(
    await env.DB.prepare("SELECT status FROM entries WHERE id=?").bind(entryId).first(),
  ).toMatchObject({ status: "approved" });
});
test("quota query plans use identity, IP and time indexes", async () => {
  for (const [where, index] of [
    ["identity_key='x' AND created_at>0", "entry_reports_identity_time"],
    ["ip_key='x' AND created_at>0", "entry_reports_ip_time"],
    ["created_at>0", "entry_reports_time"],
  ]) {
    const rows = await env.DB.prepare(
      `EXPLAIN QUERY PLAN SELECT count(*) FROM entry_reports WHERE ${where}`,
    ).all();
    expect(JSON.stringify(rows.results)).toContain(index);
  }
});

test("reused numeric entry ID never inherits archived feedback", async () => {
  await submitEntryReport(ctx, input(), options);
  await env.DB.prepare("DELETE FROM entries WHERE id=?").bind(entryId).run();
  await env.DB.prepare(`INSERT INTO entries(id,username,kind,category_id,title,listed_at,updated_at)
 VALUES (?,'replacement','bot',1,'Replacement',?,?)`)
    .bind(entryId, NOW, NOW)
    .run();
  expect(await entryReportStats(db, entryId)).toEqual([]);
  ctx.now = () => NOW + 60000;
  expect((await submitEntryReport(ctx, input(), options)).ok).toBe(true);
  expect(await entryReportStats(db, entryId)).toMatchObject([{ reports: 1 }]);
  expect(await count()).toBe(2);
});

test("anonymous daily quota is independent of Telegram quota", async () => {
  const anonymous = {
    ...options,
    principal: { kind: "anonymous" as const, sessionId: "b".repeat(32) },
    policy: { ...policy, anonymousDaily: 1 },
  };
  await submitEntryReport(ctx, input(), anonymous);
  const second = (
    await insertApprovedEntry(db, {
      entry: {
        username: "another_target",
        kind: "bot",
        categoryId: 1,
        title: "Another",
        listedAt: NOW,
      },
      stats: { statsWrittenAt: NOW },
      tagIds: [],
      now: NOW,
    })
  ).id;
  ctx.now = () => NOW + 60000;
  expect((await submitEntryReport(ctx, { ...input(), entryId: second }, anonymous)).ok).toBe(false);
  expect((await submitEntryReport(ctx, { ...input(), entryId: second }, options)).ok).toBe(true);
});
