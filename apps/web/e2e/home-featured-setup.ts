import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defaultFeaturedConfig, type FeaturedPayload, HOME_FEATURED_KEY } from "@tgbox/shared";
import { devSiteData } from "../src/lib/dev-site-data.ts";

/** Actual built Web Worker + isolated local KV/assets; no production bindings or API mocks. */
export default async function setup() {
  const root = path.resolve(import.meta.dirname, "..");
  const work = path.join(root, "node_modules/.cache/home-featured-e2e");
  const output = path.join(work, "build");
  mkdirSync(work, { recursive: true });
  const data = structuredClone(devSiteData);
  const source = data.entries[0];
  if (!source) throw new Error("Missing fixture entry");
  const featured = Array.from({ length: 30 }, (_, index) => ({
    ...structuredClone(source),
    username: `featured_${String(index).padStart(2, "0")}`,
    title: `精选资源 ${index + 1} Telegram 工具与技术交流`,
    titleEn: `Featured resource ${index + 1} — tools and technology`,
    avatar: null,
  }));
  data.entries.push(...featured);
  const dataPath = path.join(work, "site-data.json");
  writeFileSync(dataPath, JSON.stringify(data));
  execFileSync(
    process.execPath,
    [path.join(root, "node_modules/astro/bin/astro.mjs"), "build", "--outDir", output],
    {
      cwd: root,
      env: {
        ...process.env,
        SITE_DATA_PATH: dataPath,
        SITE_URL: "http://127.0.0.1:4329",
        TGBOX_FEATURED_BUILD_ID: "motion-e2e",
        TGBOX_BUILD_CACHE_DIR: path.join(work, "astro-cache"),
      },
      stdio: "pipe",
      maxBuffer: 16 * 1024 * 1024,
    },
  );
  const generated = JSON.parse(readFileSync(path.join(output, "server/wrangler.json"), "utf8"));
  const configPath = path.join(work, "wrangler.json");
  writeFileSync(
    configPath,
    JSON.stringify({
      name: "tgbox-featured-local-test",
      main: path.resolve(output, "server", generated.main),
      compatibility_date: generated.compatibility_date,
      compatibility_flags: ["nodejs_compat"],
      assets: {
        directory: path.join(output, "client"),
        binding: "ASSETS",
        run_worker_first: generated.assets.run_worker_first,
        not_found_handling: "404-page",
      },
      kv_namespaces: [{ binding: "PUBLIC_CACHE", id: "00000000000000000000000000000000" }],
      vars: { R2_PUBLIC_URL: "https://media.example" },
    }),
  );
  const now = Date.now();
  const cards = featured.map((entry, i) => ({
    username: entry.username,
    title: entry.title,
    kind: entry.kind,
    category: entry.category,
    categoryName: "技术与工具",
    avatar: null,
    verified: i % 3 === 0,
  }));
  const payload: FeaturedPayload = {
    schemaVersion: 1,
    configVersion: 1,
    configRevision: 1,
    generation: 1,
    enabled: true,
    deploymentId: "motion-e2e",
    authorityCheckedAt: now,
    generatedAt: now,
    validUntil: now + 900_000,
    nextRotationAt: now + 86_400_000,
    display: defaultFeaturedConfig.display,
    locales: {
      zh: cards,
      "zh-hant": cards.map((c, i) => ({
        ...c,
        title: `精選資源 ${i + 1} 技術與工具交流`,
        categoryName: "技術與工具",
      })),
      en: cards.map((c, i) => ({
        ...c,
        title: `Featured resource ${i + 1} — tools and technology`,
        categoryName: "Technology",
      })),
    },
  };
  const payloadPath = path.join(work, "payload.json");
  writeFileSync(payloadPath, JSON.stringify(payload));
  const wrangler = path.join(root, "node_modules/wrangler/bin/wrangler.js");
  const persist = path.join(work, "state");
  execFileSync(
    process.execPath,
    [
      wrangler,
      "kv",
      "key",
      "put",
      HOME_FEATURED_KEY,
      "--path",
      payloadPath,
      "--binding",
      "PUBLIC_CACHE",
      "--local",
      "--persist-to",
      persist,
      "--config",
      configPath,
    ],
    { cwd: root, stdio: "pipe" },
  );
  const child = spawn(
    process.execPath,
    [
      wrangler,
      "dev",
      "--local",
      "--ip",
      "127.0.0.1",
      "--port",
      "4329",
      "--persist-to",
      persist,
      "--config",
      configPath,
    ],
    { cwd: root, stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
  );
  let log = "";
  child.stdout.on("data", (chunk) => {
    log = (log + chunk).slice(-12000);
  });
  child.stderr.on("data", (chunk) => {
    log = (log + chunk).slice(-12000);
  });
  for (let attempt = 0; attempt < 120; attempt++) {
    if (child.exitCode !== null) throw new Error(`Local Worker exited: ${log}`);
    try {
      const response = await fetch("http://127.0.0.1:4329/");
      if ((await response.text()).includes('class="featured-card"'))
        return () => {
          child.kill();
        };
    } catch {
      /* Local workerd is starting. */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  child.kill();
  throw new Error(`Local Worker did not become ready: ${log}`);
}
