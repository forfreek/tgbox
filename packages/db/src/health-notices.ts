import type { Db } from "./access.ts";

export type HealthNotice = {
  event_id: string;
  chat_id: string;
  subject: string;
  binding: string;
  state: string;
  reason: string;
  first_at: number;
  last_at: number;
  attempts: number;
};

// Recheck publication, binding and episode when selecting AND claiming. A removed resource or
// superseded incident must not be delivered simply because an old outbox row still exists.
const current = `s.episode=e.episode AND s.state=e.state AND
 (s.entry_id IS NULL OR EXISTS(SELECT 1 FROM entries x WHERE x.id=s.entry_id
 AND x.status='approved' AND x.username||':'||x.kind=s.binding
 AND EXISTS(SELECT 1 FROM entry_health h WHERE h.entry_id=x.id AND h.public_state=s.state
 AND h.binding_username||':'||h.binding_kind=s.binding)))`;

/** Bound historical storage work; preserve the current episode and its recovery predecessor. */
export async function pruneHealthNotices(db: Db, now: number) {
  await db.$client
    .prepare(`DELETE FROM health_notice_events WHERE id IN (
 SELECT e.id FROM health_notice_events e WHERE e.created_at<?
 AND NOT EXISTS(SELECT 1 FROM health_notice_subjects s WHERE s.subject=e.subject AND s.episode=e.episode)
 AND NOT EXISTS(SELECT 1 FROM health_notice_events r JOIN health_notice_subjects s
 ON s.subject=r.subject AND s.episode=r.episode WHERE r.subject=e.subject AND r.previous_episode=e.episode)
 AND NOT EXISTS(SELECT 1 FROM health_notice_deliveries d WHERE d.event_id=e.id AND d.lease_until>?)
 ORDER BY e.created_at LIMIT 20)`)
    .bind(now - 30 * 86_400_000, now)
    .run();
}

export async function prepareHealthNotices(db: Db, chatIds: string[]) {
  await db.$client
    .prepare(`INSERT INTO health_notice_deliveries(event_id,chat_id)
 SELECT e.id,j.value FROM health_notice_events e
 JOIN health_notice_subjects s ON s.subject=e.subject
 CROSS JOIN json_each(?) j WHERE ${current}
 AND (e.previous_episode IS NULL OR EXISTS(
 SELECT 1 FROM health_notice_deliveries old JOIN health_notice_events a ON a.id=old.event_id
 WHERE a.subject=e.subject AND a.episode=e.previous_episode AND a.state!='accessible'
 AND old.chat_id=j.value AND old.status='sent'))
 AND NOT EXISTS(SELECT 1 FROM health_notice_deliveries d WHERE d.event_id=e.id AND d.chat_id=j.value)
 ORDER BY e.created_at,e.id,j.value LIMIT 20
 ON CONFLICT(event_id,chat_id) DO NOTHING`)
    .bind(JSON.stringify(chatIds))
    .run();
}

export async function dueHealthNotices(db: Db, chatIds: string[], now: number) {
  const result = await db.$client
    .prepare(`SELECT d.event_id,d.chat_id,d.attempts,
 e.subject,s.binding,e.state,e.reason,e.first_at,e.last_at
 FROM health_notice_deliveries d JOIN health_notice_events e ON e.id=d.event_id
 JOIN health_notice_subjects s ON s.subject=e.subject
 WHERE ${current} AND d.status='pending' AND d.due_at<=? AND d.lease_until<=?
 AND d.chat_id IN (SELECT value FROM json_each(?))
 AND NOT EXISTS(SELECT 1 FROM site_state WHERE key='health_notice_telegram_not_before'
 AND CAST(value AS INTEGER)>?)
 ORDER BY d.due_at,e.created_at,e.id,d.chat_id LIMIT 2`)
    .bind(now, now, JSON.stringify(chatIds), now)
    .all<HealthNotice>();
  return result.results;
}

export async function claimHealthNotice(db: Db, notice: HealthNotice, now: number, token: string) {
  const result = await db.$client
    .prepare(`UPDATE health_notice_deliveries
 SET lease_token=?,lease_until=?,attempts=attempts+1
 WHERE event_id=? AND chat_id=? AND status='pending' AND due_at<=? AND lease_until<=?
 AND NOT EXISTS(SELECT 1 FROM site_state WHERE key='health_notice_telegram_not_before' AND CAST(value AS INTEGER)>?)
 AND EXISTS(SELECT 1 FROM health_notice_events e JOIN health_notice_subjects s
 ON s.subject=e.subject WHERE e.id=health_notice_deliveries.event_id AND ${current})
 RETURNING attempts`)
    .bind(token, now + 120_000, notice.event_id, notice.chat_id, now, now, now)
    .first<{ attempts: number }>();
  return result;
}

export async function finishHealthNotice(
  db: Db,
  notice: HealthNotice,
  token: string,
  now: number,
  failure?: { retryAt: number; code: string; pauseUntil?: number },
) {
  const acknowledgement = db.$client
    .prepare(`UPDATE health_notice_deliveries SET status=?,sent_at=?,
 due_at=?,last_error=?,lease_token=NULL,lease_until=0
 WHERE event_id=? AND chat_id=? AND lease_token=? AND status='pending'`)
    .bind(
      failure ? "pending" : "sent",
      failure ? null : now,
      failure?.retryAt ?? 0,
      failure?.code ?? null,
      notice.event_id,
      notice.chat_id,
      token,
    );
  if (failure?.pauseUntil !== undefined) {
    await db.$client.batch([
      acknowledgement,
      db.$client
        .prepare(`INSERT INTO site_state(key,value) VALUES ('health_notice_telegram_not_before',?)
 ON CONFLICT(key) DO UPDATE SET value=CAST(max(CAST(site_state.value AS INTEGER),CAST(excluded.value AS INTEGER)) AS TEXT)`)
        .bind(String(failure.pauseUntil)),
    ]);
  } else {
    await acknowledgement.run();
  }
}
