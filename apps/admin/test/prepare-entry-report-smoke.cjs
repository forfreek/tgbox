// Dedicated loopback-only fixture. No production bindings, Secrets, or remote requests.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const app = path.resolve(__dirname, ".."),
  root = path.resolve(app, "../.."),
  cache = path.join(app, "node_modules/.cache");
const state = path.join(root, ".data/entry-report-admin-test");
fs.mkdirSync(cache, { recursive: true });
const config = path.join(cache, "report-admin.wrangler.json");
fs.writeFileSync(
  config,
  JSON.stringify({
    name: "tgbox-admin-local-report-test",
    main: "../../src/worker.ts",
    compatibility_date: "2026-09-15",
    compatibility_flags: ["nodejs_compat"],
    d1_databases: [
      {
        binding: "DB",
        database_name: "local-report-admin",
        database_id: "00000000-0000-0000-0000-000000000003",
        migrations_dir: "../../../../packages/db/migrations",
      },
    ],
    vars: {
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
  path.join(cache, "report-admin.vite.config.ts"),
  `import path from 'node:path';import {cloudflare} from '@cloudflare/vite-plugin';import {tanstackStart} from '@tanstack/react-start/plugin/vite';import react from '@vitejs/plugin-react';import tailwind from '@tailwindcss/vite';import {defineConfig} from 'vite';export default defineConfig({server:{port:8795,strictPort:true,host:'127.0.0.1'},resolve:{alias:{'@':path.resolve('src')}},plugins:[cloudflare({configPath:'node_modules/.cache/report-admin.wrangler.json',remoteBindings:false,viteEnvironment:{name:'ssr'},persistState:{path:path.resolve('../../.data/entry-report-admin-test')}}),tanstackStart(),react(),tailwind()]});`,
);
const authConfig = JSON.parse(fs.readFileSync(config, "utf8"));
authConfig.vars.ADMIN_DEV_BYPASS = "";
fs.writeFileSync(path.join(cache, "report-admin-auth.wrangler.json"), JSON.stringify(authConfig));
fs.writeFileSync(
  path.join(cache, "report-admin-auth.vite.config.ts"),
  fs
    .readFileSync(path.join(cache, "report-admin.vite.config.ts"), "utf8")
    .replace("port:8795", "port:8796")
    .replace("report-admin.wrangler.json", "report-admin-auth.wrangler.json"),
);
const cli = path.join(path.dirname(require.resolve("wrangler/package.json")), "bin/wrangler.js");
const run = (args) =>
  execFileSync(
    process.execPath,
    [cli, ...args, "--local", "--config", config, "--persist-to", state],
    { cwd: app, stdio: "pipe" },
  );
run(["d1", "migrations", "apply", "DB"]);
let sql =
  "DELETE FROM entry_report_notices;DELETE FROM entry_reports;DELETE FROM audit_log;DELETE FROM settings WHERE key='entry_report';DELETE FROM entries;\n";
const now = Date.now();
// Invalid historical storage must fail closed without returning its raw unknown fields.
sql += `INSERT INTO settings(key,value,updated_at) VALUES('entry_report','{"REPORT_TURNSTILE_SECRET":"legacy-secret-not-returned"}',${now});\n`;
for (let i = 1; i <= 27; i++) {
  const subject = randomUUID();
  sql += `INSERT INTO entries(id,username,kind,category_id,title,listed_at,updated_at) VALUES(${i},'report_${i}','channel',1,'示例资源 ${i}',${now},${now});INSERT INTO entry_report_subjects(entry_id,subject_key) VALUES(${i},'${subject}');\n`;
  for (let j = 0; j < (i === 27 ? 27 : 1); j++)
    sql += `INSERT INTO entry_reports(id,request_id,entry_id,subject_key,username,title,kind,reason,note,source,identity_kind,identity_key,ip_key,created_at) VALUES('${randomUUID()}','${randomUUID()}',${i},'${subject}','report_${i}','示例资源 ${i}','channel','gone','<script>plain text</script>','${j % 2 ? "miniapp" : "web"}','anonymous','test-only-identity-${i}-${j}','test-only-ip',${now + j});\n`;
}
const seed = path.join(cache, "report-admin-seed.sql");
fs.writeFileSync(seed, sql);
run(["d1", "execute", "DB", "--file", seed]);
console.log("Prepared isolated local report Admin fixture at port 8795; production unchanged.");
