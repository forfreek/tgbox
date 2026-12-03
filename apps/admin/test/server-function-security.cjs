// Run against prepare-entry-report-smoke.cjs's auth fixture only. Never target production.
const assert = require("node:assert/strict");
const { createHmac } = require("node:crypto");
const { createRequire } = require("node:module");
const path = require("node:path");

const base = "http://127.0.0.1:8796";
const appRequire = createRequire(path.resolve(__dirname, "../package.json"));
const startRequire = createRequire(appRequire.resolve("@tanstack/react-start/package.json"));
const coreRequire = createRequire(startRequire.resolve("@tanstack/start-server-core/package.json"));
const marker = "TGBOX_SECURITY_REFLECTION_MARKER";

function identity(id = 900, token = "local-test") {
  const params = new URLSearchParams({
    user: JSON.stringify({ id, first_name: "Local security test" }),
    auth_date: String(Math.floor(Date.now() / 1000)),
  });
  const text = [...params]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join("\n");
  const key = createHmac("sha256", "WebAppData").update(token).digest();
  params.set("hash", createHmac("sha256", key).update(text).digest("hex"));
  return params.toString();
}

async function rpcId(module, name) {
  const response = await fetch(`${base}/src/functions/${module}.ts`);
  assert.equal(response.status, 200);
  const source = await response.text();
  const ids = [...source.matchAll(/createClientRpc\("([^"]+)"/g)].map((m) => m[1]);
  const id = ids.find((value) =>
    JSON.parse(Buffer.from(value, "base64url").toString()).export.startsWith(name),
  );
  assert.ok(id, `Missing ${name} RPC`);
  return id;
}

(async () => {
  const { toJSON } = coreRequire("seroval");
  const session = await rpcId("session", "$getSession_");
  const mutation = await rpcId("entry-reports", "$saveReportConfig_");
  let checks = 0;
  async function request(id, method, value, headers = {}) {
    const payload = JSON.stringify(toJSON(value));
    const response = await fetch(
      `${base}/_serverFn/${id}${method === "GET" ? `?payload=${encodeURIComponent(payload)}` : ""}`,
      {
        method,
        headers: { "content-type": "application/json", ...headers },
        ...(method === "POST" ? { body: payload } : {}),
      },
    );
    const text = await response.text();
    checks++;
    return { response, text };
  }
  for (const credentials of [undefined, identity(44), identity(900, "forged")]) {
    const r = await request(
      session,
      "GET",
      {},
      credentials ? { "X-Telegram-Init-Data": credentials } : {},
    );
    assert.equal(r.response.status, 401);
  }
  const admin = { "X-Telegram-Init-Data": identity() };
  const control = await request(session, "GET", {}, { ...admin, "x-tsr-serverfn": "true" });
  assert.equal(control.response.status, 200);
  assert.ok(control.text.includes("tg:900"));

  // Inject internal middleware fields through both query and JSON transports.
  const html = `<script>${marker}</script>`;
  const variants = [
    { result: { status: 200, headers: { "content-type": "text/html" }, body: html } },
    { error: { status: 200, headers: { "content-type": "text/html" }, body: html } },
    {
      context: { auth: { actor: marker }, result: html },
      result: html,
      sendContext: { actor: marker },
    },
  ];
  for (const [id, method] of [
    [session, "GET"],
    [mutation, "POST"],
  ]) {
    for (const payload of variants) {
      for (const rpcHeader of [false, true]) {
        const r = await request(id, method, payload, rpcHeader ? { "x-tsr-serverfn": "true" } : {});
        assert.ok(
          r.response.status >= 400,
          `Unauthenticated ${method} returned ${r.response.status}`,
        );
        assert.ok(!r.text.includes(marker), `Reflected internal fields in ${method}`);
        assert.ok(!r.response.headers.get("content-type")?.includes("text/html"));
      }
    }
  }
  const spoofed = await request(session, "GET", variants[2], {
    ...admin,
    "x-tsr-serverfn": "true",
  });
  assert.equal(spoofed.response.status, 200);
  assert.ok(spoofed.text.includes("tg:900") && !spoofed.text.includes(marker));

  // Correct method enforcement happens before JSON decoding or business mutation.
  const wrongMethod = await request(session, "POST", variants[0], admin);
  assert.equal(wrongMethod.response.status, 405);
  const invalidWrite = await request(
    mutation,
    "POST",
    { data: {} },
    { ...admin, origin: base, "x-tsr-serverfn": "true" },
  );
  assert.ok(
    invalidWrite.text.includes("$TSR/Error") && invalidWrite.text.includes("expectedVersion"),
  );
  assert.ok(!invalidWrite.text.includes(marker));
  const configId = await rpcId("entry-reports", "$config_");
  const read = await request(configId, "GET", {}, { ...admin, "x-tsr-serverfn": "true" });
  assert.equal(read.response.status, 200);
  const config = coreRequire("seroval").fromCrossJSON(JSON.parse(read.text), {}).result;
  assert.ok(config?.version && config.value);
  const input = { data: { value: config.value, expectedVersion: config.version } };
  const crossSite = await request(mutation, "POST", input, {
    ...admin,
    origin: "https://other.example",
    "x-tsr-serverfn": "true",
  });
  assert.equal(crossSite.response.status, 403);
  // Save the same disabled fixture settings through the real POST handler, then read back.
  assert.equal(config.value.enabled, false);
  const saved = await request(mutation, "POST", input, {
    ...admin,
    origin: base,
    "x-tsr-serverfn": "true",
  });
  assert.equal(saved.response.status, 200);
  assert.equal(coreRequire("seroval").fromCrossJSON(JSON.parse(saved.text), {}).result.ok, true);
  const readBack = await request(configId, "GET", {}, { ...admin, "x-tsr-serverfn": "true" });
  assert.deepEqual(
    coreRequire("seroval").fromCrossJSON(JSON.parse(readBack.text), {}).result.value,
    config.value,
  );
  console.log(
    JSON.stringify({
      checks,
      localFixtureMutationsPerformed: 1,
      result: "transport reflection rejected; legitimate signed session preserved",
    }),
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
