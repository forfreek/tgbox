import type { Db } from "./access.ts";

export type ReportStatus = "pending" | "resolved" | "dismissed";
export type ReportGroup = {
  subject_key: string;
  username: string;
  title: string;
  reports: number;
  pending: number;
  resolved: number;
  dismissed: number;
  web: number;
  miniapp: number;
  latest_at: number;
  through_seq: number;
};
export type ReportDetail = {
  id: string;
  seq: number;
  username: string;
  title: string;
  reason: string;
  note: string;
  source: "web" | "miniapp";
  created_at: number;
  status: ReportStatus;
  handled_by: string | null;
  handled_at: number | null;
  resolution: string | null;
};

/** Admin-only DTOs deliberately omit identity, IP, and idempotency keys. */
export async function listEntryReportGroups(db: Db, status: ReportStatus, before?: number) {
  const rows = (
    await db.$client
      .prepare(`SELECT r.subject_key,
 (SELECT username FROM entry_reports WHERE subject_key=r.subject_key ORDER BY created_at DESC,rowid DESC LIMIT 1) username,
 (SELECT title FROM entry_reports WHERE subject_key=r.subject_key ORDER BY created_at DESC,rowid DESC LIMIT 1) title,
 count(*) reports,sum(r.status='pending') pending,sum(r.status='resolved') resolved,
 sum(r.status='dismissed') dismissed,sum(r.source='web') web,sum(r.source='miniapp') miniapp,
 max(r.created_at) latest_at,max(e.seq) through_seq
 FROM entry_reports r JOIN entry_report_events e ON e.report_id=r.id
 GROUP BY r.subject_key HAVING sum(r.status=?)>0 AND max(e.seq)<?
 ORDER BY through_seq DESC LIMIT 26`)
      .bind(status, before ?? Number.MAX_SAFE_INTEGER)
      .all<ReportGroup>()
  ).results;
  return {
    rows: rows.slice(0, 25),
    next: rows.length > 25 ? (rows[24]?.through_seq ?? null) : null,
  };
}

export async function listEntryReportDetails(db: Db, subject: string, before?: number) {
  const rows = (
    await db.$client
      .prepare(`SELECT r.id,e.seq,r.username,r.title,r.reason,r.note,
 r.source,r.created_at,r.status,r.handled_by,r.handled_at,r.resolution
 FROM entry_report_events e JOIN entry_reports r ON r.id=e.report_id
 WHERE e.subject_key=? AND e.seq<? ORDER BY e.seq DESC LIMIT 26`)
      .bind(subject, before ?? Number.MAX_SAFE_INTEGER)
      .all<ReportDetail>()
  ).results;
  const notices = (
    await db.$client
      .prepare(`SELECT status,count(*) copies FROM entry_report_notices
 WHERE subject_key=? GROUP BY status`)
      .bind(subject)
      .all<{ status: string; copies: number }>()
  ).results;
  return {
    rows: rows.slice(0, 25),
    next: rows.length > 25 ? (rows[24]?.seq ?? null) : null,
    notices,
  };
}

/** Caller authenticates. Fixed watermark + pending CAS + bounded work; trigger owns audit. */
export async function handleEntryReportBatch(
  db: Db,
  input: {
    subject: string;
    through: number;
    status: Exclude<ReportStatus, "pending">;
    actor: string;
    resolution: string;
    now: number;
  },
) {
  if (
    !input.actor.trim() ||
    !input.resolution.trim() ||
    input.resolution.length > 500 ||
    !["resolved", "dismissed"].includes(input.status) ||
    !Number.isSafeInteger(input.through) ||
    input.through < 1
  )
    return 0;
  const result = await db.$client
    .prepare(`UPDATE entry_reports SET status=?,handled_by=?,handled_at=?,resolution=?
 WHERE status='pending' AND id IN (SELECT r.id FROM entry_report_events e JOIN entry_reports r ON r.id=e.report_id
 WHERE e.subject_key=? AND e.seq<=? AND r.status='pending' ORDER BY e.seq LIMIT 100) RETURNING id`)
    .bind(
      input.status,
      input.actor,
      input.now,
      input.resolution.trim(),
      input.subject,
      input.through,
    )
    .all<{ id: string }>();
  // D1 meta.changes also counts audit-trigger writes; RETURNING counts only handled reports.
  return result.results.length;
}

