import { env } from "cloudflare:workers";
import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { loadEntryReportSettings, saveEntryReportSettings } from "@tgbox/core";
import { handleEntryReportBatch, listEntryReportDetails, listEntryReportGroups } from "@tgbox/db";
import { EntryReportSettings } from "@tgbox/shared";
import { z } from "zod";
import { adminMiddleware } from "@/server/middleware.ts";
import { isReportAdminWrite } from "@/server/report-origin.ts";

function requireWriteOrigin() {
  if (!isReportAdminWrite(getRequest())) {
    setResponseStatus(403);
    throw new Error("Forbidden");
  }
}

async function configRevision(raw: string | null) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(raw === null ? "missing" : `stored:${raw}`),
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const bindings = () => {
  const e = env as Env & {
    REPORT_IDENTITY_SECRET?: string;
    REPORT_SESSION_SECRET?: string;
    REPORT_TURNSTILE_SECRET?: string;
  };
  return {
    identitySecret: e.REPORT_IDENTITY_SECRET,
    sessionSecret: e.REPORT_SESSION_SECRET,
    turnstileSecret: e.REPORT_TURNSTILE_SECRET,
  };
};
const $config = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async ({ context }) => {
    const settings = await loadEntryReportSettings(context.core);
    const secrets = bindings();
    return {
      value: settings.value,
      version: await configRevision(settings.raw),
      readiness: {
        identity:
          (secrets.identitySecret?.length ?? 0) >= 32 &&
          (secrets.sessionSecret?.length ?? 0) >= 32 &&
          secrets.identitySecret !== secrets.sessionSecret,
        turnstile: Boolean(secrets.turnstileSecret),
      },
    };
  });
export const reportConfigOptions = () =>
  queryOptions({
    queryKey: ["entry-reports", "config"],
    queryFn: ({ signal }) => $config({ signal }),
  });
export const $saveReportConfig = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z
      .object({ value: EntryReportSettings, expectedVersion: z.string().regex(/^[a-f0-9]{64}$/) })
      .strict(),
  )
  .handler(async ({ data, context }) => {
    requireWriteOrigin();
    const current = await loadEntryReportSettings(context.core);
    if ((await configRevision(current.raw)) !== data.expectedVersion)
      return { ok: false as const, error: "conflict" as const };
    return saveEntryReportSettings(
      context.core,
      data.value,
      context.auth.actor,
      bindings(),
      current.raw,
    );
  });

const cursor = z.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional();
const $groups = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(
    z.object({ status: z.enum(["pending", "resolved", "dismissed"]), before: cursor }).strict(),
  )
  .handler(({ data, context }) => listEntryReportGroups(context.core.db, data.status, data.before));
export const reportGroupsOptions = (
  status: "pending" | "resolved" | "dismissed",
  before?: number,
) =>
  queryOptions({
    queryKey: ["entry-reports", "groups", status, before],
    queryFn: ({ signal }) => $groups({ data: { status, before }, signal }),
  });
const $details = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(z.object({ subject: z.uuid(), before: cursor }).strict())
  .handler(({ data, context }) =>
    listEntryReportDetails(context.core.db, data.subject, data.before),
  );
export const reportDetailsOptions = (subject: string, before?: number) =>
  queryOptions({
    queryKey: ["entry-reports", "details", subject, before],
    queryFn: ({ signal }) => $details({ data: { subject, before }, signal }),
  });
export const $handleReports = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z
      .object({
        subject: z.uuid(),
        through: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
        status: z.enum(["resolved", "dismissed"]),
        resolution: z.string().trim().min(1).max(500),
      })
      .strict(),
  )
  .handler(async ({ data, context }) => {
    requireWriteOrigin();
    return {
      changed: await handleEntryReportBatch(context.core.db, {
        ...data,
        actor: context.auth.actor,
        now: context.core.now(),
      }),
    };
  });
