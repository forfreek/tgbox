import type { Db } from "./access.ts";

const retention = 7 * 86_400_000;

export type ProfileFailure = {
  checkId: string;
  observedAt: number;
  target: string;
  trigger: string;
  detail: string;
};

export async function recordProfileFailure(db: Db, row: ProfileFailure) {
  await db.$client
    .prepare(
      "INSERT INTO profile_failures(check_id,observed_at,target,trigger_name,detail) VALUES(?,?,?,?,?) ON CONFLICT(check_id) DO NOTHING",
    )
    .bind(row.checkId, row.observedAt, row.target, row.trigger, row.detail)
    .run();
}

export async function listProfileFailures(db: Db, now: number) {
  const { results } = await db.$client
    .prepare(
      `SELECT check_id AS checkId, observed_at AS observedAt, target, trigger_name AS "trigger", detail,
       json_extract(detail, '$.control.decision') AS decision
     FROM profile_failures WHERE observed_at > ? ORDER BY observed_at DESC, rowid DESC LIMIT 64`,
    )
    .bind(now - retention)
    .all<ProfileFailure & { decision: string | null }>();
  return results;
}

export async function pruneProfileFailures(db: Db, now: number) {
  await db.$client
    .prepare("DELETE FROM profile_failures WHERE observed_at <= ?")
    .bind(now - retention)
    .run();
}
