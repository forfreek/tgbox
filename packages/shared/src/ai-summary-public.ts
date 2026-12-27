import { z } from "zod";
import { EntryKind } from "./domain.ts";
export const AI_SUMMARY_PUBLIC_VERSION = 1;
const chinese = z
  .string()
  .trim()
  .min(1)
  .refine((s) => s.length <= 240 && Array.from(s).length <= 120);
export const ShortSummaryText = z.strictObject({
  zh: chinese,
  hant: chinese,
  en: z
    .string()
    .trim()
    .min(1)
    .max(2000)
    .refine((s) => s.split(/\s+/u).length <= 90),
});
/** Human-authored introductions have no short-summary word budget. */
export const MANUAL_INTRO_MAX_LENGTH = 20_000;
const introduction = z.string().trim().min(1).max(MANUAL_INTRO_MAX_LENGTH);
export const PublicSummaryText = z.strictObject({
  zh: introduction,
  hant: introduction,
  en: introduction,
});
export const ManualIntroDraft = z.strictObject({
  zh: z.string().max(MANUAL_INTRO_MAX_LENGTH),
  hant: z.string().max(MANUAL_INTRO_MAX_LENGTH),
  en: z.string().max(MANUAL_INTRO_MAX_LENGTH),
});
export const PublicSummary = ShortSummaryText.extend({
  fingerprint: z.string().regex(/^sha256:[a-f0-9]{64}$/),
  contractVersion: z.literal(AI_SUMMARY_PUBLIC_VERSION),
});

/** Machine projection: hant is a zh placeholder, converted only by the static build. */
export const AutomaticPublicSummary = PublicSummary.extend({ contractVersion: z.literal(2) });
export const ManualPublicIntroduction = PublicSummaryText.extend({
  fingerprint: z.string().regex(/^sha256:[a-f0-9]{64}$/),
  contractVersion: z.literal(3),
});

/** Build-only D1 decision. Never include this record in SiteData. */
export const ManualIntroGate = z.strictObject({
  entry_id: z.number().int().positive(),
  username: z.string(),
  kind: EntryKind,
  fingerprint: z.string(),
  edit_version: z.number().int().nullable(),
  disposition: z.enum(["locked", "unlocked", "publication", "inactive", "identity", "visibility"]),
});
export type ManualIntroGate = z.infer<typeof ManualIntroGate>;
