// End-to-end site build: D1 export → snapshot JSON → astro build → Pagefind index.
//   local (default): node scripts/build-site.ts [--persist-to .data/wrangler] [--media-dir .data/media]
//   CI:              node scripts/build-site.ts --remote (authenticated R2 input; public URL is output only)

import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";
import { summaryEntryIds } from "../packages/snapshot/src/summary-options.ts";
import { embedFeaturedPages } from "./lib/featured-home-pages.ts";
import { buildFeaturedManifest } from "./lib/featured-manifest.ts";
import { repoRoot, run, wrangler } from "./lib/run.ts";
import {
  optionalSummaryExport,
  readManualIntroGates,
  verifyManualIntroGates,
} from "./lib/summary-export.ts";

// Only what the snapshot reads. D1 export refuses databases with virtual tables (entries_fts),
// and leaving out submissions/blacklist/orders/credentials/bot_chats keeps private data out of CI
// artifacts. `settings` is whole-table (export can't filter rows); the snapshot reads only `site`.
const SNAPSHOT_TABLES = [
  "entries",
  "entry_stats",
  "entry_tags",
  "categories",
  "tags",
  "settings",
  "promotions",
  "hidden_posts",
  // Public: the bot already quotes these prices in chat, and the Mini App reads the price list as
  // a static file. Every table added here must be public — `orders` carries buyer ids and is the
  // reason this is an allowlist rather than a denylist.
  "products",
];

const { values } = parseArgs({
  options: {
    remote: { type: "boolean", default: false },
    "persist-to": { type: "string", default: ".data/wrangler" },
    "media-dir": { type: "string" },
    "media-base-url": { type: "string", default: process.env.R2_PUBLIC_URL },
    "data-dir": { type: "string", default: ".data" },
  },
});

// The build bakes the site's own origin into canonical links, hreflang, Open Graph and the
// sitemap. Without SITE_URL that origin is `http://localhost:4321`, which deploys clean and is
// only visible weeks later in Search Console — so refuse rather than publish it.
if (values.remote && !process.env.SITE_URL) {
  throw new Error(
    "SITE_URL is required for --remote; deploy with `gh workflow run build-deploy.yml` instead",
  );
}
// Same failure mode as a missing origin: the pages would link to the upstream bot.
if (values.remote && !process.env.PUBLIC_BOT_USERNAME) {
  throw new Error(
    "PUBLIC_BOT_USERNAME is required for --remote; set the GitHub variable to this fork's bot",
  );
}
if (values.remote && process.env.PUBLIC_BOT_USERNAME?.replace(/^@/, "") === "tgboxccbot") {
  throw new Error("PUBLIC_BOT_USERNAME must be this fork's bot, not the upstream tgboxccbot");
}

