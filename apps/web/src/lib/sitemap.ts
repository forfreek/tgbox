import { type EntryKind, entryKinds, type SiteLocale, siteLocales } from "@tgbox/shared";
import { alternatePaths, htmlLang } from "../i18n/locale.ts";
import { GUIDES_PATH, guideLocales, guidePath, listGuides } from "./guides.ts";
import { indexableListing } from "./seo.ts";
import { absoluteUrl } from "./site.ts";
import { getSiteData, PAGE_SIZE, pageHref } from "./site-data.ts";
import { escapeXml, renderUrlset, type SitemapItem } from "./sitemap-xml.ts";

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';

/** Only source-backed dates are emitted. Snapshot creation is not a content change. */
type SitemapUrl = { path: string; lastmod?: string | undefined; locales?: SiteLocale[] };

function xmlResponse(body: string) {
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

/** Locale-neutral paths of paged listings: `/base/`, `/base/2/`, … */
function pagedPaths(base: string, count: number) {
  const total = Math.max(1, Math.ceil(count / PAGE_SIZE));
  return Array.from({ length: total }, (_, index) => pageHref(base, index + 1));
}

/** Build ordinary alternate links only for content versions that exist. */
function urls(items: SitemapUrl[], locale: SiteLocale): SitemapItem[] {
  return items.map(({ path, lastmod, locales = siteLocales }) => {
    const alternates = alternatePaths(path);
    const defaultLocale = locales.includes("zh") ? "zh" : (locales[0] ?? locale);
    return {
      loc: absoluteUrl(alternates[locale]),
      lastmod,
      alternates: [
        ...locales.map((other) => ({
          lang: htmlLang[other],
          href: absoluteUrl(alternates[other]),
        })),
        { lang: "x-default", href: absoluteUrl(alternates[defaultLocale]) },
      ],
    };
  });
}

function urlset(items: SitemapItem[]) {
  return xmlResponse(renderUrlset(items));
}

const STATIC_PAGES = [
  "/",
  "/rank/",
  "/tags/",
  "/random/",
  "/enroll/",
  "/advertise/",
  "/about/",
  "/privacy-policy/",
  "/donate/",
  "/links/",
];

/** Static URLs Google should be asked to index; excludes utility pages. */
const CORE_STATIC_PAGES = ["/", "/rank/", "/tags/", "/about/", "/donate/", "/privacy-policy/"];

function shardNames() {
  return [
    "pages",
    "guides",
    ...entryKinds.flatMap((kind) => siteLocales.map((locale) => `${kind}-${locale}`)),
  ];
}

function sitemapIndexBody(names: string[]) {
  const items = names.map(
    (name) => `<sitemap><loc>${escapeXml(absoluteUrl(`/sitemap-${name}.xml`))}</loc></sitemap>`,
  );
  return xmlResponse(
    `${XML_HEADER}\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join("\n")}\n</sitemapindex>\n`,
  );
}

export function sitemapIndex() {
  return sitemapIndexBody(shardNames());
}

/**
 * Google-only core sitemap index. Kind listing shards omit detail pages, thin lists and /latest/;
 * the pages shard is a filtered copy so enroll/advertise/links/random stay out.
 * Do not advertise this file (or sitemap-index.xml) in robots.txt.
 */
export function coreSitemapIndex() {
  return sitemapIndexBody([
    "core-pages",
    "guides",
    ...entryKinds.flatMap((kind) => siteLocales.map((locale) => `core-${kind}-${locale}`)),
  ]);
}

function pageItems(staticPages: string[]) {
  const data = getSiteData();
  // Tags below the threshold are noindexed (see MIN_INDEXED_LISTING_ENTRIES), so don't advertise them.
  const tagPaths = data.tags
    .filter((tag) => indexableListing(tag.count))
    .flatMap((tag) => pagedPaths(`/tag/${tag.slug}/`, tag.count));
  return [...staticPages, ...tagPaths].map((path) => ({ path }));
}

function pagesSitemapFrom(staticPages: string[]) {
  return urlset(siteLocales.flatMap((locale) => urls(pageItems(staticPages), locale)));
}

/** Home, content pages and tag listings in every locale. */
export function pagesSitemap() {
  return pagesSitemapFrom(STATIC_PAGES);
}

/** Core static pages and indexable tag listings, for the Google core sitemap index. */
export function corePagesSitemap() {
  return pagesSitemapFrom(CORE_STATIC_PAGES);
}

/** The guides index and every article, each dated by its own `updatedAt`. */
async function guideItems() {
  const shards = await Promise.all(
    siteLocales.map(async (locale) => {
      const guides = await listGuides(locale);
      const updated = guides.map((guide) => guide.data.updatedAt.toISOString()).sort();
      const newest = updated.at(-1);
      return urls(
        [
          { path: GUIDES_PATH, lastmod: newest },
          ...(await Promise.all(
            guides.map(async (guide) => ({
              path: guidePath(guide.data.slug),
              lastmod: guide.data.updatedAt.toISOString(),
              locales: await guideLocales(guide.data.slug),
            })),
          )),
        ],
        locale,
      );
    }),
  );
  return shards.flat();
}

function kindListingItems(kind: EntryKind) {
  const data = getSiteData();
  // Categories holding one or two entries are noindexed for the same reason thin tags are.
  return [
    `/${kind}/`,
    ...data.categories
      .filter((category) => category.kind === kind && indexableListing(category.count))
      .flatMap((category) => pagedPaths(`/${kind}/${category.slug}/`, category.count)),
  ].map((path) => ({ path }));
}

function kindDetailItems(kind: EntryKind) {
  const data = getSiteData();
  return data.entries
    .filter((entry) => entry.kind === kind)
    .map((entry) => ({ path: `/detail/${entry.username}/`, lastmod: entry.updatedAt }));
}

/** Kind index, its category listings and detail pages, for one locale. */
export function kindSitemap(kind: EntryKind, locale: SiteLocale) {
  return urlset(urls([...kindListingItems(kind), ...kindDetailItems(kind)], locale));
}

/** Kind index and indexable category listings only, for the Google core sitemap. */
export function coreKindListingsSitemap(kind: EntryKind, locale: SiteLocale) {
  return urlset(urls(kindListingItems(kind), locale));
}

export async function guidesSitemap() {
  return urlset(await guideItems());
}

/** Same eligibility and paths as the legacy core shards, with HTML managing language links. */
export async function googleSitemap() {
  const items = siteLocales.flatMap((locale) =>
    urls([...pageItems(CORE_STATIC_PAGES), ...entryKinds.flatMap(kindListingItems)], locale),
  );
  const all = [...items, ...(await guideItems())];
  return urlset(all.map(({ loc, lastmod }) => ({ loc, lastmod })));
}
