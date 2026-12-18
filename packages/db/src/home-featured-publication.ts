import { FeaturedPayload } from "@tgbox/shared";
import type { Db } from "./access.ts";
import type { claimFeaturedGeneration } from "./home-featured.ts";
import { resolvedFeaturedPagesSql } from "./home-featured-pages.ts";

export type FeaturedLease = NonNullable<Awaited<ReturnType<typeof claimFeaturedGeneration>>>;
export type FeaturedControl = {
  revision: number;
  active_deployment: string | null;
  status: string;
  generation: number;
  config_json: string;
  pending_json: string | null;
  lease_token: string | null;
  lease_until: number | null;
  authority_checked_at: number | null;
  cycle_seed: string | null;
  cycle_revision: number | null;
  cycle_started_at: number | null;
  next_rotation_at: number | null;
  previous_cycle_json: string;
  selection_json: string | null;
};

/** Uses the normal D1 binding (always-primary), not a read-replica session. All reads share a batch transaction. */
export async function readFeaturedAuthority(db: Db, now: number, includeCandidates = true) {
  if (!includeCandidates) {
    const control = await db.$client
      .prepare("SELECT * FROM home_featured_control WHERE id=1")
      .first<FeaturedControl>();
    if (!control) throw new Error("Missing featured authority");
    return { control, pages: [] as unknown[], rules: [] as unknown[], home: [] as unknown[] };
  }
  const results = await db.$client.batch([
    db.$client.prepare("SELECT * FROM home_featured_control WHERE id=1"),
    db.$client
      .prepare(`WITH featured_effective AS (${resolvedFeaturedPagesSql("(SELECT active_deployment FROM home_featured_control WHERE id=1)")})
      SELECT p.entry_id,p.locale,p.card_json,e.username,e.kind,e.status,e.liveness,
      substr(e.description,1,200) AS description,e.lang,e.listed_at,s.activity_tier,
      CASE WHEN h.binding_username=e.username COLLATE NOCASE AND h.binding_kind=e.kind
        AND h.public_state='identity_review' THEN 1 ELSE 0 END AS identity_review,
      CASE WHEN e.is_promoted=1 OR EXISTS(SELECT 1 FROM promotions pr
        WHERE pr.entry_username=e.username COLLATE NOCASE AND pr.starts_at<=? AND pr.ends_at>?) THEN 1 ELSE 0 END AS promoted,
      COALESCE(s.members,0) AS members
      FROM home_featured_control c JOIN home_featured_deployments d ON c.id=1 AND d.id=c.active_deployment
      AND d.confirmed_at IS NOT NULL AND d.confirmed_at<=?
      JOIN featured_effective p ON d.expected_count=(SELECT COUNT(*) FROM featured_effective)
      JOIN entries e ON e.id=p.entry_id AND e.username=p.username COLLATE NOCASE AND e.kind=p.kind
      LEFT JOIN entry_stats s ON s.entry_id=e.id LEFT JOIN entry_health h ON h.entry_id=e.id
      WHERE p.card_json IS NOT NULL AND length(CAST(p.card_json AS BLOB))<=2048 ORDER BY p.entry_id,p.locale LIMIT 20001`)
      .bind(now, now, now),
    db.$client.prepare(
      "SELECT entry_id,username,kind,locale,mode FROM home_featured_rules ORDER BY entry_id,locale LIMIT 60001",
    ),
    db.$client.prepare(`SELECT id FROM (SELECT e.id,ROW_NUMBER() OVER(PARTITION BY e.kind
      ORDER BY e.is_promoted DESC,COALESCE(s.members,0) DESC,e.username) AS pos
      FROM entries e LEFT JOIN entry_stats s ON s.entry_id=e.id WHERE e.status='approved') WHERE pos<=10
      UNION SELECT id FROM (SELECT id FROM entries WHERE status='approved' ORDER BY listed_at DESC,username LIMIT 10)`),
  ]);
  const control = results[0]?.results[0] as FeaturedControl | undefined;
  if (!control || !results[1] || !results[2]) throw new Error("Missing featured authority");
  if (results[1].results.length > 20000 || results[2].results.length > 60000)
    throw new Error("Featured authority too large");
  return {
    control,
    pages: results[1].results,
    rules: results[2].results,
    home: results[3]?.results ?? [],
  };
}

