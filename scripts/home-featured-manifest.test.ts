import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { promisify } from "node:util";
import { devSiteData } from "../apps/web/src/lib/dev-site-data.ts";
import {
  featuredPageDepthSql,
  MAX_FEATURED_DELTA_DEPTH,
} from "../packages/db/src/home-featured-pages.ts";
import { embedFeaturedPages } from "./lib/featured-home-pages.ts";
import {
  buildFeaturedManifest,
  confirmManifestSql,
  deployedVersion,
  deploymentReadSql,
  detailPath,
  featuredHomes,
  manifestEvidenceFiles,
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

const now = 1_800_000_000_000;
const revision = "a".repeat(40);
test("candidate CLI refuses disabled or conflicting flags before reading files or contacting D1", async () => {
  for (const flags of [
    { HOME_FEATURED_MANIFEST_ENABLED: "1", HOME_FEATURED_CANDIDATES_ENABLED: "1" },
    { HOME_FEATURED_MANIFEST_ENABLED: "0", HOME_FEATURED_CANDIDATES_ENABLED: "0" },
  ])
    await assert.rejects(
      promisify(execFile)(
        process.execPath,
        [
          path.resolve(import.meta.dirname, "home-featured-confirm.ts"),
          "--remote",
          "--stage-only",
          "--manifest",
          "missing",
          "--receipt",
          "unused",
        ],
        { env: { ...process.env, ...flags } },
      ),
      /mutually exclusive|requires remote opt-in/,
    );
});
test("candidate staging is fenced, immutable, small and never activates a deployment", async () => {
  const { dir, manifest } = await fixture("https://tgsearch.app");
  const db = new DatabaseSync(":memory:");
  try {
    for (const file of readdirSync(path.resolve(import.meta.dirname, "../packages/db/migrations"))
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(
        readFileSync(path.resolve(import.meta.dirname, "../packages/db/migrations", file), "utf8"),
      );
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(stageManifestSql(manifest));
    const rows = db.prepare(manifestReadSql(manifest)).all();
    const input = {
      workerVersion: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
      manifestSha256: "a".repeat(64),
      rows,
      revision: 0,
      active: null,
      now,
    };
    const c = stageCandidateSql(manifest, input);
    db.exec(c.statement);
    assert.ok(Buffer.byteLength(c.evidence) < 8192);
    assert.equal(
      JSON.parse(c.evidence).projectionSha256,
      JSON.parse(stageCandidateSql(manifest, { ...input, rows: [...rows].reverse() }).evidence)
        .projectionSha256,
    );
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      null,
    );
    assert.equal(db.prepare(deploymentReadSql(manifest)).get()?.confirmed_at, null);
    db.exec(stageCandidateSql(manifest, { ...input, manifestSha256: "b".repeat(64) }).statement);
    assert.equal(db.prepare(c.read).get()?.evidence_json, c.evidence);
    db.exec(pruneFeaturedSql);
    assert.ok(db.prepare(c.read).get());
    db.exec("UPDATE home_featured_candidates SET expires_at=2,created_at=1");
    db.exec(pruneFeaturedSql);
    assert.equal(db.prepare(c.read).get(), undefined);
    const stale = structuredClone(manifest);
    stale.deployment.id = "stale-candidate";
    db.exec(stageManifestSql(stale));
    db.exec("UPDATE home_featured_control SET revision=1");
    const conflict = stageCandidateSql(stale, input);
    db.exec(conflict.statement);
    assert.equal(db.prepare(conflict.read).get(), undefined);
    assert.throws(
      () => stageCandidateSql(manifest, { ...input, workerVersion: "local-rehearsal" }),
      /Invalid/,
    );
  } finally {
    db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
test("delta sets update only changes, retain removals and compact at a bounded depth", async () => {
  const { dir, manifest } = await fixture();
  const db = new DatabaseSync(":memory:");
  try {
    for (const file of readdirSync(path.resolve(import.meta.dirname, "../packages/db/migrations"))
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(
        readFileSync(path.resolve(import.meta.dirname, "../packages/db/migrations", file), "utf8"),
      );
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(stageManifestSql(manifest));
    db.exec(confirmManifestSql(manifest, { revision: 0, active: null }, now + 1, "init"));
    let previous = structuredClone(manifest);
    let fence = 1;
    for (let i = 1; i <= MAX_FEATURED_DELTA_DEPTH + 1; i++) {
      const next = structuredClone(previous);
      next.deployment.id = `delta-${i}`;
      next.deployment.createdAt = now + i;
      const page = next.pages[0];
      assert.ok(page);
      page.card.title = `Changed ${i}`;
      const rows = db.prepare(manifestReadSql(previous)).all();
      const depth = db.prepare(featuredPageDepthSql(`'${previous.deployment.id}'`)).get()?.depth;
      assert.equal(typeof depth, "number");
      db.exec(stageChangedManifestSql(next, previous.deployment.id, rows, Number(depth)));
      // Partial writes stay invisible; retries cannot overwrite staged values.
      assert.equal(
        db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
        previous.deployment.id,
      );
      verifyStoredManifest(
        next,
        db.prepare(deploymentReadSql(next)).get(),
        db.prepare(manifestReadSql(next)).all(),
      );
      const inserted = db
        .prepare("SELECT COUNT(*) AS n FROM home_featured_pages WHERE deployment_id=?")
        .get(next.deployment.id)?.n;
      assert.equal(inserted, i <= MAX_FEATURED_DELTA_DEPTH ? 1 : next.pages.length);
      db.exec(confirmManifestSql(next, { revision: 0, active: null }, now + 100, "stale"));
      assert.equal(
        db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
        previous.deployment.id,
      );
      db.exec(
        confirmManifestSql(
          next,
          { revision: fence++, active: previous.deployment.id },
          now + 100,
          `ok-${i}`,
        ),
      );
      db.exec(pruneFeaturedSql);
      previous = next;
    }
    assert.equal(db.prepare(featuredPageDepthSql(`'${previous.deployment.id}'`)).get()?.depth, 0);
    const withdrawn = structuredClone(previous);
    withdrawn.deployment.id = "withdrawn";
    const removed = withdrawn.pages.pop();
    assert.ok(removed);
    withdrawn.deployment.expectedCount--;
    const rows = db.prepare(manifestReadSql(previous)).all();
    db.exec(stageChangedManifestSql(withdrawn, previous.deployment.id, rows, 0));
    verifyStoredManifest(
      withdrawn,
      db.prepare(deploymentReadSql(withdrawn)).get(),
      db.prepare(manifestReadSql(withdrawn)).all(),
    );
    assert.equal(
      db
        .prepare("SELECT COUNT(*) AS n FROM home_featured_pages WHERE deployment_id='withdrawn'")
        .get()?.n,
      0,
    );
    assert.equal(
      db
        .prepare(
          "SELECT COUNT(*) AS n FROM home_featured_page_removals WHERE deployment_id='withdrawn'",
        )
        .get()?.n,
      1,
    );
    const restored = structuredClone(previous);
    restored.deployment.id = "restored";
    db.exec(stageManifestSql(withdrawn)); // Cannot turn a staged delta into a full set.
    verifyStoredManifest(
      withdrawn,
      db.prepare(deploymentReadSql(withdrawn)).get(),
      db.prepare(manifestReadSql(withdrawn)).all(),
    );
    db.exec(
      confirmManifestSql(
        withdrawn,
        { revision: fence++, active: previous.deployment.id },
        now + 100,
        "withdraw",
      ),
    );
    db.exec(
      stageChangedManifestSql(
        restored,
        withdrawn.deployment.id,
        db.prepare(manifestReadSql(withdrawn)).all(),
        1,
      ),
    );
    verifyStoredManifest(
      restored,
      db.prepare(deploymentReadSql(restored)).get(),
      db.prepare(manifestReadSql(restored)).all(),
    );
    assert.equal(
      db
        .prepare("SELECT COUNT(*) AS n FROM home_featured_pages WHERE deployment_id='restored'")
        .get()?.n,
      1,
    );
    db.exec(
      confirmManifestSql(
        restored,
        { revision: fence++, active: withdrawn.deployment.id },
        now + 100,
        "restore",
      ),
    );
    const alias = structuredClone(restored);
    alias.deployment.id = "delta-alias";
    db.exec(stageManifestSql(alias, restored.deployment.id));
    verifyStoredManifest(
      alias,
      db.prepare(deploymentReadSql(alias)).get(),
      db.prepare(manifestReadSql(alias)).all(),
    );
    // A new entry may take over a withdrawn route; removal keys have no username uniqueness conflict.
    const replacement = structuredClone(previous);
    replacement.deployment.id = "replacement";
    const replaced = replacement.pages[0];
    assert.ok(replaced);
    replaced.entryId += 1;
    db.exec(
      stageChangedManifestSql(
        replacement,
        previous.deployment.id,
        db.prepare(manifestReadSql(previous)).all(),
        0,
      ),
    );
    verifyStoredManifest(
      replacement,
      db.prepare(deploymentReadSql(replacement)).get(),
      db.prepare(manifestReadSql(replacement)).all(),
    );
    // Retained snapshot still has the language page removed from the newer one.
    verifyStoredManifest(
      previous,
      db.prepare(deploymentReadSql(previous)).get(),
      db.prepare(manifestReadSql(previous)).all(),
    );
    assert.throws(() => stageChangedManifestSql(restored, "withdrawn", rows, -1), /depth/);
  } finally {
    db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
test("unchanged proven deployments share pages, fence stale writers and retain sources", async () => {
  const { dir, manifest } = await fixture();
  const db = new DatabaseSync(":memory:");
  try {
    const migrations = path.resolve(import.meta.dirname, "../packages/db/migrations");
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(readFileSync(path.join(migrations, file), "utf8"));
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(stageManifestSql(manifest));
    db.exec(confirmManifestSql(manifest, { revision: 0, active: null }, now + 1, "first"));
    db.exec(
      "CREATE TABLE page_writes(n INTEGER); INSERT INTO page_writes VALUES(0); CREATE TRIGGER count_pages AFTER INSERT ON home_featured_pages BEGIN UPDATE page_writes SET n=n+1; END",
    );
    let active = manifest.deployment.id;
    for (let i = 1; i <= 5; i++) {
      const next = structuredClone(manifest);
      next.deployment.id = `reuse-${i}`;
      next.deployment.createdAt += i;
      const previous = { ...manifest, deployment: { ...manifest.deployment, id: active } };
      const rows = db.prepare(manifestReadSql(previous)).all();
      const firstRow = rows[0];
      assert.ok(firstRow);
      assert.equal(matchingPageSet(next, rows), true);
      for (const changed of [
        rows.slice(1),
        [...rows, firstRow],
        rows.map((r, j) => (j ? r : { ...r, card_json: "{}" })),
        rows.map((r, j) => (j ? r : { ...r, locale: "en" })),
      ])
        assert.equal(matchingPageSet(next, changed), false);
      db.exec(stageManifestSql(next, active));
      verifyStoredManifest(
        next,
        db.prepare(deploymentReadSql(next)).get(),
        db.prepare(manifestReadSql(next)).all(),
      );
      db.exec(confirmManifestSql(next, { revision: 0, active: null }, now + 20, "stale"));
      assert.equal(
        db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
        active,
      );
      db.exec(confirmManifestSql(next, { revision: i, active }, now + 20, `proof-${i}`));
      active = next.deployment.id;
      db.exec(pruneFeaturedSql);
      assert.equal(
        db.prepare("SELECT page_source_id FROM home_featured_deployments WHERE id=?").get(active)
          ?.page_source_id,
        manifest.deployment.id,
      );
      assert.equal(
        db.prepare("SELECT COUNT(*) AS n FROM home_featured_pages").get()?.n,
        manifest.pages.length,
      );
    }
    assert.equal(db.prepare("SELECT n FROM page_writes").get()?.n, 0);
    // A changed/withdrawn language page cannot reuse the old set.
    const withdrawn = structuredClone(manifest);
    withdrawn.pages.pop();
    withdrawn.deployment.expectedCount--;
    assert.equal(matchingPageSet(withdrawn, db.prepare(manifestReadSql(manifest)).all()), false);
  } finally {
    db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
async function fixture(siteOrigin = "https://site.example") {
  const dir = await mkdtemp(path.join(tmpdir(), "tgbox-featured-manifest-"));
  const data = structuredClone(devSiteData);
  data.entries = data.entries
    .slice(0, 1)
    .map((e) => ({ ...e, reportEntryId: 9001, title: "测试资源", avatarUrl: null }));
  const username = data.entries[0]?.username ?? "";
  for (const [locale, route] of Object.entries(featuredHomes)) {
    await mkdir(path.join(dir, route), { recursive: true });
    await writeFile(
      path.join(dir, route, "index.html"),
      `<link rel="canonical" href="${siteOrigin}${route}"><section data-home-featured data-featured-locale="${locale}" data-featured-build="build-a" hidden></section>`,
    );
  }
  // No English detail file: a translated or approved resource alone does not prove deployment.
  for (const locale of ["zh", "zh-hant"] as const) {
    const target = path.join(dir, detailPath(locale, username));
    await mkdir(target, { recursive: true });
    await writeFile(
      path.join(target, "index.html"),
      `<link rel="canonical" href="${siteOrigin}${detailPath(locale, username)}">`,
    );
  }
  const manifest = await buildFeaturedManifest({
    snapshot: data,
    client: dir,
    id: "build-a",
    revision,
    now,
    siteOrigin,
    mediaOrigin: "https://media.example",
  });
  return { dir, data, manifest };
}
test("manifest is tied to emitted language files and build-only Traditional conversion", async () => {
  const { dir, manifest } = await fixture();
  try {
    assert.equal(manifest.deployment.expectedCount, 2);
    assert.deepEqual(
      manifest.pages.map((p) => p.locale),
      ["zh", "zh-hant"],
    );
    assert.equal(manifest.pages[1]?.card.title, "測試資源");
    await verifyManifestFiles(manifest, dir);
    const first = manifest.pages[0];
    assert.ok(first);
    await writeFile(
      path.join(dir, detailPath(first.locale, first.username), "index.html"),
      "changed",
    );
    await assert.rejects(verifyManifestFiles(manifest, dir), /changed/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("manifest refuses duplicate identities, bad media and missing home identity", async () => {
  const { dir, data, manifest } = await fixture();
  try {
    assert.throws(
      () =>
        parseManifest({
          ...manifest,
          deployment: { ...manifest.deployment, expectedCount: 4 },
          pages: [...manifest.pages, ...manifest.pages],
        }),
      /Duplicate/,
    );
    const bad = structuredClone(manifest);
    if (bad.pages[0]) bad.pages[0].card.avatar = "https://evil.example/avatars/a.jpg";
    assert.throws(() => parseManifest(bad), /Unsafe/);
    await writeFile(path.join(dir, "index.html"), "no marker");
    await assert.rejects(
      buildFeaturedManifest({
        snapshot: data,
        client: dir,
        id: "build-a",
        revision,
        now,
        siteOrigin: manifest.siteOrigin,
        mediaOrigin: manifest.mediaOrigin,
      }),
      /identity/,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("successful deployment evidence rejects upload-only, old, wrong-worker and ambiguous output", () => {
  const record = {
    type: "deploy",
    version: 1,
    worker_name: "tgbox-web",
    version_id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    timestamp: new Date(now + 100).toISOString(),
  };
  assert.equal(
    deployedVersion(JSON.stringify(record), "tgbox-web", now, now + 200),
    record.version_id,
  );
  for (const output of [
    JSON.stringify({ ...record, type: "version-upload" }),
    JSON.stringify({ ...record, worker_name: "other" }),
    JSON.stringify({ ...record, timestamp: new Date(now - 1).toISOString() }),
    `${JSON.stringify(record)}\n${JSON.stringify(record)}`,
  ])
    assert.throws(() => deployedVersion(output, "tgbox-web", now, now + 200));
});
test("live proof requires all three matching homes; redirects, WAF and oversized HTML refuse activation", async () => {
  const { dir, manifest } = await fixture();
  try {
    const calls: string[] = [];
    const fetcher = (async (url: string | URL | Request) => {
      const route = new URL(String(url)).pathname;
      calls.push(route);
      return new Response(
        `<link rel="canonical" href="https://site.example${route}"><section data-home-featured data-featured-locale="${Object.entries(featuredHomes).find(([, r]) => r === route)?.[0]}" data-featured-build="build-a">`,
        { headers: { "Content-Type": "text/html" } },
      );
    }) as typeof fetch;
    await probeFeaturedBuild(manifest, fetcher);
    assert.deepEqual(calls, ["/", "/zh-hant/", "/en/"]);
    await assert.rejects(
      probeFeaturedBuild(
        manifest,
        (async () =>
          new Response("private challenge body", {
            status: 403,
            headers: { "cf-mitigated": "challenge", "Content-Type": "text/html" },
          })) as typeof fetch,
      ),
      {
        message:
          "Featured deployment probe refused for /: HTTP 403, challenge=true, html=true; no activation",
      },
    );
    for (const response of [
      new Response("", { status: 302 }),
      new Response("", { status: 403, headers: { "cf-mitigated": "challenge" } }),
      new Response("old build", { headers: { "Content-Type": "text/html" } }),
      new Response("x".repeat(2 * 1024 * 1024 + 1), { headers: { "Content-Type": "text/html" } }),
    ])
      await assert.rejects(probeFeaturedBuild(manifest, (async () => response) as typeof fetch));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("0034 to 0037 migration, staged manifest, fenced confirmation and rollback preserve existing business data", async () => {
  const { dir, manifest } = await fixture();
  const db = new DatabaseSync(":memory:");
  try {
    const migrations = path.resolve(import.meta.dirname, "../packages/db/migrations");
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith(".sql") && f < "0035")
      .sort())
      db.exec(readFileSync(path.join(migrations, file), "utf8"));
    db.exec(
      "INSERT INTO settings(key,value,updated_at) VALUES('rehearsal_sentinel','unchanged',1)",
    );
    const before = db.prepare("SELECT * FROM settings").all();
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith(".sql") && f >= "0035")
      .sort())
      db.exec(readFileSync(path.join(migrations, file), "utf8"));
    db.exec(stageManifestSql(manifest));
    verifyStoredManifest(
      manifest,
      db.prepare(deploymentReadSql(manifest)).get(),
      db.prepare(manifestReadSql(manifest)).all(),
    );
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      null,
    );
    db.exec(
      "UPDATE home_featured_control SET lease_token='old-generator',lease_until=9999999999999,pending_json='{}'",
    );
    db.exec(confirmManifestSql(manifest, { revision: 0, active: null }, now + 100, "confirm-a"));
    assert.deepEqual(
      {
        ...db
          .prepare(
            "SELECT active_deployment,revision,lease_token,pending_json FROM home_featured_control",
          )
          .get(),
      },
      { active_deployment: "build-a", revision: 1, lease_token: null, pending_json: null },
    );
    const other = parseManifest({
      ...manifest,
      deployment: { ...manifest.deployment, id: "build-b", createdAt: now + 200 },
    });
    db.prepare(
      "UPDATE home_featured_control SET cycle_revision=revision,cycle_seed='stable-seed',cycle_started_at=?,next_rotation_at=?",
    ).run(now, now + 86_400_000);
    db.exec(stageManifestSql(other));
    db.exec(confirmManifestSql(other, { revision: 0, active: null }, now + 300, "stale"));
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      "build-a",
    );
    db.exec(confirmManifestSql(other, { revision: 1, active: "build-a" }, now + 300, "confirm-b"));
    assert.deepEqual(
      {
        ...db
          .prepare(
            "SELECT cycle_revision,cycle_seed,cycle_started_at,next_rotation_at FROM home_featured_control",
          )
          .get(),
      },
      {
        cycle_revision: 2,
        cycle_seed: "stable-seed",
        cycle_started_at: now,
        next_rotation_at: now + 86_400_000,
      },
    );
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      "build-b",
    );
    // After redeploy/proof of the old build, rollback reactivates its retained manifest with a new fence.
    db.exec(
      confirmManifestSql(manifest, { revision: 2, active: "build-b" }, now + 400, "rollback-a"),
    );
    assert.equal(db.prepare("SELECT revision FROM home_featured_control").get()?.revision, 3);
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      "build-a",
    );
    assert.deepEqual(db.prepare("SELECT * FROM settings").all(), before);
    assert.equal(
      db
        .prepare(
          "SELECT json_extract(config_json,'$.enabled') AS enabled FROM home_featured_control",
        )
        .get()?.enabled,
      0,
    );
    const tampered = db.prepare(manifestReadSql(manifest)).all();
    if (tampered[0]) tampered[0].card_json = "{}";
    assert.throws(
      () => verifyStoredManifest(manifest, db.prepare(deploymentReadSql(manifest)).get(), tampered),
      /content/,
    );
  } finally {
    db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
test("workflow confirmation is opt-in, follows deploy and smoke, and precedes dirty clearing", async () => {
  const yaml = await readFile(
    new URL("../.github/workflows/build-deploy.yml", import.meta.url),
    "utf8",
  );
  assert.match(yaml, /HOME_FEATURED_MANIFEST_ENABLED:.*\|\| '0'/);
  assert.match(yaml, /HOME_FEATURED_CANDIDATES_ENABLED:.*\|\| '0'/);
  const candidateStep = yaml
    .split("      - name: Stage trusted featured candidate")[1]
    ?.split("      - name:")[0];
  assert.ok(candidateStep);
  assert.match(candidateStep, /!inputs\.verify_only.*HOME_FEATURED_CANDIDATES_ENABLED/);
  assert.match(candidateStep, /--remote --stage-only/);
  const input = yaml.split("      export_featured_evidence:")[1]?.split("\n#")[0];
  assert.ok(input);
  assert.match(input, /type: boolean\s+default: false/);
  const receiptStep = yaml
    .split("      - name: Save featured deployment receipt")[1]
    ?.split("      - name:")[0];
  assert.ok(receiptStep);
  assert.match(receiptStep, /always\(\).*steps\.dirty\.outputs\.build.*!inputs\.verify_only/);
  assert.match(
    receiptStep,
    /cp "\$RUNNER_TEMP\/featured-web-deploy\.jsonl" \.data\/home-featured-deploy\.jsonl/,
  );
  const packaging = yaml
    .split("      - name: Package featured confirmation evidence")[1]
    ?.split("      - name:")[0];
  assert.ok(packaging);
  assert.match(packaging, /always\(\).*steps\.dirty\.outputs\.build.*!inputs\.verify_only/);
  assert.match(packaging, /if: .*inputs\.export_featured_evidence/);
  assert.match(
    packaging,
    /node scripts\/home-featured-evidence\.ts --manifest \.data\/home-featured-manifest\.json --out \.data\/home-featured-files\.list/,
  );
  assert.match(
    packaging,
    /tar -czf \.data\/home-featured-static\.tar\.gz -C apps\/web\/dist --null -T "\$GITHUB_WORKSPACE\/\.data\/home-featured-files\.list"/,
  );
  assert.match(
    packaging,
    /sha256sum home-featured-static\.tar\.gz home-featured-deploy\.jsonl home-featured-manifest\.json/,
  );
  for (const name of [
    "home-featured-deploy.jsonl",
    "home-featured-static.tar.gz",
    "home-featured-evidence.sha256",
  ])
    assert.ok(
      yaml.split("      - name: Save public featured build evidence")[1]?.includes(`.data/${name}`),
    );
  const step = yaml
    .split("      - name: Confirm featured detail deployment")[1]
    ?.split("      - name:")[0];
  assert.ok(step);
  assert.match(step, /!inputs\.verify_only.*HOME_FEATURED_MANIFEST_ENABLED == '1'/);
  assert.ok(
    yaml.indexOf("- name: Deploy web") < yaml.indexOf("- name: Confirm featured detail deployment"),
  );
  assert.ok(
    yaml.indexOf("- name: Smoke-check the deployed site") <
      yaml.indexOf("- name: Confirm featured detail deployment"),
  );
  assert.ok(
    yaml.indexOf("- name: Confirm featured detail deployment") <
      yaml.indexOf("- name: Clear dirty flag"),
  );
});

test("partial staging cannot activate and quoted display text remains data", async () => {
  const { dir, manifest } = await fixture();
  const db = new DatabaseSync(":memory:");
  try {
    const migrations = path.resolve(import.meta.dirname, "../packages/db/migrations");
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(readFileSync(path.join(migrations, file), "utf8"));
    const first = manifest.pages[0];
    assert.ok(first);
    first.card.title = "O'Reilly'); DELETE FROM settings; --";
    const sql = stageManifestSql(manifest);
    db.exec(sql.split("\n").slice(0, 2).join("\n"));
    assert.throws(
      () =>
        verifyStoredManifest(
          manifest,
          db.prepare(deploymentReadSql(manifest)).get(),
          db.prepare(manifestReadSql(manifest)).all(),
        ),
      /count/,
    );
    db.exec(confirmManifestSql(manifest, { revision: 0, active: null }, now + 100, "incomplete"));
    assert.equal(
      db.prepare("SELECT active_deployment FROM home_featured_control").get()?.active_deployment,
      null,
    );
    db.exec(sql);
    verifyStoredManifest(
      manifest,
      db.prepare(deploymentReadSql(manifest)).get(),
      db.prepare(manifestReadSql(manifest)).all(),
    );
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE name='settings'").get());
  } finally {
    db.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test("retention keeps an old active rollback and two other confirmed builds, pruning failed staging", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const migrations = path.resolve(import.meta.dirname, "../packages/db/migrations");
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(readFileSync(path.join(migrations, file), "utf8"));
    for (let i = 0; i < 6; i++)
      db.prepare(
        "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at,confirmed_at) VALUES(?,?,0,1,?)",
      ).run(`build-${i}`, revision, i);
    db.exec(
      "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at) VALUES('failed','abc',0,1)",
    );
    db.exec("UPDATE home_featured_control SET active_deployment='build-0'");
    db.exec(pruneFeaturedSql);
    assert.deepEqual(
      db
        .prepare("SELECT id FROM home_featured_deployments ORDER BY id")
        .all()
        .map((r) => r.id),
      ["build-0", "build-4", "build-5"],
    );
  } finally {
    db.close();
  }
});

test("transported static archive preserves file proof and excludes private runtime files", async () => {
  const f = await fixture();
  const work = await mkdtemp(path.join(tmpdir(), "tgbox-featured-transport-"));
  const run = promisify(execFile);
  try {
    const dist = path.join(work, "dist");
    await mkdir(path.join(dist, "server"), { recursive: true });
    await cp(f.dir, path.join(dist, "client"), { recursive: true });
    await writeFile(path.join(dist, "server/wrangler.json"), JSON.stringify({ name: "tgbox-web" }));
    await writeFile(path.join(dist, ".dev.vars"), "private sentinel");
    await writeFile(path.join(dist, "server/index.js"), "private server sentinel");
    await mkdir(path.join(dist, "client/pagefind"));
    await writeFile(path.join(dist, "client/pagefind/index.js"), "unrelated search index");
    await writeFile(path.join(dist, "client/unrelated-image.png"), "unrelated public image");
    const files = manifestEvidenceFiles(f.manifest);
    assert.equal(files.length, f.manifest.pages.length + 4);
    assert.equal(new Set(files).size, files.length);
    for (const username of ["../escape", "bad\npath", "-C"]) {
      const invalid = structuredClone(f.manifest);
      const page = invalid.pages[0];
      assert.ok(page);
      page.username = username;
      page.card.username = username;
      assert.throws(() => manifestEvidenceFiles(invalid));
    }
    const manifestPath = path.join(work, "manifest.json");
    const fileList = path.join(work, "files.list");
    await writeFile(manifestPath, JSON.stringify(f.manifest));
    await run(process.execPath, [
      path.resolve(import.meta.dirname, "home-featured-evidence.ts"),
      "--manifest",
      manifestPath,
      "--out",
      fileList,
    ]);
    assert.deepEqual((await readFile(fileList, "utf8")).split("\0").filter(Boolean), files);
    const archive = path.join(work, "static.tar.gz");
    await run("tar", ["-czf", archive, "-C", dist, "--null", "-T", fileList]);
    const unpacked = path.join(work, "unpacked");
    await mkdir(unpacked);
    await run("tar", ["-xzf", archive, "-C", unpacked]);
    assert.deepEqual((await readdir(unpacked)).sort(), ["client", "server"]);
    assert.deepEqual(await readdir(path.join(unpacked, "server")), ["wrangler.json"]);
    await assert.rejects(readFile(path.join(unpacked, "client/pagefind/index.js")), {
      code: "ENOENT",
    });
    await assert.rejects(readFile(path.join(unpacked, "client/unrelated-image.png")), {
      code: "ENOENT",
    });
    await verifyManifestFiles(f.manifest, path.join(unpacked, "client"));
    const page = f.manifest.pages[0];
    assert.ok(page);
    await writeFile(
      path.join(unpacked, "client", detailPath(page.locale, page.username), "index.html"),
      "changed",
    );
    await assert.rejects(
      verifyManifestFiles(f.manifest, path.join(unpacked, "client")),
      /Built detail changed/,
    );
  } finally {
    await rm(f.dir, { recursive: true, force: true });
    await rm(work, { recursive: true, force: true });
  }
});

test("confirmation CLI uses actual local Wrangler D1 and a live HTTP proof, with idempotent replay", {
  timeout: 180_000,
}, async () => {
  const run = promisify(execFile);
  const root = path.resolve(import.meta.dirname, "..");
  let dir = "";
  const server = createServer(async (request, response) => {
    try {
      const route = new URL(request.url ?? "/", "http://localhost").pathname;
      if (!Object.values(featuredHomes).includes(route as "/")) throw new Error("Not a home");
      response.setHeader("Content-Type", "text/html");
      response.end(await readFile(path.join(dir, route, "index.html")));
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try {
    const f = await fixture(`http://127.0.0.1:${address.port}`);
    dir = f.dir;
    f.manifest.deployment.createdAt = Date.now() - 1000;
    const persist = path.join(dir, "state");
    const wrangler = path.join(root, "apps/bot/node_modules/wrangler/bin/wrangler.js");
    const env = { ...process.env, CI: "1" };
    // Execute the unchanged migration SQL in one native D1 import. Running migrations apply
    // separately boots a local runtime for every historical migration and is needlessly slow.
    const migrations = path.join(root, "packages/db/migrations");
    const bootstrap = path.join(dir, "bootstrap.sql");
    await writeFile(
      bootstrap,
      readdirSync(migrations)
        .filter((f) => f.endsWith(".sql"))
        .sort()
        .map((f) => readFileSync(path.join(migrations, f), "utf8"))
        .join("\n"),
    );
    await run(
      process.execPath,
      [
        wrangler,
        "d1",
        "execute",
        "tgbox",
        "--local",
        "--persist-to",
        persist,
        "--file",
        bootstrap,
        "--yes",
        "--json",
      ],
      { cwd: path.join(root, "apps/bot"), env, timeout: 90_000 },
    );
    const manifestPath = path.join(dir, "manifest.json");
    const receipt = path.join(dir, "receipt.json");
    await writeFile(manifestPath, JSON.stringify(f.manifest));
    const args = [
      path.join(root, "scripts/home-featured-confirm.ts"),
      "--local",
      "--persist-to",
      persist,
      "--client",
      dir,
      "--manifest",
      manifestPath,
      "--receipt",
      receipt,
    ];
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await run(process.execPath, args, { cwd: root, env, timeout: 75_000 });
      assert.match(result.stdout, /mode=local-rehearsal/);
      const proof = JSON.parse(await readFile(receipt, "utf8"));
      assert.equal(proof.mode, "local-rehearsal");
      assert.equal(proof.revision, 1);
      assert.equal(proof.workerVersion, "local-rehearsal");
    }
    const result = await run(
      process.execPath,
      [
        wrangler,
        "d1",
        "execute",
        "tgbox",
        "--local",
        "--persist-to",
        persist,
        "--json",
        "--command",
        "SELECT active_deployment,generation,revision,json_extract(config_json,'$.enabled') AS enabled FROM home_featured_control",
      ],
      { cwd: path.join(root, "apps/bot"), env },
    );
    assert.deepEqual(JSON.parse(result.stdout)[0].results[0], {
      active_deployment: "build-a",
      generation: 0,
      revision: 1,
      enabled: 0,
    });
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (dir) await rm(dir, { recursive: true, force: true });
  }
});

test("home rollover metadata includes only verified emitted locale files", async () => {
  const { dir, manifest } = await fixture();
  try {
    await embedFeaturedPages(dir, manifest);
    for (const [locale, route] of Object.entries(featuredHomes)) {
      const html = await readFile(path.join(dir, route, "index.html"), "utf8");
      const expected = manifest.pages
        .filter((p) => p.locale === locale)
        .map((p) => p.username.toLowerCase())
        .sort()
        .join(",");
      assert.ok(html.includes(`data-featured-pages="${expected}"`));
      if (locale === "en") assert.equal(expected, "");
    }
    await verifyManifestFiles(manifest, dir);
    await assert.rejects(embedFeaturedPages(dir, manifest), /Mismatched/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
