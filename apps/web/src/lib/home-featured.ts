import badgeSvg from "@tabler/icons/filled/rosette-discount-check.svg?raw";
import {
  type FeaturedPayload,
  HOME_FEATURED_KEY,
  HOME_FEATURED_MAX_BYTES,
  parseFeaturedPayload,
  type SiteLocale,
} from "@tgbox/shared";
import { localizePath } from "../i18n/locale.ts";
import { homeUi } from "../i18n/ui-home.ts";

export type FeaturedHomeRuntime = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  PUBLIC_CACHE?: {
    get(
      key: string,
      options: { type: "stream"; cacheTtl: number },
    ): Promise<ReadableStream<Uint8Array> | null>;
  };
  R2_PUBLIC_URL?: string;
};

/** One KV operation, bounded UTF-8 decoding, and a deadline for both lookup and body reads. */
async function readFeaturedCache(cache: NonNullable<FeaturedHomeRuntime["PUBLIC_CACHE"]>) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const read = async () => {
    const stream = await cache.get(HOME_FEATURED_KEY, { type: "stream", cacheTtl: 60 });
    if (!stream) return null;
    if (controller.signal.aborted) {
      await stream.cancel();
      return null;
    }
    const reader = stream.getReader();
    const cancel = () => {
      void reader.cancel().catch(() => undefined);
    };
    controller.signal.addEventListener("abort", cancel, { once: true });
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let bytes = 0;
    let text = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (controller.signal.aborted) return null;
        if (done) return text + decoder.decode();
        bytes += value.byteLength;
        if (bytes > HOME_FEATURED_MAX_BYTES) {
          await reader.cancel();
          return null;
        }
        text += decoder.decode(value, { stream: true });
      }
    } catch {
      await reader.cancel().catch(() => undefined);
      return null;
    } finally {
      controller.signal.removeEventListener("abort", cancel);
      reader.releaseLock();
    }
  };
  try {
    return await Promise.race([
      read().catch(() => null),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve(null);
        }, 1500);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export function featuredHomeLocale(pathname: string): SiteLocale | null {
  return pathname === "/"
    ? "zh"
    : pathname === "/zh-hant/"
      ? "zh-hant"
      : pathname === "/en/"
        ? "en"
        : null;
}

export function escapeFeaturedHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}

/** Only validated scalar data enters this developer-owned template. No input HTML is accepted. */
function renderFeaturedCards(payload: FeaturedPayload, locale: SiteLocale) {
  const strings = homeUi(locale);
  const cards = payload.locales[locale];
  const render = (card: (typeof cards)[number]) => {
    const name = escapeFeaturedHtml(card.title);
    const avatar =
      card.avatar === null
        ? `<span class="featured-avatar featured-placeholder" aria-hidden="true">${escapeFeaturedHtml(Array.from(card.title)[0] ?? "")}</span>`
        : `<img class="featured-avatar" src="${escapeFeaturedHtml(card.avatar)}" width="40" height="40" alt="" loading="lazy" decoding="async">`;
    const badge = card.verified
      ? badgeSvg
          .replace(/class="[^"]*"/, 'class="featured-verified"')
          .replace(
            "<svg",
            `<svg role="img" aria-label="${escapeFeaturedHtml(strings.featuredVerified)}"`,
          )
      : "";
    return `<li><a class="featured-card" href="${escapeFeaturedHtml(localizePath(`/detail/${card.username}/`, locale))}">${avatar}<span class="featured-copy"><span class="featured-name"><span class="featured-title">${name}</span>${badge}</span><span class="featured-meta">${escapeFeaturedHtml(strings.featuredKinds[card.kind])} · ${escapeFeaturedHtml(card.categoryName)}</span></span></a></li>`;
  };
  const split = Math.ceil(cards.length / 2);
  const rows = [cards.slice(0, split), cards.slice(split)].filter((row) => row.length > 0);
  return `<div class="featured-header"><h2 class="featured-heading">${escapeFeaturedHtml(strings.featured)}</h2><button type="button" class="featured-toggle" data-featured-toggle data-pause="${escapeFeaturedHtml(strings.featuredPause)}" data-resume="${escapeFeaturedHtml(strings.featuredResume)}" hidden>${escapeFeaturedHtml(strings.featuredPause)}</button></div>${rows.map((row, index) => `<div class="featured-viewport" data-featured-viewport><div class="featured-belt"><ul class="featured-track" data-featured-row="${index}" role="list">${row.map(render).join("")}</ul></div></div>`).join("")}`;
}

