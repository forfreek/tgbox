import { categoriesOf, siteLocales } from "@tgbox/shared";
import { describe, expect, test } from "vitest";
import { categorySeo, descriptionBudget, kindSeo } from "../lib/seo.ts";
import { aiCategoryUi } from "./ui-ai-category.ts";
import { groupCategoryUi, groupDirectoryUi } from "./ui-group-directory.ts";

describe("group directory copy", () => {
  test.each(siteLocales)("%s covers seeded groups and the live custom vcc category", (locale) => {
    const copy = groupDirectoryUi(locale);
    expect(Object.keys(copy.categories).sort()).toEqual(
      [...categoriesOf("group").map((c) => c.slug), "vcc"].sort(),
    );
    const pages = [copy.directory, ...Object.values(copy.categories)];
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.introduction)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.description.length).toBeLessThanOrEqual(descriptionBudget[locale]);
      expect(p.description.length).toBeGreaterThan(40);
      expect(p.description).not.toBe(p.introduction);
      expect(p.introduction).not.toMatch(/\{[^}]+\}|共收录|共收錄|失效群组自动下架/);
    }
    expect(aiCategoryUi(locale)).toMatchObject(copy.categories.ai ?? {});
  });
  test.each(siteLocales)(
    "%s selects stable category metadata without example-name templates",
    (locale) => {
      expect(kindSeo(locale, "group", { count: 500, examples: ["Sample"] }).description).toBe(
        kindSeo(locale, "group", { count: 0, examples: [] }).description,
      );
      for (const [slug, copy] of Object.entries(groupDirectoryUi(locale).categories)) {
        const args = {
          kind: "group" as const,
          category: slug,
          categorySlug: slug,
          kindWord: "Group",
          count: 500,
          examples: ["Sample"],
          page: 1,
        };
        expect(categorySeo(locale, args).description).toBe(copy.description);
        expect(categorySeo(locale, { ...args, count: 0, examples: [] }).description).toBe(
          copy.description,
        );
        expect(categorySeo(locale, { ...args, page: 2 }).title).not.toBe(
          categorySeo(locale, args).title,
        );
      }
      for (const slug of ["new-group", "__proto__", "constructor"]) {
        expect(groupCategoryUi(locale, slug)).toBeUndefined();
        expect(
          categorySeo(locale, {
            kind: "group",
            category: slug,
            categorySlug: slug,
            kindWord: "Group",
            count: 0,
            examples: [],
            page: 1,
          }).description,
        ).toBe(groupDirectoryUi(locale).directory.description);
      }
    },
  );
  test("Taiwan wording and sparse-source limits are maintained", () => {
    expect(groupCategoryUi("zh-hant", "jobs")?.title).toContain("徵才");
    expect(groupCategoryUi("zh-hant", "ios")?.description).toContain("除錯");
    expect(groupCategoryUi("zh", "trade")?.introduction).toContain("公开简介不多");
    expect(groupCategoryUi("zh", "jobs")?.introduction).toContain("不接受招聘");
  });
});