export type ReportNotice = {
  subject_key: string;
  chat_id: string;
  token: string;
  through_seq: number;
  attempts: number;
};

export function entryReportNoticeSummary(db: Db, subject: string) {
  return db.$client
    .prepare(`SELECT max(username) username,max(title) title,count(*) reports,
 sum(status='pending') pending,sum(source='web') web,sum(source='miniapp') miniapp
 FROM entry_reports WHERE subject_key=? HAVING count(*)>0`)
    .bind(subject)
    .first<{
      username: string;
      title: string;
      reports: number;
      pending: number;
      web: number;
      miniapp: number;
    }>();
}

/** An optimistic settings write and its audit are a single D1 transaction. */
export async function saveEntryReportSettingsAudited(
  db: Db,
  value: string,
  actor: string,
  now: number,
  expected?: string | null,
) {
  const result = await db.$client.batch([
    db.$client
      .prepare(`INSERT INTO settings(key,value,updated_at)
 SELECT 'entry_report',?,? WHERE ?=1 OR (SELECT value FROM settings WHERE key='entry_report') IS ?
 ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at`)
      .bind(value, now, expected === undefined ? 1 : 0, expected ?? null),
    db.$client
      .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
 SELECT ?,'settings.update','settings:entry_report',?,? WHERE changes()=1`)
      .bind(actor, value, now),
  ]);
  return result[0]?.meta.changes === 1;
}
/** One bounded candidate per recipient. Existing reports themselves form the durable queue. */
export async function claimEntryReportNotice(db: Db, chat: string, now: number) {
  const row = await db.$client
    .prepare(`INSERT INTO entry_report_notices
 (subject_key,chat_id,token,through_seq,status,attempts,next_at,updated_at)
 SELECT e.subject_key,?,?,max(e.seq),'sending',
 CASE WHEN n.status='retry' THEN n.attempts+1 ELSE 1 END,?,?
 FROM entry_report_events e JOIN entry_reports r ON r.id=e.report_id
 LEFT JOIN entry_report_notices n ON n.subject_key=e.subject_key AND n.chat_id=?
 WHERE r.status='pending' AND (n.subject_key IS NULL OR
 (n.next_at<=? AND ((n.status='sent' AND e.seq>n.through_seq) OR (n.status='retry' AND n.attempts<3)
 OR (e.seq>n.through_seq AND NOT EXISTS(SELECT 1 FROM entry_report_events old
 JOIN entry_reports pending ON pending.id=old.report_id
 WHERE old.subject_key=e.subject_key AND old.seq<=n.through_seq AND pending.status='pending')))))
 GROUP BY e.subject_key ORDER BY min(e.seq) LIMIT 1
 ON CONFLICT(subject_key,chat_id) DO UPDATE SET token=excluded.token,through_seq=excluded.through_seq,
 status='sending',attempts=excluded.attempts,next_at=excluded.next_at,updated_at=excluded.updated_at
 WHERE entry_report_notices.next_at<=?
 RETURNING subject_key,chat_id,token,through_seq,attempts`)
    .bind(chat, crypto.randomUUID(), now + 3_600_000, now, chat, now, now)
    .first<ReportNotice>();
  return row;
}

export async function finishEntryReportNotice(
  db: Db,
  token: string,
  status: "sent" | "retry" | "failed" | "uncertain",
  now: number,
  retryAt = now + 3_600_000,
) {
  await db.$client
    .prepare(`UPDATE entry_report_notices SET status=?,next_at=?,updated_at=?
 WHERE token=? AND status='sending'`)
    .bind(status, retryAt, now, token)
    .run();
}

export function getEntryReportNotice(db: Db, token: string, now: number) {
  // Stale, superseded, and older-than-seven-day buttons are harmless.
  return db.$client
    .prepare(`SELECT subject_key,chat_id,token,through_seq,attempts
 FROM entry_report_notices WHERE token=? AND status='sent' AND updated_at>?`)
    .bind(token, now - 7 * 86400000)
    .first<ReportNotice>();
}
