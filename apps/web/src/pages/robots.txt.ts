import type { APIRoute } from "astro";

export const GET: APIRoute = () =>
  new Response(
    [
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/",
      // JSON pools, the Telegram redirect helper and the promo click counter hold no content.
      "Disallow: /data/",
      "Disallow: /go/",
      "Disallow: /en/go/",
      "Disallow: /r/",
      // The Telegram Mini App is an app, not content; its pages are noindexed too.
      "Disallow: /app/",
      "Disallow: /en/app/",
      "",
      // The Google core sitemap is submitted via Search Console after deploy, not advertised here.
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
