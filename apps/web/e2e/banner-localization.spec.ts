import { expect, test } from "@playwright/test";

for (const width of [360, 390, 768, 1440]) {
  for (const [prefix, title] of [
    ["", "简体广告标题"],
    ["/zh-hant", "繁體廣告標題"],
    ["/en", "Search Telegram communities and useful resources"],
  ] as const) {
    for (const route of ["/", "/detail/telegram/"]) {
      test(`${prefix || "zh"} ${route} at ${width}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
          (locale) => localStorage.setItem("locale", locale),
          prefix === "/en" ? "en" : prefix === "/zh-hant" ? "zh-hant" : "zh",
        );
        await page.goto(`${prefix}${route}`);
        const cards = page.locator("[data-promo-sponsored]");
        await expect(cards).toHaveCount(3);
        await expect(cards.first()).toContainText(title);
        await expect(cards.first()).toBeVisible();
        const subtitle = cards.first().locator("span").last();
        await expect(subtitle).toBeVisible();

        const boxes = [];
        for (const card of await cards.all()) {
          const bounds = await card.boundingBox();
          if (bounds) boxes.push(bounds);
          expect(bounds?.width).toBeGreaterThan(150);
          expect(bounds?.x).toBeGreaterThanOrEqual(0);
          expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width);
        }
        if (route === "/" && width < 480) {
          expect(boxes[0]?.y).toBe(boxes[1]?.y);
          expect(boxes[0]?.height).toBeLessThan(140);
        }
        for (let i = 1; i < boxes.length; i++) {
          const prev = boxes[i - 1],
            next = boxes[i];
          if (!prev || !next) throw new Error("Missing card bounds");
          if (Math.abs(prev.y - next.y) < 1) expect(prev.x + prev.width).toBeLessThan(next.x);
        }
        await cards.first().scrollIntoViewIfNeeded();
        if (width === 390 || width === 1440)
          await page.screenshot({
            path: `node_modules/.cache/banner-${width}-${prefix.replaceAll("/", "") || "zh"}-${route === "/" ? "home" : "detail"}.png`,
          });
        if (route === "/") {
          await page.locator("[data-promos-dismiss]").click();
          await expect(page.locator("[data-home-promos]")).toBeHidden();
        }
        expect(errors).toEqual([]);
      });
    }
  }
}
