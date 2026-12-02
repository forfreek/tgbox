import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { type CoreContext, entryReportDigest, saveEntryReportSettings } from "@tgbox/core";
import {
  createDb,
  insertApprovedEntry,
  pruneEntryReportRequests,
  readEntryReportSettings,
  writeEntryReportSettings,
} from "@tgbox/db";
import type { EntryReportSettings } from "@tgbox/shared";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import { entryReportApi } from "../src/lib/entry-report-api.ts";
import {
  issueReportSession,
  REPORT_COOKIE,
  readReportJson,
  reportClientIp,
  verifyReportSession,
} from "../src/lib/entry-report-security.ts";
import { BOT_TOKEN, initData } from "./init-data.ts";

const runtime = {
  ...env,
  BOT_TOKEN,
  REPORT_IDENTITY_SECRET: "identity-report-secret".repeat(3),
  REPORT_SESSION_SECRET: "session-report-secret".repeat(3),
  REPORT_TURNSTILE_SECRET: "test-only-secret",
};
const origin = "https://tgbox.test";
const db = createDb(env.DB);
const settings: EntryReportSettings = {
  enabled: true,
  turnstileEnabled: false,
  sitekey: "test-sitekey",
  origins: [origin],
  limits: { telegramDaily: 5, anonymousDaily: 2, ipDaily: 20, globalDaily: 100, cooldownMs: 60000 },
  attempts: { ipPerMinute: 20, globalPerMinute: 100 },
};
let entryId: number;
const core: CoreContext = {
  db,
  now: () => Date.now(),
  fetch: async () => {
    throw new Error("unexpected fetch");
  },
  config: { GITHUB_REPO: "", GITHUB_DISPATCH_TOKEN: "" },
};
const input = () => ({ requestId: crypto.randomUUID(), entryId, reason: "gone", note: "test" });
const verified = () =>
  Response.json({ success: true, hostname: "tgbox.test", action: "entry_report" });
let fetcher = vi.fn<typeof fetch>(async () => verified());
function request(value: unknown = {}, headers: Record<string, string> = {}, method = "POST") {
  return new Request(`${origin}/api/reports`, {
    method,
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      "CF-Connecting-IP": "192.0.2.1",
      ...headers,
    },
    ...(method === "GET" ? {} : { body: JSON.stringify(value) }),
  });
}
const call = (
  value: unknown,
  headers: Record<string, string> = {},
  source: "web" | "miniapp" = "miniapp",
) =>
  entryReportApi(
    request(value, {
      ...(source === "miniapp" ? { "X-Telegram-Init-Data": initData({ id: 42 }) } : {}),
      ...headers,
    }),
    runtime,
    source,
    "submit",
    fetcher,
  );
const set = async (patch: Partial<EntryReportSettings> = {}) =>
  writeEntryReportSettings(db, JSON.stringify({ ...settings, ...patch }), Date.now());
async function cookie() {
  const response = await entryReportApi(request({}), runtime, "web", "session", fetcher);
  expect(response.status).toBe(200);
  return response.headers.get("Set-Cookie")?.split(";")[0] ?? "";
}
const count = async () =>
  await env.DB.prepare("SELECT count(*) AS n FROM entry_reports").first<{ n: number }>();
beforeAll(async () => {
  await applyD1Migrations(env.DB, env.CORE_MIGRATIONS);
  await env.DB.prepare(
    "INSERT OR IGNORE INTO categories(id,slug,kind,name_zh,name_en,sort) VALUES(1,'tech','channel','科技','Tech',0)",
  ).run();
  entryId = (
    await insertApprovedEntry(db, {
      entry: {
        username: "report_target",
        title: "Report target",
        kind: "channel",
        categoryId: 1,
        listedAt: Date.now(),
      },
      stats: { statsWrittenAt: Date.now() },
      tagIds: [],
      now: Date.now(),
    })
  ).id;
});
beforeEach(async () => {
  await env.DB.batch(
    [
      "entry_reports",
      "entry_report_subjects",
      "entry_report_attempts",
      "entry_report_proofs",
      "blacklist",
    ].map((t) => env.DB.prepare(`DELETE FROM ${t}`)),
  );
  await set();
  fetcher = vi.fn<typeof fetch>(async () => verified());
});

