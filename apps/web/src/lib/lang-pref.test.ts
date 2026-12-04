import { describe, expect, test } from "vitest";
import { langChoice } from "./lang-pref.ts";

describe("langChoice", () => {
  test("a stored choice is suggested, and nothing happens on its own page", () => {
    expect(langChoice("en", ["zh-CN"], "zh")).toEqual({ suggest: "en" });
    expect(langChoice("zh", ["en-US"], "en")).toEqual({ suggest: "zh" });
    expect(langChoice("zh", ["en-US"], "zh")).toBeNull();
  });

  test("a browser without Chinese is offered English on a Chinese page", () => {
    expect(langChoice(null, ["en-US", "en"], "zh")).toEqual({ suggest: "en" });
    expect(langChoice(null, ["ja-JP"], "zh")).toEqual({ suggest: "en" });
    expect(langChoice(null, ["en-US"], "en")).toBeNull();
  });

  test("a Chinese first choice is offered Chinese in its own script", () => {
    expect(langChoice(null, ["zh-CN", "en"], "en")).toEqual({ suggest: "zh" });
    expect(langChoice(null, ["zh"], "zh-hant")).toEqual({ suggest: "zh" });
    expect(langChoice(null, ["zh-CN"], "zh")).toBeNull();
    for (const tag of ["zh-TW", "zh-HK", "zh-MO", "zh-Hant", "zh-Hant-TW"]) {
      expect(langChoice(null, [tag, "en"], "en"), tag).toEqual({ suggest: "zh-hant" });
      expect(langChoice(null, [tag], "zh"), tag).toEqual({ suggest: "zh-hant" });
      expect(langChoice(null, [tag], "zh-hant"), tag).toBeNull();
    }
  });

  test("a stored Traditional choice is only suggested from another page", () => {
    expect(langChoice("zh-hant", ["en-US"], "zh")).toEqual({ suggest: "zh-hant" });
    expect(langChoice("zh-hant", ["zh-CN"], "en")).toEqual({ suggest: "zh-hant" });
    expect(langChoice("zh", ["zh-TW"], "zh-hant")).toEqual({ suggest: "zh" });
    expect(langChoice("zh-hant", ["zh-CN"], "zh-hant")).toBeNull();
  });

  test("matches supported languages in preference order", () => {
    expect(langChoice(null, ["en-US", "zh-CN"], "zh")).toEqual({ suggest: "en" });
    expect(langChoice(null, ["ja", "zh-TW", "en"], "zh")).toEqual({ suggest: "zh-hant" });
    expect(langChoice(null, ["fr", "zh-Hans-HK"], "en")).toEqual({ suggest: "zh" });
  });
  test("unknown preference and empty languages fall back to English", () => {
    expect(langChoice("fr", [], "zh")).toEqual({ suggest: "en" });
    expect(langChoice(null, [], "en")).toBeNull();
  });
});
