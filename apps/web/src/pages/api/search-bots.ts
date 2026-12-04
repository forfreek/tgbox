import { env } from "cloudflare:workers";
import { type AnalyticsDb, readSettings } from "@tgbox/search-analytics";
import { telegramLinks } from "@tgbox/shared";
import type { APIRoute } from "astro";
export const prerender = false;
export async function searchBotsResponse(bindings: {
  ANALYTICS_DB?: AnalyticsDb;
  DB?: Pick<D1Database, "prepare">;
}) {
  let items: { name: string; username: string; goQuery: string }[] = [];
  try {
    if (bindings.ANALYTICS_DB && bindings.DB) {
      const bots = (await readSettings(bindings.ANALYTICS_DB)).value.emptySearchBots;
      if (bots.length) {
        const rows = await bindings.DB.prepare(
          `SELECT username,start_payload FROM entries WHERE kind='bot' AND status='approved' AND username IN (${bots.map(() => "?").join(",")}) LIMIT 4`,
        )
          .bind(...bots.map((b) => b.username.toLowerCase()))
          .all<{ username: string; start_payload: string | null }>();
        items = bots.flatMap((bot) => {
          const entry = rows.results.find(
            (e) => e.username.toLowerCase() === bot.username.toLowerCase(),
          );
          return entry
            ? [
                {
                  name: bot.name,
                  username: entry.username,
                  goQuery: telegramLinks({
                    username: entry.username,
                    kind: "bot",
                    startPayload: entry.start_payload,
                  }).goQuery,
                },
              ]
            : [];
        });
      }
    }
  } catch {
    console.warn("search-analytics", "empty-bots-read");
  }
  return Response.json(
    { items },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
export const GET: APIRoute = () => searchBotsResponse(env);
