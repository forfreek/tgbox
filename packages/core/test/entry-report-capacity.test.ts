import { env } from "cloudflare:workers";
import { submitEntryReport } from "@tgbox/core";
import {
  claimEntryReportNotice,
  createDb,
  insertApprovedEntry,
  listEntryReportGroups,
  maintainEntryReports,
} from "@tgbox/db";
import { expect, test } from "vitest";
import { NOW, setup } from "./fake.ts";

test("isolated feedback SQL and wall-time samples; retention is bounded and preserves delivery barriers", async () => {
  const { ctx } = await setup();
  const entry = (
    await insertApprovedEntry(ctx.db, {
      entry: {
        username: "capacity_report",
        title: "Fixture",
        kind: "channel",
        categoryId: 1,
        listedAt: NOW,
      },
      stats: { statsWrittenAt: NOW },
      tagIds: [],
      now: NOW,
    })
  ).id;
  const metrics: { read: number; written: number }[] = [];
  const originals = new WeakMap<object, D1PreparedStatement>();
  const record = (r: D1Result) => {
    metrics.push({ read: r.meta.rows_read, written: r.meta.rows_written });
    return r;
  };
  const wrap = (stmt: D1PreparedStatement): D1PreparedStatement => {
    const proxy = new Proxy(stmt, {
      get: (t, key) => {
        if (key === "bind") return (...args: unknown[]) => wrap(t.bind(...args));
        if (key === "first")
          return async (column?: string) => {
            const r = record(await t.all<Record<string, unknown>>());
            const row = r.results[0] as Record<string, unknown> | undefined;
            return row ? (column ? row[column] : row) : null;
          };
        if (key === "run" || key === "all") return async () => record(await t[key]());
        const value = Reflect.get(t, key);
        return typeof value === "function" ? value.bind(t) : value;
      },
    });
    originals.set(proxy, stmt);
    return proxy;
  };
  const client = new Proxy(env.DB, {
    get: (t, key) => {
      if (key === "prepare") return (sql: string) => wrap(t.prepare(sql));
      if (key === "batch")
        return async (statements: D1PreparedStatement[]) => {
          const r = await t.batch(statements.map((s) => originals.get(s) ?? s));
          r.forEach(record);
          return r;
        };
      const value = Reflect.get(t, key);
      return typeof value === "function" ? value.bind(t) : value;
    },
  });
  ctx.db = createDb(client);
  const results = [];
  const quantile = (xs: number[], p: number) =>
    [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * p) - 1] ?? 0;
  for (const size of [100, 1000, 10000]) {
    await env.DB.prepare("DELETE FROM entry_report_notices").run();
    await env.DB.prepare("DELETE FROM entry_reports").run();
    await env.DB.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?)
    INSERT INTO entry_reports(id,request_id,entry_id,subject_key,username,title,kind,reason,note,source,identity_kind,identity_key,ip_key,created_at)
    SELECT 'seed-'||i,'req-'||i,?,'fixture-subject','capacity_report','Fixture','channel','gone','','web','anonymous','seed-'||i,'seed-ip',? FROM n`)
      .bind(size, entry, NOW - 2 * 86400000)
      .run();
    const samples = [];
    for (let i = 0; i < 20; i++) {
      metrics.length = 0;
      const start = performance.now();
      const input = {
        requestId: crypto.randomUUID(),
        entryId: entry,
        reason: "gone",
        note: "fixture",
      };
      const options = {
        policy: {
          enabled: true,
          telegramDaily: 5,
          anonymousDaily: 2,
          ipDaily: 1000,
          globalDaily: 1000,
          cooldownMs: 1000,
        },
        principal: { kind: "telegram" as const, userId: 10000 + i },
        trustedIp: `192.0.2.${i}`,
        identitySecret: "capacity-test-secret-at-least32-bytes",
      };
      expect(await submitEntryReport(ctx, input, options)).toMatchObject({
        ok: true,
        duplicate: false,
      });
      samples.push({
        wall: performance.now() - start,
        queries: metrics.length,
        read: metrics.reduce((a, r) => a + r.read, 0),
        written: metrics.reduce((a, r) => a + r.written, 0),
      });
      expect(await submitEntryReport(ctx, input, options)).toMatchObject({
        ok: true,
        duplicate: true,
      });
      expect(
        await submitEntryReport(ctx, { ...input, requestId: crypto.randomUUID() }, options),
      ).toMatchObject({ ok: false });
    }
    metrics.length = 0;
    await claimEntryReportNotice(ctx.db, "-100", NOW);
    const notice = [...metrics];
    metrics.length = 0;
    await listEntryReportGroups(ctx.db, "pending");
    const admin = [...metrics];
    expect(notice.reduce((sum, r) => sum + r.read, 0)).toBeLessThan(20);
    expect(admin.reduce((sum, r) => sum + r.read, 0)).toBeLessThan(20);
    const wall = samples.map((s) => s.wall);
    results.push({
      retained: size,
      samples: 20,
      wallMs: { p50: quantile(wall, 0.5), p95: quantile(wall, 0.95), p99: quantile(wall, 0.99) },
      accepted: samples[0],
      notice,
      admin,
      cpuMs: null,
    });
  }
  // More than a batch of expired attempts and proofs; recent rows survive.
  await env.DB.prepare(
    `WITH RECURSIVE n(i) AS(SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<1005) INSERT INTO entry_report_attempts SELECT 'expired-'||i,'ip',? FROM n`,
  )
    .bind(NOW - 600000)
    .run();
  await env.DB.prepare("INSERT INTO entry_report_attempts VALUES('recent','ip',?)").bind(NOW).run();
  await env.DB.prepare(`WITH RECURSIVE n(i) AS(SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<1005)
   INSERT INTO entry_report_proofs SELECT 'proof-'||i,? FROM n`)
    .bind(NOW - 900000)
    .run();
  await env.DB.prepare(
    "UPDATE entry_reports SET created_at=? WHERE id IN (SELECT id FROM entry_reports WHERE id LIKE 'seed-%' LIMIT 1005)",
  )
    .bind(NOW - 31 * 86400000)
    .run();
  await env.DB.prepare("UPDATE entry_report_notices SET updated_at=?")
    .bind(NOW - 31 * 86400000)
    .run();
  await env.DB.prepare(
    "INSERT INTO entry_report_notices VALUES('orphan','-100','orphan-token',1,'uncertain',1,0,?)",
  )
    .bind(NOW - 31 * 86400000)
    .run();
  await maintainEntryReports(ctx.db, NOW);
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_report_attempts").first()).toEqual({
    n: 6,
  });
  await maintainEntryReports(ctx.db, NOW);
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_report_attempts").first()).toEqual({
    n: 1,
  });
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_report_notices").first()).toEqual({
    n: 1,
  });
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_report_proofs").first()).toEqual({
    n: 0,
  });
  const remaining = await env.DB.prepare("SELECT count(*) n FROM entry_reports").first<{
    n: number;
  }>();
  expect(await env.DB.prepare("SELECT count(*) n FROM entry_report_events").first()).toEqual(
    remaining,
  );
  expect(await env.DB.prepare("SELECT sum(reports) n FROM entry_report_totals").first()).toEqual(
    remaining,
  );
  console.log("ENTRY_REPORT_CAPACITY", JSON.stringify(results));
}, 60000);
