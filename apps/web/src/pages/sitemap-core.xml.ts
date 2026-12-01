import type { APIRoute } from "astro";
import { coreSitemapIndex } from "@/lib/sitemap.ts";

export const GET: APIRoute = () => coreSitemapIndex();