test("absent/corrupt settings default closed, without creating config or attempts", async () => {
  await env.DB.prepare("DELETE FROM settings WHERE key='entry_report'").run();
  expect((await call(input())).status).toBe(503);
  expect(await readEntryReportSettings(db)).toBe(null);
  await writeEntryReportSettings(db, '{"enabled":true}', Date.now());
  expect((await call(input())).status).toBe(503);
  expect(await count()).toEqual({ n: 0 });
});
test("public config contains only minimal fields and never caches", async () => {
  await set({ turnstileEnabled: true });
  const response = await entryReportApi(request({}, {}, "GET"), runtime, "web", "config", fetcher);
  expect(await response.json()).toEqual({
    enabled: true,
    turnstileEnabled: true,
    sitekey: "test-sitekey",
    action: "entry_report",
  });
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(response.headers.get("Set-Cookie")).toBe(null);
});
test("website issues secure signed session and stores only hashes", async () => {
  const session = await cookie();
  expect((await call(input(), { Cookie: session }, "web")).status).toBe(200);
  const row = await env.DB.prepare(
    "SELECT identity_kind,identity_key,ip_key,source FROM entry_reports",
  ).first();
  expect(row).toMatchObject({ identity_kind: "anonymous", source: "web" });
  expect(row?.identity_key).toMatch(/^[a-f0-9]{64}$/);
  expect(JSON.stringify(row)).not.toContain("192.0.2.1");
  const response = await entryReportApi(request({}), runtime, "web", "session", fetcher);
  expect(response.headers.get("Set-Cookie")).toContain("Secure; HttpOnly; SameSite=Strict");
});
test("valid session reused without extending its lifetime", async () => {
  const session = await cookie();
  const response = await entryReportApi(
    request({}, { Cookie: session }),
    runtime,
    "web",
    "session",
    fetcher,
  );
  expect(response.headers.get("Set-Cookie")).toBe(null);
});
test("anonymous cookie rejects tampering, expiry and wrong key", async () => {
  const issued = await issueReportSession(runtime.REPORT_SESSION_SECRET, 1000);
  expect(
    await verifyReportSession(runtime.REPORT_SESSION_SECRET, issued.token, 1000),
  ).toMatchObject({ id: issued.id });
  expect(await verifyReportSession(runtime.REPORT_SESSION_SECRET, issued.token, issued.exp)).toBe(
    null,
  );
  expect(await verifyReportSession(runtime.REPORT_IDENTITY_SECRET, issued.token, 1000)).toBe(null);
  expect(await verifyReportSession(runtime.REPORT_SESSION_SECRET, `${issued.token}0`, 1000)).toBe(
    null,
  );
  expect((await call(input(), { Cookie: `${REPORT_COOKIE}=bad` }, "web")).status).toBe(401);
});
test("missing/duplicate cookie and arbitrary Telegram headers cannot authenticate website", async () => {
  expect((await call(input(), {}, "web")).status).toBe(401);
  const session = await cookie();
  expect((await call(input(), { Cookie: `${session}; ${session}` }, "web")).status).toBe(401);
  expect(
    (await call(input(), { "X-Telegram-Init-Data": initData({ id: 42 }) }, "web")).status,
  ).toBe(401);
});
test("verified Mini App identity ignores spoofed identity fields and blocks blacklist", async () => {
  expect((await call({ ...input(), userId: 1 })).status).toBe(400);
  expect((await call(input(), { "X-Telegram-Init-Data": "forged" })).status).toBe(401);
  expect(
    (
      await call(input(), {
        "X-Telegram-Init-Data": initData({ id: 42 }, { authDateMs: Date.now() - 25 * 3600000 }),
      })
    ).status,
  ).toBe(401);
  await env.DB.prepare(
    "INSERT INTO blacklist(type,value,reason,created_at) VALUES('user','42','test',?)",
  )
    .bind(Date.now())
    .run();
  expect((await call(input())).status).toBe(403);
  expect(fetcher).not.toHaveBeenCalled();
});
test("duplicate initData fields are refused", async () => {
  expect(
    (await call(input(), { "X-Telegram-Init-Data": `${initData({ id: 42 })}&user={}` })).status,
  ).toBe(401);
});
test.each(["https://evil.test", "null", ""])(
  "rejects cross-site Origin %s before attempts",
  async (value) => {
    expect((await call(input(), { Origin: value })).status).toBe(403);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_report_attempts").first()).toEqual(
      { n: 0 },
    );
  },
);
test("method, content type and origin allowlist enforced", async () => {
  expect((await entryReportApi(request({}, {}, "GET"), runtime, "web", "submit")).status).toBe(405);
  expect((await call(input(), { "Content-Type": "text/plain" })).status).toBe(415);
  await set({ origins: ["https://elsewhere.test"] });
  expect((await call(input())).status).toBe(403);
});
test("IP accepts canonical IPv6, rejects forwarding spoof, missing IP and Worker proxy", async () => {
  expect(reportClientIp(request({}, { "CF-Connecting-IP": "2001:0db8:0:0:0:0:0:1" }))).toBe(
    "2001:db8::1",
  );
  expect(
    reportClientIp(
      request({}, { "CF-Connecting-IP": "192.0.2.1", "CF-Connecting-IPv6": "2001:db8::9" }),
    ),
  ).toBe("192.0.2.1");
  expect(
    reportClientIp(
      request({}, { "CF-Connecting-IP": "240.1.2.3", "CF-Connecting-IPv6": "2001:0db8::1" }),
    ),
  ).toBe("2001:db8::1");
  expect(
    (await call(input(), { "CF-Connecting-IP": "", "X-Forwarded-For": "192.0.2.2" })).status,
  ).toBe(401);
  expect((await call(input(), { "CF-Worker": "other.test" })).status).toBe(401);
});
test("malformed JSON and lying content length cannot bypass stream cap", async () => {
  const bad = request({});
  const req = new Request(bad.url, { method: "POST", headers: bad.headers, body: "{" });
  expect((await entryReportApi(req, runtime, "web", "submit", fetcher)).status).toBe(400);
  const huge = new Request(bad.url, {
    method: "POST",
    headers: { ...Object.fromEntries(bad.headers), "Content-Length": "1" },
    body: "x".repeat(8193),
  });
  await expect(readReportJson(huge)).rejects.toThrow("body_size");
  expect((await call(input(), { "Content-Length": "9000" })).status).toBe(400);
});
test("invalid attempts consume atomic rate budget without spending effective-report count", async () => {
  await set({ attempts: { ipPerMinute: 2, globalPerMinute: 100 } });
  const responses = await Promise.all(Array.from({ length: 8 }, () => call({})));
  expect(responses.filter((r) => r.status === 400)).toHaveLength(2);
  expect(responses.filter((r) => r.status === 429)).toHaveLength(6);
  expect(await count()).toEqual({ n: 0 });
});
test("global attempts cover multiple IPs and session issuance", async () => {
  await set({ attempts: { ipPerMinute: 20, globalPerMinute: 2 } });
  const results = await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      entryReportApi(
        request({}, { "CF-Connecting-IP": `192.0.2.${i + 1}` }),
        runtime,
        "web",
        "session",
        fetcher,
      ),
    ),
  );
  expect(results.filter((r) => r.status === 200)).toHaveLength(2);
  expect(results.filter((r) => r.status === 429)).toHaveLength(6);
});
test("verification off ignores old proof and still deduplicates", async () => {
  const value = { ...input(), turnstileToken: "old-expired" };
  expect((await call(value)).status).toBe(200);
  expect(await (await call(value)).json()).toMatchObject({ ok: true, duplicate: true });
  expect((await call({ ...input(), turnstileToken: "old" })).status).toBe(429);
  expect(fetcher).not.toHaveBeenCalled();
});
test("old form must pass verification after switch on", async () => {
  await set({ turnstileEnabled: true });
  expect((await call(input())).status).toBe(403);
  expect(await count()).toEqual({ n: 0 });
});
test("siteverify checks hostname/action, expiry failures and HTTP failures", async () => {
  await set({ turnstileEnabled: true });
  for (const response of [
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: true, hostname: "evil.test", action: "entry_report" },
    { success: true, hostname: "tgbox.test", action: "search_analytics" },
  ]) {
    fetcher.mockResolvedValueOnce(Response.json(response));
    expect((await call({ ...input(), turnstileToken: crypto.randomUUID() })).status).toBe(403);
  }
  fetcher.mockResolvedValueOnce(new Response("upstream", { status: 503 }));
  expect((await call({ ...input(), turnstileToken: "http-failure" })).status).toBe(503);
  expect(await count()).toEqual({ n: 0 });
});
test("provider exception does not allow a report", async () => {
  await set({ turnstileEnabled: true });
  fetcher.mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"));
  expect((await call({ ...input(), turnstileToken: "timeout" })).status).toBe(503);
  expect(await count()).toEqual({ n: 0 });
});
test("siteverify success, token replay protection and lost response retry", async () => {
  await set({ turnstileEnabled: true });
  const value = { ...input(), turnstileToken: "good-proof" };
  const results = await Promise.all([call(value), call(value)]);
  expect(results.some((r) => r.status === 200)).toBe(true);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(await (await call(value)).json()).toMatchObject({ ok: true, duplicate: true });
  expect(
    (
      await call(
        { ...input(), turnstileToken: "good-proof" },
        { "X-Telegram-Init-Data": initData({ id: 43 }) },
      )
    ).status,
  ).toBe(403);
  expect(fetcher).toHaveBeenCalledTimes(1);
  const fetchArgs = fetcher.mock.calls[0];
  expect(fetchArgs?.[0]).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
  expect(fetchArgs?.[1]?.signal).toBeDefined();
});
test("quota and publication preflight run before external verification", async () => {
  await call(input());
  await set({ turnstileEnabled: true });
  expect((await call({ ...input(), turnstileToken: "waste" })).status).toBe(429);
  expect((await call({ ...input(), entryId: 999999, turnstileToken: "waste" })).status).toBe(429);
  expect(fetcher).not.toHaveBeenCalled();
});
test("settings changed during siteverify cannot commit old policy", async () => {
  await set({ turnstileEnabled: true });
  fetcher.mockImplementationOnce(async () => {
    await set({ enabled: false });
    return verified();
  });
  const response = await call({ ...input(), turnstileToken: "racing-proof" });
  expect(response.status).toBe(409);
  expect(await response.json()).toMatchObject({
    error: "configuration_changed",
    config: { enabled: false },
  });
  expect(await count()).toEqual({ n: 0 });
});
test("missing secrets fail closed, validation prevents enabling incomplete settings", async () => {
  await set({ turnstileEnabled: true });
  expect(
    (
      await entryReportApi(
        request(input()),
        { ...runtime, REPORT_TURNSTILE_SECRET: "" },
        "miniapp",
        "submit",
        fetcher,
      )
    ).status,
  ).toBe(503);
  expect(
    (await saveEntryReportSettings(core, { ...settings, turnstileEnabled: true }, "system", {})).ok,
  ).toBe(false);
  expect(
    (await saveEntryReportSettings(core, { ...settings, limits: null }, "system", {})).ok,
  ).toBe(false);
  expect(
    (
      await saveEntryReportSettings(
        core,
        { ...settings, turnstileEnabled: true, sitekey: "" },
        "system",
        {},
      )
    ).ok,
  ).toBe(false);
  expect(
    (
      await saveEntryReportSettings(core, { ...settings, turnstileEnabled: true }, "system", {
        identitySecret: runtime.REPORT_IDENTITY_SECRET,
        sessionSecret: runtime.REPORT_SESSION_SECRET,
        turnstileSecret: runtime.REPORT_TURNSTILE_SECRET,
      })
    ).ok,
  ).toBe(true);
});
test("settings write persists and does not modify submission settings", async () => {
  expect(
    (await saveEntryReportSettings(core, { ...settings, enabled: false }, "system", {})).ok,
  ).toBe(true);
  expect((await call(input())).status).toBe(503);
  expect(await env.DB.prepare("SELECT value FROM settings WHERE key='bot'").first()).toBe(null);
});
test("secret pair drift fails closed instead of resetting identity quotas", async () => {
  expect((await call(input())).status).toBe(200);
  const rotated = { ...runtime, REPORT_IDENTITY_SECRET: "rotated-identity-secret".repeat(3) };
  expect(
    (
      await entryReportApi(
        request(input(), { "X-Telegram-Init-Data": initData({ id: 42 }) }),
        rotated,
        "miniapp",
        "submit",
        fetcher,
      )
    ).status,
  ).toBe(503);
  expect(await count()).toEqual({ n: 1 });
});

