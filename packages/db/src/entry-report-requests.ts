import type { EntryReportInput, EntryReportPolicy } from "@tgbox/shared";
import type { Db } from "./access.ts";

export async function readEntryReportSettings(db: Db) {
  return (
    (
      await db.$client
        .prepare("SELECT value FROM settings WHERE key='entry_report'")
        .first<{ value: string }>()
    )?.value ?? null
  );
}
export async function writeEntryReportSettings(db: Db, value: string, now: number) {
  await db.$client
    .prepare(`INSERT INTO settings(key,value,updated_at) VALUES ('entry_report',?,?)
 ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at`)
    .bind(value, now)
    .run();
}

/** Fixed-minute attempts, including invalid JSON/auth/proofs; independent of valid-report quotas. */
export async function acceptEntryReportAttempt(
  db: Db,
  ipKey: string,
  now: number,
  limits: { ipPerMinute: number; globalPerMinute: number },
) {
  const start = Math.floor(now / 60000) * 60000;
  const row = await db.$client
    .prepare(`INSERT INTO entry_report_attempts(id,ip_key,created_at)
 SELECT ?,?,? WHERE
 (SELECT count(*) FROM (SELECT 1 FROM entry_report_attempts WHERE ip_key=? AND created_at>=? LIMIT ?))<?
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_report_attempts WHERE created_at>=? LIMIT ?))<?
 RETURNING id`)
    .bind(
      crypto.randomUUID(),
      ipKey,
      now,
      ipKey,
      start,
      limits.ipPerMinute,
      limits.ipPerMinute,
      start,
      limits.globalPerMinute,
      limits.globalPerMinute,
    )
    .first();
  return row !== null;
}
export async function claimEntryReportProof(db: Db, tokenKey: string, now: number) {
  return (
    (await db.$client
      .prepare(`INSERT INTO entry_report_proofs(token_key,created_at)
 VALUES (?,?) ON CONFLICT(token_key) DO NOTHING RETURNING token_key`)
      .bind(tokenKey, now)
      .first()) !== null
  );
}
/** Pin the stable secret pair on first enabled POST; drift fails closed instead of resetting quotas. */
export async function ensureEntryReportSecrets(db: Db, binding: string, now: number) {
  const result = await db.$client.batch<{ value: string }>([
    db.$client
      .prepare(`INSERT INTO settings(key,value,updated_at) VALUES('entry_report_secret_binding',?,?)
 ON CONFLICT(key) DO NOTHING`)
      .bind(binding, now),
    db.$client.prepare("SELECT value FROM settings WHERE key='entry_report_secret_binding'"),
  ]);
  return result[1]?.results[0]?.value === binding;
}

export async function findEntryReportRetry(db: Db, input: EntryReportInput, identityKey: string) {
  const row = await db.$client
    .prepare(`SELECT id,entry_id,reason,note,username FROM entry_reports
 WHERE identity_key=? AND request_id=?`)
    .bind(identityKey, input.requestId)
    .first<{ id: string; entry_id: number; reason: string; note: string; username: string }>();
  if (!row) return null;
  return row.entry_id === input.entryId &&
    row.reason === input.reason &&
    row.note === input.note &&
    (!input.expectedUsername || row.username === input.expectedUsername)
    ? { ok: true as const, id: row.id, duplicate: true }
    : { ok: false as const, error: "request_conflict" as const };
}
/** Cost-saving preflight only; the INSERT SELECT repeats every limit atomically after verification. */
export async function preflightEntryReport(
  db: Db,
  entryId: number,
  identityKey: string,
  ipKey: string,
  identityKind: "telegram" | "anonymous",
  policy: EntryReportPolicy,
  now: number,
  expectedUsername?: string,
) {
  const day = now - 86400000,
    daily = identityKind === "telegram" ? policy.telegramDaily : policy.anonymousDaily;
  const row = await db.$client
    .prepare(`SELECT e.id FROM entries e WHERE e.id=? AND e.status='approved'
 AND (? IS NULL OR e.username=?)
 AND NOT EXISTS(SELECT 1 FROM entry_reports r JOIN entry_report_subjects s ON s.subject_key=r.subject_key
 WHERE s.entry_id=e.id AND r.identity_key=? AND r.created_at>?)
 AND NOT EXISTS(SELECT 1 FROM entry_reports WHERE identity_key=? AND created_at>?)
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE identity_key=? AND created_at>? LIMIT ?))<?
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE ip_key=? AND created_at>? LIMIT ?))<?
 AND (SELECT count(*) FROM (SELECT 1 FROM entry_reports WHERE created_at>? LIMIT ?))<?`)
    .bind(
      entryId,
      expectedUsername ?? null,
      expectedUsername ?? null,
      identityKey,
      day,
      identityKey,
      now - policy.cooldownMs,
      identityKey,
      day,
      daily,
      daily,
      ipKey,
      day,
      policy.ipDaily,
      policy.ipDaily,
      day,
      policy.globalDaily,
      policy.globalDaily,
    )
    .first();
  return row !== null;
}
/** Bounded cleanup; no scheduling added in this node. */
export async function pruneEntryReportRequests(db: Db, now: number) {
  await db.$client.batch([
    db.$client
      .prepare(`DELETE FROM entry_report_attempts WHERE id IN
 (SELECT id FROM entry_report_attempts WHERE created_at<? ORDER BY created_at LIMIT 100)`)
      .bind(now - 120000),
    db.$client
      .prepare(`DELETE FROM entry_report_proofs WHERE token_key IN
 (SELECT token_key FROM entry_report_proofs WHERE created_at<? ORDER BY created_at LIMIT 100)`)
      .bind(now - 600000),
  ]);
}
