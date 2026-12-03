import {
  type CoreContext,
  entryReportDigest,
  loadEntryReportSettings,
  submitEntryReport,
} from "@tgbox/core";
import {
  acceptEntryReportAttempt,
  claimEntryReportProof,
  createDb,
  ensureEntryReportSecrets,
  findEntryReportRetry,
  getBlacklistEntry,
  preflightEntryReport,
} from "@tgbox/db";
import { EntryReportRequest, type EntryReportSettings } from "@tgbox/shared";
import { verifyInitData } from "@tgbox/telegram";
import {
  issueReportSession,
  REPORT_COOKIE,
  readReportJson,
  reportClientIp,
  reportCookieToken,
  verifyReportSession,
} from "./entry-report-security.ts";

type Runtime = Pick<Cloudflare.Env, "DB"> &
  Partial<
    Pick<
      Cloudflare.Env,
      "BOT_TOKEN" | "REPORT_IDENTITY_SECRET" | "REPORT_SESSION_SECRET" | "REPORT_TURNSTILE_SECRET"
    >
  >;
const ACTION = "entry_report";
type Source = "web" | "miniapp";
type Operation = "config" | "session" | "submit";
function json(body: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}
const error = (value: string, status: number) => json({ ok: false, error: value }, status);
function ready(s: EntryReportSettings, env: Runtime) {
  return (
    (env.REPORT_IDENTITY_SECRET?.length ?? 0) >= 32 &&
    (env.REPORT_SESSION_SECRET?.length ?? 0) >= 32 &&
    env.REPORT_IDENTITY_SECRET !== env.REPORT_SESSION_SECRET &&
    (!s.turnstileEnabled || !!(s.sitekey && env.REPORT_TURNSTILE_SECRET))
  );
}
const publicConfig = (s: EntryReportSettings) => ({
  enabled: s.enabled,
  turnstileEnabled: s.enabled && s.turnstileEnabled,
  sitekey: s.enabled && s.turnstileEnabled ? s.sitekey : null,
  action: ACTION,
});

