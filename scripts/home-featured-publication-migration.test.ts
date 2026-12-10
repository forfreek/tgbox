import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

test("0036 preserves legacy feature state and leaves old manifest cards ineligible", () => {
  const db = new DatabaseSync(":memory:");
  const dir = path.resolve(import.meta.dirname, "../packages/db/migrations");
  try {
    for (const file of readdirSync(dir)
      .filter((f) => f.endsWith(".sql") && f < "0036")
      .sort()) {
      db.exec(readFileSync(path.join(dir, file), "utf8"));
    }
    db.prepare(
      "INSERT INTO settings(key,value,updated_at) VALUES('featured_0036_sentinel','keep',1)",
    ).run();
    db.prepare("INSERT INTO home_featured_deployments VALUES('old','abc',1,1,2)").run();
    db.prepare("INSERT INTO home_featured_pages VALUES('old','en',1,'old_bot','bot')").run();
    const before = db.prepare("SELECT * FROM home_featured_control").get();
    assert(before);
    const oldSchema = db
      .prepare(
        "SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'home_featured_%' ORDER BY type,name",
      )
      .all();
    db.exec(readFileSync(path.join(dir, "0036_home_featured_publication.sql"), "utf8"));
    const after = db.prepare("SELECT * FROM home_featured_control").get();
    assert(after);
    for (const key of Object.keys(before)) assert.deepEqual(after[key], before[key]);
    assert.deepEqual(
      db
        .prepare(
          "SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'home_featured_%' ORDER BY type,name",
        )
        .all(),
      oldSchema,
    );
    assert.equal(
      db.prepare("SELECT value FROM settings WHERE key='featured_0036_sentinel'").get()?.value,
      "keep",
    );
    assert.equal(db.prepare("SELECT card_json FROM home_featured_pages").get()?.card_json, null);
    assert.equal(after.cycle_seed, null);
    assert.deepEqual(JSON.parse(String(after.previous_cycle_json)), {
      zh: [],
      "zh-hant": [],
      en: [],
    });
  } finally {
    db.close();
  }
});
