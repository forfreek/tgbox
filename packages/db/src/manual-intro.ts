import type { Db } from "./access.ts";

// The guard is the ordered JSON array in summarySourceGuardQuery. Retain the
// publication binding and moderation fields only. Daily evidence is mutable.
// CASE short-circuits malformed JSON before any json_extract calls.
export const manualIntroGateQuery = `SELECT p.entry_id,e.username,e.kind,p.fingerprint,s.edit_version,
  CASE
    WHEN r.status IS NOT 'approved' OR r.revision_id IS NOT NULL
      OR p.zh IS NOT r.zh OR p.hant IS NOT r.hant OR p.en IS NOT r.en
      OR s.locked IS NULL OR s.locked NOT IN (0,1) THEN 'publication'
    WHEN e.status!='approved' OR e.liveness NOT IN ('active','unknown') THEN 'inactive'
    WHEN h.public_state='identity_review' AND h.binding_username=e.username COLLATE NOCASE
      AND h.binding_kind=e.kind THEN 'identity'
    WHEN NOT json_valid(s.input) OR NOT json_valid(s.source_guard) THEN 'publication'
    WHEN json_array_length(s.source_guard)!=11 OR json_extract(s.source_guard,'$[0]') IS NOT e.id
      OR json_extract(s.source_guard,'$[2]') IS NOT e.kind
      OR lower(json_extract(s.source_guard,'$[4]')) IS NOT lower(e.username)
      OR json_extract(s.input,'$.kind') IS NOT e.kind
      OR json_extract(s.input,'$.username') IS NOT lower(e.username) THEN 'identity'
    WHEN json_extract(s.source_guard,'$[7]') IS NOT e.hide_posts
      OR json_extract(s.source_guard,'$[9]') IS NOT (SELECT json_group_array(post_id)
        FROM (SELECT post_id FROM hidden_posts WHERE entry_id=e.id ORDER BY post_id))
      OR json_extract(s.source_guard,'$[10]') IS NOT
        (SELECT json_extract(value,'$.postBlocklist') FROM settings WHERE key='site') THEN 'visibility'
    WHEN s.locked=0 THEN 'unlocked'
    WHEN s.fingerprint IS NOT p.fingerprint THEN 'publication'
    ELSE 'locked'
  END AS disposition
  FROM ai_summary_public p JOIN entries e ON e.id=p.entry_id
  LEFT JOIN ai_summary_reviews r ON r.entry_id=p.entry_id
  LEFT JOIN ai_summary_sources s ON s.entry_id=p.entry_id
  LEFT JOIN entry_health h ON h.entry_id=p.entry_id
  WHERE p.contract_version=3`;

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
