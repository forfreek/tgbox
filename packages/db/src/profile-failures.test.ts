import { env } from "cloudflare:workers";
import { expect, test } from "vitest";
import { createDb } from "./access.ts";
import {
  listProfileFailures,
  pruneProfileFailures,
  recordProfileFailure,
} from "./profile-failures.ts";

test("profile evidence is idempotent, capped, expires on read and is physically pruned", async () => {
  const db = createDb(env.DB);
  const write = (i: number) =>
    recordProfileFailure(db, {
      checkId: String(i),
      observedAt: i,
      target: "example",
      trigger: "bot_submit",
      detail: "{}",
    });
  for (let i = 0; i < 66; i++) await write(i);
  await write(65);
  await write(0);
  const rows = await listProfileFailures(db, 100);
  expect(rows).toHaveLength(64);
  expect(rows[0]?.checkId).toBe("65");
  expect(rows.at(-1)?.checkId).toBe("2");
  const now = 7 * 86400000 + 64;
  expect(await listProfileFailures(db, now)).toHaveLength(1);
  await pruneProfileFailures(db, now);
  expect(await listProfileFailures(db, 100)).toHaveLength(1);
});
