import { expect, test } from "vitest";
import {
  FeaturedPreviewInput,
  FeaturedPublishInput,
  publishAdminFeatured,
} from "./home-featured-operations.ts";

test("disabled runtime never touches D1 or KV", async () => {
  const runtime = {
    HOME_FEATURED_JOBS_ENABLED: "0",
    get DB(): D1Database {
      throw new Error("D1 forbidden");
    },
  };
  expect(
    await publishAdminFeatured(
      runtime,
      { kind: "rotate", expectedRevision: 0, expectedGeneration: 0 },
      "email:a",
    ),
  ).toEqual({ status: "disabled" });
});
test.each([
  { kind: "rotate", expectedRevision: 0, expectedGeneration: -1 },
  { kind: "refresh", expectedRevision: 0, expectedGeneration: 1, actor: "system" },
  { kind: "delete", expectedRevision: 0, expectedGeneration: 0 },
])("publish input rejects unauthorized or invalid command %#", (raw) => {
  expect(FeaturedPublishInput.safeParse(raw).success).toBe(false);
});
test("preview requires a full validated draft and a nonnegative saved revision", () => {
  expect(
    FeaturedPreviewInput.safeParse({ config: { enabled: true }, expectedRevision: 0 }).success,
  ).toBe(false);
});
