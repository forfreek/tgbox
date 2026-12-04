import { close, createIndex } from "pagefind";
import { expect, test } from "./test.ts";

const files = new Map<string, Uint8Array>();
test.beforeAll(async () => {
  const { index } = await createIndex({ forceLanguage: "zh" });
  if (!index) throw Error("No index");
  for (const [id, text] of [
    ["go", "go"],
    ["home", "home"],
    ["both", "home office go"],
    ["full", "gohome"],
    ["chinese", "中文 测试"],
  ]) {
    await index.addHTMLFile({
      url: `/detail/${id}/`,
      content: `<html lang="zh"><body data-pagefind-body><h1 data-pagefind-meta="title">${id}</h1><p>${text}</p></body></html>`,
    });
  }
  const result = await index.getFiles();
  for (const file of result.files) files.set(file.path, file.content);
  await close();
});
for (const locale of ["", "en", "zh-hant"]) {
  test(`complete Latin terms and split words ${locale || "zh"}`, async ({ page }) => {
    await page.route("**/pagefind/**", async (route) => {
      const name = (new URL(route.request().url()).pathname.split("/pagefind/")[1] ?? "").replace(
        /^zh-hant\//,
        "",
      );
      const body = files.get(name);
      if (!body) return route.abort();
      await route.fulfill({
        body: Buffer.from(body),
        contentType: name.endsWith(".js") ? "text/javascript" : "application/octet-stream",
      });
    });
    for (const [query, expected] of [
      ["gohome", ["full"]],
      ["go home", ["both"]],
      ["gohomexyz", []],
      ["中文", ["chinese"]],
    ] as const) {
      await page.goto(`/${locale ? `${locale}/` : ""}?q=${encodeURIComponent(query)}`);
      const dialog = page.locator("[data-search-dialog]");
      await expect(dialog).toBeVisible();
      if (expected.length) {
        await expect(dialog.locator("[data-search-result]")).toHaveCount(expected.length);
        await expect(dialog.locator("[data-search-result]").first()).toContainText(expected[0]);
      } else {
        await expect(
          dialog.getByText(
            locale === "en"
              ? "No matching entries"
              : locale === "zh-hant"
                ? "沒有找到相關條目"
                : "没有找到相关条目",
            { exact: true },
          ),
        ).toBeVisible();
        await expect(dialog.locator("[data-search-result]")).toHaveCount(0);
      }
    }
  });
}
