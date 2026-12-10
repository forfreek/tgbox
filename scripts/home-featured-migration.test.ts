import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

test("0037 adds nullable private provenance without changing legacy publication JSON", () => {
  const dir = path.resolve(import.meta.dirname, "../packages/db/migrations");
  const db = new DatabaseSync(":memory:");
  try {
    for (const file of readdirSync(dir)
      .filter((f) => f.endsWith(".sql") && f < "0037")
      .sort())
      db.exec(readFileSync(path.join(dir, file), "utf8"));
    db.prepare("UPDATE home_featured_control SET published_json=?,published_generation=3").run(
      '{"legacy":"keep"}',
    );
    const before = db
      .prepare("SELECT config_json,published_json,published_generation FROM home_featured_control")
      .get();
    db.exec(readFileSync(path.join(dir, "0037_home_featured_sources.sql"), "utf8"));
    assert.deepEqual(
      db
        .prepare(
          "SELECT config_json,published_json,published_generation FROM home_featured_control",
        )
        .get(),
      before,
    );
    assert.equal(
      db.prepare("SELECT published_sources_json FROM home_featured_control").get()
        ?.published_sources_json,
      null,
    );
    assert.throws(() =>
      db.prepare("UPDATE home_featured_control SET published_sources_json='invalid'").run(),
    );
  } finally {
    db.close();
  }
});

test("0035 preserves a populated 0034 database and previous application queries", () => {
  const dir = path.resolve(import.meta.dirname, "../packages/db/migrations");
  const db = new DatabaseSync(":memory:");
  try {
    for (const file of readdirSync(dir)
      .filter((f) => f.endsWith(".sql") && f < "0035")
      .sort()) {
      db.exec(readFileSync(path.join(dir, file), "utf8"));
    }
    db.prepare(
      "INSERT INTO entries(id,username,kind,category_id,title,listed_at,updated_at) VALUES(9001,'legacy_bot','bot',1,'Legacy',1,1)",
    ).run();
    db.prepare(
      "INSERT INTO settings(key,value,updated_at) VALUES('featured_sentinel','keep',1)",
    ).run();
    const tables = ["entries", "settings", "ai_summary_settings"];
    const before = tables.map((table) => db.prepare(`SELECT * FROM ${table}`).all());
    const schemaBefore = db
      .prepare("SELECT type,name,sql FROM sqlite_master ORDER BY type,name")
      .all();
    db.exec(readFileSync(path.join(dir, "0035_home_featured.sql"), "utf8"));
    assert.deepEqual(
      tables.map((table) => db.prepare(`SELECT * FROM ${table}`).all()),
      before,
    );
    for (const item of schemaBefore) {
      assert(typeof item.type === "string" && typeof item.name === "string");
      assert.deepEqual(
        db
          .prepare("SELECT type,name,sql FROM sqlite_master WHERE type=? AND name=?")
          .get(item.type, item.name),
        item,
      );
    }
    const control = db
      .prepare("SELECT config_json,revision,generation FROM home_featured_control")
      .get();
    assert.equal(JSON.parse(String(control?.config_json)).enabled, false);
    assert.equal(control?.revision, 0);
    assert.equal(control?.generation, 0);
    assert.equal(db.prepare("SELECT count(*) n FROM home_featured_pages").get()?.n, 0);
    assert.throws(() =>
      db.prepare("INSERT INTO home_featured_control(id,config_json) VALUES(2,'{}')").run(),
    );
    assert.throws(() =>
      db.prepare("UPDATE home_featured_control SET lease_token='bad',lease_until=NULL").run(),
    );
  } finally {
    db.close();
  }
});
