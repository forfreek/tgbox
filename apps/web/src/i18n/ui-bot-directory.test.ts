import { categoriesOf, siteLocales } from "@tgbox/shared";
import { describe, expect, test } from "vitest";
import { categorySeo, descriptionBudget, kindSeo } from "../lib/seo.ts";
import { botCategoryUi, botDirectoryUi } from "./ui-bot-directory.ts";

describe("bot directory copy", () => {
  test.each(siteLocales)(
    "%s covers the live taxonomy with distinct introductions and metadata",
    (locale) => {
      const copy = botDirectoryUi(locale);
      expect(Object.keys(copy.categories).sort()).toEqual(
        categoriesOf("bot")
          .map((c) => c.slug)
          .sort(),
      );
      const pages = [copy.directory, ...Object.values(copy.categories)];
      expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
      expect(new Set(pages.map((p) => p.introduction)).size).toBe(pages.length);
      for (const page of pages) {
        expect(page.title).toContain("Telegram");
        expect(page.title).not.toMatch(/机器人机器人|機器人機器人/);
        expect(page.description).not.toBe(page.introduction);
        expect(page.description.length).toBeLessThanOrEqual(descriptionBudget[locale]);
        expect(page.description.length).toBeGreaterThan(40);
        expect(page.introduction).not.toMatch(/\{[^}]+\}|共收录|共收錄|自动下架|自動下架/);
      }
    },
  );

  test.each(siteLocales)(
    "%s metadata depends on purpose rather than count or example names",
    (locale) => {
      expect(kindSeo(locale, "bot", { count: 814, examples: ["BotFather"] }).description).toBe(
        kindSeo(locale, "bot", { count: 0, examples: [] }).description,
      );
      for (const category of categoriesOf("bot")) {
        const input = {
          kind: "bot" as const,
          kindWord: "Bot",
          category: category.nameEn,
          categorySlug: category.slug,
          count: 814,
          examples: ["BotFather"],
          page: 1,
        };
        const first = categorySeo(locale, input);
        expect(first.description).toBe(botCategoryUi(locale, category.slug)?.description);
        expect(categorySeo(locale, { ...input, count: 0, examples: [] }).description).toBe(
          first.description,
        );
        expect(categorySeo(locale, { ...input, page: 2 }).title).not.toBe(first.title);
      }
      expect(botCategoryUi(locale, "new-category")).toBeUndefined();
      expect(
        categorySeo(locale, {
          kind: "bot",
          kindWord: "Bot",
          category: "New",
          categorySlug: "new-category",
          count: 0,
          page: 1,
          examples: [],
        }).description,
      ).toBe(botDirectoryUi(locale).directory.description);
    },
  );

  test("Traditional Chinese uses Taiwan wording independently", () => {
    const copy = botDirectoryUi("zh-hant");
    expect(copy.categories.stickers?.introduction).toContain("貼圖");
    expect(copy.categories.files?.description).toContain("雲端硬碟");
    expect(copy.categories.messaging?.description).toContain("私訊");
  });
});