/** Shared handler. Routes fix source/operation; request JSON cannot select either. */
export async function entryReportApi(
  request: Request,
  env: Runtime,
  source: Source,
  operation: Operation,
  fetcher: typeof fetch = fetch,
) {
  const method = operation === "config" ? "GET" : "POST";
  if (request.method !== method) return error("method", 405);
  const url = new URL(request.url);
  if (url.protocol !== "https:") return error("origin", 403);
  if (operation !== "config" && request.headers.get("Origin") !== url.origin)
    return error("origin", 403);
  if (
    operation !== "config" &&
    request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !== "application/json"
  )
    return error("content_type", 415);
  const db = createDb(env.DB),
    now = Date.now();
  const core: CoreContext = {
    db,
    now: () => now,
    fetch: (input, init) => fetcher(input, init),
    config: { GITHUB_REPO: "", GITHUB_DISPATCH_TOKEN: "" },
  };
  try {
    const loaded = await loadEntryReportSettings(core),
      s = loaded.value;
    if (!s.enabled) return operation === "config" ? json(publicConfig(s)) : error("closed", 503);
    if (!s.origins.includes(url.origin)) return error("origin", 403);
    if (!ready(s, env) || !s.attempts || !s.limits || loaded.raw === null)
      return error("unavailable", 503);
    if (operation === "config") return json(publicConfig(s));
    const ip = reportClientIp(request);
    if (!ip) return error("identity", 401);
    const identitySecret = env.REPORT_IDENTITY_SECRET ?? "",
      sessionSecret = env.REPORT_SESSION_SECRET ?? "";
    if (
      !(await ensureEntryReportSecrets(
        db,
        await entryReportDigest(identitySecret, "deployment-binding", sessionSecret),
        now,
      ))
    ) {
      return error("unavailable", 503);
    }
    const ipKey = await entryReportDigest(identitySecret, "attempt-ip", ip);
    if (!(await acceptEntryReportAttempt(db, ipKey, now, s.attempts))) return error("limited", 429);
    let raw: unknown;
    try {
      raw = await readReportJson(request);
    } catch {
      return error("invalid", 400);
    }
    if (operation === "session") {
      if (
        source !== "web" ||
        !raw ||
        typeof raw !== "object" ||
        Array.isArray(raw) ||
        Object.keys(raw).length
      )
        return error("invalid", 400);
      const previous = await verifyReportSession(sessionSecret, reportCookieToken(request), now);
      if (previous) return json({ ok: true });
      const issued = await issueReportSession(sessionSecret, now);
      return json(
        { ok: true },
        200,
        `${REPORT_COOKIE}=${issued.token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=86400`,
      );
    }
    const parsed = EntryReportRequest.safeParse(raw);
    if (!parsed.success) return error("invalid", 400);
    let principal: Parameters<typeof submitEntryReport>[2]["principal"];
    if (source === "miniapp") {
      const initData = request.headers.get("X-Telegram-Init-Data") ?? "";
      if (initData.length > 8192) return error("identity", 401);
      const fields = new URLSearchParams(initData);
      if (["auth_date", "hash", "user"].some((key) => fields.getAll(key).length !== 1))
        return error("identity", 401);
      const user = await verifyInitData(initData, env.BOT_TOKEN, now);
      if (!user || user.id <= 0) return error("identity", 401);
      if (await getBlacklistEntry(db, "user", String(user.id))) return error("banned", 403);
      principal = { kind: "telegram", userId: user.id };
    } else {
      const session = await verifyReportSession(sessionSecret, reportCookieToken(request), now);
      if (!session) return error("identity", 401);
      principal = { kind: "anonymous", sessionId: session.id };
    }
    const { turnstileToken, ...input } = parsed.data;
    const key = await entryReportDigest(
      identitySecret,
      principal.kind,
      principal.kind === "telegram" ? String(principal.userId) : principal.sessionId,
    );
    // A lost successful response may be retried with its spent proof; it never writes again.
    const retry = await findEntryReportRetry(db, input, key);
    if (retry) return json(retry, retry.ok ? 200 : 409);
    if (
      !(await preflightEntryReport(
        db,
        input.entryId,
        key,
        await entryReportDigest(identitySecret, "ip", ip),
        principal.kind,
        { ...s.limits, enabled: true },
        now,
        input.expectedUsername,
      ))
    )
      return error("unavailable_or_limited", 429);
    if (s.turnstileEnabled) {
      if (!turnstileToken) return error("verification_required", 403);
      const tokenKey = await entryReportDigest(identitySecret, "proof", turnstileToken);
      if (!(await claimEntryReportProof(db, tokenKey, now)))
        return error("verification_failed", 403);
      try {
        const response = await fetcher(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              secret: env.REPORT_TURNSTILE_SECRET,
              response: turnstileToken,
              remoteip: ip,
            }),
          },
        );
        const verified: unknown = await response.json();
        if (
          !response.ok ||
          !verified ||
          typeof verified !== "object" ||
          !("success" in verified) ||
          verified.success !== true ||
          !("action" in verified) ||
          verified.action !== ACTION ||
          !("hostname" in verified) ||
          verified.hostname !== url.hostname
        )
          return error("verification_failed", 403);
      } catch {
        return error("verification_unavailable", 503);
      }
    }
    const current = await loadEntryReportSettings(core);
    if (current.raw !== loaded.raw)
      return json(
        { ok: false, error: "configuration_changed", config: publicConfig(current.value) },
        409,
      );
    const result = await submitEntryReport(core, input, {
      principal,
      trustedIp: ip,
      identitySecret,
      settingsValue: loaded.raw,
      policy: { ...s.limits, enabled: true },
    });
    if (!result.ok && (await loadEntryReportSettings(core)).raw !== loaded.raw) {
      return error("configuration_changed", 409);
    }
    return json(result, result.ok ? 200 : result.error === "request_conflict" ? 409 : 429);
  } catch {
    return error("unavailable", 503);
  }
}