/** A generated bundle and its cycle are committed together, fenced by revision, generation and lease. */
export async function stageFeaturedPublication(
  db: Db,
  lease: FeaturedLease,
  payload: FeaturedPayload,
  cycle: { seed: string; startedAt: number; previousJson: string },
  now: number,
) {
  const p = FeaturedPayload.parse(payload);
  if (
    p.generation !== lease.generation ||
    p.configRevision !== lease.revision ||
    p.authorityCheckedAt !== lease.authority_checked_at ||
    p.validUntil !== lease.lease_until ||
    p.validUntil <= now + 65_000 ||
    p.generatedAt > now
  )
    return false;
  const raw = JSON.stringify(p);
  const result = await db.$client
    .prepare(`UPDATE home_featured_control SET pending_json=?,selection_json=?,
    cycle_seed=?,cycle_revision=revision,cycle_started_at=?,next_rotation_at=?,previous_cycle_json=?,status='generated',error=NULL
    WHERE id=1 AND revision=? AND generation=? AND lease_token=? AND lease_until>? AND authority_checked_at=?
    AND json_extract(config_json,'$.enabled')=? AND active_deployment IS ?`)
    .bind(
      raw,
      raw,
      cycle.seed,
      cycle.startedAt,
      p.nextRotationAt,
      cycle.previousJson,
      lease.revision,
      lease.generation,
      lease.token,
      now + 65_000,
      p.authorityCheckedAt,
      p.enabled ? 1 : 0,
      p.deploymentId,
    )
    .run();
  return result.meta.changes === 1;
}

/** Recheck immediately before the external write. KV itself does not provide CAS. */
export async function canPublishFeatured(db: Db, lease: FeaturedLease, raw: string, now: number) {
  return !!(await db.$client
    .prepare(`SELECT id FROM home_featured_control WHERE id=1 AND revision=?
    AND generation=? AND lease_token=? AND lease_until>? AND status='generated' AND pending_json=?
    AND active_deployment IS json_extract(pending_json,'$.deploymentId')`)
    .bind(lease.revision, lease.generation, lease.token, now + 65_000, raw)
    .first());
}

export async function finishFeaturedPublication(
  db: Db,
  lease: FeaturedLease,
  now: number,
  sources?: {
    generation: number;
    deploymentId: string | null;
    locales: Record<"zh" | "zh-hant" | "en", Record<string, "manual" | "automatic">>;
  },
) {
  const result = await db.$client
    .prepare(`UPDATE home_featured_control SET status='kv_written',kv_written_at=?,published_generation=generation,published_json=pending_json,published_sources_json=?,
    lease_token=NULL,lease_until=NULL,error=NULL WHERE id=1 AND revision=? AND generation=? AND lease_token=? AND lease_until>?
    AND status='generated' AND pending_json IS NOT NULL AND active_deployment IS json_extract(pending_json,'$.deploymentId')`)
    .bind(
      now,
      sources ? JSON.stringify(sources) : null,
      lease.revision,
      lease.generation,
      lease.token,
      now,
    )
    .run();
  return result.meta.changes === 1;
}

export async function failFeaturedPublication(db: Db, lease: FeaturedLease, phase: string) {
  await db.$client
    .prepare(`UPDATE home_featured_control SET status='failed',error=?,lease_token=NULL,lease_until=NULL
    WHERE id=1 AND revision=? AND generation=? AND lease_token=?`)
    .bind(phase, lease.revision, lease.generation, lease.token)
    .run();
}

/** Repair may only reuse the latest committed pending bundle, with its original expiry. */
export async function readFeaturedRepair(db: Db) {
  return db.$client
    .prepare("SELECT * FROM home_featured_control WHERE id=1 AND pending_json IS NOT NULL")
    .first<FeaturedControl>();
}
