import { entryKinds, locales } from "@tgbox/shared";
import { describe, expect, test } from "vitest";
import { seoUi } from "../i18n/ui-seo.ts";
import {
  aboutSeo,
  categorySeo,
  descriptionBudget,
  detailSeo,
  type EntryFacts,
  entrySummary,
  formatExamples,
  homeSeo,
  keywords,
  kindSeo,
  localizedDescription,
  rankSeo,
  tagSeo,
  truncate,
} from "./seo.ts";

/** Listing titles reserve space for the site suffix; home titles already include the brand. */
const TITLE_BUDGET = 60 - " | TGbox".length;

const facts: EntryFacts = {
  title: "每日科技",
  username: "techdaily",
  kindWord: "频道",
  categoryName: "科技",
  members: { count: "5,000", noun: "名订阅者" },
  created: "2025年8月2日",
  activity: "非常活跃",
  language: "中文",
};

describe("page titles", () => {
  const pages = locales.flatMap((locale) => [
    { locale, name: "home", seo: homeSeo(locale, { total: 28 }) },
    ...entryKinds.map((kind) => ({
      locale,
      name: `kind/${kind}`,
      seo: kindSeo(locale, kind, { count: 12, examples: [] }),
    })),
    {
      locale,
      name: "category",
      seo: categorySeo(locale, {
        kind: "channel",
        kindWord: locale === "zh" ? "频道" : "Channels",
        category: locale === "zh" ? "科技" : "Tech",
        count: 12,
        page: 1,
        examples: [],
      }),
    },
    { locale, name: "tag", seo: tagSeo(locale, { tag: "编程", count: 4, page: 1, examples: [] }) },
    { locale, name: "rank", seo: rankSeo(locale) },
    { locale, name: "about", seo: aboutSeo(locale) },
  ]);

  test.each(pages)("$locale $name fits the title budget", ({ name, seo }) => {
    expect(seo.title.length).toBeLessThanOrEqual(name === "home" ? 60 : TITLE_BUDGET);
    expect(seo.title.trim()).toBe(seo.title);
  });

  // Injected entry names push a description past the budget; the base copy has to fit without them.
  test.each(pages)("$locale $name has a description and keywords", ({ locale, seo }) => {
    expect(seo.description.length).toBeGreaterThan(40);
    expect(seo.description.length).toBeLessThanOrEqual(descriptionBudget[locale]);
    expect(seo.keywords.split(", ").length).toBeGreaterThanOrEqual(4);
  });

  test("Chinese page titles use directory wording", () => {
    for (const page of pages.filter((page) => page.locale !== "en")) {
      expect(page.seo.title).not.toMatch(/大全/);
    }
  });

  test("titles are unique within a locale", () => {
    for (const locale of locales) {
      const titles = pages.filter((page) => page.locale === locale).map((page) => page.seo.title);
      expect(new Set(titles).size).toBe(titles.length);
    }
  });

  test("Chinese titles carry the terms people actually search", () => {
    expect(homeSeo("zh", { total: 28 }).title).toContain("Telegram");
    expect(kindSeo("zh", "channel", { count: 1, examples: [] }).title).toContain("电报频道");
    expect(kindSeo("zh", "group", { count: 1, examples: [] }).title).toContain("电报群组");
    expect(kindSeo("zh", "bot", { count: 1, examples: [] }).title).toContain("电报机器人");
    // 排名, not 导航: Google Suggest has demand for the former and none for the latter.
    expect(rankSeo("zh").title).toContain("排名");
  });

  test("English titles name the kind and the list intent", () => {
    expect(kindSeo("en", "channel", { count: 1, examples: [] }).title).toMatch(
      /Telegram Channels · News, Technology & Reading/,
    );
    expect(kindSeo("en", "group", { count: 1, examples: [] }).title).toMatch(/Telegram Groups/);
    expect(homeSeo("en", { total: 3 }).title).toMatch(
      /TGsearch · Telegram Channels, Groups & Bots Directory/,
    );
  });

  test("home descriptions keep snapshot counts and localized discovery copy", () => {
    for (const locale of ["zh", "zh-hant", "en"] as const) {
      for (const total of [0, 28, 1969]) {
        const seo = homeSeo(locale, { total });
        expect(seo.description).toContain(String(total));
        expect(seo.description).not.toMatch(/\{[^}]+\}/);
      }
    }
    expect(homeSeo("zh-hant", { total: 28 }).title).toContain("搜尋");
    expect(homeSeo("zh-hant", { total: 28 }).description).toContain("透過站內搜尋、分類與標籤");
  });
});

