import { describe, expect, test } from "vitest";
import { adsenseEligible } from "./adsense.ts";

describe("AdSense page eligibility", () => {
  test.each([
    "/",
    "/guides/telegram-kuai-search-review/",
    "/guides/telegram-group-admin-bots/",
    "/guides/telegram-scam-prevention/",
    "/help/telegram-chinese-language-pack/",
  ])("requires explicit approval for %s and each language", (route) => {
    for (const prefix of ["", "/en", "/zh-hant"]) {
      expect(adsenseEligible(prefix + route)).toBe(false);
      expect(adsenseEligible(prefix + route, true)).toBe(true);
      expect(adsenseEligible(prefix + route, true, true)).toBe(false);
      expect(adsenseEligible(prefix + route, true, false, true)).toBe(false);
    }
  });

  test.each([
    "/guides/listing-requirements/",
    "/guides/",
    "/about/",
    "/privacy-policy/",
    "/donate/",
    "/404.html",
    "/detail/kuai/",
    "/go/",
    "/r/5",
    "/app/",
    "/advertise/",
    "/enroll/",
    "/random/",
    "/links/",
    "/tag/ai/",
    "/channel/",
    "/bot/search/",
    "/rank/",
    "/api/search/",
    "/?q=test",
    "/guides/test/?q=x",
    "//guides/test/",
  ])("refuses %s even with opt-in", (route) => {
    for (const prefix of ["", "/en", "/zh-hant"]) {
      expect(adsenseEligible(prefix + route, true)).toBe(false);
    }
  });
});
