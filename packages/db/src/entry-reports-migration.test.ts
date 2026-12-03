import { env } from "cloudflare:workers";
import { expect, test } from "vitest";

test("0029 upgrades a populated 0028 database without changing existing data", async () => {
  await env.DB.prepare("DROP TABLE entry_reports").run();
  await env.DB.prepare("DROP TABLE entry_report_subjects").run();
  await env.DB.prepare(
    "INSERT INTO site_state(key,value) VALUES ('report_migration_sentinel','keep')",
  ).run();
  const migration = env.TEST_MIGRATIONS.find((m) => m.name.includes("0029"));
  if (!migration) throw new Error("missing migration 0029");
  for (const query of migration.queries) await env.DB.prepare(query).run();
  expect(
    await env.DB.prepare(
      "SELECT value FROM site_state WHERE key='report_migration_sentinel'",
    ).first(),
  ).toEqual({ value: "keep" });
  expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_reports").first()).toEqual({ n: 0 });
  const indexes = await env.DB.prepare("PRAGMA index_list(entry_reports)").all();
  expect(indexes.results.length).toBeGreaterThanOrEqual(6);
});
