// Kept separate from build-only OpenCC/filesystem code so native Worker tests can
// exercise the real deployment probe against HTMLRewriter's streamed output.
import { Buffer } from "node:buffer";

export const featuredHomes = { zh: "/", "zh-hant": "/zh-hant/", en: "/en/" } as const;
export function featuredHomeMatches(html: string, id: string, locale: string) {
  const tags = html.match(/<section\b[^>]*\bdata-home-featured(?=[\s=>])[^>]*>/g) ?? [];
  return (
    tags.length === 1 &&
    !!tags[0]?.includes(`data-featured-build="${id}"`) &&
    tags[0].includes(`data-featured-locale="${locale}"`)
  );
}

/** All three homes must serve this build. A challenge/redirect is never proof. */
export async function probeFeaturedBuild(
  m: { siteOrigin: string; deployment: { id: string } },
  fetcher: typeof fetch = fetch,
) {
  for (const [locale, route] of Object.entries(featuredHomes)) {
    const response = await fetcher(m.siteOrigin + route, {
      redirect: "manual",
      signal: AbortSignal.timeout(25_000),
      headers: { "Cache-Control": "no-cache", "User-Agent": "tgbox-featured-receipt/1.0" },
    });
    if (
      response.status !== 200 ||
      response.headers.get("cf-mitigated") ||
      !response.headers.get("content-type")?.includes("text/html")
    )
      throw new Error(
        `Featured deployment probe refused for ${route}: HTTP ${response.status}, challenge=${response.headers.has("cf-mitigated")}, html=${response.headers.get("content-type")?.includes("text/html") === true}; no activation`,
      );
    const reader = response.body?.getReader();
    if (!reader) throw new Error("Empty deployment probe");
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 2 * 1024 * 1024) throw new Error("Deployment probe too large");
        chunks.push(value);
      }
    } finally {
      await reader.cancel();
      reader.releaseLock();
    }
    const html = Buffer.concat(chunks).toString("utf8");
    if (
      !featuredHomeMatches(html, m.deployment.id, locale) ||
      !html.includes(`<link rel="canonical" href="${m.siteOrigin}${route}"`)
    )
      throw new Error("Live build/canonical mismatch; no activation");
  }
}
