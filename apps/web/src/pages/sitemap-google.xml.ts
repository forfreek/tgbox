import type { APIRoute } from "astro";
import { googleSitemap } from "@/lib/sitemap.ts";

export const GET: APIRoute = () => googleSitemap();
