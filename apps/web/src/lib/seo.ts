import type { EntryKind, SiteLocale } from "@tgbox/shared";
import { botCategoryUi, botDirectoryUi } from "../i18n/ui-bot-directory.ts";
import { channelCategoryUi, channelDirectoryUi } from "../i18n/ui-channel-directory.ts";
import { groupCategoryUi, groupDirectoryUi } from "../i18n/ui-group-directory.ts";
import { seoUi } from "../i18n/ui-seo.ts";
import { fill } from "./format.ts";

/** Listing titles omit the site name; home titles include it and use `seoTitle`. */
export type PageSeo = { title: string; description: string; keywords: string };

/**
 * A tag or category listing with fewer entries than this is a near-duplicate of the pages it links
 * to, which is the classic thin-content liability on a small directory. Such pages stay crawlable
 * and stay in the site's own navigation, but are noindexed and kept out of the sitemap until they
 * fill up. Kind indexes, the home page, `/rank/` and detail pages are never held back this way.
 */
export const MIN_INDEXED_LISTING_ENTRIES = 3;

/** Shared by listing HTML and sitemap generation; count is for the complete listing. */
export function indexableListing(count: number) {
  return count >= MIN_INDEXED_LISTING_ENTRIES;
}

/** Roughly what Google renders before truncating; Chinese glyphs are about twice as wide. */
export const descriptionBudget: Record<SiteLocale, number> = { zh: 90, "zh-hant": 90, en: 170 };

const summarySegments = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function truncate(text: string, max: number): string {
  const clean = text.toWellFormed().replace(/\s+/g, " ").trim();
  if (max <= 0) return "";
  if (clean.length <= max) return clean;
  let end = 0;
  for (const { segment, index } of summarySegments.segment(clean)) {
    if (index + segment.length > max - 1) break;
    end = index + segment.length;
  }
  return `${clean.slice(0, end).trimEnd()}…`;
}

/** Dedupes while keeping the first occurrence, so the most specific terms lead. */
export function keywords(...groups: string[][]): string {
  return [...new Set(groups.flat().filter((word) => word.trim() !== ""))].join(", ");
}

function suffix(locale: SiteLocale, page: number): string {
  return page > 1 ? fill(seoUi(locale).pageSuffix, { n: page }) : "";
}

const EXAMPLE_LIMIT = 3;

/**
 * "（如 A、B、C）" / " such as A, B, C" — real entry names keep two listing descriptions from
 * reading identically, which is what stops them being treated as duplicates.
 */
export function formatExamples(locale: SiteLocale, names: string[]): string {
  const { examples } = seoUi(locale);
  const picked = names.filter((name) => name.trim() !== "").slice(0, EXAMPLE_LIMIT);
  return picked.length === 0 ? "" : fill(examples.wrap, { list: picked.join(examples.separator) });
}

export function homeSeo(locale: SiteLocale, stats: { total: number }): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.home.title,
    description: fill(strings.home.description, { total: stats.total }),
    keywords: keywords(
      strings.keywords.base,
      strings.keywords.kind.channel,
      strings.keywords.kind.group,
      strings.keywords.kind.bot,
    ),
  };
}

export function kindSeo(
  locale: SiteLocale,
  kind: EntryKind,
  input: { count: number; examples: string[] },
): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.kind[kind].title,
    description: fill(strings.kind[kind].description, {
      n: input.count,
      examples: formatExamples(locale, input.examples),
    }),
    keywords: keywords(strings.keywords.kind[kind], strings.keywords.base),
  };
}

export function categorySeo(
  locale: SiteLocale,
  input: {
    kind: EntryKind;
    kindWord: string;
    category: string;
    categorySlug?: string;
    count: number;
    page: number;
    examples: string[];
  },
): PageSeo {
  const strings = seoUi(locale);
  const categoryCopy =
    input.kind === "bot"
      ? botCategoryUi(locale, input.categorySlug)
      : input.kind === "channel"
        ? channelCategoryUi(locale, input.categorySlug)
        : groupCategoryUi(locale, input.categorySlug);
  const values = {
    category: input.category,
    kind: input.kindWord,
    n: input.count,
    examples: formatExamples(locale, input.examples),
  };
  return {
    title:
      (categoryCopy?.title ?? fill(strings.category.title, values)) + suffix(locale, input.page),
    description:
      input.kind === "bot"
        ? (categoryCopy ?? botDirectoryUi(locale).directory).description
        : input.kind === "channel" && input.categorySlug !== undefined
          ? (categoryCopy ?? channelDirectoryUi(locale).directory).description
          : input.kind === "group" && input.categorySlug !== undefined
            ? (categoryCopy ?? groupDirectoryUi(locale).directory).description
            : fill(strings.category.description, values),
    keywords: keywords(
      [fill(strings.keywords.categoryKind, values), input.category],
      strings.keywords.kind[input.kind],
      strings.keywords.base,
    ),
  };
}