const dataDir = path.resolve(repoRoot, values["data-dir"]);
const webDir = path.join(repoRoot, "apps/web");
// Fail before D1 export if remote input credentials are missing. Explicit local media remains
// useful for reproducible builds against an exported database.
if (values.remote && !values["media-dir"]) {
  for (const name of ["CLOUDFLARE_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]) {
    if (!process.env[name]) throw new Error(`Remote snapshot requires ${name}`);
  }
}
await mkdir(dataDir, { recursive: true });

// 1. Export D1
let dbFile: string;
let summaryDbFile: string | undefined;
const summariesEnabled =
  process.env.AI_SUMMARY_AUTO_PUBLISH === "1" ||
  summaryEntryIds(process.env.AI_SUMMARY_ENTRY_IDS).length > 0;
const loadManualGates = () =>
  readManualIntroGates((sql) =>
    wrangler(["d1", "execute", "tgbox", "--remote", "--json", "--command", sql], { capture: true }),
  );
const manualGates = values.remote && summariesEnabled ? loadManualGates() : undefined;
let gatesFile: string | undefined;
if (values.remote) {
  dbFile = path.join(dataDir, "tgbox.sql");
  await rm(dbFile, { force: true });
  const tables = SNAPSHOT_TABLES.flatMap((table) => ["--table", table]);
  wrangler([
    "d1",
    "export",
    "tgbox",
    "--remote",
    "--output",
    dbFile,
    ...tables,
    "--skip-confirmation",
  ]);
  if (manualGates) {
    const extra = await optionalSummaryExport(
      path.join(dataDir, "ai-summary-public.sql"),
      (file) => {
        wrangler([
          "d1",
          "export",
          "tgbox",
          "--remote",
          "--output",
          file,
          "--table",
          "ai_summary_public",
          "--skip-confirmation",
        ]);
      },
    );
    if (!extra && manualGates.length) throw new Error("Missing manual publication export");
    if (extra) {
      gatesFile = path.join(dataDir, "manual-gates.json");
      await writeFile(gatesFile, JSON.stringify(manualGates));
      summaryDbFile = path.join(dataDir, "ai-summary-input.sql");
      await writeFile(summaryDbFile, extra);
    }
  }
} else {
  // `wrangler d1 export --local` has no --persist-to, so copy the persisted Miniflare database directly.
  const d1Dir = path.resolve(repoRoot, values["persist-to"], "v3/d1/miniflare-D1DatabaseObject");
  const candidates = existsSync(d1Dir)
    ? (await readdir(d1Dir)).filter(
        (name) => name.endsWith(".sqlite") && name !== "metadata.sqlite",
      )
    : [];
  if (candidates.length !== 1) {
    throw new Error(
      `expected one local D1 database in ${d1Dir}, found ${candidates.length}; run scripts/seed/seed.ts --local first`,
    );
  }
  dbFile = path.join(dataDir, "tgbox.sqlite");
  await rm(dbFile, { force: true });
  const source = new DatabaseSync(path.join(d1Dir, candidates[0] ?? ""), { readOnly: true });
  source.prepare("VACUUM INTO ?").run(dbFile);
  source.close();
  console.log(`copied local D1 → ${path.relative(repoRoot, dbFile)}`);
}

// 2. Snapshot
const siteData = path.join(dataDir, "site-data.json");
const mediaDir = values["media-dir"] ?? (values.remote ? undefined : path.join(dataDir, "media"));
run("node", [
  "packages/snapshot/src/cli.ts",
  "--db",
  dbFile,
  "--out",
  siteData,
  ...(summaryDbFile ? ["--summary-db", summaryDbFile] : []),
  ...(gatesFile ? ["--manual-gates", gatesFile] : []),
  ...(mediaDir ? ["--media-dir", path.resolve(repoRoot, mediaDir)] : []),
  ...(!mediaDir && values.remote ? ["--media-source", "r2"] : []),
  ...(values["media-base-url"] ? ["--media-base-url", values["media-base-url"]] : []),
]);

// 3. Astro build (SITE_URL, PUBLIC_BOT_USERNAME, R2_PUBLIC_URL pass through from the environment)
const featuredBuild = `featured-${randomUUID()}`;
const buildRevision = run("git", ["rev-parse", "HEAD"], { capture: true }).trim();
const buildCreatedAt = Date.now();
await rm(path.join(webDir, "dist"), { recursive: true, force: true });
run("pnpm", ["--filter", "@tgbox/web", "exec", "astro", "build"], {
  env: { SITE_DATA_PATH: siteData, TGBOX_FEATURED_BUILD_ID: featuredBuild },
});

// 4. Pagefind → apps/web/dist/pagefind, copied into dist/client/pagefind so it ships with the
// site. Past ~6,000 entries, set PAGEFIND_R2=1 and upload it instead (scripts/sync-pagefind.ts)
// so it stops counting against the 20,000 static-file limit.
run("pnpm", ["--filter", "@tgbox/web", "exec", "node", "scripts/pagefind.ts", "dist"]);

async function countFiles(dir: string, filter: (file: string) => boolean = () => true) {
  if (!existsSync(dir)) return 0;
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries.filter(
    (entry) => entry.isFile() && filter(path.join(entry.parentPath, entry.name)),
  ).length;
}
const client = path.join(webDir, "dist/client");
const manifest = await buildFeaturedManifest({
  snapshot: JSON.parse(await readFile(siteData, "utf8")),
  client,
  id: featuredBuild,
  revision: buildRevision,
  now: buildCreatedAt,
  siteOrigin: new URL(process.env.SITE_URL ?? "http://localhost:4321").origin,
  mediaOrigin: new URL(values["media-base-url"] ?? "https://media.invalid").origin,
});
await embedFeaturedPages(client, manifest);
await writeFile(path.join(dataDir, "home-featured-manifest.json"), JSON.stringify(manifest));
const isDetail = (file: string) => /[/\\]detail[/\\][^/\\]+[/\\]index\.html$/.test(file);
console.log(
  `build-site: ${await countFiles(client, isDetail)} detail pages (every locale), ` +
    `${await countFiles(client)} static files in apps/web/dist/client, ` +
    `${await countFiles(path.join(webDir, "dist/pagefind"))} Pagefind files in apps/web/dist/pagefind`,
);
// Prevent a withdrawal, rebind or re-publication during export/Astro from shipping stale text.
if (manualGates) verifyManualIntroGates(manualGates, loadManualGates());
