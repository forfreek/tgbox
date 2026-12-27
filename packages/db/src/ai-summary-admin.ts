import {
  type AiSummaryModelInput,
  type AiSummaryPreflight,
  type ManualIntroGate,
  ManualPublicIntroduction,
} from "@tgbox/shared";
import type { Db } from "./access.ts";
import type { SummaryConfig } from "./ai-summary.ts";
import {
  getSummarySource,
  listSummaryRevisions,
  readSummaryEntry,
  summarySourceGuardQuery,
} from "./ai-summary.ts";
import {
  listManualIntroVersions,
  manualIntroGateQuery,
  readManualIntroVersion,
} from "./manual-intro.ts";

export type SummaryReview = {
  entry_id: number;
  revision_id: string | null;
  zh: string;
  hant: string;
  en: string;
  status: string;
  version: number;
  actor: string;
  updated_at: number;
  sampled_at: number | null;
};
export async function summaryAdminDetail(db: Db, entryId: number) {
  const [entry, source, revisions, review, publication] = await Promise.all([
    readSummaryEntry(db, entryId),
    getSummarySource(db, entryId),
    listSummaryRevisions(db, entryId),
    db.$client
      .prepare("SELECT * FROM ai_summary_reviews WHERE entry_id=?")
      .bind(entryId)
      .first<SummaryReview>(),
    db.$client
      .prepare(`SELECT contract_version,fingerprint, (SELECT disposition FROM (${manualIntroGateQuery} AND p.entry_id=?)) AS disposition
        FROM ai_summary_public WHERE entry_id=?`)
      .bind(entryId, entryId)
      .first<{
        contract_version: number;
        fingerprint: string;
        disposition: ManualIntroGate["disposition"] | null;
      }>(),
  ]);
  const manualDisposition =
    publication?.contract_version !== 3
      ? null
      : ManualPublicIntroduction.safeParse({
            zh: review?.zh,
            hant: review?.hant,
            en: review?.en,
            fingerprint: publication.fingerprint,
            contractVersion: 3,
          }).success
        ? publication.disposition
        : "publication";
  const manualVersions = await listManualIntroVersions(db, entryId);
  return {
    entry,
    source: source ?? null,
    revisions,
    review,
    publicContract: publication?.contract_version ?? null,
    manualDisposition,
    manualVersions,
    manualDraft: await readManualIntroVersion(db, entryId, manualVersions[0]?.version ?? 0),
  };
}
export type SummaryListRow = {
  id: number;
  username: string;
  title: string;
  kind: string;
  locked: number;
  job_status: string | null;
  reason: string | null;
  review_status: string | null;
  sampled_at: number | null;
};
export async function listSummaryAdmin(db: Db, filter: string, before: number) {
  const condition = {
    all: "1=1",
    pending: "j.status='succeeded' AND coalesce(r.status,'draft')='draft' AND p.entry_id IS NULL",
    failed:
      "(j.status IN ('failed','blocked') OR (j.status='retry_wait' AND coalesce(j.reason,'')!='quota_or_policy'))",
    approved: "p.entry_id IS NOT NULL",
    locked: "s.locked=1",
    sample: "p.entry_id IS NOT NULL",
  }[filter];
  if (!condition) throw new Error("Invalid filter");
  const rows = await db.$client
    .prepare(`SELECT e.id,e.username,e.title,e.kind,coalesce(s.locked,0) AS locked,
    j.status AS job_status,j.reason,coalesce(r.status,CASE WHEN p.contract_version=2 THEN 'auto_published' END) AS review_status,
    coalesce(r.sampled_at,(SELECT max(created_at) FROM audit_log WHERE action='ai_summary.auto_sample' AND target=cast(e.id AS TEXT))) AS sampled_at
    FROM entries e LEFT JOIN ai_summary_sources s ON s.entry_id=e.id
    LEFT JOIN ai_summary_jobs j ON j.id=(SELECT id FROM ai_summary_jobs WHERE entry_id=e.id ORDER BY created_at DESC,id DESC LIMIT 1)
    LEFT JOIN ai_summary_reviews r ON r.entry_id=e.id
    LEFT JOIN ai_summary_public p ON p.entry_id=e.id
    WHERE e.status='approved' AND e.id<? AND ${condition}
    ORDER BY ${filter === "sample" ? "sampled_at ASC," : ""} e.id DESC LIMIT 21`)
    .bind(before)
    .all<SummaryListRow>();
  return {
    rows: rows.results.slice(0, 20),
    next: filter !== "sample" && rows.results.length > 20 ? (rows.results[19]?.id ?? null) : null,
  };
}
function audit(db: Db, actor: string, action: string, target: string, token: string, now: number) {
  return db.$client
    .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
    SELECT ?,?,?,json_object('token',?,'review',json((SELECT json_object(
      'revisionId',revision_id,'status',status,'zh',zh,'hant',hant,'en',en,'version',version)
      FROM ai_summary_reviews WHERE entry_id=s.entry_id))),?
    FROM ai_summary_sources s WHERE observation_token=?`)
    .bind(actor, action, target, token, now, token);
}
export async function saveSummaryConfig(
  db: Db,
  config: SummaryConfig,
  expected: SummaryConfig,
  actor: string,
  now: number,
) {
  const token = crypto.randomUUID();
  // Audit and update share one transaction; exact old configuration is the CAS token.
  const result = await db.$client.batch([
    db.$client
      .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
      SELECT ?,'ai_summary.config','settings',json_object('token',?),? FROM ai_summary_settings
      WHERE id=1 AND enabled=? AND auto_scan=? AND model=? AND prompt_version=? AND params_version=?
      AND daily_calls=? AND daily_neurons=? AND reservation=? AND max_attempts=?`)
      .bind(
        actor,
        token,
        now,
        Number(expected.enabled),
        Number(expected.autoScan),
        expected.model,
        expected.promptVersion,
        expected.paramsVersion,
        expected.dailyCalls,
        expected.dailyNeurons,
        expected.reservation,
        expected.maxAttempts,
      ),
    db.$client
      .prepare(`UPDATE ai_summary_settings SET enabled=?,auto_scan=?,model=?,prompt_version=?,params_version=?,daily_calls=?,daily_neurons=?,reservation=?,max_attempts=?
      WHERE id=1 AND EXISTS(SELECT 1 FROM audit_log WHERE action='ai_summary.config' AND json_extract(payload,'$.token')=?)`)
      .bind(
        Number(config.enabled),
        Number(config.autoScan),
        config.model,
        config.promptVersion,
        config.paramsVersion,
        config.dailyCalls,
        config.dailyNeurons,
        config.reservation,
        config.maxAttempts,
        token,
      ),
  ]);
  return result[0]?.meta.changes === 1;
}
export async function changeSummaryReview(
  db: Db,
  data: {
    entryId: number;
    expectedVersion: number;
    observationToken: string | null;
    action: "edit" | "approve" | "withdraw" | "lock" | "unlock" | "sample" | "publish_manual";
    revisionId?: string;
    zh?: string;
    hant?: string;
    en?: string;
    fingerprint?: string;
    guard?: string;
    expectedDraftVersion?: number;
    manualEvidence?: {
      previous?: { locked: boolean; sourceGuard: string } | undefined;
      input: AiSummaryModelInput;
      decision: AiSummaryPreflight;
      fingerprint: string;
      guard: string;
    };
  },
  actor: string,
  now: number,
) {
  const token = crypto.randomUUID();
  const guarded = data.action === "edit" || data.action === "approve";
  const manual = data.action === "publish_manual" ? data.manualEvidence : undefined;
  if (data.action === "publish_manual" && !manual) return false;
  const statements = [
    manual
      ? db.$client
          .prepare(`INSERT INTO ai_summary_sources
      (entry_id,generation,fingerprint,input,decision,source_guard,observation_token,updated_at,locked,edit_version)
      SELECT ?,1,?,?,?,?,?,?,1,1 WHERE (${summarySourceGuardQuery})=?
      AND (? IS NULL OR EXISTS(SELECT 1 FROM ai_summary_sources WHERE entry_id=?))
      AND (? IS NULL OR coalesce((SELECT max(version) FROM manual_intro_versions WHERE entry_id=?),0)=?)
      ON CONFLICT(entry_id) DO UPDATE SET generation=ai_summary_sources.generation+1,
      edit_version=ai_summary_sources.edit_version+1,locked=1,
      fingerprint=excluded.fingerprint,input=excluded.input,decision=excluded.decision,
      source_guard=excluded.source_guard,observation_token=excluded.observation_token,updated_at=excluded.updated_at
      WHERE ai_summary_sources.observation_token=? AND ai_summary_sources.edit_version=?`)
          .bind(
            data.entryId,
            manual.fingerprint,
            JSON.stringify(manual.input),
            JSON.stringify(manual.decision),
            manual.guard,
            token,
            now,
            data.entryId,
            manual.guard,
            data.observationToken,
            data.entryId,
            data.expectedDraftVersion ?? null,
            data.entryId,
            data.expectedDraftVersion ?? null,
            data.observationToken,
            data.expectedVersion,
          )
      : db.$client
          .prepare(`UPDATE ai_summary_sources SET
    edit_version=edit_version+1,generation=generation+1,observation_token=?,updated_at=?,
    locked=CASE WHEN ? IN ('edit','lock') THEN 1 WHEN ?='unlock' THEN 0 ELSE locked END
    WHERE entry_id=? AND edit_version=? AND observation_token=?
    ${
      guarded
        ? `AND fingerprint=? AND source_guard=? AND source_guard=(${summarySourceGuardQuery})
      AND EXISTS(SELECT 1 FROM ai_summary_revisions r JOIN ai_summary_jobs j ON j.id=r.job_id
        WHERE r.id=? AND r.entry_id=ai_summary_sources.entry_id AND j.fingerprint=ai_summary_sources.fingerprint
        AND j.source_guard=ai_summary_sources.source_guard AND json_extract(r.output,'$.status')='ok')`
        : ""
    }`)
          .bind(
            token,
            now,
            data.action,
            data.action,
            data.entryId,
            data.expectedVersion,
            data.observationToken,
            ...(guarded
              ? [data.fingerprint ?? "", data.guard ?? "", data.entryId, data.revisionId ?? ""]
              : []),
          ),
  ];
  if (manual)
    statements.push(
      db.$client
        .prepare(`INSERT INTO manual_intro_versions(entry_id,version,zh,hant,en,kind,actor,created_at,token)
      SELECT p.entry_id,1,p.zh,p.hant,p.en,'published',?,?,? FROM ai_summary_public p
      JOIN ai_summary_sources s ON s.entry_id=p.entry_id WHERE s.observation_token=?
      AND NOT EXISTS(SELECT 1 FROM manual_intro_versions v WHERE v.entry_id=p.entry_id)`)
        .bind(actor, now, `${token}:baseline`, token),
    );
  if (data.action === "edit" || manual) {
    statements.push(
      db.$client
        .prepare(`INSERT INTO ai_summary_reviews(entry_id,revision_id,zh,hant,en,status,version,actor,updated_at)
      SELECT entry_id,?,?,?,?,?,edit_version,?,? FROM ai_summary_sources WHERE observation_token=?
      ON CONFLICT(entry_id) DO UPDATE SET revision_id=excluded.revision_id,zh=excluded.zh,hant=excluded.hant,en=excluded.en,
        status=excluded.status,version=excluded.version,actor=excluded.actor,updated_at=excluded.updated_at,sampled_at=NULL`)
        .bind(
          manual ? null : (data.revisionId ?? ""),
          data.zh ?? "",
          data.hant ?? "",
          data.en ?? "",
          manual ? "approved" : "draft",
          actor,
          now,
          token,
        ),
    );
  } else if (["approve", "withdraw", "sample"].includes(data.action)) {
    if (data.action === "withdraw")
      statements.push(
        db.$client
          .prepare(`INSERT OR IGNORE INTO ai_summary_reviews
      (entry_id,revision_id,zh,hant,en,status,version,actor,updated_at)
      SELECT p.entry_id,(SELECT r.id FROM ai_summary_revisions r JOIN ai_summary_jobs j ON j.id=r.job_id
        WHERE r.entry_id=p.entry_id AND j.fingerprint=p.fingerprint AND j.status='succeeded' ORDER BY r.created_at DESC LIMIT 1),
      p.zh,p.hant,p.en,'withdrawn',s.edit_version,?,? FROM ai_summary_public p
      JOIN ai_summary_sources s ON s.entry_id=p.entry_id WHERE s.observation_token=? AND p.contract_version=2`)
          .bind(actor, now, token),
      );
    statements.push(
      db.$client
        .prepare(`UPDATE ai_summary_reviews SET status=CASE WHEN ?='approve' THEN 'approved' WHEN ?='withdraw' THEN 'withdrawn' ELSE status END,
      version=(SELECT edit_version FROM ai_summary_sources WHERE entry_id=?),actor=?,updated_at=?,
      sampled_at=CASE WHEN ?='sample' THEN ? ELSE sampled_at END
      WHERE entry_id=? AND EXISTS(SELECT 1 FROM ai_summary_sources WHERE observation_token=?)
      ${data.action === "approve" ? "AND revision_id=?" : ""}`)
        .bind(
          data.action,
          data.action,
          data.entryId,
          actor,
          now,
          data.action,
          now,
          data.entryId,
          token,
          ...(data.action === "approve" ? [data.revisionId ?? ""] : []),
        ),
    );
  }
  statements.push(
    db.$client
      .prepare(`UPDATE ai_summary_jobs SET status='superseded',updated_at=? WHERE entry_id=?
    AND status IN ('pending','queued','running','retry_wait') AND EXISTS(SELECT 1 FROM ai_summary_sources WHERE observation_token=?)`)
      .bind(now, data.entryId, token),
  );
  statements.push(audit(db, actor, `ai_summary.${data.action}`, String(data.entryId), token, now));
  if (data.action === "lock" || data.action === "unlock") {
    // A lock changes whether a v3 publication depends on current model evidence.
    statements.push(
      db.$client
        .prepare(`INSERT INTO site_state(key,value)
      SELECT 'dirty_since',? WHERE EXISTS (SELECT 1 FROM ai_summary_public p
      JOIN ai_summary_sources s ON s.entry_id=p.entry_id
      WHERE p.contract_version=3 AND s.observation_token=?)
      ON CONFLICT(key) DO UPDATE SET value=excluded.value
      WHERE CAST(site_state.value AS INTEGER)<CAST(excluded.value AS INTEGER)`)
        .bind(String(now), token),
    );
  }
  if (data.action === "approve" || manual) {
    // Reconfirming visibility can restore an identical introduction and fingerprint.
    const eligibilityChanged =
      manual && (!manual.previous?.locked || manual.previous.sourceGuard !== manual.guard);
    const candidate = `SELECT r.entry_id,r.zh,r.hant,r.en,s.fingerprint FROM ai_summary_reviews r
      JOIN ai_summary_sources s ON s.entry_id=r.entry_id WHERE s.observation_token=? AND r.status='approved'`;
    statements.push(
      db.$client
        .prepare(`INSERT INTO site_state(key,value)
      SELECT 'dirty_since',? WHERE EXISTS(SELECT 1 FROM (${candidate}) n LEFT JOIN ai_summary_public p ON p.entry_id=n.entry_id
        WHERE ?=1 OR p.entry_id IS NULL OR p.zh IS NOT n.zh OR p.hant IS NOT n.hant OR p.en IS NOT n.en
        OR p.fingerprint IS NOT n.fingerprint OR p.contract_version!=${manual ? 3 : 1}) ON CONFLICT(key) DO UPDATE SET value=excluded.value
        WHERE CAST(site_state.value AS INTEGER)<CAST(excluded.value AS INTEGER)`)
        .bind(String(now), token, eligibilityChanged ? 1 : 0),
    );
    statements.push(
      db.$client
        .prepare(`INSERT INTO ai_summary_public(entry_id,zh,hant,en,fingerprint,contract_version)
      SELECT entry_id,zh,hant,en,fingerprint,${manual ? 3 : 1} FROM (${candidate}) WHERE true
      ON CONFLICT(entry_id) DO UPDATE SET zh=excluded.zh,hant=excluded.hant,en=excluded.en,
      fingerprint=excluded.fingerprint,contract_version=excluded.contract_version
      WHERE ai_summary_public.zh IS NOT excluded.zh OR ai_summary_public.hant IS NOT excluded.hant
      OR ai_summary_public.en IS NOT excluded.en OR ai_summary_public.fingerprint IS NOT excluded.fingerprint
      OR ai_summary_public.contract_version!=excluded.contract_version`)
        .bind(token),
    );
  } else if (data.action === "edit" || data.action === "withdraw") {
    statements.push(
      db.$client
        .prepare(`INSERT INTO site_state(key,value) SELECT 'dirty_since',?
      WHERE EXISTS(SELECT 1 FROM ai_summary_public p JOIN ai_summary_sources s ON s.entry_id=p.entry_id
      WHERE s.observation_token=?) ON CONFLICT(key) DO UPDATE SET value=excluded.value
      WHERE CAST(site_state.value AS INTEGER)<CAST(excluded.value AS INTEGER)`)
        .bind(String(now), token),
    );
    statements.push(
      db.$client
        .prepare(`DELETE FROM ai_summary_public WHERE entry_id=?
      AND EXISTS(SELECT 1 FROM ai_summary_sources WHERE observation_token=?)`)
        .bind(data.entryId, token),
    );
  }
  if (manual)
    statements.push(
      db.$client
        .prepare(`INSERT INTO manual_intro_versions(entry_id,version,zh,hant,en,kind,actor,created_at,token)
      SELECT entry_id,coalesce((SELECT max(version) FROM manual_intro_versions WHERE entry_id=s.entry_id),0)+1,
      ?,?,?,'published',?,?,? FROM ai_summary_sources s WHERE observation_token=?`)
        .bind(data.zh ?? "", data.hant ?? "", data.en ?? "", actor, now, token, token),
    );
  const result = await db.$client.batch(statements);
  return result[0]?.meta.changes === 1;
}

