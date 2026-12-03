// Replay UI requests against the dedicated auth fixture at 8796 (dev bypass disabled at boot).
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { createHmac } = require("node:crypto");
const evidence = path.join(os.tmpdir(), "tgbox-entry-report-admin-qa");
const rows = JSON.parse(fs.readFileSync(path.join(evidence, "requests.json"), "utf8"));
const routes = [
  ...new Map(
    rows
      .filter((r) => r.url.includes("/_serverFn/"))
      .map((r) => [new URL(r.url).pathname, { ...r, url: r.url.replace(":8795", ":8796") }]),
  ).values(),
];
function signed(user, token = "local-test") {
  const p = new URLSearchParams({
    user: JSON.stringify(user),
    auth_date: String(Math.floor(Date.now() / 1000)),
  });
  const text = [...p.entries()]
    .map((pair) => pair.join("="))
    .sort()
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  p.set("hash", createHmac("sha256", secret).update(text).digest("hex"));
  return p.toString();
}
async function request(r, headers = {}) {
  return fetch(r.url, {
    method: r.method,
    headers: { "x-tsr-serverfn": "true", "content-type": "application/json", ...headers },
    ...(r.body ? { body: r.body } : {}),
  });
}
(async () => {
  const checks = [];
  // Dev RPC IDs are registered when Vite transforms their client module, as a browser would.
  await fetch("http://127.0.0.1:8796/entry-reports");
  await fetch("http://127.0.0.1:8796/src/functions/entry-reports.ts");
  if (routes.length !== 6) throw Error("Expected session plus five report functions");
  for (const [name, headers] of [
    ["no credentials", {}],
    [
      "valid non-admin Telegram identity",
      { "X-Telegram-Init-Data": signed({ id: 44, first_name: "Other" }) },
    ],
    [
      "forged administrator Telegram identity",
      { "X-Telegram-Init-Data": signed({ id: 900, first_name: "Fake" }, "wrong-token") },
    ],
    ["untrusted Access header", { "Cf-Access-Jwt-Assertion": "forged" }],
  ]) {
    for (const route of routes) {
      const response = await request(route, headers);
      if (response.status !== 401) throw Error(`${name}: expected 401, got ${response.status}`);
    }
    checks.push(`${name}: ${routes.length} real server functions returned 401`);
  }
  const admin = { "X-Telegram-Init-Data": signed({ id: 900, first_name: "Admin" }) };
  for (const route of routes) {
    if (route.method === "GET") {
      if ((await request(route, admin)).status !== 200) throw Error("Signed admin GET rejected");
    } else
      for (const origin of [undefined, "https://other.example", "null"]) {
        const response = await request(route, { ...admin, ...(origin ? { origin } : {}) });
        if (response.status !== 403)
          throw Error(`Admin write Origin ${origin}: expected 403, got ${response.status}`);
      }
  }
  checks.push(
    "signed administrator reads succeed; both mutations reject absent/cross-site/null Origin",
  );
  const body = JSON.stringify({ checks, mutationsPerformed: 0 }, null, 2);
  fs.writeFileSync(path.join(evidence, "auth-result.json"), body);
  console.log(body);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
