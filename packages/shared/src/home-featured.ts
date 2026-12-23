import { z } from "zod";
import { EntryKind, type SiteLocale } from "./domain.ts";

export const HOME_FEATURED_KEY = "home:discover:v1";
export const HOME_FEATURED_MAX_AGE_MS = 15 * 60_000;
export const HOME_FEATURED_MAX_BYTES = 256 * 1024;
export const FeaturedLocale = z.enum(["zh", "zh-hant", "en"]);
const integer = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const FeaturedUsername = z.string().regex(/^[A-Za-z0-9_]{1,64}$/);
const label = z.string().trim().min(1).max(160);

export const FeaturedDisplay = z.strictObject({
  desktopSpeed: z.tuple([z.number().min(5).max(100), z.number().min(5).max(100)]),
  mobileSpeed: z.tuple([z.number().min(5).max(60), z.number().min(5).max(60)]),
  resumeDelayMs: integer.min(500).max(10_000),
});
export const FeaturedConfig = z.strictObject({
  version: z.literal(1),
  enabled: z.boolean(),
  count: integer.min(2).max(60),
  rotationHours: integer.min(1).max(168),
  quotas: z
    .strictObject({
      channel: integer.max(100),
      bot: integer.max(100),
      group: integer.max(100),
    })
    .refine((q) => q.channel + q.bot + q.group === 100, "quotas must sum to 100"),
  categoryLimit: integer.min(1).max(60),
  excludePromoted: z.boolean(),
  // These choices never permit unknown language or bypass safety checks.
  chineseFallback: z.boolean(),
  quotaFallback: z.boolean(),
  display: FeaturedDisplay,
});
export type FeaturedConfig = z.infer<typeof FeaturedConfig>;
export const defaultFeaturedConfig: FeaturedConfig = {
  version: 1,
  enabled: false,
  count: 30,
  rotationHours: 24,
  quotas: { channel: 40, bot: 40, group: 20 },
  categoryLimit: 3,
  excludePromoted: true,
  chineseFallback: true,
  quotaFallback: true,
  display: { desktopSpeed: [35, 30], mobileSpeed: [22, 18], resumeDelayMs: 2000 },
};

export const FeaturedRuleInput = z.strictObject({
  entryId: integer.positive(),
  username: FeaturedUsername,
  kind: EntryKind,
  locale: FeaturedLocale,
  mode: z.enum(["manual", "excluded"]).nullable(),
});
export type FeaturedRuleInput = z.infer<typeof FeaturedRuleInput>;

/** A build manifest describes emitted pages; only a later successful deployment may activate it. */
export const FeaturedDeployment = z.strictObject({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  buildRevision: z.string().regex(/^[a-f0-9]{40,64}$/),
  expectedCount: integer.max(20_000),
  createdAt: integer,
});
export const FeaturedPage = FeaturedRuleInput.omit({ mode: true });

export const FeaturedCard = z.strictObject({
  username: FeaturedUsername,
  kind: EntryKind,
  title: label,
  category: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/),
  categoryName: label,
  verified: z.boolean(),
  // Restrict origin at the consumer boundary using its configured media origin.
  avatar: z
    .string()
    .max(512)
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password && !url.hash;
      } catch {
        return false;
      }
    })
    .nullable(),
});
const cards = z
  .array(FeaturedCard)
  .max(60)
  .refine(
    (items) => new Set(items.map((c) => c.username.toLowerCase())).size === items.length,
    "duplicate resource",
  );
export const FeaturedPayload = z
  .strictObject({
    schemaVersion: z.literal(1),
    configVersion: z.literal(1),
    configRevision: integer,
    generation: integer.positive(),
    enabled: z.boolean(),
    /** Originating confirmed deployment; serving builds may additionally prove emitted routes. */
    deploymentId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{1,128}$/)
      .nullable(),
    authorityCheckedAt: integer,
    validUntil: integer,
    generatedAt: integer,
    nextRotationAt: integer,
    display: FeaturedDisplay,
    locales: z.strictObject({ zh: cards, "zh-hant": cards, en: cards }),
  })
  .superRefine((p, ctx) => {
    if (
      p.enabled &&
      p.deploymentId === null &&
      Object.values(p.locales).some((items) => items.length > 0)
    ) {
      ctx.addIssue({ code: "custom", message: "cards require a confirmed deployment identity" });
    }
    if (
      p.validUntil <= p.authorityCheckedAt ||
      p.validUntil - p.authorityCheckedAt > HOME_FEATURED_MAX_AGE_MS ||
      p.generatedAt < p.authorityCheckedAt ||
      p.generatedAt >= p.validUntil ||
      p.nextRotationAt <= p.generatedAt
    ) {
      ctx.addIssue({ code: "custom", message: "invalid publication lifetime" });
    }
    if (!p.enabled && Object.values(p.locales).some((items) => items.length > 0)) {
      ctx.addIssue({ code: "custom", message: "disabled payload must contain no cards" });
    }
  });
export type FeaturedPayload = z.infer<typeof FeaturedPayload>;

/** One bounded, unexpired authority record; optional serving-build routes fence rollover cards. */
export function parseFeaturedPayload(
  raw: string,
  now: number,
  mediaOrigin: string,
  deploymentId: string,
  published?: { locale: SiteLocale; usernames: ReadonlySet<string> },
): FeaturedPayload | null {
  if (
    !Number.isSafeInteger(now) ||
    now < 0 ||
    raw.length > HOME_FEATURED_MAX_BYTES ||
    new TextEncoder().encode(raw).byteLength > HOME_FEATURED_MAX_BYTES
  )
    return null;
  try {
    const p = FeaturedPayload.parse(JSON.parse(raw));
    if (!deploymentId || (p.deploymentId !== deploymentId && !published)) return null;
    if (!p.enabled || p.authorityCheckedAt > now || p.generatedAt > now || p.validUntil <= now)
      return null;
    const origin = new URL(mediaOrigin);
    if (origin.protocol !== "https:" || origin.origin !== mediaOrigin) return null;
    for (const items of Object.values(p.locales)) {
      for (const card of items) {
        if (card.avatar === null) continue;
        const url = new URL(card.avatar);
        if (url.origin !== mediaOrigin || !/^\/avatars\/[A-Za-z0-9_]+\.jpg$/.test(url.pathname))
          return null;
      }
    }
    if (published) {
      p.locales[published.locale] = p.locales[published.locale].filter((card) =>
        published.usernames.has(card.username.toLowerCase()),
      );
    }
    return p;
  } catch {
    return null;
  }
}
