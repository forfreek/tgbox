export interface SitemapItem {
  loc: string;
  lastmod?: string | undefined;
  alternates?: { lang: string; href: string }[] | undefined;
}

export function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Stable, deduplicated absolute URL set, also used for the Google-only submission. */
export function renderUrlset(items: SitemapItem[]) {
  const unique = new Map<string, SitemapItem>();
  for (const item of items) {
    const existing = unique.get(item.loc);
    if (existing && JSON.stringify(existing) !== JSON.stringify(item)) {
      throw new Error(`Conflicting sitemap URL: ${item.loc}`);
    }
    unique.set(item.loc, item);
  }
  const rows = [...unique.values()]
    .sort((a, b) => (a.loc < b.loc ? -1 : a.loc > b.loc ? 1 : 0))
    .map(({ loc, lastmod, alternates }) =>
      [
        "<url>",
        `<loc>${escapeXml(loc)}</loc>`,
        ...(lastmod ? [`<lastmod>${escapeXml(lastmod)}</lastmod>`] : []),
        ...(alternates ?? []).map(
          ({ lang, href }) =>
            `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}"/>`,
        ),
        "</url>",
      ].join(""),
    );
  const ns = items.some((item) => item.alternates?.length)
    ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"'
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${ns}>\n${rows.join("\n")}\n</urlset>\n`;
}
