import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { close, createIndex } from "pagefind";
import { afterAll, beforeAll, expect, test } from "vitest";
import { devSiteData } from "../src/lib/dev-site-data.ts";

const root = path.resolve(import.meta.dirname, "..");
mkdirSync(path.join(root, "node_modules/.cache"), { recursive: true });
const work = mkdtempSync(path.join(root, "node_modules/.cache/summary-pages-"));
const data = structuredClone(devSiteData);
const selected = data.entries[0],
  invalid = data.entries[1];
if (!selected || !invalid) throw new Error("Missing fixture entries");
const text = {
  zh: '本地验收 ZXQAIINTROUNIQUE <script>alert(1)</script> & "引号"。\n'.repeat(8).trim(),
  hant: 'ZXQAIINTROUNIQUE 人工繁中「后台」品牌 & <img src=x onerror="alert(1)">\nhttps://example.com/电报\n'
    .repeat(8)
    .trim(),
  en: 'Local test ZXQAIINTROUNIQUE <script>alert(1)</script> & "quotes".\n'.repeat(20).trim(),
};
selected.aiSummary = text;
// Broken external snapshot content must fall back without failing the build.
const raw = JSON.parse(JSON.stringify(data));
raw.entries[1].aiSummary = { zh: "坏稿", hant: "", en: "" };
const fixture = path.join(work, "data.json");
writeFileSync(fixture, JSON.stringify(raw));
const output = (flag: string) => path.join(work, flag, "client");
beforeAll(() => {
  for (const flag of ["0", "1", "rollback"])
    execFileSync(
      process.execPath,
      [
        path.join(root, "node_modules/astro/bin/astro.mjs"),
        "build",
        "--outDir",
        path.join(work, flag),
      ],
      {
        cwd: root,
        env: {
          ...process.env,
          SITE_DATA_PATH: fixture,
          SITE_URL: "https://nav.example.org",
          AI_SUMMARY_DISPLAY: flag === "1" ? "1" : "0",
          TGBOX_BUILD_CACHE_DIR: path.join(work, `cache-${flag === "rollback" ? "1" : flag}`),
        },
        stdio: "pipe",
        maxBuffer: 16 * 1024 * 1024,
      },
    );
}, 180000);
afterAll(async () => {
  await close();
});
const html = (flag: string, locale: string, username = selected.username) =>
  readFileSync(path.join(output(flag), locale, "detail", username, "index.html"), "utf8");
const encode = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const paragraph = (s: string) =>
  s.match(/<p\b[^>]*\sdata-ai-summary(?:[=\s>])[^>]*>[\s\S]*?<\/p>/)?.[0];
const card = (s: string, username = selected.username) =>
  s.match(
    new RegExp(`<article\\b[^>]*data-entry-card="${username}"[^>]*>[\\s\\S]*?<\\/article>`),
  )?.[0] ?? "";
const withoutCardDescriptions = (s: string) =>
  s.replace(/<article\b[^>]*data-entry-card="[^"]*"[^>]*>[\s\S]*?<\/article>/g, (article) =>
    article.replace(/<p\b[^>]*>[\s\S]*?<\/p>/g, ""),
  );

test.each([
  ["", "本地验收", "zh-CN"],
  ["en", "Local test", "en"],
  ["zh-hant", "ZXQAIINTROUNIQUE 人工繁中「后台」", "zh-Hant"],
])(
  "home and category cards use the published %s introduction without falling back to the profile",
  (locale, prefix, lang) => {
    for (const page of ["", `${selected.kind}/${selected.category}`]) {
      const on = readFileSync(path.join(output("1"), locale, page, "index.html"), "utf8");
      const off = readFileSync(path.join(output("0"), locale, page, "index.html"), "utf8");
      const intro = card(on).match(/<p\b[^>]*>([\s\S]*?)<\/p>/);
      expect(intro?.[1]?.trim()).toContain(prefix);
      expect(intro?.[0]).toContain("data-card-introduction");
      expect(intro?.[0]).toContain(`lang="${lang}"`);
      expect(intro?.[0]).not.toMatch(/<(?:script|img)\b/);
      expect(intro?.[1]?.length ?? 1000).toBeLessThan(550);
      expect(card(off)).not.toContain("data-card-introduction");
      expect(card(on, invalid.username)).not.toContain("data-card-introduction");
    }
  },
);
test.each([
  ["", text.zh],
  ["en", text.en],
  ["zh-hant", text.hant],
])("replaces the template with escaped long %s prose in the about section", (locale, value) => {
  const off = html("0", locale),
    on = html("1", locale);
  expect(paragraph(off)).toBeUndefined();
  const intro = paragraph(on);
  expect(intro).toBeDefined();
  expect(intro).toContain(encode(value));
  expect(intro).toContain("data-pagefind-ignore");
  expect(intro).not.toMatch(/<(?:script|img)\b/);
  expect(on).not.toContain("data-entry-summary");
  expect(off).toContain("data-entry-summary");
  expect(on.indexOf("detail-about-title")).toBeLessThan(on.indexOf("data-ai-summary"));
  expect(on.match(/<p\b[^>]*\sdata-ai-summary(?:[=\s>])/g)).toHaveLength(1);
  expect(on).toContain("data-original-description");
  expect(paragraph(html("1", locale, invalid.username))).toBeUndefined();
  expect(html("1", locale, invalid.username)).toContain("data-entry-summary");
});
test("turning display off and rebuilding with the previous on-cache restores original HTML", () => {
  const files = readdirSync(output("0"), { recursive: true })
    .filter((f) => String(f).endsWith(".html"))
    .map(String);
  for (const file of files)
    expect(readFileSync(path.join(output("rollback"), file), "utf8")).toBe(
      readFileSync(path.join(output("0"), file), "utf8"),
    );
});

