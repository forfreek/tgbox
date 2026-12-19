import { FeaturedCard, FeaturedDeployment, FeaturedPage } from "@tgbox/shared";
import { featuredProjectionText } from "../../../../packages/db/src/home-featured-evidence.ts";
import { resolvedFeaturedPagesSql } from "../../../../packages/db/src/home-featured-pages.ts";
import { probeFeaturedBuild } from "../../../../scripts/lib/featured-probe.ts";

type Runtime = {
  DB: D1Database;
  SITE_URL?: string;
  R2_PUBLIC_URL?: string;
  HOME_FEATURED_CONFIRM_ENABLED?: string;
};
type Candidate = {
  deployment_id: string;
  evidence_json: string;
  expected_revision: number;
  expected_active: string | null;
  expires_at: number;
  created_at: number;
  attempts: number;
};
const hash = async (text: string) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");

/** One inactive trusted candidate per existing Cron; never generates recommendations or writes KV. */
export async function confirmAdminFeatured(
  env: Runtime,
  fetcher: typeof fetch = fetch,
  now: () => number = Date.now,
) {
  if (env.HOME_FEATURED_CONFIRM_ENABLED !== "1") return { status: "disabled" };
  if (env.SITE_URL !== "https://tgsearch.app" || !env.R2_PUBLIC_URL)
    return { status: "invalid_origin" };
  const db = env.DB,
    token = crypto.randomUUID(),
    start = now();
  let candidate: Candidate | null = null,
    claimed = false,
    permanent = false;
  try {
    candidate = await db
      .prepare(
        "SELECT * FROM home_featured_candidates WHERE status='pending' AND attempts<3 AND created_at<=? AND expires_at>? AND (lease_until IS NULL OR lease_until<=?) ORDER BY created_at DESC,deployment_id LIMIT 1",
      )
      .bind(start, start, start)
      .first<Candidate>();
    if (!candidate) return { status: "idle" };
    const c = candidate;
    const claim = await db
      .prepare(
        "UPDATE home_featured_candidates SET attempts=attempts+1,lease_token=?,lease_until=? WHERE deployment_id=? AND status='pending' AND attempts=? AND expires_at>? AND (lease_until IS NULL OR lease_until<=?)",
      )
      .bind(token, start + 180000, c.deployment_id, c.attempts, start, start)
      .run();
    if (claim.meta.changes !== 1) return { status: "conflict" };
    claimed = true;
    permanent = true;
    if (
      new TextEncoder().encode(c.evidence_json).length > 8192 ||
      c.expires_at > c.created_at + 1800000
    )
      throw Error("Invalid evidence size/time");
    const e = JSON.parse(c.evidence_json) as Record<string, unknown>;
    const deployment = FeaturedDeployment.parse(e.deployment);
    if (
      e.version !== 1 ||
      e.siteOrigin !== env.SITE_URL ||
      e.mediaOrigin !== env.R2_PUBLIC_URL ||
      new URL(env.R2_PUBLIC_URL).origin !== env.R2_PUBLIC_URL ||
      new URL(env.R2_PUBLIC_URL).protocol !== "https:" ||
      deployment.id !== c.deployment_id ||
      deployment.createdAt > start ||
      typeof e.workerVersion !== "string" ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(e.workerVersion) ||
      typeof e.manifestSha256 !== "string" ||
      !/^[a-f0-9]{64}$/.test(e.manifestSha256) ||
      typeof e.projectionSha256 !== "string" ||
      !/^[a-f0-9]{64}$/.test(e.projectionSha256)
    )
      throw Error("Invalid evidence");
    // The parsed ID has a restricted alphabet; all other SQL values are bound.
    const projection = resolvedFeaturedPagesSql(`'${deployment.id}'`);
    const [meta, pages, control] = await db.batch<Record<string, unknown>>([
      db.prepare("SELECT * FROM home_featured_deployments WHERE id=?").bind(deployment.id),
      db.prepare(`${projection} LIMIT 20001`),
      db.prepare("SELECT revision,active_deployment FROM home_featured_control WHERE id=1"),
    ]);
    if (!meta || !pages || !control) throw Error("Incomplete authority read");
    const d = meta.results[0],
      state = control.results[0],
      rows = pages.results;
    if (
      !d ||
      d.build_revision !== deployment.buildRevision ||
      d.created_at !== deployment.createdAt ||
      d.expected_count !== deployment.expectedCount ||
      rows.length !== deployment.expectedCount ||
      state?.revision !== c.expected_revision ||
      state.active_deployment !== c.expected_active
    )
      throw Error("Projection/fence mismatch");
    const keys = new Set<string>(),
      routes = new Set<string>();
    for (const r of rows) {
      const p = FeaturedPage.parse({
        entryId: r.entry_id,
        locale: r.locale,
        username: r.username,
        kind: r.kind,
      });
      if (typeof r.card_json !== "string" || new TextEncoder().encode(r.card_json).length > 2048)
        throw Error("Invalid card size");
      const card = FeaturedCard.parse(JSON.parse(r.card_json));
      if (card.username !== p.username || card.kind !== p.kind) throw Error("Identity mismatch");
      if (card.avatar) {
        const u = new URL(card.avatar);
        if (
          u.origin !== env.R2_PUBLIC_URL ||
          !/^\/avatars\/[A-Za-z0-9_]+\.jpg$/.test(u.pathname) ||
          (u.search && !/^\?v=[a-f0-9]{1,64}$/.test(u.search))
        )
          throw Error("Unsafe avatar");
      }
      const key = `${p.locale}:${p.entryId}`,
        route = `${p.locale}:${p.username.toLowerCase()}`;
      if (keys.has(key) || routes.has(route)) throw Error("Duplicate page");
      keys.add(key);
      routes.add(route);
    }
    const text = featuredProjectionText(rows);
    if (
      new TextEncoder().encode(text).length > 8 * 1024 * 1024 ||
      (await hash(text)) !== e.projectionSha256
    )
      throw Error("Projection hash mismatch");
    permanent = false;
    const proof = { siteOrigin: env.SITE_URL, deployment };
    await probeFeaturedBuild(proof, fetcher);
    await probeFeaturedBuild(proof, fetcher);
    const at = now();
    const owned =
      "EXISTS(SELECT 1 FROM home_featured_candidates WHERE deployment_id=? AND status='pending' AND lease_token=? AND lease_until>? AND expires_at>?)";
    const result = await db.batch<Record<string, unknown>>([
      db
        .prepare(
          `UPDATE home_featured_deployments SET confirmed_at=COALESCE(confirmed_at,?) WHERE id=? AND expected_count=(SELECT COUNT(*) FROM (${projection})) AND ${owned}`,
        )
        .bind(at, deployment.id, deployment.id, token, at, at),
      db
        .prepare(
          `UPDATE home_featured_control SET active_deployment=?,cycle_revision=CASE WHEN cycle_revision=revision THEN revision+1 ELSE cycle_revision END,revision=revision+1,mutation_token=?,lease_token=NULL,lease_until=NULL,pending_json=NULL,status='saved',error=NULL,updated_at=? WHERE id=1 AND revision=? AND active_deployment IS ? AND active_deployment IS NOT ? AND EXISTS(SELECT 1 FROM home_featured_deployments WHERE id=? AND confirmed_at IS NOT NULL) AND ${owned}`,
        )
        .bind(
          deployment.id,
          token,
          at,
          c.expected_revision,
          c.expected_active,
          deployment.id,
          deployment.id,
          deployment.id,
          token,
          at,
          at,
        ),
      db
        .prepare(
          "UPDATE home_featured_candidates SET status='confirmed',lease_token=NULL,lease_until=NULL WHERE deployment_id=? AND lease_token=? AND EXISTS(SELECT 1 FROM home_featured_control WHERE id=1 AND active_deployment=? AND mutation_token=?)",
        )
        .bind(deployment.id, token, deployment.id, token),
      db.prepare("SELECT revision,active_deployment FROM home_featured_control WHERE id=1"),
    ]);
    if (
      result[2]?.meta.changes !== 1 ||
      result[3]?.results[0]?.active_deployment !== deployment.id
    ) {
      permanent = true;
      throw Error("Lost confirmation fence");
    }
    return { status: "confirmed", deploymentId: deployment.id };
  } catch {
    if (candidate && claimed)
      await db
        .prepare(
          "UPDATE home_featured_candidates SET status=CASE WHEN ?=1 OR attempts>=3 OR expires_at<=? THEN 'rejected' ELSE status END,lease_token=NULL,lease_until=NULL WHERE deployment_id=? AND lease_token=?",
        )
        .bind(permanent ? 1 : 0, now(), candidate.deployment_id, token)
        .run();
    return { status: permanent ? "rejected" : "retry" };
  }
}
