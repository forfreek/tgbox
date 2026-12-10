import { defaultFeaturedConfig } from "@tgbox/shared";
import { expect, test } from "vitest";
import { editNumber, numberValue, validateDraft } from "./form.ts";

test("editing nested display fields preserves saved values and unrelated fields", () => {
  const next = editNumber(defaultFeaturedConfig, "display.desktopSpeed.1", 42);
  expect(next.display.desktopSpeed).toEqual([35, 42]);
  expect(defaultFeaturedConfig.display.desktopSpeed).toEqual([35, 30]);
  expect(numberValue(next, "count")).toBe(30);
  expect(validateDraft(next).success).toBe(true);
});
test("quota total is validated before saving or previewing", () => {
  const next = editNumber(defaultFeaturedConfig, "quotas.channel", 50);
  expect(validateDraft(next).success).toBe(false);
  expect(validateDraft(editNumber(next, "quotas.bot", 30)).success).toBe(true);
});
test("empty numbers and out of range motion parameters cannot publish", () => {
  for (const [path, value] of [
    ["count", Number.NaN],
    ["count", 61],
    ["display.resumeDelayMs", 0],
    ["display.mobileSpeed.0", 61],
  ] as const)
    expect(validateDraft(editNumber(defaultFeaturedConfig, path, value)).success).toBe(false);
});
