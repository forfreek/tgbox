import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
import { access, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  optionalSummaryExport,
  readManualIntroGates,
  verifyManualIntroGates,
} from "./summary-export.ts";

const gate = {
  entry_id: 1,
  username: "test_bot",
  kind: "bot",
  fingerprint: `sha256:${"f".repeat(64)}`,
  edit_version: 1,
  disposition: "locked",
} as const;
const response = (results: unknown[]) => JSON.stringify([{ success: true, results }]);
test("read-only gate export uses keyset pages, checks ordering and rejects unexpected private fields", () => {
  let calls = 0;
  const rows = readManualIntroGates((sql) => {
    assert.match(sql, /^SELECT /);
    assert.match(sql, new RegExp(`p.entry_id>${calls * 1000} ORDER BY p.entry_id LIMIT 1000$`));
    return response(
      calls++ === 0
        ? Array.from({ length: 1000 }, (_, i) => ({ ...gate, entry_id: i + 1 }))
        : [{ ...gate, entry_id: 1001 }],
    );
  });
  assert.equal(rows.length, 1001);
  assert.equal(calls, 2);
  assert.throws(() => readManualIntroGates(() => response([gate, gate])));
  assert.throws(() => readManualIntroGates(() => response([{ ...gate, actor: "private" }])));
  assert.throws(() => readManualIntroGates(() => '[{"success":false,"results":[]}]'));
  assert.throws(() => readManualIntroGates(() => "invalid"));
});

test("final check rejects withdrawal, relocking, same-source re-publication and binding or policy changes", () => {
  verifyManualIntroGates([gate], [{ ...gate }]);
  assert.throws(() => verifyManualIntroGates([gate], []));
  for (const changed of [
    { edit_version: 2 },
    { username: "new" },
    { kind: "channel" as const },
    { disposition: "identity" as const },
    { disposition: "unlocked" as const },
  ]) {
    assert.throws(() => verifyManualIntroGates([gate], [{ ...gate, ...changed }]));
  }
});

test("an unusable optional output path also falls back when cleanup fails", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "summary-export-directory-"));
  let called = false;
  assert.equal(
    await optionalSummaryExport(directory, () => {
      called = true;
    }),
    "",
  );
  assert.equal(called, false);
  await access(directory);
});

test("optional export discards partial output on failure and removes stale files", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "summary-export-")), "optional.sql");
  await writeFile(file, "stale");
  assert.equal(
    await optionalSummaryExport(file, (p) => {
      writeFileSync(p, "partial");
      throw new Error("missing table");
    }),
    "",
  );
  await assert.rejects(access(file));
  assert.equal(
    await optionalSummaryExport(file, (p) =>
      writeFileSync(p, "CREATE TABLE ai_summary_public(entry_id INTEGER);"),
    ),
    "CREATE TABLE ai_summary_public(entry_id INTEGER);",
  );
  await assert.rejects(access(file));
});
