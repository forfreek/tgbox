import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

test("notice migration seeds current anomalies without inventing repeated checks or changing entries", () => {
  const db = new DatabaseSync(":memory:");
  const dir = path.resolve(import.meta.dirname, "../packages/db/migrations");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    for (const file of readdirSync(dir)
      .filter((f) => f.endsWith(".sql") && f < "0028")
      .sort())
      db.exec(readFileSync(path.join(dir, file), "utf8"));
    const entry = db.prepare(
      "INSERT INTO entries(id,username,kind,category_id,title,listed_at,status,updated_at) VALUES(?,?,'bot',1,'Sample',1,?,1)",
    );
    const health = db.prepare(
      "INSERT INTO entry_health(entry_id,binding_username,binding_kind,public_state,reason,observation_id,observed_at) VALUES(?,?,'bot',?,?,?,1000)",
    );
    for (const [id, state, reason, status] of [
      [1, "uncertain", "view_placeholder", "approved"],
      [2, "identity_review", "kind_mismatch", "approved"],
      [3, "identity_review", "kind_mismatch", "removed"],
      [4, "uncertain", "transport_error", "approved"],
    ] as const) {
      entry.run(id, `sample_${id}`, status);
      health.run(id, `sample_${id}`, state, reason, `observation_${id}`);
    }
    const before = db.prepare("SELECT * FROM entries ORDER BY id").all();
    db.exec(readFileSync(path.join(dir, "0028_health_notices.sql"), "utf8"));
    assert.equal(db.prepare("SELECT count(*) n FROM health_notice_subjects").get()?.n, 2);
    assert.equal(db.prepare("SELECT count(*) n FROM health_notice_events").get()?.n, 1);
    assert.equal(
      db.prepare("SELECT observations FROM health_notice_subjects WHERE entry_id=1").get()
        ?.observations,
      1,
    );
    db.prepare(
      "UPDATE entry_health SET observed_at=1801000,observation_id='fresh' WHERE entry_id=1",
    ).run();
    assert.equal(db.prepare("SELECT count(*) n FROM health_notice_events").get()?.n, 2);
    assert.deepEqual(db.prepare("SELECT * FROM entries ORDER BY id").all(), before);
    db.prepare("DELETE FROM entries WHERE id=1").run();
    assert.equal(
      db.prepare("SELECT count(*) n FROM health_notice_subjects WHERE entry_id=1").get()?.n,
      0,
    );
  } finally {
    db.close();
  }
});
