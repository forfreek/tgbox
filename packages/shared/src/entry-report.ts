import { z } from "zod";

export const EntryReportInput = z
  .object({
    requestId: z.uuid(),
    entryId: z.number().int().positive(),
    /** Static callers bind the visible username so a stale ID cannot report a different entry. */
    expectedUsername: z
      .string()
      .regex(/^[A-Za-z0-9_]{1,64}$/)
      .optional(),
    reason: z.enum(["unreachable", "gone", "changed", "other"]),
    note: z.string().trim().max(500).default(""),
  })
  .strict();
export type EntryReportInput = z.infer<typeof EntryReportInput>;
export const EntryReportRequest = EntryReportInput.extend({
  turnstileToken: z.string().max(2048).optional(),
});

/** Explicit caller policy; no production defaults or changes to submission settings. */
export const EntryReportPolicy = z
  .object({
    enabled: z.boolean(),
    telegramDaily: z.number().int().min(1).max(100),
    anonymousDaily: z.number().int().min(1).max(100),
    ipDaily: z.number().int().min(1).max(1000),
    globalDaily: z.number().int().min(1).max(100000),
    cooldownMs: z.number().int().min(1000).max(86400000),
  })
  .strict();
export type EntryReportPolicy = z.infer<typeof EntryReportPolicy>;

export const EntryReportSettings = z
  .object({
    enabled: z.boolean(),
    turnstileEnabled: z.boolean(),
    sitekey: z.string().max(200),
    origins: z
      .array(
        z.url().refine((value) => {
          try {
            const url = new URL(value);
            return url.protocol === "https:" && url.origin === value;
          } catch {
            return false;
          }
        }),
      )
      .max(10),
    // No invented production quotas: an administrator must explicitly configure them before enabling.
    limits: EntryReportPolicy.omit({ enabled: true }).nullable(),
    attempts: z
      .object({
        ipPerMinute: z.number().int().min(1).max(100),
        globalPerMinute: z.number().int().min(1).max(10000),
      })
      .strict()
      .nullable(),
  })
  .strict()
  .refine((s) => !s.enabled || (s.limits !== null && s.attempts !== null && s.origins.length > 0))
  .refine((s) => !s.turnstileEnabled || s.sitekey.length > 0);
export type EntryReportSettings = z.infer<typeof EntryReportSettings>;
export const disabledEntryReportSettings: EntryReportSettings = {
  enabled: false,
  turnstileEnabled: false,
  sitekey: "",
  origins: [],
  limits: null,
  attempts: null,
};
export type EntryReportResult =
  | { ok: true; id: string; duplicate: boolean }
  | { ok: false; error: "invalid" | "closed" | "unavailable_or_limited" | "request_conflict" };
