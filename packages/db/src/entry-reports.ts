import type { EntryReportInput, EntryReportPolicy, EntryReportResult } from "@tgbox/shared";
import type { Db } from "./access.ts";

export type ReportIdentity = {
  kind: "telegram" | "anonymous";
  key: string;
  ipKey: string;
  /** Transient verified identity, only used to check the existing blacklist. */
  telegramId: string;
};
const DAY = 86400000;

/** One INSERT ... SELECT owns every acceptance guard: parallel callers cannot overspend. */
export async function insertEntryReport(
  db: Db,
  input: EntryReportInput,
  identity: ReportIdentity,
  policy: EntryReportPolicy,
  now: number,
  settingsValue?: string,
): Promise<EntryReportResult> {
  if (!policy.enabled) return { ok: false, error: "closed" };
  const id = crypto.randomUUID();
  const subject = db.$client
    .prepare(`INSERT INTO entry_report_subjects(entry_id,subject_key)
 SELECT id,? FROM entries WHERE id=? AND status='approved'
 AND NOT EXISTS(SELECT 1 FROM blacklist WHERE type='user' AND value=?)
 ON CONFLICT(entry_id) DO NOTHING`)
    .bind(crypto.randomUUID(), input.entryId, identity.telegramId);
  const insert = db.$client
    .prepare(`INSERT INTO entry_reports
 (id,request_id,entry_id,subject_key,username,title,kind,reason,note,source,identity_kind,identity_key,ip_key,created_at)
 SELECT ?,?,e.id,s.subject_key,e.username,e.title,e.kind,?,?,?,?,?,?,? FROM entries e
 JOIN entry_report_subjects s ON s.entry_id=e.id
 WHERE e.id=? AND e.status='approved'
 AND (? IS NULL OR e.username=?)
 AND (? IS NULL OR EXISTS(SELECT 1 FROM settings WHERE key='entry_report' AND value=?))
 AND NOT EXISTS(SELECT 1 FROM blacklist WHERE type='user' AND value=?)
 AND NOT EXISTS(SELECT 1 FROM entry_reports WHERE identity_key=? AND request_id=?)
 AND NOT EXISTS(SELECT 1 FROM entry_reports WHERE identity_key=? AND subject_key=s.subject_key AND created_at>?)
 AND NOT EXISTS(SELECT 1 FROM entry_reports WHERE identity_key=? AND created_at>?)
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE identity_key=? AND created_at>? LIMIT ?))<?
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE ip_key=? AND created_at>? LIMIT ?))<?
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE created_at>? LIMIT ?))<?
 RETURNING id`)
    .bind(
      id,
      input.requestId,
      input.reason,
      input.note,
      identity.kind === "telegram" ? "miniapp" : "web",
      identity.kind,
      identity.key,
      identity.ipKey,
      now,
      input.entryId,
      input.expectedUsername ?? null,
      input.expectedUsername ?? null,
      settingsValue ?? null,
      settingsValue ?? null,
      identity.telegramId,
      identity.key,
      input.requestId,
      identity.key,
      now - DAY,
      identity.key,
      now - policy.cooldownMs,
      identity.key,
      now - DAY,
      identity.kind === "telegram" ? policy.telegramDaily : policy.anonymousDaily,
      identity.kind === "telegram" ? policy.telegramDaily : policy.anonymousDaily,
      identity.ipKey,
      now - DAY,
      policy.ipDaily,
      policy.ipDaily,
      now - DAY,
      policy.globalDaily,
      policy.globalDaily,
    );
  const results = await db.$client.batch([subject, insert]);
  const row = results[1]?.results[0] as { id: string } | undefined;
  if (row) return { ok: true, id: row.id, duplicate: false };
  // Idempotent retries return the original report only for an identical logical request.
  const old = await db.$client
    .prepare(`SELECT id,entry_id,reason,note,username FROM entry_reports
 WHERE identity_key=? AND request_id=?
 AND NOT EXISTS(SELECT 1 FROM blacklist WHERE type='user' AND value=?)`)
    .bind(identity.key, input.requestId, identity.telegramId)
    .first<{ id: string; entry_id: number; reason: string; note: string; username: string }>();
  if (old)
    return old.entry_id === input.entryId &&
      old.reason === input.reason &&
      old.note === input.note &&
      (!input.expectedUsername || old.username === input.expectedUsername)
      ? { ok: true, id: old.id, duplicate: true }
      : { ok: false, error: "request_conflict" };
  return { ok: false, error: "unavailable_or_limited" };
}

/** Internal repository operation: adapters must authenticate an administrator before calling. */
export async function finishEntryReport(
  db: Db,
  input: {
    id: string;
    status: "resolved" | "dismissed";
    actor: string;
    resolution: string;
    now: number;
  },
) {
  if (
    !input.actor.trim() ||
    !input.resolution.trim() ||
    input.resolution.length > 500 ||
    !["resolved", "dismissed"].includes(input.status)
  )
    return false;
  const row = await db.$client
    .prepare(`UPDATE entry_reports
 SET status=?,handled_by=?,handled_at=?,resolution=? WHERE id=? AND status='pending' RETURNING id`)
    .bind(input.status, input.actor, input.now, input.resolution.trim(), input.id)
    .first();
  return row !== null;
}

/** Internal admin aggregate; no reporter identities or notes exposed. */
export async function entryReportStats(db: Db, entryId: number) {
  return (
    await db.$client
      .prepare(`SELECT status,count(*) AS reports,max(created_at) AS latest_at
 FROM entry_reports WHERE subject_key=(SELECT subject_key FROM entry_report_subjects WHERE entry_id=?) GROUP BY status`)
      .bind(entryId)
      .all<{ status: string; reports: number; latest_at: number }>()
  ).results;
}

/** Explicit maintenance hook, not scheduled here; deletes at most 100 records older than 30 days. */
export async function pruneEntryReports(db: Db, now: number) {
  return db.$client
    .prepare(`DELETE FROM entry_reports WHERE id IN
 (SELECT id FROM entry_reports WHERE created_at<? ORDER BY created_at LIMIT 100)`)
    .bind(now - 30 * DAY)
    .run();
}