/** Sampling a machine publication must not freeze it or increment the inference generation. */
export async function sampleAutomaticSummary(
  db: Db,
  entryId: number,
  version: number,
  observationToken: string,
  actor: string,
  now: number,
) {
  const result = await db.$client
    .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
    SELECT ?,'ai_summary.auto_sample',cast(s.entry_id AS TEXT),json_object('fingerprint',p.fingerprint),?
    FROM ai_summary_sources s JOIN ai_summary_public p ON p.entry_id=s.entry_id
    WHERE s.entry_id=? AND s.edit_version=? AND s.observation_token=? AND p.contract_version=2
    AND NOT EXISTS(SELECT 1 FROM ai_summary_reviews r WHERE r.entry_id=s.entry_id)`)
    .bind(actor, now, entryId, version, observationToken)
    .run();
  return result.meta.changes === 1;
}
export async function retrySummaryJob(db: Db, entryId: number, actor: string, now: number) {
  const token = crypto.randomUUID();
  // Immutable attempts remain charged. A new generation can retry exhausted technical failures.
  const result = await db.$client.batch([
    db.$client
      .prepare(`UPDATE ai_summary_sources SET generation=generation+1,observation_token=?,updated_at=?
      WHERE entry_id=? AND locked=0 AND EXISTS(SELECT 1 FROM ai_summary_jobs j WHERE j.entry_id=?
        AND j.generation=ai_summary_sources.generation AND j.status IN ('failed','retry_wait')
        AND j.reason IN ('inference_failed','source_read_error','source_parse_error','source_timeout','source_rate_limited','delivery_exhausted','lease_expired'))`)
      .bind(token, now, entryId, entryId),
    db.$client
      .prepare(`UPDATE ai_summary_jobs SET status='superseded',updated_at=? WHERE entry_id=?
      AND status IN ('pending','queued','running','retry_wait') AND EXISTS(SELECT 1 FROM ai_summary_sources WHERE observation_token=?)`)
      .bind(now, entryId, token),
    audit(db, actor, "ai_summary.retry", String(entryId), token, now),
  ]);
  return result[0]?.meta.changes === 1;
}
