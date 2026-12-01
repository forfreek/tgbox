import type { APIRoute } from "astro";
import { corePagesSitemap } from "@/lib/sitemap.ts";

export const GET: APIRoute = () => corePagesSitemap();
