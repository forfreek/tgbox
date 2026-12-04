import { readFileSync } from "node:fs";
import path from "node:path";
import { close, createIndex } from "pagefind";
import { devSiteData } from "../src/lib/dev-site-data.ts";
import { expect, test } from "./test.ts";

const files = new Map<string, Uint8Array>();
test.beforeAll(async () => {
  const { index } = await createIndex({ forceLanguage: "zh" });
  if (!index) throw new Error("Missing Pagefind index");
  // Ordinary exact-title matches rank above promotional body matches before our reordering.
  for (let i = 0; i < 24; i++) {
    const promoted = i >= 15;
    const kind = ["channel", "group", "bot"][i % 3];
    const added = await index.addHTMLFile({
      url: `/detail/priority${i}/`,
      content: `<html lang="zh"><body data-pagefind-body>
        <h1 data-pagefind-meta="title">${promoted ? `Entry ${i}` : "priorityfixture"}</h1>
        <span data-pagefind-meta="url:/detail/priority${i}/"></span>
        <span data-pagefind-filter="kind:${kind}"></span>
        ${promoted ? '<span data-pagefind-filter="entryPromotion:active"></span>' : ""}
        <p>${promoted ? `${"other content ".repeat(100)}priorityfixture` : "short"}</p>
        </body></html>`,
    });
    expect(added.errors).toEqual([]);
  }
  await index.addHTMLFile({
    url: "/detail/unrelated/",
    content:
      '<html lang="zh"><body data-pagefind-body><h1>unrelated</h1><span data-pagefind-filter="entryPromotion:active"></span></body></html>',
  });
  const generated = await index.getFiles();
  expect(generated.errors).toEqual([]);
  for (const file of generated.files) files.set(file.path, file.content);
  await close();
});

test("built details use the same promotion eligibility as the home ranking lists", async () => {
  const root = path.resolve(import.meta.dirname, "../node_modules/.cache/e2e-build/client");
  for (const entry of devSiteData.entries) {
    for (const locale of ["", "en", "zh-hant"]) {
      const html = readFileSync(
        path.join(root, locale, "detail", entry.username, "index.html"),
        "utf8",
      );
      expect(html.includes('data-pagefind-filter="entryPromotion:active"')).toBe(
        entry.promo !== null,
      );
    }
  }
});

for (const locale of ["", "en", "zh-hant"]) {
  test(`keyword matches remain authoritative and promotions lead in ${locale || "zh"}`, async ({
    page,
  }) => {
    await page.addInitScript((value) => localStorage.setItem("locale", value), locale || "zh");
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
    await page.goto(`/${locale ? `${locale}/` : ""}?q=priorityfixture`);
    const expected = await page.evaluate(async () => {
      // Exercise the real installed Pagefind runtime, not a mock of its filtering behavior.
      const moduleUrl = "/pagefind/pagefind.js";
      const pf = await import(/* @vite-ignore */ moduleUrl);
      const original = await pf.search("priorityfixture");
      const promoted = await pf.search("priorityfixture", {
        filters: { entryPromotion: "active" },
      });
      const ids = new Set(promoted.results.map((r: { id: string }) => r.id));
      const refs = original.results as { id: string; data(): Promise<{ url: string }> }[];
      const ranked = refs.toSorted((a, b) => Number(ids.has(b.id)) - Number(ids.has(a.id)));
      return {
        deepPromotion: refs.slice(10).some((r) => ids.has(r.id)),
        urls: await Promise.all(ranked.slice(0, 10).map(async (r) => (await r.data()).url)),
        matches: refs.length,
      };
    });
    expect(expected.matches).toBe(24);
    expect(expected.deepPromotion).toBe(true);
    const rows = page.locator("[data-search-result]");
    await expect(rows).toHaveCount(10);
    await expect
      .poll(() => rows.evaluateAll((els) => els.map((el) => el.getAttribute("href"))))
      .toEqual(expected.urls.map((url) => `${locale ? `/${locale}` : ""}${url}`));
    await expect(page.locator("[data-search-dialog] [data-promoted-badge]")).toHaveCount(0);
    await page.locator("[data-search-dialog]").getByRole("combobox").fill("nomatchfixture");
    await expect(rows).toHaveCount(0);
  });
}
