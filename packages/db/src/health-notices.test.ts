import { env } from "cloudflare:workers";
import { HEALTH_POLICY_VERSION, type HealthObservation } from "@tgbox/shared";
import { beforeEach, expect, test } from "vitest";
import { createDb, insertApprovedEntry, syncTaxonomy } from "./access.ts";
import { recordHealthObservation } from "./health.ts";
import {
  claimHealthNotice,
  dueHealthNotices,
  finishHealthNotice,
  prepareHealthNotices,
} from "./health-notices.ts";

const db = createDb(env.DB);
const T = Date.UTC(2026, 11, 2);
let id: number;
beforeEach(async () => {
  await env.DB.batch(
    ["health_notice_subjects", "entry_tags", "entry_stats", "entries_fts", "entries"].map((t) =>
      env.DB.prepare(`DELETE FROM ${t}`),
    ),
  );
  await syncTaxonomy(db);
  id = (
    await insertApprovedEntry(db, {
      entry: { username: "sample_bot", kind: "bot", categoryId: 1, title: "Sample", listedAt: T },
      stats: { statsWrittenAt: T },
      tagIds: [],
      now: T,
    })
  ).id;
});
const obs = (at: number, patch: Partial<HealthObservation> = {}): HealthObservation => ({
  observationId: crypto.randomUUID(),
  targetUsername: "sample_bot",
  expectedKind: "bot",
  startedAt: at,
  completedAt: at + 1,
  parserVersion: "test-v1",
  policyVersion: HEALTH_POLICY_VERSION,
  outcome: "uncertain",
  reason: "view_placeholder",
  httpStatus: 200,
  pageShape: "view",
  detectedKind: null,
  previewUnavailable: false,
  ...patch,
});
const see = (at: number, patch: Partial<HealthObservation> = {}) =>
  recordHealthObservation(db, id, obs(at, patch));
const positive = {
  outcome: "recognized",
  reason: "profile_recognized",
  pageShape: "entity",
  detectedKind: "bot",
} as const;
async function ready() {
  await see(T);
  await see(T + 1_800_000);
  await prepareHealthNotices(db, ["10", "20"]);
  return dueHealthNotices(db, ["10", "20"], T + 1_800_000);
}

test("persistent uncertainty requires two observations and 30 minutes; repeated scans deduplicate", async () => {
  await see(T);
  await prepareHealthNotices(db, ["10"]);
  expect(await dueHealthNotices(db, ["10"], T)).toEqual([]);
  await see(T + 1000);
  await prepareHealthNotices(db, ["10"]);
  expect(await dueHealthNotices(db, ["10"], T + 1000)).toEqual([]);
  await see(T + 1_800_000);
  await see(T + 1_900_000);
  await prepareHealthNotices(db, ["10"]);
  expect(await dueHealthNotices(db, ["10"], T + 1_900_000)).toHaveLength(1);
  expect(await env.DB.prepare("SELECT count(*) n FROM health_notice_events").first("n")).toBe(1);
});

test("identity mismatch immediately queues a review without changing publication", async () => {
  await see(T, {
    outcome: "identity_changed",
    reason: "kind_mismatch",
    pageShape: "entity",
    detectedKind: "channel",
  });
  await prepareHealthNotices(db, ["10"]);
  expect(await dueHealthNotices(db, ["10"], T)).toHaveLength(1);
  expect(
    await env.DB.prepare("SELECT status FROM entries WHERE id=?").bind(id).first("status"),
  ).toBe("approved");
});

test.each(["transport_error", "rate_limited", "parse_error", "http_error"] as const)(
  "%s does not create per-entry alerts",
  async (reason) => {
    await see(T, { reason });
    await see(T + 1_800_000, { reason });
    expect(await env.DB.prepare("SELECT count(*) n FROM health_notice_events").first("n")).toBe(0);
  },
);

test("delivery leases exclude concurrent workers and fence stale acknowledgements", async () => {
  const [n] = await ready();
  if (!n) throw Error("missing notice");
  const at = T + 1_800_000;
  expect(await claimHealthNotice(db, n, at, "a")).toMatchObject({ attempts: 1 });
  expect(await claimHealthNotice(db, n, at, "b")).toBeNull();
  expect(await claimHealthNotice(db, n, at + 120_001, "b")).toMatchObject({ attempts: 2 });
  await finishHealthNotice(db, n, "a", at);
  expect(
    await env.DB.prepare("SELECT status FROM health_notice_deliveries WHERE chat_id='10'").first(
      "status",
    ),
  ).toBe("pending");
  await finishHealthNotice(db, n, "b", at + 120_002);
  expect((await dueHealthNotices(db, ["10", "20"], at + 120_003)).map((x) => x.chat_id)).toEqual([
    "20",
  ]);
});

