import type { SiteLocale } from "@tgbox/shared";

export type LangChoice = { suggest: SiteLocale } | null;

/** Offer the stored choice or browser preference without navigating. The URL controls the page language.
 * Self-contained because BaseLayout inlines this function via toString().
 */
export function langChoice(
  stored: string | null,
  languages: readonly string[],
  current: SiteLocale,
): LangChoice {
  let wanted: SiteLocale = "en";
  if (stored === "zh" || stored === "zh-hant" || stored === "en") {
    wanted = stored;
  } else {
    for (const tag of languages) {
      if (/^zh(?:-|$)/i.test(tag)) {
        wanted = /^zh-(?:hant|tw|hk|mo)(?:-|$)/i.test(tag) ? "zh-hant" : "zh";
        break;
      }
      if (/^en(?:-|$)/i.test(tag)) break;
    }
  }
  return wanted === current ? null : { suggest: wanted };
}