test("turnstile switch off accepts old form proof and still applies report quota", async () => {
  await set({ turnstileEnabled: true });
  await set({ turnstileEnabled: false });
  expect((await call({ ...input(), turnstileToken: "expired-widget-token" })).status).toBe(200);
  expect((await call(input())).status).toBe(429);
  expect(fetcher).not.toHaveBeenCalled();
});

test("bad origin settings and oversized token are validation failures", async () => {
  expect(
    (await saveEntryReportSettings(core, { ...settings, origins: ["not a URL"] }, "system", {})).ok,
  ).toBe(false);
  expect((await call({ ...input(), turnstileToken: "x".repeat(2049) })).status).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});

test("bounded cleanup removes stale attempt/proof ledgers", async () => {
  const now = Date.now();
  await env.DB.prepare("INSERT INTO entry_report_attempts VALUES ('old','hash',?)")
    .bind(now - 700000)
    .run();
  await env.DB.prepare("INSERT INTO entry_report_proofs VALUES ('old',?)")
    .bind(now - 700000)
    .run();
  await pruneEntryReportRequests(db, now);
  expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_report_attempts").first()).toEqual({
    n: 0,
  });
  expect(await env.DB.prepare("SELECT count(*) AS n FROM entry_report_proofs").first()).toEqual({
    n: 0,
  });
});
test("write-time settings guard rejects a stale snapshot even after preflight", async () => {
  const { submitEntryReport } = await import("@tgbox/core");
  const before = await readEntryReportSettings(db);
  await set({ enabled: false });
  const result = await submitEntryReport(core, input(), {
    policy: { ...settings.limits, enabled: true },
    principal: { kind: "telegram", userId: 42 },
    trustedIp: "192.0.2.1",
    identitySecret: runtime.REPORT_IDENTITY_SECRET,
    settingsValue: before ?? "",
  });
  expect(result.ok).toBe(false);
  expect(await count()).toEqual({ n: 0 });
  expect(await entryReportDigest(runtime.REPORT_IDENTITY_SECRET, "ip", "192.0.2.1")).toMatch(
    /^[a-f0-9]{64}$/,
  );
});

test("stale static username binding cannot report a reused or renamed ID", async () => {
  expect((await call({ ...input(), expectedUsername: "old_username" })).status).toBe(429);
  expect(await count()).toEqual({ n: 0 });
  expect((await call({ ...input(), expectedUsername: "report_target" })).status).toBe(200);
});
