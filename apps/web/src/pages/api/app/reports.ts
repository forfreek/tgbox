import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { entryReportApi } from "@/lib/entry-report-api.ts";
export const prerender = false;
export const ALL: APIRoute = ({ request }) => entryReportApi(request, env, "miniapp", "submit");