test("failure retries respect due time and successful recipients are not resent", async () => {
  const rows = await ready();
  const a = rows[0],
    b = rows[1],
    at = T + 1_800_000;
  if (!a || !b) throw Error("missing notices");
  await claimHealthNotice(db, a, at, "a");
  await finishHealthNotice(db, a, "a", at);
  await claimHealthNotice(db, b, at, "b");
  await finishHealthNotice(db, b, "b", at, { retryAt: at + 60_000, code: "telegram_429" });
  await prepareHealthNotices(db, ["10", "20"]);
  expect(await dueHealthNotices(db, ["10", "20"], at + 59_999)).toEqual([]);
  expect((await dueHealthNotices(db, ["10", "20"], at + 60_000)).map((n) => n.chat_id)).toEqual([
    b.chat_id,
  ]);
});

test("recovery only goes to recipients that received the anomaly; stale alerts are cancelled", async () => {
  const [n] = await ready(),
    at = T + 1_800_000;
  if (!n) throw Error("missing notice");
  await claimHealthNotice(db, n, at, "a");
  await finishHealthNotice(db, n, "a", at);
  await see(at + 1, positive);
  expect(await claimHealthNotice(db, n, at + 1, "stale")).toBeNull();
  await prepareHealthNotices(db, ["10", "20", "30"]);
  const rows = await dueHealthNotices(db, ["10", "20", "30"], at + 2);
  expect(rows.map((x) => [x.chat_id, x.state])).toEqual([[n.chat_id, "accessible"]]);
});

test.each(["removed", "hidden_by_admin"])(
  "%s entries cannot deliver queued notices",
  async (status) => {
    const [n] = await ready();
    if (!n) throw Error("missing notice");
    await env.DB.prepare("UPDATE entries SET status=? WHERE id=?").bind(status, id).run();
    expect(await dueHealthNotices(db, ["10"], T + 1_800_000)).toEqual([]);
    expect(await claimHealthNotice(db, n, T + 1_800_000, "a")).toBeNull();
  },
);

test("source failures are coalesced and recovery is a separate event", async () => {
  const save = (at: number, failures: number) =>
    env.DB.prepare(
      "INSERT INTO site_state(key,value) VALUES ('health_source_v1:tme_profile',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    )
      .bind(JSON.stringify({ failures, lastObservedAt: at, notBefore: failures ? at + 60_000 : 0 }))
      .run();
  await save(T, 1);
  await save(T + 300_000, 2);
  await prepareHealthNotices(db, ["10"]);
  const [n] = await dueHealthNotices(db, ["10"], T + 300_000);
  expect(n?.state).toBe("source_down");
  if (!n) throw Error("missing notice");
  await claimHealthNotice(db, n, T + 300_000, "a");
  await finishHealthNotice(db, n, "a", T + 300_000);
  await save(T + 300_001, 0);
  await prepareHealthNotices(db, ["10"]);
  expect((await dueHealthNotices(db, ["10"], T + 300_001))[0]?.state).toBe("accessible");
});

test("outbox failure rolls back the diagnostic and evidence writes", async () => {
  await env.DB.prepare(
    "CREATE TRIGGER reject_notice BEFORE INSERT ON health_notice_subjects BEGIN SELECT RAISE(ABORT,'notice unavailable'); END",
  ).run();
  try {
    await expect(see(T)).rejects.toThrow();
    expect(await env.DB.prepare("SELECT count(*) n FROM entry_health").first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT count(*) n FROM entry_health_evidence").first("n")).toBe(0);
  } finally {
    await env.DB.prepare("DROP TRIGGER reject_notice").run();
  }
});

test("severity escalation preserves recovery for recipients of the earlier anomaly", async () => {
  const [n] = await ready(),
    at = T + 1_800_000;
  if (!n) throw Error("missing notice");
  await claimHealthNotice(db, n, at, "a");
  await finishHealthNotice(db, n, "a", at);
  await see(at + 1, {
    outcome: "identity_changed",
    reason: "kind_mismatch",
    pageShape: "entity",
    detectedKind: "channel",
  });
  await prepareHealthNotices(db, ["10", "20"]);
  expect((await dueHealthNotices(db, ["10", "20"], at + 1))[0]?.state).toBe("identity_review");
  // Manual identity review clears the sticky diagnostic, followed by a positive fresh check.
  await env.DB.prepare("UPDATE entry_health SET public_state='unverified' WHERE entry_id=?")
    .bind(id)
    .run();
  await see(at + 2, positive);
  await prepareHealthNotices(db, ["10", "20"]);
  expect(
    (await dueHealthNotices(db, ["10", "20"], at + 2)).map((x) => [x.chat_id, x.state]),
  ).toEqual([[n.chat_id, "accessible"]]);
});
