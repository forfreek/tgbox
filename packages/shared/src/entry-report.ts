import { z } from "zod";

export const EntryReportInput = z
  .object({
    requestId: z.uuid(),
    entryId: z.number().int().positive(),
    reason: z.enum(["unreachable", "gone", "changed", "other"]),
    note: z.string().trim().max(500).default(""),
  })
  .strict();
export type EntryReportInput = z.infer<typeof EntryReportInput>;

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
export type EntryReportResult =
  | { ok: true; id: string; duplicate: boolean }
  | { ok: false; error: "invalid" | "closed" | "unavailable_or_limited" | "request_conflict" };
