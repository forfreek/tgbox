import { type FeaturedCacheWriter, refreshFeaturedPublication } from "@tgbox/core";
import { createDb } from "@tgbox/db";

export type FeaturedAdminRuntime = {
  DB: D1Database;
  PUBLIC_CACHE?: FeaturedCacheWriter;
  HOME_FEATURED_JOBS_ENABLED?: string;
  R2_PUBLIC_URL?: string;
};

/** Authentication remains at the existing admin server-function boundary; no public route is added. */
export async function refreshAdminFeatured(
  env: FeaturedAdminRuntime,
  kind: "cron" | "refresh" | "rotate",
  expected?: { revision: number; generation: number; actor: string },
) {
  if (env.HOME_FEATURED_JOBS_ENABLED !== "1" || !env.PUBLIC_CACHE || !env.R2_PUBLIC_URL)
    return { status: "disabled" as const };
  const result = await refreshFeaturedPublication(
    {
      db: createDb(env.DB),
      cache: env.PUBLIC_CACHE,
      mediaOrigin: env.R2_PUBLIC_URL,
      now: Date.now,
      expected,
    },
    kind,
  );
  console.log(JSON.stringify({ event: "home_featured_publication", kind, ...result }));
  return result;
}
