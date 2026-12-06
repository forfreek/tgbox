import { expect, test } from "vitest";
import {
  AutomaticPublicSummary,
  ManualIntroDraft,
  ManualPublicIntroduction,
  PublicSummaryText,
} from "./ai-summary-public.ts";

test("long human introductions do not relax automatic summary limits", () => {
  const text = {
    zh: "资料正文\n".repeat(100),
    hant: "人工繁體正文\n".repeat(100),
    en: "Useful introduction. ".repeat(200),
  };
  const fingerprint = `sha256:${"a".repeat(64)}`;
  expect(
    ManualPublicIntroduction.safeParse({ ...text, fingerprint, contractVersion: 3 }).success,
  ).toBe(true);
  expect(
    AutomaticPublicSummary.safeParse({ ...text, fingerprint, contractVersion: 2 }).success,
  ).toBe(false);
  expect(ManualIntroDraft.safeParse({ zh: "未完成", hant: "", en: "" }).success).toBe(true);
  expect(PublicSummaryText.safeParse({ ...text, en: "" }).success).toBe(false);
  expect(PublicSummaryText.safeParse({ ...text, zh: "字".repeat(20_001) }).success).toBe(false);
});
