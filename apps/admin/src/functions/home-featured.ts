import { env } from "cloudflare:workers";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import {
  changeAdminFeatured,
  FeaturedAdminCommand,
  FeaturedAdminQuery,
  readAdminFeatured,
} from "@/server/home-featured.ts";
import {
  FeaturedPreviewInput,
  FeaturedPublishInput,
  previewAdminFeatured,
  publishAdminFeatured,
} from "@/server/home-featured-operations.ts";
import { adminMiddleware } from "@/server/middleware.ts";

const privateResponse = createMiddleware({ type: "function" }).server(async ({ next }) => {
  setResponseHeader("Cache-Control", "no-store");
  return next();
});
const sameOrigin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const request = getRequest();
  if (request.method !== "POST" || request.headers.get("Origin") !== new URL(request.url).origin) {
    setResponseStatus(403);
    throw new Error("Forbidden origin");
  }
  return next();
});
export const $featuredAdminRead = createServerFn({ method: "GET" })
  .middleware([privateResponse, adminMiddleware])
  .validator(FeaturedAdminQuery)
  .handler(async ({ data, context }) => {
    try {
      return await readAdminFeatured(
        context.core.db,
        data,
        env.R2_PUBLIC_URL,
        context.core.now(),
        env.HOME_FEATURED_JOBS_ENABLED === "1",
        env.SITE_URL,
      );
    } catch {
      throw new Error("首页精选读取失败，请检查迁移及配置状态");
    }
  });
export const $featuredAdminChange = createServerFn({ method: "POST" })
  .middleware([privateResponse, adminMiddleware, sameOrigin])
  .validator(FeaturedAdminCommand)
  .handler(async ({ data, context }) => {
    try {
      return await changeAdminFeatured(
        context.core.db,
        data,
        context.auth.actor,
        context.core.now(),
      );
    } catch {
      throw new Error("首页精选保存失败，请刷新状态后重试");
    }
  });

export const $featuredAdminPreview = createServerFn({ method: "POST" })
  .middleware([privateResponse, adminMiddleware, sameOrigin])
  .validator(FeaturedPreviewInput)
  .handler(async ({ data, context }) => {
    try {
      return await previewAdminFeatured(
        context.core.db,
        data,
        env.R2_PUBLIC_URL,
        context.core.now(),
      );
    } catch {
      throw new Error("预览失败，请刷新配置并检查详情页发布清单");
    }
  });
export const $featuredAdminPublish = createServerFn({ method: "POST" })
  .middleware([privateResponse, adminMiddleware, sameOrigin])
  .validator(FeaturedPublishInput)
  .handler(({ data, context }) => publishAdminFeatured(env, data, context.auth.actor));
