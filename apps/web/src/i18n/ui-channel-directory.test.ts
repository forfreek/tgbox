import { categoriesOf, siteLocales } from "@tgbox/shared";
import { describe, expect, test } from "vitest";
import { categorySeo, descriptionBudget, kindSeo } from "../lib/seo.ts";
import { channelCategoryUi, channelDirectoryUi } from "./ui-channel-directory.ts";

describe("channel directory copy", () => {
  test.each(siteLocales)("%s has independent copy for every channel category", (locale) => {
    const copy = channelDirectoryUi(locale);
    expect(Object.keys(copy.categories).sort()).toEqual(
      categoriesOf("channel")
        .map((c) => c.slug)
        .sort(),
    );
    const pages = [copy.directory, ...Object.values(copy.categories)];
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.introduction)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.description).not.toBe(p.introduction);
      expect(p.description.length).toBeLessThanOrEqual(descriptionBudget[locale]);
      expect(p.description.length).toBeGreaterThan(40);
      expect(p.introduction).not.toMatch(/\{[^}]+\}|共收录|共收錄|失效频道自动下架/);
    }
  });
  test.each(siteLocales)(
    "%s routes metadata by slug while counts and examples change",
    (locale) => {
      const input = { count: 900, examples: ["SampleChannel"] };
      expect(kindSeo(locale, "channel", input).description).toBe(
        kindSeo(locale, "channel", { count: 0, examples: [] }).description,
      );
      for (const c of categoriesOf("channel")) {
        const args = {
          kind: "channel" as const,
          kindWord: "Channel",
          category: c.nameEn,
          categorySlug: c.slug,
          count: 900,
          examples: ["SampleChannel"],
          page: 1,
        };
        const first = categorySeo(locale, args);
        expect(first.description).toBe(channelCategoryUi(locale, c.slug)?.description);
        expect(categorySeo(locale, { ...args, count: 0, examples: [] }).description).toBe(
          first.description,
        );
        expect(categorySeo(locale, { ...args, page: 2 }).title).not.toBe(first.title);
      }
      for (const slug of ["unknown", "constructor", "__proto__"]) {
        expect(channelCategoryUi(locale, slug)).toBeUndefined();
        expect(
          categorySeo(locale, {
            kind: "channel",
            kindWord: "Channel",
            category: "New",
            categorySlug: slug,
            count: 0,
            examples: [],
            page: 1,
          }).description,
        ).toBe(channelDirectoryUi(locale).directory.description);
      }
    },
  );
  test("Traditional Chinese uses local vocabulary", () => {
    const copy = channelDirectoryUi("zh-hant");
    expect(copy.categories.wallpaper?.title).toContain("桌布");
    expect(copy.categories.jobs?.description).toContain("遠端工作");
    expect(copy.categories.blog?.title).toContain("部落格");
  });
});
