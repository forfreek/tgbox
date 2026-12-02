import { env } from "cloudflare:workers";
import { expect, test } from "vitest";

test("0030 upgrades the existing feedback database without changing stored settings", async () => {
  await env.DB.prepare("DROP TABLE entry_report_attempts").run();
  await env.DB.prepare("DROP TABLE entry_report_proofs").run();
  await env.DB.prepare(
    "INSERT INTO settings(key,value,updated_at) VALUES('report_migration_sentinel','keep',123)",
  ).run();
  const migration = env.TEST_MIGRATIONS.find((m) => m.name.includes("0030"));
  if (!migration) throw new Error("missing migration 0030");
  for (const query of migration.queries) await env.DB.prepare(query).run();
  expect(
    await env.DB.prepare(
      "SELECT value FROM settings WHERE key='report_migration_sentinel'",
    ).first(),
  ).toEqual({ value: "keep" });
  expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_report_attempts").first()).toEqual({
    n: 0,
  });
  expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_report_proofs").first()).toEqual({
    n: 0,
  });
});