test("manual Traditional text survives the conversion without exposing payload elsewhere", () => {
  const intro = paragraph(html("1", "zh-hant")) ?? "";
  expect(intro).toContain("「后台」");
  expect(intro).not.toContain("「後臺」");
  expect(intro).toContain("https://example.com/电报");
  expect(html("1", "zh-hant")).toContain('<html lang="zh-Hant"');
});
const seo = (s: string) =>
  s.match(
    /<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b(?=[^>]*rel="(?:canonical|alternate)")[^>]*>|<script\b(?=[^>]*type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/g,
  );
test("URLs and unrelated pages stay stable; selected descriptions follow the published prose", () => {
  const files = (flag: string) =>
    readdirSync(output(flag), { recursive: true })
      .filter((f) => String(f).endsWith(".html"))
      .map(String)
      .sort();
  expect(files("1")).toEqual(files("0"));
  for (const file of files("0")) {
    const on = readFileSync(path.join(output("1"), file), "utf8"),
      off = readFileSync(path.join(output("0"), file), "utf8");
    if (file.replaceAll("\\", "/").endsWith(`detail/${selected.username}/index.html`)) {
      expect(seo(on)).not.toEqual(seo(off));
      expect(on.match(/<meta name="description" content="[^"]*"/)?.[0]).toContain(
        "ZXQAIINTROUNIQUE",
      );
      const schemas = [
        ...on.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      ].map((m) => JSON.parse(m[1] ?? ""));
      expect(JSON.stringify(schemas)).toContain("ZXQAIINTROUNIQUE");
      if (file.startsWith("zh-hant")) {
        expect(on.match(/<meta name="description" content="[^"]*"/)?.[0]).toContain("「后台」");
        expect(JSON.stringify(schemas)).toContain("「后台」");
      }
      expect(on).toContain('name="googlebot" content="noindex, follow"');
    } else {
      expect(seo(on)).toEqual(seo(off));
      expect(withoutCardDescriptions(on)).toBe(withoutCardDescriptions(off));
    }
  }
});
test.each(["", "zh-hant"])(
  "Pagefind still excludes the published introduction for %s",
  async (locale) => {
    const manifest = async (strip: boolean) => {
      const { index, errors } = await createIndex({ forceLanguage: "zh" });
      if (!index) throw new Error(errors.join(";"));
      const content = html("1", locale);
      const added = await index.addHTMLFile({
        url: `/detail/${selected.username}/`,
        content: strip ? content.replace(paragraph(content) ?? "", "") : content,
      });
      expect(added.errors).toEqual([]);
      const files = await index.getFiles();
      expect(files.errors).toEqual([]);
      expect(files.files.some((f) => f.path.startsWith("index/"))).toBe(true);
      expect(files.files.filter((f) => f.path.startsWith("fragment/"))).toHaveLength(1);
      for (const file of files.files) {
        const target = path.join(output("1"), "pagefind", locale, file.path);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, file.content);
      }
      // Compare actual tokens and fragments, excluding nondeterministic packaging order.
      return Object.fromEntries(
        files.files
          .filter((f) => f.path.startsWith("index/") || f.path.startsWith("fragment/"))
          .map((f) => [f.path, createHash("sha256").update(f.content).digest("hex")]),
      );
    };
    expect(await manifest(false)).toEqual(await manifest(true));
  },
  30000,
);