export function tagSeo(
  locale: SiteLocale,
  input: { tag: string; count: number; page: number; examples: string[] },
): PageSeo {
  const strings = seoUi(locale);
  const values = {
    tag: input.tag,
    n: input.count,
    examples: formatExamples(locale, input.examples),
  };
  return {
    title: fill(strings.tag.title, values) + suffix(locale, input.page),
    description: fill(strings.tag.description, values),
    keywords: keywords([input.tag], strings.keywords.kind.channel, strings.keywords.base),
  };
}

/** The tag index: how many tags lead somewhere, over how many entries. */
export function tagsSeo(locale: SiteLocale, input: { count: number; total: number }): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.tags.title,
    description: fill(strings.tags.description, { n: input.count, total: input.total }),
    keywords: keywords(strings.keywords.tags, strings.keywords.base),
  };
}

export function rankSeo(locale: SiteLocale): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.rank.title,
    description: strings.rank.description,
    keywords: keywords(strings.keywords.rank, strings.keywords.base),
  };
}

export function guidesSeo(locale: SiteLocale): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.guides.title,
    description: strings.guides.description,
    keywords: keywords(strings.keywords.guides, strings.keywords.base),
  };
}

export function aboutSeo(locale: SiteLocale): PageSeo {
  const strings = seoUi(locale);
  return {
    title: strings.about.title,
    description: strings.about.description,
    keywords: keywords(strings.keywords.base, strings.faq.map((item) => item.question).slice(0, 2)),
  };
}

/** Pieces the views resolve (formatted numbers, localized names) before the sentence is written. */
export type EntryFacts = {
  title: string;
  username: string;
  /** "频道" / "channel" — already cased for mid-sentence use. */
  kindWord: string;
  categoryName: string;
  /** Formatted count plus its noun ("订阅" / "subscribers"); null when unknown. */
  members: { count: string; noun: string } | null;
  /** Formatted creation date; null when unknown. */
  created: string | null;
  /** Activity tier label; null when there is no data. */
  activity: string | null;
  /** Display name of the detected language; null when unknown. */
  language: string | null;
  /** Localized taxonomy labels, when available. */
  topics?: string[];
  /** Last recorded change to the entry's profile, rather than a crawl timestamp. */
  updated?: string | null;
};

/**
 * Entry identity and available facts. Shown above the stats table and
 * reused as the meta description, so the page leads with prose rather than a bare table.
 */
export function entrySummary(locale: SiteLocale, facts: EntryFacts): string {
  const { summary } = seoUi(locale);
  const clauses = [
    fill(summary.lead, {
      title: facts.title,
      username: facts.username,
    }),
    facts.language && fill(summary.language, { language: facts.language }),
    facts.members && fill(summary.members, { n: facts.members.count, noun: facts.members.noun }),
    facts.topics?.length &&
      fill(summary.topics, { topics: facts.topics.slice(0, 3).join(summary.topicSeparator) }),
    facts.created && fill(summary.created, { date: facts.created }),
    facts.activity && fill(summary.activity, { tier: facts.activity }),
    facts.updated && fill(summary.updated, { date: facts.updated }),
  ].filter((clause) => typeof clause === "string");
  return clauses.join(summary.separator) + summary.terminator;
}

export function detailSeo(
  locale: SiteLocale,
  input: {
    facts: EntryFacts;
    kind: EntryKind;
    /** The description shown in this locale (translated when available). */
    description: string;
    /** Already selected from a valid, public three-language introduction. */
    introduction?: string | null;
    tags: string[];
  },
): PageSeo {
  const strings = seoUi(locale);
  const { facts } = input;
  const summary = entrySummary(locale, facts);
  return {
    title: fill(strings.detail.title, {
      title: facts.title,
      username: facts.username,
      kind: facts.kindWord,
    }),
    description: truncate(
      input.introduction || `${summary} ${input.description}`,
      descriptionBudget[locale],
    ),
    keywords: keywords(
      [
        facts.title,
        `@${facts.username}`,
        fill(strings.keywords.categoryKind, {
          category: facts.categoryName,
          kind: facts.kindWord,
        }),
      ],
      input.tags,
      strings.keywords.kind[input.kind],
      strings.keywords.base,
    ),
  };
}

/**
 * The description to render in `locale`: the machine translation when the bot produced one,
 * otherwise the original text from Telegram. `translated` drives the "auto-translated" hint.
 */
export function localizedDescription(
  entry: { description: string; descriptionZh?: string | null; descriptionEn?: string | null },
  locale: SiteLocale,
): { text: string; translated: boolean } {
  const candidate = (locale === "en" ? entry.descriptionEn : entry.descriptionZh)?.trim();
  if (!candidate || candidate === entry.description.trim()) {
    return { text: entry.description, translated: false };
  }
  return { text: candidate, translated: true };
}
