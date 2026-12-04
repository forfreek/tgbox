import { expect, test } from "vitest";
import { bannerImageType, validateBannerImage } from "./promotion-image.ts";

const form = (file?: File) => {
  const f = new FormData();
  f.set("promotionId", "12");
  if (file) f.set("image", file);
  return f;
};
test("optional image removal and valid file", () => {
  const f = form();
  f.set("remove", "true");
  expect(validateBannerImage(f)).toMatchObject({ promotionId: 12, remove: true });
  expect(
    validateBannerImage(form(new File(["abc"], "a.webp", { type: "image/webp" }))),
  ).toMatchObject({ remove: false });
});
test("reject missing, empty, unsupported and oversized images and invalid id", () => {
  for (const f of [
    form(),
    form(new File([], "a.png", { type: "image/png" })),
    form(new File(["a"], "a.svg", { type: "image/svg+xml" })),
    form(new File([new Uint8Array(5 * 1024 * 1024 + 1)], "a.png", { type: "image/png" })),
  ])
    expect(() => validateBannerImage(f)).toThrow();
  const f = form();
  f.set("remove", "true");
  f.set("promotionId", "-1");
  expect(() => validateBannerImage(f)).toThrow();
});
test("verify supported signatures and reject spoofed MIME", () => {
  expect(bannerImageType(new Uint8Array([255, 216, 255]), "image/jpeg")).toBe("image/jpeg");
  expect(bannerImageType(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), "image/png")).toBe(
    "image/png",
  );
  expect(bannerImageType(new TextEncoder().encode("RIFF1234WEBP"), "image/webp")).toBe(
    "image/webp",
  );
  expect(() => bannerImageType(new TextEncoder().encode("<svg>"), "image/png")).toThrow();
  expect(() => bannerImageType(new Uint8Array([255, 216, 255]), "image/png")).toThrow();
});
