// Dedicated promotion-image loopback-only fixture. No production bindings, Secrets, or remote requests.
process.env.CI = "true";
process.env.WRANGLER_SEND_METRICS = "false";
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const app = path.resolve(__dirname, ".."),
  root = path.resolve(app, "../.."),
  cache = path.join(app, "node_modules/.cache");
const state = path.join(root, ".data/promotion-image-admin-test");
fs.mkdirSync(cache, { recursive: true });
const config = path.join(cache, "image-admin.wrangler.json");
fs.writeFileSync(
  config,
  JSON.stringify({
    name: "tgbox-admin-local-image-test",
    main: "../../src/worker.ts",
    compatibility_date: "2026-09-15",
    compatibility_flags: ["nodejs_compat"],
    d1_databases: [
      {
        binding: "DB",
        database_name: "local-image-admin",
        database_id: "00000000-0000-0000-0000-000000000003",
        migrations_dir: "../../../../packages/db/migrations",
      },
    ],
    r2_buckets: [{ binding: "MEDIA", bucket_name: "local-image-test" }],
    vars: {
      R2_PUBLIC_URL: "https://media.test",
      ADMIN_DEV_BYPASS: "1",
      CF_ACCESS_TEAM_DOMAIN: "",
      CF_ACCESS_AUD: "",
      ADMIN_IDS: "900",
      ADMIN_EMAILS: "",
      BOT_TOKEN: "local-test",
      GITHUB_REPO: "",
      GITHUB_DISPATCH_TOKEN: "",
      SITE_URL: "https://site.example",
      SETTINGS_KEY: "",
      REPORT_IDENTITY_SECRET: "i".repeat(32),
      REPORT_SESSION_SECRET: "s".repeat(32),
      REPORT_TURNSTILE_SECRET: "local-test-turnstile-secret",
    },
  }),
);
fs.writeFileSync(
  path.join(cache, "image-admin.vite.config.ts"),
  `import path from 'node:path';import {cloudflare} from '@cloudflare/vite-plugin';import {tanstackStart} from '@tanstack/react-start/plugin/vite';import react from '@vitejs/plugin-react';import tailwind from '@tailwindcss/vite';import {defineConfig} from 'vite';export default defineConfig({server:{port:8797,strictPort:true,host:'127.0.0.1'},resolve:{alias:{'@':path.resolve('src')}},plugins:[cloudflare({configPath:'node_modules/.cache/image-admin.wrangler.json',remoteBindings:false,viteEnvironment:{name:'ssr'},persistState:{path:path.resolve('../../.data/promotion-image-admin-test')}}),tanstackStart(),react(),tailwind()]});`,
);
const cli = path.join(path.dirname(require.resolve("wrangler/package.json")), "bin/wrangler.js");
const run = (args) =>
  execFileSync(
    process.execPath,
    [cli, ...args, "--local", "--config", config, "--persist-to", state],
    { cwd: app, stdio: "inherit" },
  );
run(["d1", "migrations", "apply", "DB"]);

const now = Date.now();
const banner = JSON.stringify({
  title: "测试广告",
  subtitle: "每日更新",
  href: "https://example.com",
  translations: { en: { title: "Example", subtitle: "Daily" } },
}).replaceAll("'", "''");
const seed = path.join(cache, "image-admin-seed.sql");
fs.writeFileSync(
  seed,
  `DELETE FROM promotions;INSERT INTO promotions(id,kind,banner,starts_at,ends_at,created_at) VALUES(1,'banner','${banner}',${now},${now + 86400000},${now});`,
);
run(["d1", "execute", "DB", "--file", seed]);
console.log("Local image fixture ready at 8797");
