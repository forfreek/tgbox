import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { featuredProjectionText } from "../../packages/db/src/home-featured-evidence.ts";
import {
  MAX_FEATURED_DELTA_DEPTH,
  resolvedFeaturedPagesSql,
} from "../../packages/db/src/home-featured-pages.ts";
import { toHant } from "../../packages/hant/src/index.ts";
import {
  FeaturedCard,
  FeaturedDeployment,
  FeaturedPage,
} from "../../packages/shared/src/home-featured.ts";
import { SiteData } from "../../packages/shared/src/site-data.ts";

import { featuredHomes, featuredHomeMatches as homeMatches } from "./featured-probe.ts";

export { featuredHomes, probeFeaturedBuild } from "./featured-probe.ts";
export type Manifest = {
  version: 1;
  deployment: ReturnType<typeof FeaturedDeployment.parse>;
  siteOrigin: string;
  mediaOrigin: string;
  pages: (ReturnType<typeof FeaturedPage.parse> & {
    card: ReturnType<typeof FeaturedCard.parse>;
    fileHash: string;
  })[];
};
export const digest = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
export function origin(value: string, local = false) {
  const url = new URL(value);
  if (
    url.origin !== value ||
    url.username ||
    url.password ||
    (url.protocol !== "https:" &&
      !(local && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))
  )
    throw new Error("Expected a bare HTTPS origin");
  return value;
}
export function detailPath(locale: keyof typeof featuredHomes, username: string) {
  return `${featuredHomes[locale]}detail/${username}/`;
}
function safeCard(raw: unknown, mediaOrigin: string) {
  const card = FeaturedCard.parse(raw);
  if (card.avatar) {
    const url = new URL(card.avatar);
    if (url.origin !== mediaOrigin || !/^\/avatars\/[A-Za-z0-9_]+\.jpg$/.test(url.pathname))
      throw new Error("Unsafe manifest avatar");
  }
  return card;
}
export function parseManifest(raw: unknown): Manifest {
  const m = raw as Manifest;
  if (m?.version !== 1 || !Array.isArray(m.pages)) throw new Error("Invalid manifest");
  const deployment = FeaturedDeployment.parse(m.deployment);
  origin(m.siteOrigin, true);
  origin(m.mediaOrigin);
  if (m.pages.length !== deployment.expectedCount) throw new Error("Manifest count mismatch");
  const keys = new Set<string>();
  const routes = new Set<string>();
  const pages = m.pages.map((p) => {
    const page = FeaturedPage.parse({
      entryId: p.entryId,
      username: p.username,
      kind: p.kind,
      locale: p.locale,
    });
    const card = safeCard(p.card, m.mediaOrigin);
    if (
      page.username !== card.username ||
      page.kind !== card.kind ||
      !/^[a-f0-9]{64}$/.test(p.fileHash)
    )
      throw new Error("Manifest identity/hash mismatch");
    const key = `${page.locale}:${page.entryId}`;
    const route = detailPath(page.locale, page.username).toLowerCase();
    if (keys.has(key) || routes.has(route)) throw new Error("Duplicate manifest page");
    keys.add(key);
    routes.add(route);
    return { ...page, card, fileHash: p.fileHash };
  });
  return { version: 1, deployment, siteOrigin: m.siteOrigin, mediaOrigin: m.mediaOrigin, pages };
}
/** Exact public files needed by verifyManifestFiles, never the full client bundle. */
export function manifestEvidenceFiles(raw: unknown) {
  const manifest = parseManifest(raw);
  return [
    ...Object.values(featuredHomes).map((route) => `client${route}index.html`),
    ...manifest.pages.map((page) => `client${detailPath(page.locale, page.username)}index.html`),
    "server/wrangler.json",
  ].sort();
}
/** Actual emitted files, after Traditional conversion. This never asserts deployment success. */
export async function buildFeaturedManifest(input: {
  snapshot: unknown;
  client: string;
  id: string;
  revision: string;
  now: number;
  siteOrigin: string;
  mediaOrigin: string;
}) {
  const data = SiteData.parse(input.snapshot);
  FeaturedDeployment.parse({
    id: input.id,
    buildRevision: input.revision,
    createdAt: input.now,
    expectedCount: 0,
  });
  origin(input.siteOrigin, true);
  origin(input.mediaOrigin);
  for (const [locale, route] of Object.entries(featuredHomes)) {
    const html = await readFile(path.join(input.client, route, "index.html"), "utf8");
    if (!homeMatches(html, input.id, locale)) throw new Error("Missing home build identity");
  }
  const pages: Manifest["pages"] = [];
  for (const entry of data.entries) {
    // Legacy snapshots lack a public identity; they cannot establish a D1 entry binding.
    if (!entry.reportEntryId) continue;
    FeaturedPage.parse({
      entryId: entry.reportEntryId,
      username: entry.username,
      kind: entry.kind,
      locale: "zh",
    });
    const category = data.categories.find(
      (c) => c.kind === entry.kind && c.slug === entry.category,
    );
    for (const locale of Object.keys(featuredHomes) as (keyof typeof featuredHomes)[]) {
      const file = path.join(input.client, detailPath(locale, entry.username), "index.html");
      let html: string;
      try {
        html = await readFile(file, "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
        throw error;
      }
      const canonical = `${input.siteOrigin}${detailPath(locale, entry.username)}`;
      if (!html.includes(`<link rel="canonical" href="${canonical}"`))
        throw new Error("Wrong detail canonical");
      const convert = (text: string) => (locale === "zh-hant" ? toHant(text) : text);
      const card = safeCard(
        {
          username: entry.username,
          kind: entry.kind,
          title: convert(entry.title),
          category: entry.category,
          categoryName: convert(
            category ? (locale === "en" ? category.nameEn : category.nameZh) : entry.category,
          ),
          avatar: entry.avatarUrl,
          verified: entry.verified,
        },
        input.mediaOrigin,
      );
      pages.push({
        entryId: entry.reportEntryId,
        username: entry.username,
        kind: entry.kind,
        locale,
        card,
        fileHash: digest(html),
      });
    }
  }
  // Reject unexpected stale detail files as well as ambiguous identities.
  const emitted = (await readdir(input.client, { recursive: true })).filter((f) =>
    /^(?:en\/|zh-hant\/)?detail\/[^/]+\/index\.html$/.test(f.replaceAll("\\", "/")),
  );
  const known = new Set(data.entries.map((e) => e.username.toLowerCase()));
  if (emitted.some((f) => !known.has(path.basename(path.dirname(f)).toLowerCase())))
    throw new Error("Unexpected detail file");
  return parseManifest({
    version: 1,
    deployment: {
      id: input.id,
      buildRevision: input.revision,
      createdAt: input.now,
      expectedCount: pages.length,
    },
    siteOrigin: input.siteOrigin,
    mediaOrigin: input.mediaOrigin,
    pages,
  });
}
export async function verifyManifestFiles(m: Manifest, client: string) {
  for (const [locale, route] of Object.entries(featuredHomes)) {
    if (
      !homeMatches(
        await readFile(path.join(client, route, "index.html"), "utf8"),
        m.deployment.id,
        locale,
      )
    )
      throw new Error("Build home changed");
  }
  for (const page of m.pages) {
    if (
      digest(
        await readFile(path.join(client, detailPath(page.locale, page.username), "index.html")),
      ) !== page.fileHash
    )
      throw new Error("Built detail changed");
  }
}
const sql = (value: string) => `'${value.replaceAll("'", "''")}'`;
export function stageCandidateSql(
  m: Manifest,
  input: {
    workerVersion: string;
    manifestSha256: string;
    rows: Record<string, unknown>[];
    revision: number;
    active: string | null;
    now: number;
  },
) {
  if (
    m.siteOrigin !== "https://tgsearch.app" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.workerVersion) ||
    !/^[a-f0-9]{64}$/.test(input.manifestSha256) ||
    !Number.isSafeInteger(input.revision) ||
    input.revision < 0 ||
    !Number.isSafeInteger(input.now) ||
    input.now < m.deployment.createdAt
  )
    throw new Error("Invalid candidate evidence");
  const evidence = JSON.stringify({
    version: 1,
    deployment: m.deployment,
    siteOrigin: m.siteOrigin,
    mediaOrigin: m.mediaOrigin,
    workerVersion: input.workerVersion,
    manifestSha256: input.manifestSha256,
    projectionSha256: digest(featuredProjectionText(input.rows)),
  });
  const active = input.active === null ? "NULL" : sql(input.active);
  return {
    evidence,
    statement: `INSERT OR IGNORE INTO home_featured_candidates(deployment_id,evidence_json,expected_revision,expected_active,created_at,expires_at)
SELECT ${sql(m.deployment.id)},${sql(evidence)},${input.revision},${active},${input.now},${input.now + 1800000}
FROM home_featured_control WHERE id=1 AND revision=${input.revision} AND active_deployment IS ${active};`,
    read: `SELECT * FROM home_featured_candidates WHERE deployment_id=${sql(m.deployment.id)};`,
  };
}
/** Only exact card/identity/locale equality permits sharing an immutable page set. */
export function matchingPageSet(m: Manifest, rows: Record<string, unknown>[]) {
  try {
    verifyStoredManifest(
      m,
      {
        build_revision: m.deployment.buildRevision,
        expected_count: m.deployment.expectedCount,
        created_at: m.deployment.createdAt,
      },
      rows,
    );
    return true;
  } catch {
    return false;
  }
}
export function stageManifestSql(m: Manifest, source?: string) {
  const d = m.deployment;
  if (source)
    return `INSERT OR IGNORE INTO home_featured_deployments(id,build_revision,expected_count,created_at,page_source_id)
SELECT ${sql(d.id)},${sql(d.buildRevision)},${d.expectedCount},${d.createdAt},COALESCE(page_source_id,id)
FROM home_featured_deployments WHERE id=${sql(source)} AND confirmed_at IS NOT NULL AND expected_count=${d.expectedCount};`;
  return [
    `INSERT OR IGNORE INTO home_featured_deployments(id,build_revision,expected_count,created_at) VALUES(${sql(d.id)},${sql(d.buildRevision)},${d.expectedCount},${d.createdAt});`,
    ...m.pages.map(
      (p) =>
        `INSERT OR IGNORE INTO home_featured_pages(deployment_id,locale,entry_id,username,kind,card_json) SELECT ${sql(d.id)},${sql(p.locale)},${p.entryId},${sql(p.username)},${sql(p.kind)},${sql(JSON.stringify(p.card))} FROM home_featured_deployments WHERE id=${sql(d.id)} AND confirmed_at IS NULL AND page_source_id IS NULL AND page_parent_id IS NULL AND build_revision=${sql(d.buildRevision)} AND expected_count=${d.expectedCount} AND created_at=${d.createdAt};`,
    ),
  ].join("\n");
}
/** Changed rows plus explicit removals, staged without mutating the parent. */
export function stageChangedManifestSql(
  m: Manifest,
  source: string,
  rows: Record<string, unknown>[],
  depth: number,
) {
  if (!Number.isInteger(depth) || depth < 0 || depth > MAX_FEATURED_DELTA_DEPTH)
    throw new Error("Invalid page set depth");
  if (depth === MAX_FEATURED_DELTA_DEPTH) return stageManifestSql(m); // Bound future reads.
  const d = m.deployment;
  const key = (locale: unknown, id: unknown) => `${locale}:${id}`;
  const previous = new Map(rows.map((r) => [key(r.locale, r.entry_id), r]));
  const nextKeys = new Set(m.pages.map((p) => key(p.locale, p.entryId)));
  const guard = `FROM home_featured_deployments WHERE id=${sql(d.id)} AND confirmed_at IS NULL AND page_source_id IS NULL AND page_parent_id=(SELECT COALESCE(page_source_id,id) FROM home_featured_deployments WHERE id=${sql(source)}) AND build_revision=${sql(d.buildRevision)} AND expected_count=${d.expectedCount} AND created_at=${d.createdAt}`;
  const statements = [
    `INSERT OR IGNORE INTO home_featured_deployments(id,build_revision,expected_count,created_at,page_parent_id)
SELECT ${sql(d.id)},${sql(d.buildRevision)},${d.expectedCount},${d.createdAt},COALESCE(page_source_id,id) FROM home_featured_deployments WHERE id=${sql(source)} AND confirmed_at IS NOT NULL;`,
  ];
  for (const p of m.pages) {
    const old = previous.get(key(p.locale, p.entryId));
    if (
      old?.username === p.username &&
      old.kind === p.kind &&
      old.card_json === JSON.stringify(p.card)
    )
      continue;
    statements.push(
      `INSERT OR IGNORE INTO home_featured_pages(deployment_id,locale,entry_id,username,kind,card_json) SELECT ${sql(d.id)},${sql(p.locale)},${p.entryId},${sql(p.username)},${sql(p.kind)},${sql(JSON.stringify(p.card))} ${guard};`,
    );
  }
  for (const old of rows)
    if (!nextKeys.has(key(old.locale, old.entry_id))) {
      if (typeof old.locale !== "string" || !Number.isSafeInteger(old.entry_id))
        throw new Error("Invalid previous page key");
      statements.push(
        `INSERT OR IGNORE INTO home_featured_page_removals(deployment_id,locale,entry_id) SELECT ${sql(d.id)},${sql(old.locale)},${old.entry_id} ${guard};`,
      );
    }
  return statements.join("\n");
}
export function manifestReadSql(m: Manifest) {
  return `${resolvedFeaturedPagesSql(sql(m.deployment.id))} ORDER BY locale,entry_id;`;
}
export function verifyStoredManifest(
  m: Manifest,
  deployment: Record<string, unknown> | undefined,
  rows: Record<string, unknown>[],
) {
  const d = m.deployment;
  if (
    !deployment ||
    deployment.build_revision !== d.buildRevision ||
    deployment.expected_count !== d.expectedCount ||
    deployment.created_at !== d.createdAt ||
    rows.length !== m.pages.length
  )
    throw new Error("Stored manifest metadata/count mismatch");
  const expected = new Map(m.pages.map((p) => [`${p.locale}:${p.entryId}`, p]));
  for (const row of rows) {
    const p = expected.get(`${row.locale}:${row.entry_id}`);
    if (
      !p ||
      row.username !== p.username ||
      row.kind !== p.kind ||
      row.card_json !== JSON.stringify(p.card)
    )
      throw new Error("Stored manifest content mismatch");
    expected.delete(`${row.locale}:${row.entry_id}`);
  }
  if (expected.size) throw new Error("Missing stored pages");
}
export function confirmManifestSql(
  m: Manifest,
  expected: { revision: number; active: string | null },
  now: number,
  token: string,
) {
  if (
    !Number.isSafeInteger(expected.revision) ||
    expected.revision < 0 ||
    !Number.isSafeInteger(now) ||
    now < m.deployment.createdAt
  )
    throw new Error("Invalid confirmation time/revision");
  const id = sql(m.deployment.id);
  // Marking a staged build confirmed alone does not expose it. The following single CAS fences
  // the previous generator and changes the only active pointer. Partial failure stays hidden.
  const count = `(SELECT COUNT(*) FROM (${resolvedFeaturedPagesSql(id)}))`;
  return `UPDATE home_featured_deployments SET confirmed_at=COALESCE(confirmed_at,${now}) WHERE id=${id} AND expected_count=${count};
UPDATE home_featured_control SET active_deployment=${id},cycle_revision=CASE WHEN cycle_revision=revision THEN revision+1 ELSE cycle_revision END,revision=revision+1,mutation_token=${sql(token)},lease_token=NULL,lease_until=NULL,pending_json=NULL,status='saved',error=NULL,updated_at=${now}
WHERE id=1 AND revision=${expected.revision} AND active_deployment IS ${expected.active === null ? "NULL" : sql(expected.active)} AND active_deployment IS NOT ${id}
AND EXISTS(SELECT 1 FROM home_featured_deployments WHERE id=${id} AND confirmed_at IS NOT NULL AND expected_count=${count});`;
}
export function deploymentReadSql(m: Manifest) {
  return `SELECT * FROM home_featured_deployments WHERE id=${sql(m.deployment.id)};`;
}
/** Parse only a successful deploy record from a fresh output file, never a version upload. */
export function deployedVersion(output: string, worker: string, createdAt: number, now: number) {
  const records = output
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  const deployed = records.filter((r) => r.type === "deploy");
  const r = deployed[0];
  if (
    deployed.length !== 1 ||
    !r ||
    r.version !== 1 ||
    r.worker_name !== worker ||
    r.worker_name_overridden === true ||
    typeof r.version_id !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(r.version_id) ||
    typeof r.timestamp !== "string" ||
    !Number.isFinite(Date.parse(r.timestamp)) ||
    Date.parse(r.timestamp) < createdAt ||
    Date.parse(r.timestamp) > now + 30_000
  )
    throw new Error("Missing/mismatched successful deployment receipt");
  return r.version_id;
}
export const pruneFeaturedSql =
  "DELETE FROM home_featured_deployments WHERE EXISTS(SELECT 1 FROM home_featured_control WHERE id=1) AND id NOT IN (SELECT deployment_id FROM home_featured_candidates WHERE status='pending' AND expires_at>CAST(strftime('%s','now') AS INTEGER)*1000) AND id NOT IN (SELECT page_source_id FROM home_featured_deployments WHERE page_source_id IS NOT NULL UNION SELECT page_parent_id FROM home_featured_deployments WHERE page_parent_id IS NOT NULL) AND id IS NOT (SELECT active_deployment FROM home_featured_control WHERE id=1) AND id NOT IN (SELECT id FROM home_featured_deployments WHERE confirmed_at IS NOT NULL AND id IS NOT (SELECT active_deployment FROM home_featured_control WHERE id=1) ORDER BY confirmed_at DESC,id LIMIT 2)";
