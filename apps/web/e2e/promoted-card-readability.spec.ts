import { expect, test } from "./test.ts";

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  for (const locale of ["zh", "zh-hant", "en"]) {
    test(`${locale} promoted cards at ${width}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => {
        // Edge may cancel its native cross-document transition after a successful navigation.
        if (
          error.message !==
          "Transition was aborted because of invalid state. ViewTransition opt-in disabled"
        )
          errors.push(error.message);
      });
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((locale) => localStorage.setItem("locale", locale), locale);
      const prefix = locale === "zh" ? "" : `/${locale}`;
      await page.goto(`${prefix}/channel/`);
      const card = page.locator('article[data-entry-card="telegram"]');
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeVisible();
      const badge = card.locator("[data-promoted-badge]");
      await expect(badge).toHaveText(
        locale === "en" ? "Promoted" : locale === "zh-hant" ? "推廣" : "推广",
      );
      const title = card.locator("h3 a");
      const bounds = await title.boundingBox();
      const cardBounds = await card.boundingBox();
      expect(bounds?.width).toBeGreaterThan((cardBounds?.width ?? 0) * 0.5);
      const badgeBounds = await badge.boundingBox();
      expect(badgeBounds?.y).toBeGreaterThan((bounds?.y ?? 0) + (bounds?.height ?? 0));
      expect(await badge.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      const description = card.locator(":scope > p");
      await expect(description).toHaveCSS("-webkit-line-clamp", "2");
      await expect(title).toHaveCSS("-webkit-line-clamp", "2");
      expect((cardBounds?.x ?? 0) + (cardBounds?.width ?? 0)).toBeLessThanOrEqual(width);
      if ([390, 1440].includes(width))
        await page.screenshot({ path: `node_modules/.cache/promoted-card-${locale}-${width}.png` });
      await title.click();
      await expect(page).toHaveURL(new RegExp(`${prefix}/detail/telegram/$`));
      expect(errors).toEqual([]);
    });
  }
}