function dynamicHomeHeaders(response: Response) {
  const headers = new Headers(response.headers);
  for (const key of [
    "etag",
    "last-modified",
    "content-length",
    "content-md5",
    "digest",
    "content-digest",
    "repr-digest",
    "content-range",
    "accept-ranges",
  ])
    headers.delete(key);
  for (const key of ["cache-control", "cdn-cache-control", "cloudflare-cdn-cache-control"])
    headers.set(key, "no-store");
  return headers;
}

/** Called only for the three canonical home paths. All data I/O is local ASSETS plus at most one KV get. */
export async function serveFeaturedHome(
  request: Request,
  env: FeaturedHomeRuntime,
  locale: SiteLocale,
  now: () => number = Date.now,
) {
  if (featuredHomeLocale(new URL(request.url).pathname) !== locale)
    return env.ASSETS.fetch(request);
  if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
  const headers = new Headers(request.headers);
  for (const key of ["if-none-match", "if-modified-since", "if-range", "range"])
    headers.delete(key);
  headers.set("accept-encoding", "identity");
  const asset = await env.ASSETS.fetch(new Request(request, { headers, redirect: "manual" }));
  if (
    asset.status !== 200 ||
    asset.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "text/html"
  )
    return asset;
  const outputHeaders = dynamicHomeHeaders(asset);
  if (request.method === "HEAD")
    return new Response(null, { status: asset.status, headers: outputHeaders });
  // Preserve the original encoded body if an upstream ignores identity; do not parse compressed bytes as HTML.
  if (
    asset.headers.get("content-encoding") &&
    asset.headers.get("content-encoding") !== "identity"
  ) {
    return new Response(asset.body, { status: asset.status, headers: outputHeaders });
  }
  let used = false;
  const rewriter = new HTMLRewriter().on("section[data-home-featured]", {
    async element(element) {
      if (used) {
        element.remove();
        return;
      }
      used = true;
      const build = element.getAttribute("data-featured-build") ?? "";
      const pages = element.getAttribute("data-featured-pages");
      element.removeAttribute("data-featured-pages");
      const published =
        pages !== null &&
        pages.length <= HOME_FEATURED_MAX_BYTES &&
        /^(?:[a-z0-9_]{1,64}(?:,[a-z0-9_]{1,64})*)?$/.test(pages)
          ? { locale, usernames: new Set(pages ? pages.split(",") : []) }
          : undefined;
      if (
        !/^[A-Za-z0-9_-]{1,128}$/.test(build) ||
        element.getAttribute("data-featured-locale") !== locale
      ) {
        element.remove();
        return;
      }
      // Keep the static build identity available for first-deploy/rollover proof,
      // while always discarding unverified fallback content before reading KV.
      const hide = () => {
        element.setAttribute("hidden", "");
        element.setInnerContent("");
      };
      hide();
      if (pages !== null && !published) return;
      if (!env.PUBLIC_CACHE || !env.R2_PUBLIC_URL) return;
      try {
        const raw = await readFeaturedCache(env.PUBLIC_CACHE);
        const payload =
          raw === null
            ? null
            : parseFeaturedPayload(raw, now(), env.R2_PUBLIC_URL, build, published);
        if (!payload || payload.locales[locale].length === 0) {
          return;
        }
        element.setAttribute("data-featured-generation", String(payload.generation));
        element.setAttribute("data-featured-valid-until", String(payload.validUntil));
        element.setAttribute("data-featured-speed-desktop", payload.display.desktopSpeed.join(","));
        element.setAttribute("data-featured-speed-mobile", payload.display.mobileSpeed.join(","));
        element.setAttribute("data-featured-resume-delay", String(payload.display.resumeDelayMs));
        element.setInnerContent(renderFeaturedCards(payload, locale), { html: true });
        element.removeAttribute("hidden");
      } catch {
        hide();
      }
    },
  });
  return rewriter.transform(
    new Response(asset.body, { status: asset.status, headers: outputHeaders }),
  );
}
