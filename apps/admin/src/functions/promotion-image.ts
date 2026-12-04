import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { updateBannerImage } from "@tgbox/core";
import { getPromotion } from "@tgbox/db";
import { adminMiddleware } from "@/server/middleware.ts";
import { bannerImageType, validateBannerImage } from "@/server/promotion-image.ts";

export const $updateBannerImage = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .inputValidator(validateBannerImage)
  .handler(async ({ data, context }) => {
    const promotion = await getPromotion(context.core.db, data.promotionId);
    if (promotion?.kind !== "banner" || !promotion.banner || promotion.endsAt <= context.core.now())
      return false;
    let imageUrl: string | null = null;
    if (!data.remove && data.file) {
      const bytes = new Uint8Array(await data.file.arrayBuffer());
      const type = bannerImageType(bytes, data.file.type);
      const jpeg = type === "image/jpeg";
      const png = type === "image/png";
      const ext = jpeg ? "jpg" : png ? "png" : "webp";
      const key = `promos/admin/${data.promotionId}/${crypto.randomUUID()}.${ext}`;
      await env.MEDIA.put(key, bytes, {
        httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" },
      });
      imageUrl = `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
    }
    return updateBannerImage(context.core, {
      promotionId: data.promotionId,
      imageUrl,
      actor: context.auth.actor,
    });
  });
