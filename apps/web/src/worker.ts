import astro from "@astrojs/cloudflare/entrypoints/server";
import { featuredHomeLocale, serveFeaturedHome } from "./lib/home-featured.ts";

export default {
  fetch(request, env, ctx) {
    const locale = featuredHomeLocale(new URL(request.url).pathname);
    return locale === null
      ? astro.fetch(request, env, ctx)
      : serveFeaturedHome(request, env, locale);
  },
} satisfies ExportedHandler<Env>;
