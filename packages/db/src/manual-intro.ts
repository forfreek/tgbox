import type { Db } from "./access.ts";

export type ManualIntroVersion = {
  entry_id: number;
  version: number;
  zh: string;
  hant: string;
  en: string;
  kind: string;
  actor: string;
  created_at: number;
};

/** Read at most one selected version; old versions remain available by version number. */
export async function readManualIntroVersion(db: Db, entryId: number, version: number) {
  return db.$client
    .prepare("SELECT * FROM manual_intro_versions WHERE entry_id=? AND version=?")
    .bind(entryId, version)
    .first<ManualIntroVersion>();
}

export async function listManualIntroVersions(db: Db, entryId: number) {
  return (
    await db.$client
      .prepare(`SELECT entry_id,version,kind,actor,created_at
    FROM manual_intro_versions WHERE entry_id=? ORDER BY version DESC LIMIT 20`)
      .bind(entryId)
      .all<Pick<ManualIntroVersion, "entry_id" | "version" | "kind" | "actor" | "created_at">>()
  ).results;
}

/** Independent CAS: saving a draft never changes generation, locking or publication. */
export async function saveManualIntroDraft(
  db: Db,
  data: {
    entryId: number;
    expectedDraftVersion: number;
    zh: string;
    hant: string;
    en: string;
    restoreVersion?: number;
  },
  actor: string,
  now: number,
) {
  const token = crypto.randomUUID();
  const restored =
    data.restoreVersion === undefined
      ? null
      : await readManualIntroVersion(db, data.entryId, data.restoreVersion);
  if (data.restoreVersion !== undefined && !restored) return false;
  const text = restored ?? data;
  const result = await db.$client.batch([
    db.$client
      .prepare(`INSERT INTO manual_intro_versions(entry_id,version,zh,hant,en,kind,actor,created_at,token)
      SELECT p.entry_id,1,p.zh,p.hant,p.en,'published',?,?,? FROM ai_summary_public p
      JOIN entries e ON e.id=p.entry_id WHERE p.entry_id=? AND e.status='approved' AND ?=0
      AND NOT EXISTS(SELECT 1 FROM manual_intro_versions WHERE entry_id=p.entry_id)`)
      .bind(actor, now, `${token}:baseline`, data.entryId, data.expectedDraftVersion),
    db.$client
      .prepare(`INSERT INTO manual_intro_versions(entry_id,version,zh,hant,en,kind,actor,created_at,token)
      SELECT ?,coalesce((SELECT max(version) FROM manual_intro_versions WHERE entry_id=?),0)+1,?,?,?,?,?,?,?
      WHERE EXISTS(SELECT 1 FROM entries WHERE id=? AND status='approved')
      AND (coalesce((SELECT max(version) FROM manual_intro_versions WHERE entry_id=?),0)=?
        OR EXISTS(SELECT 1 FROM manual_intro_versions WHERE token=?))`)
      .bind(
        data.entryId,
        data.entryId,
        text.zh,
        text.hant,
        text.en,
        restored ? "restored" : "draft",
        actor,
        now,
        token,
        data.entryId,
        data.entryId,
        data.expectedDraftVersion,
        `${token}:baseline`,
      ),
    db.$client
      .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
      SELECT ?,'ai_summary.manual_draft',cast(entry_id AS TEXT),json_object('version',version,'restoredFrom',?),?
      FROM manual_intro_versions WHERE token=?`)
      .bind(actor, data.restoreVersion ?? null, now, token),
  ]);
  return result[1]?.meta.changes === 1;
}
