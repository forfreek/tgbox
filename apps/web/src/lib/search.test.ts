import { describe, expect, test } from "vitest";
import { externalSearchUrls, safeExcerpt, telegramSearchUrl } from "./search.ts";

describe("safeExcerpt", () => {
  test.each([
    ["每日<mark>科技</mark>新闻", "每日<mark>科技</mark>新闻"],
    ["<img src=x onerror=alert(1)>hi", "hi"],
    ['a &lt;b&gt; <mark class="x">c</mark>', "a &lt;b&gt; <mark>c</mark>"],
  ])("%s", (input, expected) => {
    expect(safeExcerpt(input)).toBe(expected);
  });
});

test("external search links restrict the query to the site host", () => {
  const urls = externalSearchUrls("科技 频道", "https://nav.example.org/");
  expect(new URL(urls.google).searchParams.get("q")).toBe("site:nav.example.org 科技 频道");
  expect(urls.google.startsWith("https://www.google.com/search?")).toBe(true);
  expect(new URL(urls.bing).searchParams.get("q")).toBe("site:nav.example.org 科技 频道");
  expect(urls.bing.startsWith("https://www.bing.com/search?")).toBe(true);
});

describe("fixed Telegram referral", () => {
  test("preserves referral parameters without adding a search query", () => {
    const referral = "https://t.me/example_bot?start=ref_123";
    expect(telegramSearchUrl(referral)).toBe(referral);
    expect(telegramSearchUrl(`  ${referral}  `)).toBe(referral);
  });
  test.each([undefined, "", "  "])("missing configuration is optional: %s", (value) => {
    expect(telegramSearchUrl(value)).toBeUndefined();
  });
  test.each([
    "javascript:alert(1)",
    "http://t.me/example_bot",
    "https://t.me.evil.test/bot",
    "https://t.me@evil.test/bot",
    "https://user@t.me/bot",
    "https://t.me:8443/bot",
    "https://t.me/",
  ])("rejects unsafe destinations: %s", (value) => {
    expect(() => telegramSearchUrl(value)).toThrow(
      "TELEGRAM_SEARCH_URL must be an https://t.me/ link",
    );
  });
});
