import { FeaturedConfig, FeaturedRuleInput, HOME_FEATURED_MAX_AGE_MS } from "@tgbox/shared";
import type { Db } from "./access.ts";

function checkRevision(value: number) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Invalid featured revision/time");
}

/** Missing migration is an error, never an implicit enabled/default configuration. */
export async function readFeaturedConfig(db: Db) {
  const row = await db.$client
    .prepare("SELECT revision,config_json FROM home_featured_control WHERE id=1")
    .first<{ revision: number; config_json: string }>();
  if (!row) throw new Error("Missing featured control");
  return { revision: row.revision, config: FeaturedConfig.parse(JSON.parse(row.config_json)) };
}

/** A configuration change invalidates any in-flight generator without changing other settings. */
export async function saveFeaturedConfig(
  db: Db,
  input: FeaturedConfig,
  expectedRevision: number,
  actor: string,
  now: number,
) {
  const config = FeaturedConfig.parse(input);
  checkRevision(expectedRevision);
  checkRevision(now);
  const token = crypto.randomUUID();
  const result = await db.$client.batch([
    db.$client
      .prepare(`UPDATE home_featured_control SET config_json=?,revision=revision+1,
      mutation_token=?,lease_token=NULL,lease_until=NULL,pending_json=NULL,status='saved',error=NULL,updated_at=?
      WHERE id=1 AND revision=? AND config_json<>?`)
      .bind(JSON.stringify(config), token, now, expectedRevision, JSON.stringify(config)),
    audit(db, actor, "home_featured.config", token, now),
  ]);
  if (result[0]?.meta.changes === 1) return "saved" as const;
  const current = await readFeaturedConfig(db);
  return current.revision === expectedRevision &&
    JSON.stringify(current.config) === JSON.stringify(config)
    ? ("unchanged" as const)
    : ("conflict" as const);
}

function audit(db: Db, actor: string, action: string, token: string, now: number) {
  return db.$client
    .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
    SELECT ?,?,'home_featured',json_object('revision',revision),? FROM home_featured_control
    WHERE id=1 AND mutation_token=?`)
    .bind(actor, action, now, token);
}

/** One rule per resource/locale. Exclusion and manual selection cannot coexist for that slot. */
export async function saveFeaturedRule(
  db: Db,
  input: FeaturedRuleInput,
  expectedRevision: number,
  actor: string,
  now: number,
) {
  const rule = FeaturedRuleInput.parse(input);
  checkRevision(expectedRevision);
  checkRevision(now);
  const token = crypto.randomUUID();
  const result = await db.$client.batch([
    db.$client
      .prepare(`UPDATE home_featured_control SET revision=revision+1,mutation_token=?,
      lease_token=NULL,lease_until=NULL,pending_json=NULL,status='saved',error=NULL,updated_at=?
      WHERE id=1 AND revision=?
      AND EXISTS(SELECT 1 FROM entries WHERE id=? AND username=? COLLATE NOCASE AND kind=?)
      AND (? IS NOT NULL OR EXISTS(SELECT 1 FROM home_featured_rules WHERE entry_id=? AND locale=?))
      AND NOT EXISTS(SELECT 1 FROM home_featured_rules WHERE entry_id=? AND locale=? AND mode=? AND username=? AND kind=?)`)
      .bind(
        token,
        now,
        expectedRevision,
        rule.entryId,
        rule.username,
        rule.kind,
        rule.mode,
        rule.entryId,
        rule.locale,
        rule.entryId,
        rule.locale,
        rule.mode,
        rule.username,
        rule.kind,
      ),
    db.$client
      .prepare(`DELETE FROM home_featured_rules WHERE entry_id=? AND locale=?
      AND EXISTS(SELECT 1 FROM home_featured_control WHERE mutation_token=?)`)
      .bind(rule.entryId, rule.locale, token),
    db.$client
      .prepare(`INSERT INTO home_featured_rules(entry_id,locale,username,kind,mode,updated_at)
      SELECT ?,?,?,?,?,? WHERE ? IS NOT NULL
      AND EXISTS(SELECT 1 FROM home_featured_control WHERE mutation_token=?)`)
      .bind(rule.entryId, rule.locale, rule.username, rule.kind, rule.mode, now, rule.mode, token),
    audit(db, actor, "home_featured.rule", token, now),
  ]);
  return result[0]?.meta.changes === 1;
}

/** Lease acquisition is a D1 CAS. It does not write KV or assert global publication success. */
export async function claimFeaturedGeneration(
  db: Db,
  expectedRevision: number,
  now: number,
  expected?: { generation: number; actor: string },
) {
  checkRevision(expectedRevision);
  checkRevision(now);
  const token = crypto.randomUUID();
  if (expected) checkRevision(expected.generation);
  const statement = db.$client
    .prepare(`UPDATE home_featured_control SET generation=generation+1,
    lease_token=?,lease_until=?,authority_checked_at=?,status='generating',pending_json=NULL,error=NULL
    WHERE id=1 AND revision=? AND (lease_until IS NULL OR lease_until<=?)
    AND (? IS NULL OR generation=?)
    RETURNING generation,revision,authority_checked_at,lease_until`)
    .bind(
      token,
      now + HOME_FEATURED_MAX_AGE_MS,
      now,
      expectedRevision,
      now,
      expected?.generation ?? null,
      expected?.generation ?? null,
    );
  type Row = {
    generation: number;
    revision: number;
    authority_checked_at: number;
    lease_until: number;
  };
  const row = expected
    ? ((
        await db.$client.batch([
          statement,
          db.$client
            .prepare(`INSERT INTO audit_log(actor,action,target,payload,created_at)
      SELECT ?,'home_featured.publish','home_featured',json_object('revision',revision,'generation',generation),?
      FROM home_featured_control WHERE id=1 AND lease_token=?`)
            .bind(expected.actor, now, token),
        ])
      )[0]?.results[0] as Row | undefined)
    : await statement.first<Row>();
  return row ? { ...row, token } : null;
}
