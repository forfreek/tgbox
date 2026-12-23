import server from "@tanstack/react-start/server-entry";
import { FEATURED_CRON } from "@tgbox/core";
import { SEARCH_CRON } from "@tgbox/search-analytics";
import { probeFeaturedConfirmationAccess } from "./server/home-featured-access-probe.ts";
import { confirmAdminFeatured } from "./server/home-featured-confirmation.ts";
import {
  type FeaturedAdminRuntime,
  refreshAdminFeatured,
} from "./server/home-featured-publication.ts";
import { refreshAdminSearch, type SearchAdminRuntime } from "./server/search-publication.ts";

type Runtime = Env & SearchAdminRuntime & FeaturedAdminRuntime;
export default {
  fetch(request: Request) {
    return server.fetch(request);
  },
  scheduled(controller, env, ctx) {
    if (controller.cron === FEATURED_CRON) {
      if (env.HOME_FEATURED_CONFIRM_ENABLED === "1") {
        ctx.waitUntil(
          (async () => {
            try {
              const result = await confirmAdminFeatured(env);
              console.log("home-featured-confirmation", JSON.stringify(result));
            } finally {
              if (env.HOME_FEATURED_JOBS_ENABLED === "1") await refreshAdminFeatured(env, "cron");
            }
          })(),
        );
      } else if (env.HOME_FEATURED_JOBS_ENABLED === "1") {
        ctx.waitUntil(refreshAdminFeatured(env, "cron"));
      }
      if (env.HOME_FEATURED_CONFIRM_PROBE_ENABLED === "1") {
        ctx.waitUntil(probeFeaturedConfirmationAccess(env));
      }
    }
    if (
      controller.cron !== SEARCH_CRON ||
      env.SEARCH_JOBS_ENABLED !== "1" ||
      !env.ANALYTICS_DB ||
      !env.PUBLIC_CACHE
    )
      return;
    ctx.waitUntil(refreshAdminSearch(env, "cron"));
  },
} satisfies ExportedHandler<Runtime>;
