// No implicit remote mode: local rehearsal or explicitly enabled post-deploy confirmation only.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { featuredPageDepthSql } from "../packages/db/src/home-featured-pages.ts";
import {
  confirmManifestSql,
  deployedVersion,
  deploymentReadSql,
  digest,
  manifestReadSql,
  matchingPageSet,
  parseManifest,
  probeFeaturedBuild,
  pruneFeaturedSql,
  stageCandidateSql,
  stageChangedManifestSql,
  stageManifestSql,
  verifyManifestFiles,
  verifyStoredManifest,
} from "./lib/featured-manifest.ts";
import { repoRoot } from "./lib/run.ts";

const { values } = parseArgs({
  options: {
    manifest: { type: "string" },
    client: { type: "string", default: "apps/web/dist/client" },
    remote: { type: "boolean", default: false },
    local: { type: "boolean", default: false },
    "persist-to": { type: "string" },
    "deployment-output": { type: "string" },
    receipt: { type: "string" },
    "full-snapshot": { type: "boolean", default: false },
    "stage-only": { type: "boolean", default: false },
  },
});
if (
  values.remote &&
  process.env.HOME_FEATURED_MANIFEST_ENABLED === "1" &&
  process.env.HOME_FEATURED_CANDIDATES_ENABLED === "1"
)
  throw new Error("Candidate and direct confirmation flags are mutually exclusive");
if (!values.manifest || !values.receipt || values.remote === values.local)
  throw new Error("Specify --manifest, --receipt and exactly one of --local / --remote");
if (
  values["stage-only"] &&
  (!values.remote ||
    process.env.HOME_FEATURED_CANDIDATES_ENABLED !== "1" ||
    process.env.HOME_FEATURED_MANIFEST_ENABLED === "1")
)
  throw new Error("Candidate staging requires remote opt-in and direct confirmation disabled");
if (values.remote && !values["stage-only"] && process.env.HOME_FEATURED_MANIFEST_ENABLED !== "1")
  throw new Error("Manifest confirmation is not enabled");
if (values.local && !values["persist-to"])
  throw new Error("Local rehearsal requires explicit --persist-to");
const file = path.resolve(values.manifest);
if ((await stat(file)).size > 64 * 1024 * 1024) throw new Error("Manifest exceeds limit");
const raw = await readFile(file, "utf8");
const manifest = parseManifest(JSON.parse(raw));
if (values.remote && new URL(manifest.siteOrigin).protocol !== "https:")
  throw new Error("Remote confirmation requires HTTPS");
