import type { Db } from "./access.ts";

/** One tick: four bounded statements. Event FK deletion is charged to report retention. */
export async function maintainEntryReports(db: Db, now: number) {
  const results = await db.$client.batch([
    db.$client
      .prepare(`DELETE FROM entry_report_attempts WHERE id IN
      (SELECT id FROM entry_report_attempts WHERE created_at<? ORDER BY created_at LIMIT 1000)`)
      .bind(now - 120000),
    db.$client
      .prepare(`DELETE FROM entry_report_proofs WHERE token_key IN
      (SELECT token_key FROM entry_report_proofs WHERE created_at<? ORDER BY created_at LIMIT 1000)`)
      .bind(now - 600000),
    db.$client
      .prepare(`DELETE FROM entry_reports WHERE id IN
      (SELECT id FROM entry_reports WHERE created_at<? ORDER BY created_at LIMIT 1000)`)
      .bind(now - 30 * 86400000),
    // Do not remove delivery barriers while retained reports exist: that could resend a notice.
    db.$client
      .prepare(`DELETE FROM entry_report_notices WHERE token IN
      (SELECT token FROM entry_report_notices WHERE updated_at<?
       AND NOT EXISTS(SELECT 1 FROM entry_reports WHERE subject_key=entry_report_notices.subject_key)
       ORDER BY updated_at LIMIT 1000)`)
      .bind(now - 30 * 86400000),
  ]);
  return results.map((r: { meta: { rows_read: number; rows_written: number } }) => ({
    read: r.meta.rows_read,
    written: r.meta.rows_written,
  }));
}
