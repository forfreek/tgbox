import { insertEntryReport } from "@tgbox/db";
import { EntryReportInput, EntryReportPolicy, type EntryReportResult } from "@tgbox/shared";
import type { CoreContext } from "./context.ts";

/** Server-only principal. Never construct from unverified JSON, initDataUnsafe or caller IP headers. */
export type EntryReportPrincipal =
  | { kind: "telegram"; userId: number }
  | { kind: "anonymous"; sessionId: string };

export async function entryReportDigest(secret: string, namespace: string, value: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${namespace}:${value}`));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** No network, notification, settings write, entry mutation or build dispatch. */
export async function submitEntryReport(
  ctx: CoreContext,
  input: unknown,
  options: {
    policy: unknown;
    principal: EntryReportPrincipal;
    trustedIp: string;
    identitySecret: string;
    settingsValue?: string;
  },
): Promise<EntryReportResult> {
  const parsed = EntryReportInput.safeParse(input);
  const policy = EntryReportPolicy.safeParse(options.policy);
  if (!parsed.success || !policy.success) return { ok: false, error: "invalid" };
  if (!policy.data.enabled) return { ok: false, error: "closed" };
  const principal = options.principal;
  const valid =
    principal.kind === "telegram"
      ? Number.isSafeInteger(principal.userId) && principal.userId > 0
      : principal.kind === "anonymous" && /^[a-zA-Z0-9_-]{32,128}$/.test(principal.sessionId);
  if (
    !valid ||
    options.identitySecret.length < 32 ||
    !options.trustedIp.trim() ||
    options.trustedIp.length > 64
  ) {
    return { ok: false, error: "invalid" };
  }
  const value = principal.kind === "telegram" ? String(principal.userId) : principal.sessionId;
  const [key, ipKey] = await Promise.all([
    entryReportDigest(options.identitySecret, principal.kind, value),
    entryReportDigest(options.identitySecret, "ip", options.trustedIp),
  ]);
  return insertEntryReport(
    ctx.db,
    parsed.data,
    {
      kind: principal.kind,
      key,
      ipKey,
      telegramId: principal.kind === "telegram" ? value : "",
    },
    policy.data,
    ctx.now(),
    options.settingsValue,
  );
}