await verifyManifestFiles(manifest, path.resolve(values.client));
let workerVersion = "local-rehearsal";
if (values.remote) {
  if (!values["deployment-output"])
    throw new Error("Remote confirmation requires successful Wrangler output");
  const generated = JSON.parse(
    await readFile(path.resolve(values.client, "../server/wrangler.json"), "utf8"),
  ) as { name: string };
  if (values["stage-only"] && generated.name !== "tgbox-web")
    throw new Error("Unexpected candidate Worker");
  workerVersion = deployedVersion(
    await readFile(values["deployment-output"], "utf8"),
    generated.name,
    manifest.deployment.createdAt,
    Date.now(),
  );
}
// This check happens before any D1 write, including inactive staging.
if (!values["stage-only"]) await probeFeaturedBuild(manifest);
const work = await mkdtemp(path.join(tmpdir(), "tgbox-featured-confirm-"));
try {
  const wrangler = path.join(repoRoot, "apps/bot/node_modules/wrangler/bin/wrangler.js");
  const target = values.remote
    ? ["--remote"]
    : ["--local", "--persist-to", path.resolve(values["persist-to"] ?? "")];
  function runWrangler(args: string[]) {
    return execFileSync(
      process.execPath,
      [wrangler, "d1", "execute", "tgbox", ...target, ...args],
      {
        cwd: path.join(repoRoot, "apps/bot"),
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        env: { ...process.env, WRANGLER_OUTPUT_FILE_PATH: "", WRANGLER_OUTPUT_FILE_DIRECTORY: "" },
      },
    );
  }
  function execute(args: string[]) {
    const results = JSON.parse(runWrangler(["--json", ...args])) as {
      success?: boolean;
      results?: Record<string, unknown>[];
    }[];
    if (!Array.isArray(results) || results.some((r) => r.success === false))
      throw new Error("D1 confirmation failed");
    return results.flatMap((r) => r.results ?? []);
  }
  async function apply(sql: string) {
    const script = path.join(work, "manifest.sql");
    await writeFile(script, sql);
    // Remote file imports emit progress and return import statistics rather than
    // SELECT rows. Trust the CLI exit status, then verify authoritative readback.
    runWrangler(["--file", script, "--yes"]);
  }
  // Require every migration before staging; do not create tables or apply migrations here.
  const before = execute([
    "--command",
    `SELECT revision,active_deployment,published_sources_json FROM home_featured_control WHERE id=1; ${pruneFeaturedSql};`,
  ])[0];
  if (
    !before ||
    typeof before.revision !== "number" ||
    (before.active_deployment !== null && typeof before.active_deployment !== "string")
  )
    throw new Error("Invalid deployment control");
  // Read the active immutable set before choosing the write path. Equality ignores
  // build-only HTML hashes, which are still checked locally and proven live twice.
  let stageSql = stageManifestSql(manifest);
  if (typeof before.active_deployment === "string" && !values["full-snapshot"]) {
    const previous = {
      ...manifest,
      deployment: { ...manifest.deployment, id: before.active_deployment },
    };
    const rows = execute(["--command", manifestReadSql(previous)]);
    if (matchingPageSet(manifest, rows))
      stageSql = stageManifestSql(manifest, before.active_deployment);
    else {
      const depth = execute([
        "--command",
        featuredPageDepthSql(`'${before.active_deployment.replaceAll("'", "''")}'`),
      ])[0]?.depth;
      if (typeof depth !== "number") throw new Error("Missing active page set depth");
      stageSql = stageChangedManifestSql(manifest, before.active_deployment, rows, depth);
    }
  }
  await apply(stageSql);
  const stored = execute(["--command", deploymentReadSql(manifest) + manifestReadSql(manifest)]);
  verifyStoredManifest(manifest, stored[0], stored.slice(1));
  if (values["stage-only"]) {
    const candidate = stageCandidateSql(manifest, {
      workerVersion,
      manifestSha256: digest(raw),
      rows: stored.slice(1),
      revision: before.revision,
      active: before.active_deployment as string | null,
      now: Date.now(),
    });
    await apply(candidate.statement);
    const saved = execute(["--command", candidate.read])[0];
    if (
      saved?.evidence_json !== candidate.evidence ||
      saved.expected_revision !== before.revision ||
      saved.expected_active !== before.active_deployment ||
      saved.status !== "pending" ||
      typeof saved.expires_at !== "number" ||
      saved.expires_at <= Date.now()
    )
      throw new Error("Candidate staging mismatch/conflict/expiry");
    await writeFile(
      path.resolve(values.receipt),
      JSON.stringify(
        {
          version: 1,
          mode: "candidate-staged",
          deploymentId: manifest.deployment.id,
          workerVersion,
          expiresAt: saved.expires_at,
        },
        null,
        2,
      ),
    );
    console.log(`Featured candidate staged, not activated: ${manifest.deployment.id}`);
  } else {
    // A delayed uploader must prove the current live build again immediately before the CAS.
    await probeFeaturedBuild(manifest);
    const now = Date.now();
    await apply(
      `${confirmManifestSql(
        manifest,
        { revision: before.revision, active: before.active_deployment },
        now,
        randomUUID(),
      )}\n${pruneFeaturedSql};`,
    );
    const after = execute([
      "--command",
      "SELECT revision,active_deployment FROM home_featured_control WHERE id=1",
    ])[0];
    if (after?.active_deployment !== manifest.deployment.id)
      throw new Error("Deployment changed concurrently; no activation");
    // Pruning protects the current active pointer even if the confirmation CAS lost a race.
    await writeFile(
      path.resolve(values.receipt),
      JSON.stringify(
        {
          version: 1,
          mode: values.remote ? "remote" : "local-rehearsal",
          deploymentId: manifest.deployment.id,
          buildRevision: manifest.deployment.buildRevision,
          manifestSha256: digest(raw),
          workerVersion,
          siteOrigin: manifest.siteOrigin,
          confirmedAt: now,
          revision: after.revision,
        },
        null,
        2,
      ),
    );
    console.log(
      `Featured manifest confirmed: ${manifest.deployment.id}; pages=${manifest.pages.length}; mode=${values.remote ? "remote" : "local-rehearsal"}`,
    );
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