describe("listing descriptions", () => {
  test("carry the live count and real entry names so no two read alike", () => {
    const seo = categorySeo("zh", {
      kind: "channel",
      kindWord: "频道",
      category: "科技",
      count: 12,
      page: 1,
      examples: ["每日科技", "Dev Notes", "AI 观察", "第四个不该出现"],
    });
    expect(seo.description).toContain("12");
    expect(seo.description).toContain("每日科技");
    expect(seo.description).toContain("AI 观察");
    expect(seo.description).not.toContain("第四个不该出现");
  });

  test("drop the examples clause entirely when there are no entries", () => {
    expect(formatExamples("zh", [])).toBe("");
    expect(formatExamples("en", ["", "  "])).toBe("");
    const seo = tagSeo("en", { tag: "programming", count: 0, page: 1, examples: [] });
    expect(seo.description).not.toContain("such as");
    expect(seo.description).not.toContain("{examples}");
  });

  test("paged listings get a distinct title", () => {
    const first = tagSeo("zh", { tag: "编程", count: 80, page: 1, examples: [] });
    const second = tagSeo("zh", { tag: "编程", count: 80, page: 2, examples: [] });
    expect(second.title).not.toBe(first.title);
    expect(second.title).toContain("第 2 页");
    expect(tagSeo("en", { tag: "coding", count: 80, page: 3, examples: [] }).title).toContain(
      "Page 3",
    );
  });
});

describe("entrySummary", () => {
  test("includes up to three localized topics and the recorded profile update date", () => {
    const summary = entrySummary("zh", {
      ...facts,
      topics: ["开源", "编程", "教程", "工具"],
      updated: "2026年11月15日",
    });
    expect(summary).toContain("主题标签为开源、编程、教程");
    expect(summary).not.toContain("工具");
    expect(summary).toContain("资料更新于 2026年11月15日");
    const en = entrySummary("en", { ...facts, topics: ["Open source"], updated: "Nov 15, 2026" });
    expect(en).toContain(". Tags: Open source.");
    expect(en).toContain(". Profile updated on Nov 15, 2026.");
    expect(entrySummary("zh", { ...facts, topics: [], updated: null })).not.toContain("资料更新于");
  });
  test("reads as one Chinese sentence with every known fact", () => {
    expect(entrySummary("zh", facts)).toBe(
      "每日科技（@techdaily），主要语言为中文，公开资料记录 5,000 名订阅者，创建日期为 2025年8月2日，近期活跃程度为非常活跃。",
    );
  });

  test("drops the clauses whose facts are missing", () => {
    const summary = entrySummary("en", {
      title: "GPT Bot",
      username: "gptbot",
      kindWord: "bot",
      categoryName: "AI",
      members: null,
      created: null,
      activity: null,
      language: null,
    });
    expect(summary).toBe("GPT Bot (@gptbot).");
  });

  test("never leaves an unfilled placeholder behind", () => {
    for (const locale of locales) {
      expect(entrySummary(locale, { ...facts, members: null })).not.toMatch(/[{}]/);
    }
  });
});

