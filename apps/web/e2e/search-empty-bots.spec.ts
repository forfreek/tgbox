import { expect, test } from "./test.ts";

for (const locale of ["", "en", "zh-hant"]) {
  for (const width of [390, 1440]) {
    test(`empty bots ${locale || "zh"} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/api/search-bots", (route) =>
        route.fulfill({
          json: {
            items: Array.from({ length: 4 }, (_, i) => ({
              name: `Search bot ${i}`,
              username: `abc${i}`,
              goQuery: `u=abc${i}&kind=bot&start=ref_${i}`,
            })),
          },
        }),
      );
      await page.goto(`/${locale ? `${locale}/` : ""}?q=zzzznonexistentxyz`);
      const dialog = page.locator("[data-search-dialog]");
      const links = dialog.locator('a[href*="start=ref_"]');
      await expect(links).toHaveCount(4);
      await expect(links.first()).toBeVisible();
      await expect(links.first()).toHaveText("Search bot 0");
      await expect(dialog.getByText("@abc0", { exact: true })).toHaveCount(0);
      await links.first().hover();
      await expect(links.first()).toHaveAttribute("data-lifted", "");
      await links.first().focus();
      await expect(links.first()).toBeFocused();
      await expect(links.first()).toHaveAttribute(
        "href",
        `${locale ? `/${locale}` : ""}/go/?u=abc0&kind=bot&start=ref_0`,
      );
      await expect(
        dialog.getByText(
          locale === "en"
            ? "No matches on this site. Try these Telegram search bots:"
            : locale === "zh-hant"
              ? "本站暫時找不到相關內容，可以試試以下搜尋機器人："
              : "本站暂未找到相关内容，可以试试以下搜索机器人：",
        ),
      ).toBeVisible();
      const input = dialog.getByRole("combobox");
      await input.fill("");
      await expect(links).toHaveCount(0);
      await input.fill("科技");
      await expect(dialog.locator("[data-search-result]").first()).toBeVisible();
      await expect(links).toHaveCount(0);
    });
  }
}
