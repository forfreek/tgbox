import { z } from "zod";

export const validateBannerImage = (data: unknown) => {
  if (!(data instanceof FormData)) throw new Error("图片表单无效");
  const promotionId = z.coerce.number().int().positive().parse(data.get("promotionId"));
  const remove = data.get("remove") === "true";
  const file = data.get("image");
  if (
    !remove &&
    (!(file instanceof File) ||
      file.size === 0 ||
      file.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type))
  ) {
    throw new Error("请选择 5 MB 以内的 JPEG、PNG 或 WebP 图片");
  }
  return { promotionId, file: file instanceof File ? file : null, remove };
};

export function bannerImageType(bytes: Uint8Array, declaredType: string) {
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b);
  const webp =
    new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
    new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  const type = jpeg ? "image/jpeg" : png ? "image/png" : webp ? "image/webp" : null;
  if (!type || type !== declaredType) throw new Error("图片内容与文件格式不符");
  return type;
}
