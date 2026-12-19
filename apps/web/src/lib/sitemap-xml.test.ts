import { describe, expect, test } from "vitest";
import { renderUrlset } from "./sitemap-xml.ts";

describe("sitemap XML", () => {
  test("deduplicates exact rows and sorts regardless of input order", () => {
    const a = { loc: "https://example.org/a/" };
    const b = { loc: "https://example.org/b/" };
    expect(renderUrlset([b, a, a])).toBe(renderUrlset([a, b]));
    expect(renderUrlset([a, b]).match(/<url>/g)).toHaveLength(2);
  });

  test("omits unknown dates and escapes both text and attribute values", () => {
    const xml = renderUrlset([
      {
        loc: "https://example.org/?q=a&b=<x>",
        lastmod: "2026-11-15T00:00:00.000Z",
        alternates: [{ lang: 'en"', href: 'https://example.org/?q="&<' }],
      },
      { loc: "https://example.org/b/" },
    ]);
    expect(xml).toContain("q=a&amp;b=&lt;x&gt;");
    expect(xml).toContain('hreflang="en&quot;"');
    expect(xml).toContain('href="https://example.org/?q=&quot;&amp;&lt;"');
    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
    expect(renderUrlset([{ loc: "https://example.org/" }])).not.toContain("xmlns:xhtml");
  });

  test("refuses conflicting dates for the same URL", () => {
    expect(() =>
      renderUrlset([
        { loc: "https://example.org/", lastmod: "2026-11-15" },
        { loc: "https://example.org/", lastmod: "2026-11-16" },
      ]),
    ).toThrow("Conflicting sitemap URL");
  });
});