describe("detailSeo", () => {
  test("an available introduction takes priority over the fact template", () => {
    for (const locale of locales) {
      const result = detailSeo(locale, {
        facts,
        kind: "channel",
        description: "旧简介",
        introduction: "人工整理的可靠介绍。",
        tags: [],
      });
      expect(result.description).toBe("人工整理的可靠介绍。");
    }
  });
  test("titles with the name, handle and kind", () => {
    expect(detailSeo("zh", { facts, kind: "channel", description: "简介", tags: [] }).title).toBe(
      "每日科技（@techdaily）· Telegram 频道",
    );
    expect(
      detailSeo("en", {
        facts: { ...facts, kindWord: "channel" },
        kind: "channel",
        description: "About",
        tags: [],
      }).title,
    ).toBe("每日科技 (@techdaily) — Telegram channel");
  });

  test("describes the entry with the summary plus its own description, within budget", () => {
    const seo = detailSeo("zh", {
      facts,
      kind: "channel",
      description: "每天分享开发与科技新闻".repeat(20),
      tags: ["编程"],
    });
    expect(seo.description.startsWith("每日科技（@techdaily）")).toBe(true);
    expect(seo.description.length).toBeLessThanOrEqual(descriptionBudget.zh);
    expect(seo.description.endsWith("…")).toBe(true);
  });

  test("keywords lead with the entry, then its tags and the kind's terms", () => {
    const list = detailSeo("zh", {
      facts,
      kind: "channel",
      description: "",
      tags: ["编程", "中文"],
    }).keywords.split(", ");
    expect(list[0]).toBe("每日科技");
    expect(list).toContain("@techdaily");
    expect(list).toContain("科技频道");
    // English needs the space the Chinese template deliberately leaves out.
    expect(
      detailSeo("en", {
        facts: { ...facts, kindWord: "channel", categoryName: "Development" },
        kind: "channel",
        description: "",
        tags: [],
      }).keywords,
    ).toContain("Development channel");
    expect(list).toContain("编程");
    expect(list).toContain("电报频道大全");
  });
});

describe("localizedDescription", () => {
  const entry = {
    description: "每天分享开发与科技新闻",
    descriptionZh: "每天分享开发与科技新闻",
    descriptionEn: "Daily development and tech news.",
  };

  test("renders the locale's translation and flags it", () => {
    expect(localizedDescription(entry, "en")).toEqual({
      text: "Daily development and tech news.",
      translated: true,
    });
  });

  test("does not flag the locale that holds the original text", () => {
    expect(localizedDescription(entry, "zh")).toEqual({
      text: "每天分享开发与科技新闻",
      translated: false,
    });
  });

  test.each([
    { descriptionZh: null, descriptionEn: null },
    { descriptionZh: "   ", descriptionEn: "" },
    {},
  ])("falls back to the original when the translation is missing (%o)", (translations) => {
    for (const locale of locales) {
      expect(localizedDescription({ description: "原文", ...translations }, locale)).toEqual({
        text: "原文",
        translated: false,
      });
    }
  });
});

describe("helpers", () => {
  test("truncate collapses whitespace and only cuts past the limit", () => {
    expect(truncate("  a \n b  ", 10)).toBe("a b");
    expect(truncate("abcdefghij", 10)).toBe("abcdefghij");
    expect(truncate("abcdefghijk", 10)).toBe("abcdefghi…");
  });

  test.each(["😀", "🇨🇳", "👨‍👩‍👧‍👦", "e\u0301"])(
    "truncate preserves complete Unicode graphemes %s",
    (character) => {
      const result = truncate(`${"a".repeat(88)}${character}tail`, 90);
      expect(result).toBe(`${"a".repeat(88)}…`);
      expect(result.isWellFormed()).toBe(true);
      expect(JSON.parse(JSON.stringify({ description: result })).description.isWellFormed()).toBe(
        true,
      );
      expect(result.length).toBeLessThanOrEqual(90);
    },
  );

  test("truncate handles malformed source Unicode and tiny budgets", () => {
    expect(truncate("bad\ud83d", 20)).toBe("bad\ufffd");
    expect(truncate("😀", 1)).toBe("…");
    expect(truncate("text", 0)).toBe("");
  });

  test("keywords dedupes while keeping the most specific term first", () => {
    expect(keywords(["电报频道", "Telegram"], ["Telegram", "电报", ""])).toBe(
      "电报频道, Telegram, 电报",
    );
  });

  test("every FAQ entry has a question and a substantial answer", () => {
    for (const locale of locales) {
      const { faq } = seoUi(locale);
      expect(faq.length).toBeGreaterThanOrEqual(3);
      for (const item of faq) {
        expect(item.question.length).toBeGreaterThan(5);
        expect(item.answer.length).toBeGreaterThan(40);
      }
    }
  });
});
