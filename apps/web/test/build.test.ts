import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { runInNewContext } from "node:vm";
import { gzipSync } from "node:zlib";
import { toHant } from "@tgbox/hant";
import { categoriesOf, RankingsData } from "@tgbox/shared";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildSiteData } from "../../../packages/snapshot/src/index.ts";
import {
  buildFixtureDb,
  type FixtureEntry,
  fixtureEntries,
  fixtureNow,
  writeFixtureMedia,
} from "../../../packages/snapshot/test/fixtures/build-fixture.ts";
import {
  buildFeaturedManifest,
  verifyManifestFiles,
} from "../../../scripts/lib/featured-manifest.ts";
import { botDirectoryUi } from "../src/i18n/ui-bot-directory.ts";
import { channelDirectoryUi } from "../src/i18n/ui-channel-directory.ts";
import { groupDirectoryUi } from "../src/i18n/ui-group-directory.ts";

// Seam B: fixture SQLite → snapshot → `astro build` → assert on the generated files.
const webRoot = path.resolve(import.meta.dirname, "..");
const siteUrl = "https://nav.example.org";
const mediaBaseUrl = "https://media.example.org";
const work = mkdtempSync(path.join(tmpdir(), "tgbox-web-build-"));
// Node prerendering imports externalized deps from the output, so it must resolve apps/web/node_modules.
mkdirSync(path.join(webRoot, "node_modules/.cache"), { recursive: true });
const outDir = mkdtempSync(path.join(webRoot, "node_modules/.cache/build-test-"));
const client = path.join(outDir, "client");

// Audit the actual fixture build without requests to production.
describe("index baseline inventory", () => {
  test("writes local evidence and compares the current Google/full URL sets", () => {
    const reportPath = process.env.INDEX_BASELINE_OUTPUT ?? path.join(work, "index-baseline.json");
    execFileSync(
      process.platform === "win32" ? "py" : "python3",
      [
        path.resolve(webRoot, "../../scripts/index-baseline.py"),
        "--client",
        client,
        "--origin",
        siteUrl,
        "--output",
        reportPath,
      ],
      { stdio: "pipe" },
    );
    const report = JSON.parse(readFileSync(reportPath, "utf8"));
    expect(report.googleUrls.length).toBeGreaterThan(0);
    expect(report.googleUrls.every((url: string) => report.fullUrls.includes(url))).toBe(true);
    expect(report.googleUrls.some((url: string) => url.includes("/detail/"))).toBe(false);
    expect(
      report.pages.find((page: { url: string }) => page.url === siteUrl + "/").httpStatus,
    ).toBeNull();
    expect(report.googleSitemap).toBe("sitemap-google.xml");
    expect(report.issues).toEqual([]);
    const indexable = new Set(
      report.pages
        .filter((page: { googleIndexable: boolean }) => page.googleIndexable)
        .map((page: { url: string }) => page.url),
    );
    expect(report.googleUrls).toEqual(report.fullUrls.filter((url: string) => indexable.has(url)));
    expect(
      allFiles(client).filter((file) => /^sitemap-core.*\.xml$/.test(path.basename(file))),
    ).toEqual([]);
  }, 120_000);
});

// 61 approved channels in one category → two listing pages (60 per page).
const gameChannels: FixtureEntry[] = Array.from({ length: 61 }, (_, index) => ({
  username: `gamechan${String(index).padStart(2, "0")}`,
  kind: "channel",
  category: "games",
  tags: [],
  title: `Game Channel ${index}`,
  members: 1000 - index,
  listedDaysAgo: 60,
}));

const botCopyEntries = categoriesOf("bot").flatMap((category) =>
  Array.from(
    { length: category.slug === "group-admin" ? 3 : 1 },
    (_, i): FixtureEntry => ({
      username: `copy_${category.slug.replaceAll("-", "_")}_${i}`,
      kind: "bot",
      category: category.slug,
      tags: [],
      title: `Bot ${category.slug} ${i}`,
      description: "Fixture bot",
      lang: i === 0 ? "en" : "zh",
      members: 100 - i,
      listedDaysAgo: 45,
    }),
  ),
);

const channelCopyEntries: FixtureEntry[] = categoriesOf("channel")
  .filter((c) => !["tech", "news", "games"].includes(c.slug))
  .map((c) => ({
    username: `copy_channel_${c.slug.replaceAll("-", "_")}`,
    kind: "channel",
    category: c.slug,
    tags: [],
    title: `Channel ${c.slug}`,
    description: "Fixture channel",
    lang: "en",
    members: 25,
    listedDaysAgo: 50,
  }));

const groupCopyEntries: FixtureEntry[] = [
  ...categoriesOf("group")
    .filter((c) => !["ai", "vps", "tech", "chat"].includes(c.slug))
    .map((c) => ({
      username: `copy_group_${c.slug.replaceAll("-", "_")}`,
      kind: "group" as const,
      category: c.slug,
      tags: [],
      title: `Group ${c.slug}`,
      description: "Fixture group",
      lang: "en",
      members: 5,
      listedDaysAgo: 55,
    })),
  {
    username: "copy_group_vcc",
    kind: "group",
    category: "chat",
    tags: [],
    title: "Card Group",
    description: "Card service chat",
    lang: "en",
    members: 5,
    listedDaysAgo: 55,
  },
];

const announcement = {
  zh: "春季推广位开放预订",
  en: "Spring promo slots are open",
  href: "https://t.me/tgbox_support",
};
const promoImage = `${mediaBaseUrl}/promos/41.jpg`;
const paidPromo = {
  id: "41",
  title: "Rocket <VPN> & Proxy",
  subtitle: "Fast nodes worldwide",
  href: "https://t.me/rocketvpn",
  imageUrl: promoImage,
  sponsored: true as const,
};
const repoUrl = "https://github.com/forfreek/tgbox";
const upstreamRepoUrl = "https://github.com/TGrpg/tgbox";
// techdaily's own content was last edited well after it was listed, so its sitemap lastmod
// has to differ from both its listing date and the snapshot's build time.
const techdailyUpdatedAt = "2026-08-28T00:00:00.000Z";

// devnotes has posts in R2, but the operator turned them off for that entry.
const hiddenPosts = [{ id: 7, date: "2026-08-29T12:00:00.000Z", text: "被隐藏的消息", views: 9 }];

// Entries referenced by the guide's worked examples must exist in the built snapshot too.
const guideEntries: FixtureEntry[] = [
  ...["missrose_bot", "shieldy_bot"].map(
    (username): FixtureEntry => ({
      username,
      kind: "bot",
      category: "group-admin",
      tags: [],
      title: username,
      description: "Moderation bot referenced by the documentation-based guide.",
      lang: "en",
      listedDaysAgo: 1,
    }),
  ),
  ...["cliproxyapi", "openclaw_group", "cherrystudioai"].map(
    (username, index): FixtureEntry => ({
      username,
      kind: "group",
      category: "ai",
      tags: [],
      title: username,
      description: "AI community referenced by the selection guide.",
      lang: "zh",
      members: 30 - index * 10,
      listedDaysAgo: 6 - index,
    }),
  ),
  ...["kuai", "haisou", "nisou", "teletop123bot", "argo"].map(
    (username): FixtureEntry => ({
      username,
      kind: "bot",
      category: "search",
      tags: [],
      title: username,
      description: "Search bot referenced by the comparison guide.",
      lang: "zh",
      listedDaysAgo: 1,
    }),
  ),
  {
    username: "ai_group_en",
    kind: "group",
    category: "ai",
    tags: ["chatgpt"],
    title: "AI Group English",
    description: "Discuss language models.",
    lang: "en",
    members: 100,
    listedDaysAgo: 3,
  },
  {
    username: "ai_group_zero",
    kind: "group",
    category: "ai",
    tags: ["programming"],
    title: "AI Group Zero",
    description: "",
    lang: "zh",
    members: 0,
    listedDaysAgo: 2,
  },
  {
    username: "ai_group_missing",
    kind: "group",
    category: "ai",
    tags: [],
    title: "AI Group Missing",
    description: "",
    listedDaysAgo: 1,
  },

  {
    username: "telegramtips",
    kind: "channel",
    category: "news",
    tags: [],
    title: "Telegram Tips",
    description: "Telegram features and tips.",
    lang: "en",
    listedDaysAgo: 1,
  },
  {
    username: "cocoon",
    kind: "channel",
    category: "ai",
    tags: [],
    title: "Cocoon",
    description: "",
    lang: "en",
    listedDaysAgo: 1,
  },
];
const approved = [...fixtureEntries, ...guideEntries].filter(
  (entry) => (entry.status ?? "approved") === "approved",
);
const hidden = fixtureEntries.filter((entry) => (entry.status ?? "approved") !== "approved");

/** One more than the footer shows, so it links to the full list. */
const friendLinks = Array.from({ length: 13 }, (_, n) => ({
  name: `Friend ${n + 1}`,
  url: `https://www.friend${n + 1}.example/`,
  descZh: n === 0 ? "第一个友站" : "",
  descEn: n === 0 ? "The first friend" : "",
}));

function html(route: string) {
  return readFileSync(path.join(client, route, "index.html"), "utf8");
}

function allFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => path.join(item.parentPath, item.name));
}

function types(page: string): unknown[] {
  return jsonLd(page).map((item) =>
    typeof item === "object" && item !== null && "@type" in item ? item["@type"] : null,
  );
}

function jsonLd(page: string): unknown[] {
  return [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((match) =>
    JSON.parse(match[1] ?? ""),
  );
}

// Shared with the ad-slots-off build below, which re-exports the same fixture database.
let dbPath = "";
let mediaDir = "";

beforeAll(async () => {
  dbPath = buildFixtureDb(path.join(work, "export.sqlite"), [
    ...fixtureEntries,
    ...guideEntries,
    ...gameChannels,
    ...botCopyEntries,
    ...channelCopyEntries,
    ...groupCopyEntries,
  ]);
  mediaDir = writeFixtureMedia(path.join(work, "media"));
  // devnotes (3,000 members now) grew over the last week and month; techdaily is flat week over week.
  writeFileSync(
    path.join(mediaDir, "history/devnotes.json"),
    JSON.stringify([
      { t: "2026-07-28T00:00:00.000Z", members: 2000 },
      { t: "2026-08-18T00:00:00.000Z", members: 2500 },
      { t: "2026-08-25T00:00:00.000Z", members: 2900 },
    ]),
  );
  writeFileSync(path.join(mediaDir, "posts/devnotes.json"), JSON.stringify(hiddenPosts));
  const db = new DatabaseSync(dbPath);
  // These are local fixture categories, not seed taxonomy or production resource changes.
  db.exec(
    "INSERT INTO categories (kind,slug,name_zh,name_en,sort) VALUES ('group','vcc','虚拟信用卡','Virtual Cards',170), ('group','empty-copy-test','空分类测试','Empty fixture',180)",
  );
  db.exec(
    "UPDATE entries SET category_id=(SELECT id FROM categories WHERE kind='group' AND slug='vcc') WHERE username='copy_group_vcc'",
  );
  db.exec("UPDATE entries SET start_payload = 'botlist' WHERE username = 'gptbot'");
  db.exec("UPDATE entries SET hide_posts = 1 WHERE username = 'devnotes'");
  db.exec(
    `UPDATE entries SET updated_at = ${Date.parse(techdailyUpdatedAt)} WHERE username = 'techdaily'`,
  );
  db.close();
  const data = await buildSiteData({
    dbPath,
    mediaBaseUrl,
    mediaDir,
    now: fixtureNow,
  });
  // Admin-managed content is layered on here; "aiwatch" is the fixture's promoted entry.
  data.announcement = announcement;
  data.promos = [paidPromo];
  // The main build asserts the ad slots as an operator who turned them on would see them; the
  // default-off behaviour gets its own build below.
  data.showAdSlots = true;
  data.friendLinks = friendLinks;
  const dataPath = path.join(work, "site-data.json");
  writeFileSync(dataPath, JSON.stringify(data));
  execFileSync(
    process.execPath,
    [path.join(webRoot, "node_modules/astro/bin/astro.mjs"), "build", "--outDir", outDir],
    {
      cwd: webRoot,
      env: {
        ...process.env,
        SITE_DATA_PATH: dataPath,
        SITE_URL: siteUrl,
        PUBLIC_BOT_USERNAME: "fixture_submit_bot",
        TGBOX_FEATURED_BUILD_ID: "fixture-build",
        TGBOX_BUILD_CACHE_DIR: path.join(work, "cache"),
      },
      stdio: "pipe",
    },
  );
}, 180_000);

const cleanup: string[] = [];

describe("home featured static build contract", () => {
  test("real snapshot and emitted language files produce a matching deployment manifest", async () => {
    const manifest = await buildFeaturedManifest({
      snapshot: JSON.parse(readFileSync(path.join(work, "site-data.json"), "utf8")),
      client,
      id: "fixture-build",
      revision: "a".repeat(40),
      now: fixtureNow.getTime(),
      siteOrigin: siteUrl,
      mediaOrigin: mediaBaseUrl,
    });
    expect(manifest.pages.length).toBeGreaterThan(0);
    expect(manifest.pages.length).toBe(
      approved.length * 3 +
        (gameChannels.length +
          botCopyEntries.length +
          channelCopyEntries.length +
          groupCopyEntries.length) *
          3,
    );
    await verifyManifestFiles(manifest, client);
  });
  for (const [prefix, locale] of [
    ["", "zh"],
    ["zh-hant/", "zh-hant"],
    ["en/", "en"],
  ]) {
    test(`${locale} keeps an empty hidden container bound to this build`, () => {
      const page = html(prefix ?? "");
      const container = page.match(/<section\b[^>]*data-home-featured[^>]*>/)?.[0] ?? "";
      expect(container).toContain('data-featured-build="fixture-build"');
      expect(container).toContain(`data-featured-locale="${locale}"`);
      expect(container).toMatch(/\bhidden\b/);
      expect(page).not.toContain('class="featured-card"');
      expect(page).not.toContain("/api/home-featured");
    });
  }
  test("generated Wrangler uses the custom Worker and restricts Worker-first assets to home/API/redirect paths", () => {
    const server = path.join(outDir, "server");
    const config = JSON.parse(readFileSync(path.join(server, "wrangler.json"), "utf8"));
    expect(config.assets.binding).toBe("ASSETS");
    expect(config.assets.run_worker_first).toEqual(["/api/*", "/r/*", "/", "/zh-hant/", "/en/"]);
    expect(config.kv_namespaces.map((kv: { binding: string }) => kv.binding)).toEqual([
      "PUBLIC_CACHE",
    ]);
    expect(existsSync(path.join(server, config.main))).toBe(true);
    const worker = allFiles(server)
      .filter((file) => /\.m?js$/.test(file))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");
    expect(worker).toContain("HTMLRewriter");
    expect(worker).toContain("section[data-home-featured]");
  });
});

afterAll(() => {
  rmSync(work, { recursive: true, force: true });
  rmSync(outDir, { recursive: true, force: true });
  for (const dir of cleanup) rmSync(dir, { recursive: true, force: true });
});

/**
 * The operator turning the sponsor block off is the one case the main build can't cover, because
 * it is baked in at build time. It gets a second, smaller build: `showAdSlots: false` with no paid
 * banners at all, which is the state the live site was actually in when the block still rendered.
 */
describe("sponsor block with ad slots off", () => {
  let offClient = "";

  beforeAll(async () => {
    const offOut = mkdtempSync(path.join(webRoot, "node_modules/.cache/build-test-noads-"));
    offClient = path.join(offOut, "client");
    const data = await buildSiteData({ dbPath, mediaBaseUrl, mediaDir, now: fixtureNow });
    data.generatedAt = new Date(fixtureNow.getTime() + 60_000).toISOString();
    data.promos = [];
    data.showAdSlots = false;
    // A paid announcement bar replaces the admin's for as long as it runs.
    // Two paid bars take turns: both are in the page, the second hidden until the script picks.
    data.sponsoredAnnouncements = [
      { ...paidPromo, id: "52", imageUrl: null },
      { ...paidPromo, id: "53", title: "Second bar", imageUrl: null },
    ];
    const offDataPath = path.join(work, "site-data-noads.json");
    writeFileSync(offDataPath, JSON.stringify(data));
    execFileSync(
      process.execPath,
      [path.join(webRoot, "node_modules/astro/bin/astro.mjs"), "build", "--outDir", offOut],
      {
        cwd: webRoot,
        env: {
          ...process.env,
          SITE_DATA_PATH: offDataPath,
          SITE_URL: siteUrl,
          PUBLIC_BOT_USERNAME: "fixture_submit_bot",
          TGBOX_FEATURED_BUILD_ID: "",
        },
        stdio: "pipe",
      },
    );
    cleanup.push(offOut);
  }, 180_000);

  const page = (route: string) => readFileSync(path.join(offClient, route, "index.html"), "utf8");

  test("changing only snapshot time and promotion settings preserves all sitemap bytes", () => {
    for (const file of allFiles(client).filter((file) => /sitemap[^/\\]*\.xml$/.test(file))) {
      expect(readFileSync(path.join(offClient, path.basename(file)), "utf8")).toBe(
        readFileSync(file, "utf8"),
      );
    }
  });

  test("the whole sponsor section is gone from the home page", () => {
    const home = page(".");
    expect(home).not.toContain("赞助商推广");
    expect(home).not.toContain("广告位招租");
    expect(home).not.toContain("data-home-promos");
    expect(page("en")).not.toContain("Sponsored");
  });

  test("detail pages drop it too", () => {
    expect(page("detail/techdaily")).not.toContain("广告位招租");
    expect(page("detail/techdaily")).not.toContain("data-promo-slot");
  });

  test("a paid announcement bar is labelled, counted and marked sponsored on every page", () => {
    for (const [route, label] of [
      [".", "推广"],
      ["en", "Promoted"],
    ] as const) {
      const bar = page(route).split("data-announcement ")[1]?.split("</div>")[0] ?? "";
      expect(bar, route).toContain(label);
      expect(bar, route).toContain("Rocket &lt;VPN&gt; &amp; Proxy · Fast nodes worldwide");
    }
    const link = page("en").match(/<a[^>]*href="\/r\/52"[^>]*>/)?.[0] ?? "";
    expect(link).toContain('rel="sponsored noopener"');
    // It can be closed, but only until the next page load: no dismissal key is stored for it.
    expect(page(".")).toMatch(/dismissKey = ""/);
    expect(page(".")).toMatch(/data-announcement-rotation[^>]*>[\s\S]*href="\/r\/52"/);
    expect(page(".")).toMatch(/data-announcement-rotation hidden[\s\S]*href="\/r\/53"/);
    expect(page(".")).toContain("Math.random()");
  });

  test("the rest of the page still renders", () => {
    expect(page(".")).toContain("techdaily");
  });
});

describe("site build from snapshot data", () => {
  test("AADS and Adsterra embeds are absent from all generated HTML", () => {
    const markers = [
      "a-ads.com",
      "2463850",
      "data-adsterra-",
      "bauval.org",
      "atOptions",
      "84f7ed9b2c8e21c839f4b197e911b17e",
      "e2ecf0a441f8438e8587961af523ffa1",
      "451f53c9cf87dcba1e4126dd49f3b455",
    ];
    function checkDirectory(dir: string) {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) checkDirectory(file);
        else if (entry.name.endsWith(".html")) {
          const page = readFileSync(file, "utf8");
          for (const marker of markers) expect(page, `${file}: ${marker}`).not.toContain(marker);
        }
      }
    }
    checkDirectory(client);
    for (const route of ["", "en", "zh-hant"]) {
      expect(html(route)).toContain("data-home-promos");
      expect(html(`${route ? `${route}/` : ""}detail/techdaily`)).toMatch(
        /data-promo-slot|data-promo-sponsored/,
      );
    }
  });
  test("Adsterra Social Bar is absent on public pages and the Mini App", () => {
    const src = "https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85";
    const key = "9b067bd76d3b274abf91bc951fc26e85";
    for (const route of ["", "en", "zh-hant", "detail/techdaily", "channel", "guides", "app"]) {
      const page = html(route);
      expect(page, route).not.toContain(src);
      expect(page, route).not.toContain("bauval.org/14/");
      expect(page, route).not.toContain(key);
    }
    expect(html("app")).not.toContain("bauval.org");
  });

  test("Adsterra Native Banner unit is absent from public pages and the Mini App", () => {
    const key = "bc093558556970a201ae5249c1d40a5d";
    for (const route of ["", "en", "zh-hant", "detail/techdaily", "channel", "guides", "app"]) {
      const page = html(route);
      expect(page, route).not.toContain(key);
      expect(page, route).not.toContain("bauval.org/21/");
      expect(page, route).not.toContain(`container-${key}`);
    }
  });

  test("Bitmedia advertising tags are absent from public pages and the Mini App", () => {
    const markers = ["bitmedia.io", "cdn.bmcdn6.com", "cdn.bmcdn7.com", "bitmediacdn.com"];
    for (const route of ["", "en", "zh-hant", "detail/techdaily", "channel", "guides", "app"]) {
      const page = html(route);
      for (const marker of markers) {
        expect(page, `${route} ${marker}`).not.toContain(marker);
      }
    }
  });

  test("TinyAdz is absent from public pages and the Mini App", () => {
    const scriptSrc = "https://cdn.apitiny.net/scripts/v2.0/main.js";
    const siteId = "6b0ed8466d8c8bff56d2757d";
    for (const route of [
      "",
      "en",
      "zh-hant",
      "detail/techdaily",
      "en/detail/techdaily",
      "zh-hant/detail/techdaily",
      "channel",
      "guides",
      "app",
    ]) {
      const page = html(route);
      expect(page, route).not.toContain(scriptSrc);
      expect(page, route).not.toContain("cdn.apitiny.net");
      expect(page, route).not.toContain(siteId);
      expect(page, route).not.toContain("ta-ad-container");
      expect(page, route).not.toContain("data-tinyadz-slot");
    }
  });

  test.each(approved)("zh + en detail pages exist for $username", (entry) => {
    for (const [prefix, description] of [
      ["", entry.descriptionZh ?? entry.description],
      ["en/", entry.descriptionEn ?? entry.description],
    ] as const) {
      const page = html(`${prefix}detail/${entry.username}`);
      expect(page).toContain(entry.title);
      if (description) expect(page).toContain(description);
      if (entry.members !== undefined) expect(page).toContain(entry.members.toLocaleString("en"));
    }
  });

  test("each locale reads its own translated description, or the original when there is none", () => {
    // techdaily is written in Chinese and has an English translation.
    const zh = html("detail/techdaily");
    expect(zh).toContain("资料更新于 2026年8月28日");
    const en = html("en/detail/techdaily");
    expect(zh).toContain("每天分享开发与科技新闻");
    expect(zh).not.toContain("自动翻译");
    expect(en).toContain("Daily development and tech news.");
    expect(en).toContain("Auto-translated");
    expect(en).toMatch(/data-auto-translated/);
    // devnotes has no translation at all, so both locales show the original text and no hint.
    for (const route of ["detail/devnotes", "en/detail/devnotes"]) {
      expect(html(route), route).toContain("Notes about programming");
      expect(html(route), route).not.toContain("data-auto-translated");
    }
  });

  test("detail summaries and metadata lead with the entry identity and facts in all three locales", () => {
    const zh = html("detail/techdaily");
    expect(zh).toMatch(/<h1[\s\S]*?每日科技[\s\S]*?Telegram 开发编程频道[\s\S]*?<\/h1>/);
    expect(zh).toMatch(
      /data-entry-summary[^>]*>\s*每日科技（@techdaily），主要语言为中文，公开资料记录 5,000 名订阅者/,
    );
    expect(zh).toContain(
      '<meta name="description" content="每日科技（@techdaily），主要语言为中文',
    );
    const hant = html("zh-hant/detail/techdaily");
    expect(hant).toMatch(/data-entry-summary[^>]*>\s*每日科技（@techdaily），主要語言為中文/);
    expect(hant).toContain(
      '<meta name="description" content="每日科技（@techdaily），主要語言為中文',
    );
    const en = html("en/detail/techdaily");
    expect(en).toMatch(/<h1[\s\S]*?Telegram Development Channel[\s\S]*?<\/h1>/);
    expect(en).toMatch(
      /data-entry-summary[^>]*>\s*每日科技 \(@techdaily\)\. Primary language: Chinese\. Public profile count: 5,000 subscribers/,
    );
    expect(en).toContain(
      '<meta name="description" content="每日科技 (@techdaily). Primary language: Chinese.',
    );
  });

  test("channel detail shows recent posts, stats and related entries", () => {
    const zh = html("detail/techdaily");
    expect(zh).toContain("第二条消息");
    expect(zh).toContain("First post");
    expect(zh).toContain("1,200");
    expect(zh).toContain("https://t.me/s/techdaily");
    expect(zh).toContain('href="/go/?u=techdaily"');
    expect(zh).toContain("tg://resolve?domain=techdaily");
    expect(zh).toContain(`${mediaBaseUrl}/avatars/techdaily.jpg?v=a1`);
    // member history area chart
    expect(zh).toMatch(/<svg[^>]*data-sparkline/);
    // back link to the category, go/copy/QR actions and the sticky mini header
    expect(zh).toContain("返回频道导航");
    expect(zh).toMatch(/data-copy="[^"]*\/detail\/techdaily\/"/);
    expect(zh).toMatch(/<button[^>]*data-share-open[^>]*aria-label="二维码"/);
    expect(zh).toContain("data-detail-sticky");
    expect(zh).toContain("相关频道推荐");
    expect(html("en/detail/techdaily")).toContain("Back to Channels");
    // related channel devnotes shares the category
    expect(zh).toContain('href="/detail/devnotes/"');
    expect(html("en/detail/techdaily")).toContain('href="/en/detail/devnotes/"');
  });

  test("a channel with hidden posts renders no posts section", () => {
    for (const [route, heading] of [
      ["detail/devnotes", "最近消息"],
      ["en/detail/devnotes", "Recent posts"],
    ] as const) {
      const page = html(route);
      expect(page, route).not.toContain(heading);
      expect(page, route).not.toContain(hiddenPosts[0]?.text ?? "");
      expect(page, route).not.toContain("https://t.me/s/devnotes");
      // The rest of the page is unaffected.
      expect(page, route).toContain("Dev Notes");
      expect(page, route).toMatch(/<svg[^>]*data-sparkline/);
      expect(page, route).toContain("data-detail-sticky");
    }
    expect(html("detail/techdaily")).toContain("最近消息");
    expect(html("en/detail/techdaily")).toContain("Recent posts");
  });

  test("hidden and removed entries are absent from pages and sitemaps", () => {
    for (const entry of hidden) {
      expect(existsSync(path.join(client, "detail", entry.username))).toBe(false);
      expect(existsSync(path.join(client, "en/detail", entry.username))).toBe(false);
    }
    const textFiles = allFiles(client).filter((file) => /\.(html|xml|json)$/.test(file));
    for (const file of textFiles) {
      const content = readFileSync(file, "utf8");
      for (const entry of hidden) expect(content, file).not.toContain(entry.username);
    }
  });

  test("detail pages have canonical, hreflang alternates and parseable JSON-LD", () => {
    const zh = html("detail/devnotes");
    const en = html("en/detail/devnotes");
    expect(zh).toContain(`<link rel="canonical" href="${siteUrl}/detail/devnotes/">`);
    expect(en).toContain(`<link rel="canonical" href="${siteUrl}/en/detail/devnotes/">`);
    for (const page of [zh, en]) {
      expect(page).toContain(
        `<link rel="alternate" hreflang="zh-CN" href="${siteUrl}/detail/devnotes/">`,
      );
      expect(page).toContain(
        `<link rel="alternate" hreflang="en" href="${siteUrl}/en/detail/devnotes/">`,
      );
      expect(page).toContain(
        `<link rel="alternate" hreflang="zh-Hant" href="${siteUrl}/zh-hant/detail/devnotes/">`,
      );
    }
    expect(types(zh)).toEqual(["WebPage", "BreadcrumbList"]);
    expect(JSON.stringify(jsonLd(zh))).toContain('"userInteractionCount":3000');
  });

  test("every page type emits parseable JSON-LD for what it actually shows", () => {
    for (const prefix of ["", "en/"]) {
      // Home: the site entity plus the Organization every other page's publisher points at.
      const home = jsonLd(html(prefix));
      expect(types(html(prefix))).toEqual(["Organization", "WebSite"]);
      const [organization, website] = home as Record<string, unknown>[];
      expect(organization).toMatchObject({
        "@id": `${siteUrl}/#organization`,
        url: `${siteUrl}/`,
        sameAs: [repoUrl, "https://t.me/fixture_submit_bot"],
      });
      expect(website).toMatchObject({
        url: `${siteUrl}/${prefix}`,
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/${prefix}?q={search_term_string}`,
          },
        },
      });

      // Category: the entries rendered on the page, plus the trail the breadcrumb nav describes.
      const category = html(`${prefix}channel/tech`);
      expect(types(category)).toEqual(["ItemList", "BreadcrumbList"]);
      const [list, breadcrumb] = jsonLd(category) as Record<string, unknown>[];
      expect(breadcrumb?.itemListElement).toMatchObject([
        { position: 1, item: `${siteUrl}/${prefix}` },
        { position: 2, item: `${siteUrl}/${prefix}channel/` },
        { position: 3 },
      ]);
      expect(list).toMatchObject({
        numberOfItems: 2,
        itemListElement: [
          { position: 1, name: "每日科技", url: `${siteUrl}/${prefix}detail/techdaily/` },
          { position: 2, name: "Dev Notes", url: `${siteUrl}/${prefix}detail/devnotes/` },
        ],
      });

      expect(types(html(`${prefix}channel`))).toEqual(["BreadcrumbList"]);
      expect(types(html(`${prefix}rank`))).toEqual(["ItemList", "BreadcrumbList"]);
      expect(types(html(`${prefix}tag/programming`))).toEqual(["ItemList", "BreadcrumbList"]);
      expect(types(html(`${prefix}about`))).toEqual(["FAQPage", "BreadcrumbList"]);
    }
  });

  test("listing and detail pages carry keyword meta aimed at their own page type", () => {
    const keywords = (page: string) =>
      page.match(/<meta name="keywords" content="([^"]*)"/)?.[1] ?? "";
    expect(keywords(html(""))).toContain("电报频道大全");
    expect(keywords(html("channel"))).toContain("电报频道大全");
    expect(keywords(html("group"))).toContain("电报群组");
    expect(keywords(html("en/bot"))).toContain("telegram bots list");
    expect(keywords(html("rank"))).toContain("电报频道排名");
    expect(keywords(html("detail/techdaily"))).toMatch(/^每日科技, @techdaily, 开发编程频道/);
    expect(keywords(html("en/channel/tech"))).toContain("telegram channels list");
  });

  test("thin tag pages stay crawlable but are kept out of the index and the sitemap", () => {
    // "programming" has 4 entries, "movies" only 1.
    expect(html("tag/programming")).not.toContain('<meta name="robots"');
    expect(html("tag/movies")).toContain('<meta name="robots" content="noindex, follow">');
    const sitemap = readFileSync(path.join(client, "sitemap-pages.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${siteUrl}/tag/programming/</loc>`);
    expect(sitemap).not.toContain("/tag/movies/");
  });

  test("the tag index lists only tags that lead somewhere, grouped by facet, in both locales", () => {
    for (const [route, topic, attribute, label] of [
      ["tags", "主题", "属性", "编程"],
      ["en/tags", "Topics", "Attributes", "Programming"],
    ] as const) {
      const page = html(route);
      expect(page, route).toContain(topic);
      expect(page, route).toContain(attribute);
      expect(page, route).toContain(label);
      expect(page, route).toContain('data-tag-chip="programming"');
      expect(page, route).toContain('data-tag-chip="free"');
      // A tag nobody used has no listing page, so it is left out rather than linked to a 404.
      expect(page, route).not.toContain('data-tag-chip="linux"');
      expect(types(page), route).toEqual(["ItemList", "BreadcrumbList"]);
    }
    expect(html("tags")).toContain('href="/tag/programming/"');
    expect(html("en/tags")).toContain('href="/en/tag/programming/"');
    // The entry point the tag pages were missing: a footer link on every page, and the sitemap.
    expect(html("")).toContain('href="/tags/"');
    expect(html("en/")).toContain('href="/en/tags/"');
    expect(html("detail/techdaily")).toContain('href="/tags/"');
    const sitemap = readFileSync(path.join(client, "sitemap-pages.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${siteUrl}/tags/</loc>`);
    expect(sitemap).toContain(`<loc>${siteUrl}/en/tags/</loc>`);
  });

  test("the footer credits the open-source repo and the licence on every page", () => {
    for (const [route, label, licence] of [
      ["", "开源于 GitHub", "以 AGPL-3.0 许可证发布"],
      ["en/", "Open source on GitHub", "Released under AGPL-3.0"],
      ["detail/techdaily", "开源于 GitHub", "以 AGPL-3.0 许可证发布"],
    ] as const) {
      const footer = html(route).split("<footer")[1]?.split("</footer>")[0] ?? "";
      expect(footer, route).toMatch(
        new RegExp(`<a[^>]*href="${upstreamRepoUrl}"[^>]*rel="noopener"[^>]*>[\\s\\S]*?${label}`),
      );
      const header = html(route).split("<header")[1]?.split("</header>")[0] ?? "";
      expect(header, route).toContain(`href="${upstreamRepoUrl}"`);
      expect(footer, route).toContain(licence);
      expect(footer, route).not.toContain("awesome-telegram");
      expect(footer, route).not.toContain("GitHub 资源合集");
      expect(footer, route).not.toContain("Awesome list on GitHub");
      expect(footer, route).toContain(`© ${new Date().getUTCFullYear()} TGsearch`);
    }
    for (const [route, sentence] of [
      ["", "如需反馈失效链接、举报违规内容或申请移除条目，请通过"],
      ["zh-hant/", "若發現連結失效、違規內容，或希望移除收錄項目，歡迎透過"],
      ["en/", "reach us via our"],
    ] as const) {
      const footer = html(route).split("<footer")[1]?.split("</footer>")[0] ?? "";
      expect(footer, route).toContain(sentence);
      expect(footer, route).toContain('href="mailto:Contact@tgsearch.app"');
      expect(footer, route).toContain(">Contact@tgsearch.app</a>");
      expect(footer, route).toContain('href="https://t.me/fixture_submit_bot"');
    }
  });

  test("every page but the 404 offers its other-locale copies and remembers the reader's choice", () => {
    for (const [route, others] of [
      ["", { "zh-hant": "/zh-hant/", en: "/en/" }],
      [
        "en/detail/techdaily",
        { zh: "/detail/techdaily/", "zh-hant": "/zh-hant/detail/techdaily/" },
      ],
      ["zh-hant/rank", { zh: "/rank/", en: "/en/rank/" }],
    ] as const) {
      const page = html(route);
      // Preferences only reveal a suggestion; the requested URL must remain stable.
      expect(page, route).toContain(
        "document.documentElement.dataset.langSuggest = choice.suggest",
      );
      expect(page, route).not.toContain("location.replace(");
      const script = [...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
        .map((match) => match[1] ?? "")
        .find((source) => source.includes("function langChoice"));
      expect(script).toBeDefined();
      for (const stored of [null, "zh", "zh-hant", "en"]) {
        for (const languages of [["en-US"], ["zh-CN"], ["zh-TW"], [], ["ja-JP"]]) {
          const root = { dataset: {} as Record<string, string> };
          // No location object: any attempted navigation fails the test.
          runInNewContext(script!, {
            document: { documentElement: root },
            localStorage: { getItem: () => stored },
            navigator: { languages, language: languages[0] },
          });
          const current = route.startsWith("en/")
            ? "en"
            : route.startsWith("zh-hant/")
              ? "zh-hant"
              : "zh";
          expect(root.dataset.langSuggest).not.toBe(current);
        }
      }
      for (const [target, href] of Object.entries(others)) {
        const bar =
          page.split(`data-lang-suggest-bar="${target}"`)[1]?.split("</div>\n</div>")[0] ?? "";
        expect(bar, `${route} → ${target}`).toMatch(
          new RegExp(`href="${href}"[^>]*data-lang-switch="${target}"`),
        );
        expect(bar, `${route} → ${target}`).toContain("data-lang-stay");
      }
    }
    // Each offer is written in the language it offers, whatever page it sits on.
    expect(html("")).toContain("本頁有繁體中文版。");
    expect(html("en/")).toContain("本頁有繁體中文版。");
    for (const notFound of ["404.html", "en/404.html", "zh-hant/404.html"]) {
      const page = readFileSync(path.join(client, notFound), "utf8");
      expect(page).not.toContain("data-lang-suggest-bar");
      expect(page).not.toContain("location.replace(");
    }
  });

  test("the language switcher links every locale's copy of the page and marks the current one", () => {
    const nav = html("zh-hant/detail/techdaily").split("<footer")[1] ?? "";
    expect(nav).toMatch(/href="\/detail\/techdaily\/"[^>]*data-lang-switch="zh"/);
    expect(nav).toMatch(/href="\/en\/detail\/techdaily\/"[^>]*data-lang-switch="en"/);
    expect(nav).toMatch(/<span aria-current="true"[^>]*>\s*繁\s*<\/span>/);
  });

  test("Traditional pages are the zh pages converted, with their own URLs", () => {
    const page = html("zh-hant/detail/techdaily");
    expect(page).toContain('<html lang="zh-Hant">');
    expect(page).toContain(`<link rel="canonical" href="${siteUrl}/zh-hant/detail/techdaily/">`);
    expect(page).toContain(
      `<link rel="alternate" hreflang="zh-Hant" href="${siteUrl}/zh-hant/detail/techdaily/">`,
    );
    expect(page).toContain('<meta property="og:locale" content="zh_TW">');
    // Entry text and interface text are both converted.
    expect(page).toContain("每日科技");
    expect(page).toContain("每天分享開發與科技新聞");
    expect(page).not.toContain("每天分享开发与科技新闻");
    expect(page).toContain("頻道");
    // Site links stay inside the Traditional pages; the search index is the Traditional one.
    expect(page).toContain('href="/zh-hant/channel/tech/"');
    expect(page).not.toMatch(/href="\/channel\//);
    expect(page).toContain("/pagefind/zh-hant");
    // External links keep their exact bytes.
    expect(page).toContain(`href="${upstreamRepoUrl}"`);
    // Every zh page has a Traditional copy; guides prefer authored Traditional when available.
    for (const route of ["zh-hant", "zh-hant/channel", "zh-hant/tags", "zh-hant/links"]) {
      expect(existsSync(path.join(client, route, "index.html")), route).toBe(true);
    }
    expect(html("zh-hant/guides/find-telegram-channels")).toMatch(
      /<h1[^>]*>\s*怎麼找 Telegram 頻道，並判斷是否值得訂閱/,
    );
    expect(readFileSync(path.join(client, "zh-hant/404.html"), "utf8")).toContain(
      '<html lang="zh-Hant">',
    );
    // The Mini App follows the Telegram client's language instead.
    expect(existsSync(path.join(client, "zh-hant/app"))).toBe(false);
  });

  test("Traditional pages fetch Traditional copies of the browser-loaded data", () => {
    const hot = readFileSync(path.join(client, "zh-hant/data/hot-channel.json"), "utf8");
    expect(hot).toContain("環球早報");
    expect(readFileSync(path.join(client, "data/hot-channel.json"), "utf8")).toContain("环球早报");
    expect(existsSync(path.join(client, "zh-hant/data/random-all.json"))).toBe(true);
    // The open data too, for the awesome-telegram list's Traditional README.
    const open = JSON.parse(readFileSync(path.join(client, "zh-hant/data/entries.json"), "utf8"));
    expect(open.entries.find((e: { username: string }) => e.username === "worldnews")?.title).toBe(
      "環球早報",
    );
    expect(html("zh-hant/random")).toContain("/zh-hant/data/random-");
    expect(html("zh-hant/go")).toContain('data-cards="/zh-hant/data/random-all.json"');
  });

  test("the footer shows the first friend sites, a link to all of them and the bot application", () => {
    for (const [route, all, apply] of [
      ["", "/links/", "申请友链"],
      ["en/", "/en/links/", "Exchange links"],
    ] as const) {
      const row = html(route).split("data-friend-links")[1]?.split("</ul>")[0] ?? "";
      expect(row.match(/href="https:\/\/www\.friend\d+\.example\/"/g)).toHaveLength(12);
      expect(row).not.toContain("friend13.example");
      expect(row).toContain(`href="${all}"`);
      expect(row).toMatch(
        new RegExp(`href="https://t\\.me/[^"]+\\?start=links"[\\s\\S]*?${apply}`),
      );
    }
  });

  test("the links page lists every friend site with its description in the page's language", () => {
    const zhPage = html("links");
    const enPage = html("en/links");
    for (const page of [zhPage, enPage]) {
      expect(page.match(/href="https:\/\/www\.friend\d+\.example\/"/g)?.length).toBe(13 * 2 - 1);
      expect(page).toContain("friend1.example</span>");
      expect(page).toContain("?start=links");
    }
    expect(zhPage).toContain("第一个友站");
    expect(enPage).toContain("The first friend");
  });

  test("the about page answers the questions people search, with FAQPage markup", () => {
    for (const [route, heading, question] of [
      ["about", "常见问题", "怎么找 Telegram 频道？"],
      ["en/about", "Frequently asked questions", "How do I find good Telegram channels?"],
    ] as const) {
      const page = html(route);
      expect(page, route).toContain(heading);
      expect(page, route).toMatch(new RegExp(`<h3[^>]*>${question.replace(/\?/g, "\\?")}`));
      expect(page, route).toContain("AGPL-3.0");
      expect(page, route).toContain(repoUrl);
      expect(page, route).toContain(route.startsWith("en/") ? "based on tgbox" : "基于 tgbox");
      expect(page, route).not.toContain("awesome-telegram");
      const faq = jsonLd(page).find(
        (item): item is Record<string, unknown> =>
          typeof item === "object" &&
          item !== null &&
          "@type" in item &&
          item["@type"] === "FAQPage",
      );
      const questions = Array.isArray(faq?.mainEntity) ? faq.mainEntity : [];
      expect(questions.length, route).toBeGreaterThanOrEqual(3);
      expect(questions[0]).toMatchObject({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer" },
      });
    }
  });

  test("public copy uses the configured bot and credits the upstream separately", () => {
    for (const prefix of ["", "en/", "zh-hant/"]) {
      const about = html(`${prefix}about`);
      expect(about).toContain(`href="${repoUrl}"`);
      expect(about).toContain('href="https://github.com/TGrpg/tgbox"');
      expect(about).toContain('href="https://t.me/fixture_submit_bot"');
      expect(about).toContain("/support");
      const faq = jsonLd(about).find(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          "@type" in item &&
          item["@type"] === "FAQPage",
      );
      expect(JSON.stringify(faq)).toContain("/support");
      for (const route of ["", "about", "enroll", "guides/grow-a-telegram-channel"]) {
        const page = html(`${prefix}${route}`);
        expect(page, `${prefix}${route}`).not.toContain("tgboxccbot");
        expect(page, `${prefix}${route}`).not.toContain("tgbox.cc");
      }
    }
  });

  test("detail pages eagerly load only motion/sticky modules; search and report hydrate on interaction", () => {
    const modulesSeen = new Set<string>();
    for (const entry of approved) {
      const page = html(`detail/${entry.username}`);
      const modules = [...page.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map(
        (match) => match[1] ?? "",
      );
      expect(modules).toHaveLength(2);
      expect(page.match(/<script[^>]*type="module"/g)).toHaveLength(2);
      for (const module of modules) modulesSeen.add(module);
      // Exactly two intentional islands, both interaction-triggered; no React on visibility/idle.
      const islands = [...page.matchAll(/<astro-island[^>]*component-url="([^"]+)"/g)].map(
        (match) => match[1] ?? "",
      );
      expect(islands).toHaveLength(2);
      expect(islands.some((island) => /SearchDialog/.test(island))).toBe(true);
      expect(islands.some((island) => /ReportEntry/.test(island))).toBe(true);
      // React loads when the visitor reaches for search, not on every page view.
      expect(page).toMatch(/<astro-island[^>]*SearchDialog[^>]*client="search"/);
      expect(page).toMatch(/<astro-island[^>]*ReportEntry[^>]*client="report"/);
      expect(page).not.toMatch(/<astro-island[^>]*ReportEntry[^>]*client="(?:visible|idle|load)"/);
    }
    expect(modulesSeen.size).toBe(2);
    // Each entry module plus the chunks it statically imports (Motion is shared between them).
    const withImports = (module: string): string[] => {
      const source = readFileSync(path.join(client, module), "utf8");
      const imports = [...source.matchAll(/from\s*"\.\/([^"]+)"/g)].map(
        (match) => `${path.posix.dirname(module)}/${match[1] ?? ""}`,
      );
      return [module, ...imports.flatMap(withImports)];
    };
    const gzipped = (files: string[]) =>
      gzipSync(
        Buffer.concat([...new Set(files)].map((file) => readFileSync(path.join(client, file)))),
      ).length;
    const [motionModule = ""] = [...modulesSeen].filter(
      (module) => !/DetailStickyBar/.test(module),
    );
    const [stickyModule = ""] = [...modulesSeen].filter((module) => /DetailStickyBar/.test(module));
    const motionFiles = withImports(motionModule);
    for (const file of [...motionFiles, ...withImports(stickyModule)]) {
      expect(readFileSync(path.join(client, file), "utf8")).not.toMatch(/react/i);
    }
    expect(gzipped(motionFiles)).toBeLessThan(6 * 1024);
    // The sticky bar reuses the shared Motion chunk, so it only adds its own few hundred bytes.
    expect(gzipSync(readFileSync(path.join(client, stickyModule))).length).toBeLessThan(1024);
  });

  test("home metadata and visible headings describe discovery with the snapshot count", () => {
    const snapshot = JSON.parse(readFileSync(path.join(work, "site-data.json"), "utf8"));
    for (const [prefix, title, heading, preview] of [
      [
        "",
        "TG搜索 · Telegram 电报频道、群组与机器人导航",
        "查找 Telegram 频道、群组和机器人",
        "通过站内搜索、分类和标签",
      ],
      [
        "zh-hant/",
        "TG搜尋 · Telegram 電報頻道、群組與機器人導覽",
        "尋找 Telegram 頻道、群組與機器人",
        "透過站內搜尋、分類與標籤",
      ],
      [
        "en/",
        "TGsearch · Telegram Channels, Groups &amp; Bots Directory",
        "Find public Telegram channels, groups and bots",
        "curated Telegram content",
      ],
    ] as const) {
      const page = html(prefix);
      expect(page).toContain(`<title>${title}</title>`);
      expect(page).toContain(`<meta property="og:title" content="${title}">`);
      expect(page).toContain(`<meta name="twitter:title" content="${title}">`);
      const imageLocale = prefix === "" ? "zh" : prefix.replace("/", "");
      const imageUrl = `${siteUrl}/og/home-${imageLocale}.png`;
      expect(page).toContain(`<meta property="og:image" content="${imageUrl}">`);
      expect(page).toContain(`<meta name="twitter:image" content="${imageUrl}">`);
      expect(page).toContain('<meta name="twitter:card" content="summary_large_image">');
      expect(page).toContain('<meta property="og:image:width" content="1200">');
      expect(page).toContain('<meta property="og:image:height" content="630">');
      const card = readFileSync(path.join(client, `og/home-${imageLocale}.png`));
      expect(card.readUInt32BE(16)).toBe(1200);
      expect(card.readUInt32BE(20)).toBe(630);
      const alt = page.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1];
      expect(alt).toBeTruthy();
      expect(page).toContain(`<meta name="twitter:image:alt" content="${alt}">`);
      expect(page.match(/<h1\b/g)).toHaveLength(1);
      const h1 = page.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
      expect(h1.trim()).toBe(heading);
      const description = page.match(/<meta name="description" content="([^"]+)"/)?.[1];
      expect(description).toContain(String(snapshot.stats.total));
      expect(description).toContain(preview);
      expect(page).toContain(`<meta property="og:description" content="${description}">`);
      for (const entity of jsonLd(page) as Record<string, unknown>[]) {
        expect(entity.description).toBe(description);
      }
      expect(page).toContain(`<link rel="canonical" href="${siteUrl}/${prefix}">`);
      if (prefix === "zh-hant/") {
        expect(page).toContain(toHant("TG搜尋是專為 Telegram 打造的資源搜尋與導覽平台"));
        expect(page).toContain('aria-label="搜尋頻道、群組或機器人…"');
        expect(page).toContain("最新收錄");
        expect(description).toContain("輕鬆探索電報精選內容");
      }
      for (const [lang, route] of [
        ["zh-CN", ""],
        ["zh-Hant", "zh-hant/"],
        ["en", "en/"],
        ["x-default", ""],
      ]) {
        expect(page).toContain(
          `<link rel="alternate" hreflang="${lang}" href="${siteUrl}/${route}">`,
        );
      }
    }
  });

  test("home page has search hero, hot columns backed by JSON pools, latest and CTA", () => {
    for (const prefix of ["", "en/"]) {
      const page = html(prefix);
      // Hero search bar opens the header search dialog.
      expect(page.match(/data-search-trigger/g)?.length).toBeGreaterThanOrEqual(2);
      expect(page).toContain(`href="/${prefix}channel/games/"`);
      expect(page).toContain("data-home-promos");
      for (const kind of ["channel", "group", "bot"])
        expect(page).toContain(`data-home-hot="${kind}"`);
      expect(page).toContain(`href="/${prefix}detail/techdaily/"`);
      expect(page).toContain("data-count-up");
    }
    const zh = html("");
    // Rows rank by members: 10 visible channel rows, the rest reachable through the shuffle pool.
    const channelColumn = zh.split('data-home-hot="channel"')[1]?.split("data-home-hot=")[0] ?? "";
    expect(channelColumn.match(/<li/g)?.length).toBeGreaterThanOrEqual(10);
    expect(channelColumn).toContain("data-hot-shuffle");
    const pool: unknown = JSON.parse(
      readFileSync(path.join(client, "data/hot-channel.json"), "utf8"),
    );
    expect(Array.isArray(pool) && pool.length).toBe(50);
    expect(JSON.stringify(pool)).not.toContain('"u":"hiddenchan"');
    for (const kind of ["group", "bot"]) {
      expect(existsSync(path.join(client, `data/hot-${kind}.json`)), kind).toBe(true);
    }
  });

  test("announcement bar shows the snapshot announcement in each locale", () => {
    const zh = html("");
    const en = html("en/");
    expect(zh).toContain(announcement.zh);
    expect(en).toContain(announcement.en);
    expect(en).not.toContain(announcement.zh);
    const bar = zh.split("data-announcement")[1]?.split("data-announcement-dismiss")[0] ?? "";
    expect(bar).toMatch(/href="https:\/\/t\.me\/tgbox_support"[^>]*target="_blank"/);
    expect(zh).toMatch(/dismissKey = "announcement:[0-9a-z]+"/);
  });

  test("paid banners lead the home and detail promos, ad-space cards fill the other slots", () => {
    for (const [route, label, cards] of [
      ["", "广告", 5],
      ["en/", "Ad", 5],
      // The sidebar: the paid banner plus a single "for rent" card.
      ["detail/techdaily", "广告", 2],
    ] as const) {
      const page = html(route);
      const start = page.search(/<section[^>]*data-home-promos|<aside[^>]*aria-label="推广"/);
      const promos = page.slice(start).split(/<\/section>|<\/aside>/)[0] ?? "";
      const links = [...promos.matchAll(/<a\s[^>]*>/g)].map((match) => match[0]);
      expect(links, route).toHaveLength(cards);
      // Paid cards go through the click counter, which redirects to the advertiser's own link.
      expect(links[0]).toContain(`href="/r/${paidPromo.id}"`);
      expect(links[0]).not.toContain(paidPromo.href);
      expect(links[0]).toContain('rel="sponsored noopener"');
      expect(links[0]).toContain('target="_blank"');
      expect(promos).toContain(`>${label}<`);
      expect(promos).toContain("Rocket &lt;VPN&gt; &amp; Proxy");
      // Unsold cards open the advertising page in the same tab, in the page's language.
      for (const slot of links.slice(1)) {
        expect(slot).toContain(`href="/${route.startsWith("en/") ? "en/" : ""}advertise/"`);
        expect(slot).not.toContain("target=");
      }
    }
    expect(html("")).toContain("广告位招租");
    expect(html("en/")).toContain("Ad space available");
    // Closing the block lasts for this page view only: nothing is stored, the next load shows it.
    expect(html("")).toContain("data-promos-dismiss");
    expect(html("").split("data-home-promos")[1]?.split("</script>")[0]).not.toContain(
      "localStorage",
    );
  });

  test("the promo click counter is the only outgoing link on a paid card", () => {
    for (const route of ["", "en/", "detail/techdaily"]) {
      const card = html(route).match(/<a[^>]*data-promo-sponsored[^>]*>/)?.[0] ?? "";
      expect(card, route).toContain(`href="/r/${paidPromo.id}"`);
      expect(card, route).toContain('target="_blank"');
      // Placeholder cards lead to the advertising page, which links on to the bot.
      const slot = html(route).match(/<a[^>]*data-promo-slot[^>]*>/)?.[0] ?? "";
      expect(slot, route).toMatch(/href="(\/en)?\/advertise\/"/);
    }
    // robots.txt keeps the counter out of the index.
    expect(readFileSync(path.join(client, "robots.txt"), "utf8")).toContain("Disallow: /r/");
  });

  test("a banner with an image uses it as the card background, keeping the gradient behind it", () => {
    for (const route of ["", "detail/techdaily"]) {
      const page = html(route);
      const card = page.match(/<a[^>]*data-promo-sponsored[^>]*>/)?.[0] ?? "";
      expect(card, route).toContain(`data-promo-image="${promoImage}"`);
      expect(card, route).toContain(
        `background:url(&quot;${promoImage}&quot;) center/cover no-repeat,`,
      );
      // The gradient is still the last layer, so a broken image leaves a readable card.
      expect(card, route).toMatch(/no-repeat, radial-gradient\(/);
    }
    // Placeholder cards are unaffected and keep their own background.
    expect(html("")).toMatch(/<a[^>]*data-promo-slot[^>]*class="ad-slot/);
  });

  test("promoted entries lead listings and hot columns with a promoted badge", () => {
    const ai = html("channel/ai");
    expect(ai).toMatch(/data-entry-card="aiwatch"[\s\S]*?data-promoted-badge[\s\S]*?推广/);
    // Every tier shares one look, switched on by the attribute (the hot shuffle toggles it too).
    expect(ai).toMatch(/data-entry-card="aiwatch" data-promoted/);
    const home = html("");
    const channelColumn =
      home.split('data-home-hot="channel"')[1]?.split("data-home-hot=")[0] ?? "";
    expect(channelColumn.match(/data-entry-row="([^"]+)"/)?.[1]).toBe("aiwatch");
    const pool: unknown = JSON.parse(
      readFileSync(path.join(client, "data/hot-channel.json"), "utf8"),
    );
    expect(Array.isArray(pool) && pool[0]).toMatchObject({ u: "aiwatch", p: true });
    expect(html("channel/tech")).not.toContain("data-promoted-badge");
  });

  test("a site-wide pin leads a detail page's discover-more list of its kind", () => {
    // aiwatch is the fixture's pinned channel; techdaily's related channels didn't include it.
    const page = html("detail/techdaily");
    const related = page.split('id="detail-related-channels"')[1] ?? "";
    expect(related.match(/data-entry-card="([^"]+)"/)?.[1]).toBe("aiwatch");
    expect(related).toMatch(/data-entry-card="aiwatch" data-promoted/);
  });

  test("the advertising page lists every placement in both locales, with free slots but no prices", () => {
    for (const [route, heading, buy] of [
      ["advertise", "推广我的条目", "在机器人里看价格并购买"],
      ["en/advertise", "Promote my listing", "See prices and buy in the bot"],
    ] as const) {
      const page = html(route);
      expect(page, route).toContain(heading);
      expect([...page.matchAll(/data-ad-offer="([a-z_]+)"/g)].map((match) => match[1])).toEqual([
        "highlight",
        "category_pin",
        "pin",
        "banner",
        "announcement",
      ]);
      expect(page, route).toContain(buy);
      expect(page, route).toMatch(/href="https:\/\/t\.me\/\w+\?start=promote"/);
      expect(page, route).toMatch(/data-ad-availability[^>]*>\s*(共 5 个名额|5 slots)/);
      // Prices are quoted in the bot only.
      const main = page.split("<main")[1] ?? "";
      expect(main, route).not.toMatch(/\d+ ?(USDT|Stars)|⭐/);
      // The sample announcement bar can't dismiss the real one.
      expect(page.match(/<button[^>]*data-announcement-dismiss/g)?.length ?? 0, route).toBeLessThan(
        2,
      );
    }
    expect(html("")).toMatch(/<a href="\/advertise\/"[^>]*>广告投放</);
    expect(readFileSync(path.join(client, "sitemap-pages.xml"), "utf8")).toContain("/advertise/");
  });

  test("kind, category and tag listing pages exist in both locales", () => {
    for (const route of [
      "",
      "channel",
      "group",
      "bot",
      "channel/tech",
      "group/vps",
      "bot/ai",
      "tag/programming",
    ]) {
      expect(existsSync(path.join(client, route, "index.html")), route).toBe(true);
      expect(existsSync(path.join(client, "en", route, "index.html")), `en/${route}`).toBe(true);
    }
    const tech = html("channel/tech");
    expect(tech).toContain('href="/detail/techdaily/"');
    expect(tech).toContain('href="/detail/devnotes/"');
    expect(tech).not.toContain('href="/detail/worldnews/"');
    // 2 approved channels in tech fit on one page
    expect(existsSync(path.join(client, "channel/tech/2"))).toBe(false);
    // Kind index links each non-empty category and its entries.
    const channels = html("channel");
    expect(channels).toContain('href="/channel/tech/"');
    expect(channels).toContain('href="/detail/techdaily/"');
    // Sort tabs link both prerendered orders; the "latest" order is not indexed.
    expect(tech).toContain('href="/channel/tech/latest/"');
    for (const prefix of ["", "en/"]) {
      const latest = html(`${prefix}channel/tech/latest`);
      // devnotes was listed after techdaily
      expect(latest.indexOf(`/${prefix}detail/devnotes/`)).toBeLessThan(
        latest.indexOf(`/${prefix}detail/techdaily/`),
      );
      expect(latest).toContain('<meta name="robots" content="noindex, follow">');
    }
  });

  test("all bot categories have localized introductions, separate metadata and language links", () => {
    const escaped = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    for (const [locale, prefix] of [
      ["zh", ""],
      ["zh-hant", "zh-hant/"],
      ["en", "en/"],
    ] as const) {
      const copy = botDirectoryUi(locale);
      for (const [slug, text] of [
        ["", copy.directory],
        ...Object.entries(copy.categories),
      ] as const) {
        for (const order of slug === "" ? [""] : ["", "latest/"]) {
          const route = `bot/${slug ? `${slug}/` : ""}${order}`;
          const page = html(`${prefix}${route}`);
          const expected =
            locale === "zh-hant"
              ? { introduction: toHant(text.introduction), description: toHant(text.description) }
              : text;
          expect(page.replaceAll("&#39;", "'"), route).toContain(expected.introduction);
          expect(page, route).toContain(
            `<meta name="description" content="${escaped(expected.description)}">`,
          );
          expect(page, route).toContain(
            `<meta property="og:description" content="${escaped(expected.description)}">`,
          );
          expect(page, route).toContain(
            `<meta name="twitter:description" content="${escaped(expected.description)}">`,
          );
          expect(page.match(/<h1\b/g), route).toHaveLength(1);
          if (order === "latest/" || (slug !== "" && slug !== "group-admin" && slug !== "search")) {
            expect(page, route).toContain('<meta name="robots" content="noindex, follow">');
          } else {
            expect(page, route).not.toContain('<meta name="robots"');
            expect(page, route).toContain(
              `<link rel="canonical" href="${siteUrl}/${prefix}${route}">`,
            );
            for (const [lang, langPrefix] of [
              ["zh-CN", ""],
              ["zh-Hant", "zh-hant/"],
              ["en", "en/"],
              ["x-default", ""],
            ]) {
              expect(page, route).toContain(
                `<link rel="alternate" hreflang="${lang}" href="${siteUrl}/${langPrefix}${route}">`,
              );
            }
          }
          if (slug)
            expect(page, route).toContain(
              { zh: "月活用户", "zh-hant": "每月活躍使用者", en: "Monthly users" }[locale],
            );
        }
      }
    }
  });

  test("channel category copy survives all locales, sorting and pagination", () => {
    const snapshot = JSON.parse(readFileSync(path.join(work, "site-data.json"), "utf8"));
    const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    for (const [locale, prefix] of [
      ["zh", ""],
      ["zh-hant", "zh-hant/"],
      ["en", "en/"],
    ] as const) {
      const copy = channelDirectoryUi(locale);
      for (const [slug, text] of [
        ["", copy.directory],
        ...Object.entries(copy.categories),
      ] as const) {
        for (const order of slug ? ["", "latest/"] : [""]) {
          const route = `channel/${slug ? `${slug}/` : ""}${order}`;
          const page = html(`${prefix}${route}`);
          const description = locale === "zh-hant" ? toHant(text.description) : text.description;
          const introduction = locale === "zh-hant" ? toHant(text.introduction) : text.introduction;
          expect(page.replaceAll("&#39;", "'"), route).toContain(introduction);
          expect(page, route).toContain(
            `<meta name="description" content="${escaped(description)}">`,
          );
          expect(page, route).toContain(
            `<meta property="og:description" content="${escaped(description)}">`,
          );
          expect(page, route).toContain(
            `<meta name="twitter:description" content="${escaped(description)}">`,
          );
          expect(page.match(/<h1\b/g), route).toHaveLength(1);
          const count = snapshot.entries.filter(
            (e: { kind: string; category: string }) =>
              e.kind === "channel" && (!slug || e.category === slug),
          ).length;
          if (order || (slug && count < 3))
            expect(page, route).toContain('<meta name="robots" content="noindex, follow">');
          else {
            expect(page, route).toContain(
              `<link rel="canonical" href="${siteUrl}/${prefix}${route}">`,
            );
            for (const [lang, other] of [
              ["zh-CN", ""],
              ["zh-Hant", "zh-hant/"],
              ["en", "en/"],
              ["x-default", ""],
            ])
              expect(page, route).toContain(
                `<link rel="alternate" hreflang="${lang}" href="${siteUrl}/${other}${route}">`,
              );
          }
        }
      }
      const second = html(`${prefix}channel/games/2`);
      expect(second).toContain(
        `<link rel="canonical" href="${siteUrl}/${prefix}channel/games/2/">`,
      );
      expect(second).toContain(locale === "en" ? "Page 2" : "第 2");
    }
  });

  test("all live group categories use localized copy and preserve index rules", () => {
    const snapshot = JSON.parse(readFileSync(path.join(work, "site-data.json"), "utf8"));
    const escaped = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    for (const [locale, prefix] of [
      ["zh", ""],
      ["zh-hant", "zh-hant/"],
      ["en", "en/"],
    ] as const) {
      const copy = groupDirectoryUi(locale);
      for (const [slug, text] of [
        ["", copy.directory],
        ...Object.entries(copy.categories),
      ] as const) {
        for (const order of slug ? ["", "latest/"] : [""]) {
          const route = `group/${slug ? `${slug}/` : ""}${order}`;
          const page = html(`${prefix}${route}`);
          const introduction = locale === "zh-hant" ? toHant(text.introduction) : text.introduction;
          const description = locale === "zh-hant" ? toHant(text.description) : text.description;
          expect(page.replaceAll("&#39;", "'"), route).toContain(introduction);
          for (const tag of [
            `name="description"`,
            `property="og:description"`,
            `name="twitter:description"`,
          ])
            expect(page, route).toContain(`<meta ${tag} content="${escaped(description)}">`);
          expect(page.match(/<h1\b/g), route).toHaveLength(1);
          const n = snapshot.entries.filter(
            (e: { kind: string; category: string }) =>
              e.kind === "group" && (!slug || e.category === slug),
          ).length;
          if (order || (slug && n < 3))
            expect(page, route).toContain('<meta name="robots" content="noindex, follow">');
          else {
            expect(page, route).toContain(
              `<link rel="canonical" href="${siteUrl}/${prefix}${route}">`,
            );
            for (const [lang, p] of [
              ["zh-CN", ""],
              ["zh-Hant", "zh-hant/"],
              ["en", "en/"],
              ["x-default", ""],
            ])
              expect(page, route).toContain(
                `<link rel="alternate" hreflang="${lang}" href="${siteUrl}/${p}${route}">`,
              );
          }
        }
      }
    }
  });

  test("every directory page offers a way into the bot's submit flow", () => {
    // The deep link existed in the bot all along; nothing on the site ever produced it, so the
    // pages with the most traffic had no way in at all.
    const deepLink = 'href="https://t.me/fixture_submit_bot?start=submit"';
    for (const route of [
      "channel",
      "group",
      "bot",
      "channel/tech",
      "tag/programming",
      "tags",
      "rank",
      "detail/techdaily",
    ]) {
      for (const prefix of ["", "en/"]) {
        const page = html(`${prefix}${route}`);
        expect(page.split(deepLink).length - 1, `${prefix}${route}`).toBe(1);
      }
    }
    // The slot is opt-in: an article index is not a directory page.
    expect(html("guides")).not.toContain(deepLink);
    expect(html("en/guides")).not.toContain(deepLink);
  });

  test("rankings page exists in both locales with tabs, kind filter and ranked rows", () => {
    for (const prefix of ["", "en/"]) {
      const page = html(`${prefix}rank`);
      expect(page).toContain(`<link rel="canonical" href="${siteUrl}/${prefix}rank/">`);
      expect(page).toContain(`<link rel="alternate" hreflang="en" href="${siteUrl}/en/rank/">`);
      expect(page).toMatch(/<meta name="description" content="[^"]+"/);
      for (const tab of ["weekly", "monthly", "newest", "active"]) {
        expect(page).toContain(`data-rank-panel="${tab}"`);
      }
      for (const kind of ["all", "channel", "group", "bot"]) {
        expect(page).toContain(`data-rank-kind="${kind}"`);
      }
      const weekly = page.split('data-rank-panel="weekly"')[1]?.split("data-rank-panel=")[0] ?? "";
      expect(weekly).toMatch(/data-entry-row="devnotes"[\s\S]*?\+100 \(\+3\.4%\)/);
      expect(weekly).not.toContain('data-entry-row="techdaily"');
      // Header nav and mobile tab bar link the page.
      expect(html(prefix)).toContain(`href="/${prefix}rank/"`);
    }
    expect(html("rank")).toContain("<title>电报频道排名 · Telegram 群组与机器人排行榜 | TGsearch<");
    expect(html("")).toMatch(/data-home-rankings[^>]*>|href="\/rank\/"[^>]*data-home-rankings/);
    const sitemap = readFileSync(path.join(client, "sitemap-pages.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${siteUrl}/rank/</loc>`);
    expect(sitemap).toContain(`<loc>${siteUrl}/en/rank/</loc>`);
  });

  test("the open data file lists every listed entry with public fields only, largest first", () => {
    const data = JSON.parse(readFileSync(path.join(client, "data/entries.json"), "utf8"));
    expect(data.version).toBe(1);
    expect(data.site).toBe(siteUrl);
    const usernames = data.entries.map((entry: { username: string }) => entry.username);
    expect(new Set(usernames)).toEqual(
      new Set(
        [
          ...approved,
          ...gameChannels,
          ...botCopyEntries,
          ...channelCopyEntries,
          ...groupCopyEntries,
        ].map((entry) => entry.username),
      ),
    );
    const members = data.entries.map((entry: { members: number | null }) => entry.members ?? -1);
    expect(members).toEqual([...members].sort((a, b) => b - a));
    const first = data.entries[0];
    for (const key of ["posts", "memberHistory", "promo", "avatarUrl", "related"]) {
      expect(first).not.toHaveProperty(key);
    }
    expect(first).toHaveProperty("descriptionEn");
    expect(data.categories[0]).toHaveProperty("nameEn");
  });

  test("rankings JSON validates and ranks growth from member history", () => {
    const rankings = RankingsData.parse(
      JSON.parse(readFileSync(path.join(client, "data/rankings.json"), "utf8")),
    );
    expect(rankings.weeklyGrowth.map((item) => item.username)).toEqual(["devnotes"]);
    expect(rankings.weeklyGrowth[0]).toMatchObject({ growth: 100, growthPct: 3.4, members: 3000 });
    expect(rankings.monthlyGrowth[0]).toMatchObject({
      username: "devnotes",
      growth: 1000,
      growthPct: 50,
    });
    expect(rankings.newest).toHaveLength(Math.min(50, approved.length + gameChannels.length));
    expect(rankings.active[0]?.activityTier).toBe(4);
  });

  test("every internal link on every page points to a built file", () => {
    const pages = allFiles(client).filter((file) => file.endsWith(".html"));
    const missing = new Set<string>();
    // Build output is immutable during this check; shared navigation repeats the same targets.
    const targets = new Map<string, boolean>();
    for (const file of pages) {
      // <template> rows are filled in by scripts, so their placeholder links are not real targets.
      const page = readFileSync(file, "utf8").replace(/<template[\s\S]*?<\/template>/g, "");
      for (const [, href = ""] of page.matchAll(/\shref="(\/(?!\/)[^"]*)"/g)) {
        const target = href.split(/[?#]/)[0] ?? "";
        // /go/ query links, the Pagefind bundle, JSON pools and the promo counter aren't pages.
        if (/^\/(go|pagefind|data|r)\//.test(target)) continue;
        const resolved = path.join(client, target.endsWith("/") ? `${target}index.html` : target);
        if (!targets.has(resolved)) targets.set(resolved, existsSync(resolved));
        if (!targets.get(resolved)) missing.add(`${path.relative(client, file)} → ${href}`);
      }
    }
    expect([...missing]).toEqual([]);
  });

  test("category sidebar omits empty categories instead of listing them as dead text", () => {
    const tech = html("channel/tech");
    const sidebar = tech.split('class="category-sidebar')[1]?.split("</aside>")[0] ?? "";
    expect(sidebar).toContain('href="/channel/"');
    expect(sidebar).toContain('href="/channel/tech/"');
    // The editorial fixture now covers all 21 channel categories plus the "all" row.
    expect(sidebar.match(/<li[\s>]/g)).toHaveLength(22);
    expect(sidebar).not.toContain("data-sidebar-empty");
    expect(sidebar).not.toContain("aria-disabled");
    expect(sidebar).toContain("/channel/deals/");
    // Counts still ride along with each row.
    expect(sidebar).toMatch(/61\s*<\/span>/);
    // The mobile chip scroller and the tablet icon rail are built from the same list.
    const chips = tech.split('<nav aria-label="分类导航"')[1]?.split("</nav>")[0] ?? "";
    expect(chips).toContain('href="/channel/games/"');
    expect(chips).toContain("/channel/deals/");
    expect(chips.match(/<li[\s>]/g)).toHaveLength(22);
    // Groups retain empty categories, exercising the omission contract independently.
    const snapshot = JSON.parse(readFileSync(path.join(work, "site-data.json"), "utf8"));
    const empty = snapshot.categories.find(
      (c: { kind: string; count: number }) => c.kind === "group" && c.count === 0,
    );
    expect(empty).toBeDefined();
    const group = html("group").split('class="category-sidebar')[1]?.split("</aside>")[0] ?? "";
    expect(group).not.toContain(`/group/${empty.slug}/`);
  });

  test("category pages filter by tag in the fragment, with no crawlable tag listing", () => {
    for (const [route, label] of [
      ["channel/tech", "#中文"],
      ["en/channel/tech", "#Chinese"],
    ] as const) {
      const page = html(route);
      const filter =
        page.split('<nav aria-label="按标签筛选"')[1] ??
        page.split('<nav aria-label="Filter by tag"')[1] ??
        "";
      expect(filter, route).toContain('data-tag-chip="all"');
      expect(filter, route).toContain('href="#tag=chinese"');
      expect(filter, route).toContain(label);
      // Cards carry their tags, so the filter is pure client-side hiding.
      expect(page, route).toMatch(/data-entry-tags="[^"]*\bchinese\b/);
      expect(page, route).toContain("data-filter-empty");
      expect(page, route).not.toMatch(/href="[^"]*[?&]tag=/);
    }
    // 61 untagged game channels: nothing to narrow down, no chips.
    expect(html("channel/games")).not.toContain("data-tag-chip");
  });

  test("kind overviews filter by tag too, and their view-all links carry the filter along", () => {
    for (const route of ["channel", "en/channel"]) {
      const page = html(route);
      expect(page, route).toContain('data-tag-chip="all"');
      expect(page, route).toContain('href="#tag=chinese"');
      expect(page, route).toContain("data-filter-empty");
      expect(page, route).toMatch(/<a href="[^"#]*\/channel\/games\/"[^>]*data-carry-filter/);
      expect(page, route).not.toMatch(/href="[^"]*[?&]tag=/);
    }
  });

  test("listing pages filter by detected language in the fragment, with no crawlable lang URL", () => {
    for (const prefix of ["", "en/"]) {
      for (const route of [`${prefix}channel`, `${prefix}channel/tech`]) {
        const page = html(route);
        expect(page, route).toContain("data-lang-filter");
        expect(page, route).toContain('data-lang-chip="all"');
        // The choice lives in the fragment, which is never crawled or built as a page.
        expect(page, route).toContain('href="#lang=zh"');
        expect(page, route).toContain('href="#lang=en"');
        // Cards carry the detected language, so the filter is pure client-side hiding.
        expect(page, route).toContain('data-entry-lang="zh"');
        expect(page, route).toContain('data-entry-lang="en"');
        expect(page, route).not.toMatch(/href="[^"]*[?&]lang=/);
      }
    }
    // Chips are named in the reader's own language.
    expect(html("channel")).toMatch(/data-lang-chip="en"[^>]*>\s*英语/);
    expect(html("en/channel")).toMatch(/data-lang-chip="zh"[^>]*>\s*Chinese/);
    // 61 game channels, none with a detected language: nothing to choose between, no chips.
    expect(html("channel/games")).not.toContain("data-lang-filter");
    // No page and no sitemap entry is generated for a language.
    expect(existsSync(path.join(client, "channel/lang"))).toBe(false);
    for (const file of allFiles(client).filter((name) => name.endsWith(".xml"))) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/[?&]lang=|\/lang\//);
    }
  });

  test("category listings paginate at 60 entries", () => {
    for (const prefix of ["", "en/"]) {
      const first = html(`${prefix}channel/games`);
      const second = html(`${prefix}channel/games/2`);
      expect(first).toContain(`href="/${prefix}detail/gamechan00/"`);
      expect(first).not.toContain(`href="/${prefix}detail/gamechan60/"`);
      expect(second).toContain(`href="/${prefix}detail/gamechan60/"`);
      expect(second).toContain(`href="/${prefix}channel/games/"`);
    }
    expect(existsSync(path.join(client, "channel/games/3"))).toBe(false);
    expect(existsSync(path.join(client, "channel/games/latest/2/index.html"))).toBe(true);
    const sitemap = readFileSync(path.join(client, "sitemap-channel-zh.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${siteUrl}/channel/games/2/</loc>`);
  });

  test("sitemap index lists sharded sitemaps with hreflang alternates", () => {
    const index = readFileSync(path.join(client, "sitemap-index.xml"), "utf8");
    for (const shard of ["pages", "channel-zh", "channel-zh-hant", "channel-en", "bot-en"]) {
      expect(index).toContain(`${siteUrl}/sitemap-${shard}.xml`);
    }
    const channelsZh = readFileSync(path.join(client, "sitemap-channel-zh.xml"), "utf8");
    expect(channelsZh).toContain(`<loc>${siteUrl}/detail/techdaily/</loc>`);
    expect(channelsZh).toContain(
      `<xhtml:link rel="alternate" hreflang="en" href="${siteUrl}/en/detail/techdaily/"/>`,
    );
    expect(channelsZh).not.toContain("/detail/devchat/");
    expect(channelsZh).toContain(
      `<xhtml:link rel="alternate" hreflang="zh-Hant" href="${siteUrl}/zh-hant/detail/techdaily/"/>`,
    );
    const channelsEn = readFileSync(path.join(client, "sitemap-channel-en.xml"), "utf8");
    expect(channelsEn).toContain(`<loc>${siteUrl}/en/detail/techdaily/</loc>`);
    const channelsHant = readFileSync(path.join(client, "sitemap-channel-zh-hant.xml"), "utf8");
    expect(channelsHant).toContain(`<loc>${siteUrl}/zh-hant/detail/techdaily/</loc>`);
  });

  test("guide articles render in both locales with dates, a table of contents and internal links", () => {
    for (const [route, heading, tocLabel, next] of [
      [
        "guides/find-telegram-channels",
        "怎么找 Telegram 频道，并判断是否值得订阅",
        "本文目录",
        "/channel/",
      ],
      [
        "en/guides/find-telegram-channels",
        "How to find Telegram channels worth following",
        "On this page",
        "/en/channel/",
      ],
    ] as const) {
      const page = html(route);
      expect(page, route).toMatch(new RegExp(`<h1[^>]*>\\s*${heading}`));
      expect(page, route).toContain(tocLabel);
      // Published and updated dates are machine-readable and differ, as the frontmatter says.
      expect(page, route).toContain('<time datetime="2026-09-15T00:00:00.000Z">');
      expect(page, route).toContain('<time datetime="2026-12-20T00:00:00.000Z">');
      // Every markdown h2 has an id and a matching entry in the table of contents.
      const ids = [...page.matchAll(/<h2 id="([^"]+)"/g)].map((match) => match[1] ?? "");
      expect(ids.length, route).toBeGreaterThanOrEqual(5);
      for (const id of ids) expect(page, `${route} → #${id}`).toContain(`href="#${id}"`);
      // The point of the section: links back into the directory.
      expect(page, route).toContain(`href="${next}"`);
      expect(page, route).toContain("data-guide-next");
    }
    // Inside the prose the zh copy links only zh pages; the language switch in the header is
    // the sole route across locales.
    const zh = html("guides/find-telegram-channels");
    const prose = zh.split('class="prose-tg')[1]?.split("</article>")[0] ?? "";
    expect(prose).toContain('href="/guides/channels-groups-bots/"');
    expect(prose).not.toContain('href="/en/');
    const en = html("en/guides/find-telegram-channels");
    const enProse = en.split('class="prose-tg')[1]?.split("</article>")[0] ?? "";
    expect(enProse).toContain('href="/en/guides/channels-groups-bots/"');
  });

  test("channel selection examples preserve sampled-data limits across three authored versions", () => {
    const slug = "find-telegram-channels";
    const sitemap = readFileSync(path.join(client, "sitemap-guides.xml"), "utf8");
    for (const [prefix, locale] of [
      ["", "zh"],
      ["zh-hant/", "zh-hant"],
      ["en/", "en"],
    ]) {
      const page = html(`${prefix}guides/${slug}/`);
      expect(page).toContain(`data-guide-locale="${locale}"`);
      expect(page).toContain("776.1%");
      for (const route of ["detail/telegramtips/", "detail/cocoon/", "channel/ai/", "rank/"]) {
        expect(page).toContain(`href="/${prefix}${route}"`);
      }
      expect(page).toContain('href="https://cocoon.org/"');
      expect(jsonLd(page)[0]).toMatchObject({
        datePublished: "2026-09-15T00:00:00.000Z",
        dateModified: "2026-12-20T00:00:00.000Z",
      });
      expect(sitemap).toContain(
        `<loc>${siteUrl}/${prefix}guides/${slug}/</loc><lastmod>2026-12-20T00:00:00.000Z</lastmod>`,
      );
      expect(
        html(`${prefix}guides/`).match(/data-guide-card="find-telegram-channels"/g),
      ).toHaveLength(1);
    }
    expect(html(`guides/${slug}/`)).toContain("不能记成零增长");
    expect(html(`zh-hant/guides/${slug}/`)).toContain("不能記成零成長");
    expect(html(`zh-hant/guides/${slug}/`)).toContain("回報失效");
    expect(html(`en/guides/${slug}/`)).toContain(
      "unavailable growth data, rather than zero growth",
    );
    expect(html(`en/guides/${slug}/`)).toContain("Another issue");
  });

  test("task links connect the home, directories and matching details to localized guides", () => {
    const links = (page: string, context: string) => {
      const block =
        page.match(
          new RegExp(`<nav[^>]*data-guide-links="${context}"[^>]*>[\\s\\S]*?</nav>`),
        )?.[0] ?? "";
      expect(block).toContain("data-pagefind-ignore");
      return [...block.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? "");
    };
    for (const prefix of ["", "zh-hant/", "en/"]) {
      const home = html(prefix);
      const homeLinks = links(home, "home");
      expect(homeLinks).toEqual([
        `/${prefix}guides/telegram-search-bots-review/`,
        `/${prefix}guides/telegram-scam-prevention/`,
        `/${prefix}rank/`,
        prefix === "en/"
          ? "/en/guides/find-telegram-channels/"
          : `/${prefix}help/telegram-chinese-language-pack/`,
      ]);
      expect(new Set(homeLinks).size).toBe(4);
      expect(home.indexOf('data-guide-links="home"')).toBeLessThan(
        home.indexOf("data-home-promos"),
      );
      expect(links(html(`${prefix}bot/`), "kind")).toEqual([
        `/${prefix}guides/telegram-search-bots-review/`,
        `/${prefix}guides/telegram-group-admin-bots/`,
      ]);
      expect(links(html(`${prefix}group/`), "kind")).toEqual([
        `/${prefix}guides/telegram-scam-prevention/`,
      ]);
      expect(links(html(`${prefix}channel/`), "kind")).toEqual([
        `/${prefix}guides/find-telegram-channels/`,
        `/${prefix}rank/`,
      ]);
      for (const [username, slug, category] of [
        ["kuai", "telegram-search-bots-review", "bot/search"],
        ["cherrystudioai", "telegram-scam-prevention", "group/ai"],
        ["missrose_bot", "telegram-group-admin-bots", "bot/group-admin"],
        ["telegramtips", "find-telegram-channels", "channel/news"],
      ]) {
        const page = html(`${prefix}detail/${username}/`);
        expect(links(page, "detail")).toEqual([`/${prefix}guides/${slug}/`]);
        expect(page).toContain(`href="/${prefix}${category}/"`);
      }
      expect(html(`${prefix}detail/gptbot/`)).not.toContain('data-guide-links="detail"');
      expect(html(`${prefix}detail/devchat/`)).not.toContain('data-guide-links="detail"');
      // Follow actual static anchors for two hops, rather than assuming that a sitemap is navigation.
      const localLinks = (page: string) =>
        [...page.matchAll(/href="(\/[^"?#]*)[^"]*"/g)].map((m) => m[1] ?? "");
      const direct = new Set(localLinks(home));
      const reachable = new Set(direct);
      for (const route of direct) {
        const file = path.join(client, route.replace(/^\//, ""), "index.html");
        if (existsSync(file))
          for (const target of localLinks(readFileSync(file, "utf8"))) reachable.add(target);
      }
      for (const target of [
        "guides/telegram-search-bots-review/",
        "guides/telegram-group-admin-bots/",
        "guides/find-telegram-channels/",
        "detail/kuai/",
        "detail/haisou/",
        "detail/nisou/",
        "detail/teletop123bot/",
        "detail/argo/",
        "detail/cliproxyapi/",
        "detail/openclaw_group/",
        "detail/cherrystudioai/",
      ])
        expect(reachable, prefix + target).toContain(`/${prefix}${target}`);
    }
    expect(html("zh-hant/")).not.toContain("挑選 AI 交流群組");
    const enHome =
      html("en/").match(/<nav[^>]*data-guide-links="home"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
    expect(enHome).not.toContain("/en/help/");
    expect(enHome).toContain("Find channels worth following");
  });

  test("the tab icon and the bookmark icon are both linked", () => {
    const page = html("");
    expect(page).toContain('<link rel="icon" href="/favicon.ico">');
    expect(page).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
    expect(page).toContain('<link rel="apple-touch-icon" href="/icons/icon-180.png">');
    expect(existsSync(path.join(client, "favicon.ico"))).toBe(true);
    expect(readFileSync(path.join(client, "favicon.svg"), "utf8")).toContain(
      "<title>TGsearch</title>",
    );
    expect(html("app")).toContain('<link rel="icon" href="/favicon.ico">');
  });

  test("AdSense verification remains while only reviewed content loads the network", () => {
    const adUrl =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1797920702200847";
    for (const prefix of ["", "en/", "zh-hant/"]) {
      for (const route of ["", "guides/find-telegram-channels", "guides/channels-groups-bots"]) {
        const page = html(prefix + route);
        expect(page).toContain(
          '<meta name="google-adsense-account" content="ca-pub-1797920702200847">',
        );
        expect(page.split(adUrl)).toHaveLength(2);
        expect(page).toContain("data-google-consent-bootstrap");
        expect(page).not.toMatch(/<script[^>]*src="https:\/\/pagead2\.googlesyndication\.com/);
        expect(page).not.toMatch(/<script[^>]*src="https:\/\/www\.googletagmanager\.com/);
      }
      for (const route of [
        "go",
        "random",
        "enroll",
        "advertise",
        "links",
        "about",
        "donate",
        "privacy-policy",
        "detail/techdaily",
        "tag/programming",
        "channel/games",
        "rank",
        "guides",
      ]) {
        const page = html(prefix + route);
        expect(page, prefix + route).not.toContain("adsbygoogle.js");
        expect(page).toContain(
          '<meta name="google-adsense-account" content="ca-pub-1797920702200847">',
        );
      }
    }
    expect(readFileSync(path.join(client, "404.html"), "utf8")).not.toContain("adsbygoogle.js");
    for (const prefix of ["", "en/"]) {
      expect(html(prefix + "app")).not.toContain("adsbygoogle.js");
    }
    for (const route of [
      "help/telegram-chinese-language-pack",
      "zh-hant/help/telegram-chinese-language-pack",
    ]) {
      expect(html(route)).toContain(adUrl);
    }
    expect(html("en/help/telegram-chinese-language-pack")).not.toContain("adsbygoogle.js");
  });

  test("ads.txt is a root static file so AdSense can crawl it", () => {
    expect(readFileSync(path.join(client, "ads.txt"), "utf8").replaceAll("\r\n", "\n")).toBe(
      "google.com, pub-1797920702200847, DIRECT, f08c47fec0942fa0\n",
    );
  });

  test("the social preview template identifies this deployment", () => {
    const template = readFileSync(path.join(webRoot, "../../scripts/og/og-default.html"), "utf8");
    expect(template).toContain("tgsearch.app");
    expect(template).toContain("@TGeverythingSearchBot");
    expect(template).not.toContain("tgbox.cc");
    expect(template).not.toContain("tgboxccbot");
    const image = readFileSync(path.join(client, "og-default.png"));
    expect(image.readUInt32BE(16)).toBe(1200);
    expect(image.readUInt32BE(20)).toBe(630);
  });

  test("the guides index lists every guide for its locale, newest first", () => {
    for (const route of ["guides", "en/guides"]) {
      const page = html(route);
      const slugs = [...page.matchAll(/data-guide-card="([^"]+)"/g)].map((match) => match[1] ?? "");
      expect(slugs, route).toEqual([
        "telegram-scam-prevention",
        "telegram-group-admin-bots",
        "telegram-search-bots-review",
        ...(route === "guides" ? ["telegram-chinese-language-pack"] : []),
        "listing-requirements",
        "find-telegram-channels",
        "channels-groups-bots",
        "grow-a-telegram-channel",
      ]);
      expect(types(page), route).toEqual(["ItemList", "BreadcrumbList"]);
    }
    expect(html("guides")).toContain("怎么找 Telegram 频道，并判断是否值得订阅");
    expect(html("en/guides")).toContain("How to find Telegram channels worth following");
    // Reachable from the footer of every page, and from the guides index breadcrumb.
    expect(html("")).toContain('href="/guides/"');
    expect(html("en/")).toContain('href="/en/guides/"');
  });

  test("guide articles emit Article, FAQPage and BreadcrumbList JSON-LD", () => {
    const page = html("en/guides/find-telegram-channels");
    expect(types(page)).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
    const [article, faq, breadcrumb] = jsonLd(page) as Record<string, unknown>[];
    expect(article).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "How to find Telegram channels worth following",
      url: `${siteUrl}/en/guides/find-telegram-channels/`,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${siteUrl}/en/guides/find-telegram-channels/`,
      },
      datePublished: "2026-09-15T00:00:00.000Z",
      dateModified: "2026-12-20T00:00:00.000Z",
      inLanguage: "en",
      author: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "TGsearch" },
      publisher: { "@type": "Organization", "@id": `${siteUrl}/#organization` },
    });
    expect(Array.isArray(faq?.mainEntity) && faq.mainEntity.length).toBeGreaterThanOrEqual(2);
    expect(breadcrumb?.itemListElement).toMatchObject([
      { position: 1, item: `${siteUrl}/en/` },
      { position: 2, item: `${siteUrl}/en/guides/` },
      { position: 3, name: "How to find Telegram channels worth following" },
    ]);
  });

  test("the search bot guide has three language versions with matching evidence and entry points", () => {
    const slug = "telegram-search-bots-review";
    for (const prefix of ["", "zh-hant/", "en/"]) {
      const route = `${prefix}guides/${slug}/`;
      const page = html(route);
      expect(page).toContain(`href="${siteUrl}/${route}"`);
      for (const value of ["41.11%", "25.81%", "9.00%", "28.00%", "31.40%"]) {
        expect(page, route).toContain(value);
      }
      for (const target of ["", "zh-hant/", "en/"]) {
        expect(page, route).toContain(`href="${siteUrl}/${target}guides/${slug}/"`);
      }
      for (const username of ["kuai", "haisou", "teletop123bot", "argo"]) {
        expect(page, route).toContain(`href="/${prefix}detail/${username}/"`);
      }
      expect(page, route).not.toMatch(/你搜|nisou|11\.00%/i);
      expect(html(`${prefix}bot/search/`)).toContain(`href="/${route}"`);
      expect(html(`${prefix}bot/search/latest/`)).not.toContain(`href="/${route}"`);
    }
    const hant = html(`zh-hant/guides/${slug}/`);
    expect(hant).toContain("十組關鍵字的整體搜尋準確度");
    expect(hant).toContain("先調整語言偏好設定");
    expect(hant).toContain("<code>Python 学习</code>");
    expect(hant).toContain('data-guide-locale="zh-hant"');
    expect(hant).not.toContain("十个搜索词的整体准确度");
    expect(html("zh-hant/guides/")).toContain("Telegram 搜尋機器人怎麼選？");
    expect(
      html("zh-hant/guides/").match(/data-guide-card="telegram-search-bots-review"/g),
    ).toHaveLength(1);
    const en = html(`en/guides/${slug}/`);
    expect(en).toContain("Which Telegram search bot should you use?");
    expect(en).toContain("Python 学习");
    expect(en).toContain("weather notifications");
    expect(en).not.toContain('href="/detail/');
    expect(types(en)).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
    const sitemap = readFileSync(path.join(client, "sitemap-google.xml"), "utf8");
    for (const prefix of ["", "zh-hant/", "en/"]) {
      expect(sitemap).toContain(`<loc>${siteUrl}/${prefix}guides/${slug}/</loc>`);
    }
  });

  test("a guide without an English translation omits unavailable language switches", () => {
    for (const prefix of ["", "zh-hant/"]) {
      const page = html(`${prefix}help/telegram-chinese-language-pack/`);
      expect(page).not.toContain('data-lang-switch="en"');
      expect(page).not.toContain('data-lang-suggest-bar="en"');
      expect(page).not.toContain('hreflang="en"');
    }
  });

  test("scam prevention guide uses the supplied translations and replaces former AI guide entries", () => {
    const slug = "telegram-scam-prevention";
    const removed = [
      "也欢迎大家在社区分享",
      "也歡迎大家在社群分享",
      "We also encourage community members",
    ];
    const sitemap = readFileSync(path.join(client, "sitemap-google.xml"), "utf8");
    for (const prefix of ["", "zh-hant/", "en/"]) {
      const page = html(`${prefix}guides/${slug}/`);
      expect(types(page)).toEqual(["Article", "BreadcrumbList"]);
      for (const text of removed) expect(page).not.toContain(text);
      expect(page).toContain('href="https://free.drweb.cn/bots/"');
      expect(page).toContain('href="https://telegram.org/tos/stars"');
      expect(page).toContain("/paysupport");
      expect(page).toContain("200 MB");
      expect(sitemap).toContain(`<loc>${siteUrl}/${prefix}guides/${slug}/</loc>`);
      for (const target of ["", "guides/", "group/", "group/ai/", "detail/cherrystudioai/"]) {
        expect(html(`${prefix}${target}`)).toContain(`href="/${prefix}guides/${slug}/"`);
      }
      expect(html(`${prefix}group/ai/latest/`)).not.toContain(`/guides/${slug}/`);
      for (const languagePrefix of ["", "zh-hant/", "en/"]) {
        expect(page).toContain(`href="${siteUrl}/${languagePrefix}guides/${slug}/"`);
      }
    }
  });

  test("the removed AI guide has no pages, links or sitemap entries", () => {
    const slug = "choose-ai-telegram-groups";
    for (const prefix of ["", "zh-hant/", "en/"]) {
      expect(existsSync(path.join(client, `${prefix}guides/${slug}/index.html`))).toBe(false);
      for (const route of ["", "guides/", "group/", "group/ai/", "detail/cherrystudioai/"]) {
        expect(html(`${prefix}${route}`)).not.toContain(slug);
      }
    }
    for (const file of readdirSync(client).filter(
      (name) => name.startsWith("sitemap") && name.endsWith(".xml"),
    )) {
      expect(readFileSync(path.join(client, file), "utf8")).not.toContain(slug);
    }
  });

  test("the moderation guide has native translations, internal bot links and an isolated category entry", () => {
    const slug = "telegram-group-admin-bots";
    const sitemap = readFileSync(path.join(client, "sitemap-google.xml"), "utf8");
    for (const prefix of ["", "zh-hant/", "en/"]) {
      const page = html(`${prefix}guides/${slug}/`);
      expect(types(page)).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
      for (const username of ["missrose_bot", "shieldy_bot"]) {
        expect(page).toContain(`href="/${prefix}detail/${username}/"`);
      }
      expect(page).not.toMatch(/href="https:\/\/t\.me\/(missrose_bot|shieldy_bot)/i);
      expect(page).toContain('href="https://missrose.org/docs/anti-spam/captchas/"');
      expect(page).toContain(`<link rel="canonical" href="${siteUrl}/${prefix}guides/${slug}/">`);
      for (const languagePrefix of ["", "zh-hant/", "en/"]) {
        expect(page).toContain(`href="${siteUrl}/${languagePrefix}guides/${slug}/"`);
      }
      expect(html(`${prefix}bot/group-admin/`)).toContain(`href="/${prefix}guides/${slug}/"`);
      expect(html(`${prefix}bot/group-admin/latest/`)).not.toContain(`/guides/${slug}/`);
      expect(html(`${prefix}bot/search/`)).not.toContain(`/guides/${slug}/`);
      expect(
        html(`${prefix}guides/`).match(/data-guide-card="telegram-group-admin-bots"/g),
      ).toHaveLength(1);
      expect(sitemap).toContain(`<loc>${siteUrl}/${prefix}guides/${slug}/</loc>`);
    }
    expect(html(`zh-hant/guides/${slug}/`)).toContain('data-guide-locale="zh-hant"');
    expect(html(`zh-hant/guides/${slug}/`)).toContain("以一般成員身分加入");
    expect(html(`en/guides/${slug}/`)).toContain("does not report live group tests");
    expect(html(`guides/${slug}/`)).toContain(
      "<strong>Rose 入门文档建议授予全部管理员权限</strong>",
    );
    expect(html(`zh-hant/guides/${slug}/`)).toContain(
      "<strong>Rose 入門文件建議開放所有管理員權限</strong>",
    );
  });

  test("each zh guide pairs with the en guide of the same slug through canonical and hreflang", () => {
    for (const slug of [
      "find-telegram-channels",
      "channels-groups-bots",
      "grow-a-telegram-channel",
      "listing-requirements",
    ]) {
      const zh = html(`guides/${slug}`);
      const en = html(`en/guides/${slug}`);
      expect(zh, slug).toContain(`<link rel="canonical" href="${siteUrl}/guides/${slug}/">`);
      expect(en, slug).toContain(`<link rel="canonical" href="${siteUrl}/en/guides/${slug}/">`);
      for (const page of [zh, en]) {
        expect(page, slug).toContain(
          `<link rel="alternate" hreflang="zh-CN" href="${siteUrl}/guides/${slug}/">`,
        );
        expect(page, slug).toContain(
          `<link rel="alternate" hreflang="en" href="${siteUrl}/en/guides/${slug}/">`,
        );
        expect(page, slug).toContain('<meta property="og:type" content="article">');
      }
    }
    for (const route of ["guides", "en/guides"]) {
      expect(html(route), route).toContain(
        `<link rel="alternate" hreflang="en" href="${siteUrl}/en/guides/">`,
      );
    }
  });

  test("Chinese language tutorial uses its help URL and exact SEO metadata", () => {
    const route = "help/telegram-chinese-language-pack";
    const page = html(route);
    expect(page).toContain(
      "<title>Telegram 中文设置教程：简体繁体语言包安装与汉化区别 | TGSearch</title>",
    );
    expect(page).toContain("Telegram 怎么设置中文？提供简体中文、繁体中文语言包安装地址");
    expect(page).toContain(`<link rel="canonical" href="${siteUrl}/${route}/">`);
    expect(page).toContain("Q7：简体中文和繁体中文可以随时切换吗？");
    expect(page).toContain("https://t.me/setlanguage/zh-hans");
    expect(page).toContain("https://t.me/setlanguage/zh-hant");
    expect(html("guides")).toContain(`href="/${route}/"`);
    expect(html(`zh-hant/${route}`)).toContain("語言包");
    expect(html("zh-hant/guides")).toContain(`href="/zh-hant/${route}/"`);
    expect(readFileSync(path.join(client, "sitemap-guides.xml"), "utf8")).toContain(
      `<loc>${siteUrl}/${route}/</loc>`,
    );
    expect(existsSync(path.join(client, "guides/telegram-chinese-language-pack/index.html"))).toBe(
      false,
    );
  });

  test("listing requirements replace the withdrawn guides in all three locales", () => {
    const guideSitemap = readFileSync(path.join(client, "sitemap-guides.xml"), "utf8");
    for (const [prefix, rejectHeading] of [
      ["", "哪些内容不收录"],
      ["en/", "Content we reject"],
      ["zh-hant/", "哪些內容不收錄"],
    ] as const) {
      const page = html(`${prefix}guides/listing-requirements`);
      expect(types(page)).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
      expect(page).toContain('<time datetime="2026-11-15T00:00:00.000Z">');
      expect(page).toContain('href="https://telegram.org/tos"');
      expect(page).toContain("/support");
      expect(page).toContain(rejectHeading);
      expect(html(`${prefix}enroll`)).toContain(`href="/${prefix}guides/listing-requirements/"`);
      for (const slug of ["read-telegram-directory-data", "check-telegram-bot-links"]) {
        expect(existsSync(path.join(client, prefix, "guides", slug, "index.html"))).toBe(false);
        expect(html(`${prefix}guides`)).not.toContain(slug);
        expect(guideSitemap).not.toContain(slug);
      }
    }
  });

  test("rewritten guides carry sources, current FAQs and localized submission links", () => {
    for (const prefix of ["", "en/", "zh-hant/"]) {
      for (const slug of ["grow-a-telegram-channel", "channels-groups-bots"]) {
        const page = html(`${prefix}guides/${slug}`);
        const [article, faq] = jsonLd(page) as Record<string, unknown>[];
        expect(article).toMatchObject({ dateModified: "2026-11-15T00:00:00.000Z" });
        expect(Array.isArray(faq?.mainEntity) && faq.mainEntity.length).toBe(3);
        expect(page).toContain(`href="/${prefix}enroll/"`);
        expect(page).toContain(`href="/${prefix}guides/listing-requirements/"`);
        expect(page).toContain(
          'href="https://telegram.org/blog/filters-anonymous-admins-comments#channel-comments"',
        );
        expect(page).not.toContain("tgboxccbot");
        expect(page).not.toContain("20%");
      }
      expect(html(`${prefix}guides/grow-a-telegram-channel`)).toContain(
        'href="https://telegram.org/faq_spam"',
      );
      expect(html(`${prefix}guides/channels-groups-bots`)).toContain(
        'href="https://core.telegram.org/bots/features#privacy-mode"',
      );
    }
  });

  test("the guides sitemap carries both locales with each guide's own lastmod", () => {
    expect(readFileSync(path.join(client, "sitemap-index.xml"), "utf8")).toContain(
      `${siteUrl}/sitemap-guides.xml`,
    );
    const sitemap = readFileSync(path.join(client, "sitemap-guides.xml"), "utf8");
    for (const prefix of ["", "en/"]) {
      expect(sitemap).toContain(`<loc>${siteUrl}/${prefix}guides/</loc>`);
      expect(sitemap).toContain(
        `<loc>${siteUrl}/${prefix}guides/channels-groups-bots/</loc><lastmod>2026-11-15T00:00:00.000Z</lastmod>`,
      );
      expect(sitemap).toContain(
        `<loc>${siteUrl}/${prefix}guides/find-telegram-channels/</loc><lastmod>2026-12-20T00:00:00.000Z</lastmod>`,
      );
      expect(sitemap).toContain(
        `<loc>${siteUrl}/${prefix}guides/listing-requirements/</loc><lastmod>2026-11-15T00:00:00.000Z</lastmod>`,
      );
    }
    expect(sitemap).toContain(
      `<xhtml:link rel="alternate" hreflang="en" href="${siteUrl}/en/guides/find-telegram-channels/"/>`,
    );
  });

  test("sitemaps omit unverified listing dates and retain source-backed dates", () => {
    for (const shard of ["pages"]) {
      expect(readFileSync(path.join(client, `sitemap-${shard}.xml`), "utf8")).not.toContain(
        "<lastmod>",
      );
    }
    const channels = readFileSync(path.join(client, "sitemap-channel-zh.xml"), "utf8");
    expect(channels.split(`<loc>${siteUrl}/channel/</loc>`)[1]?.split("</url>")[0]).not.toContain(
      "<lastmod>",
    );
    expect(channels).toContain(
      `<loc>${siteUrl}/detail/techdaily/</loc><lastmod>${techdailyUpdatedAt}</lastmod>`,
    );
    for (const shard of ["guides", "channel-zh", "google"]) {
      const xml = readFileSync(path.join(client, `sitemap-${shard}.xml`), "utf8");
      for (const [, value = ""] of xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) {
        expect(new Date(value).toISOString()).toBe(value);
      }
    }
    const google = readFileSync(path.join(client, "sitemap-google.xml"), "utf8");
    expect(google).toContain("<urlset");
    expect(google).not.toContain("<sitemapindex");
    expect(google).not.toContain("hreflang");
    expect(google).not.toContain("xmlns:xhtml");
    expect(google).not.toContain(`<lastmod>${fixtureNow.toISOString()}</lastmod>`);
  });

  test("tutorial alternates use the same existing language versions in HTML and XML", () => {
    const xml = readFileSync(path.join(client, "sitemap-guides.xml"), "utf8");
    for (const prefix of ["", "zh-hant/"]) {
      const route = prefix + "help/telegram-chinese-language-pack/";
      const page = html(route).split("</head>")[0] ?? "";
      expect(page).not.toContain('hreflang="en"');
      expect(page).toContain(
        `hreflang="zh-CN" href="${siteUrl}/help/telegram-chinese-language-pack/"`,
      );
      expect(page).toContain(
        `hreflang="zh-Hant" href="${siteUrl}/zh-hant/help/telegram-chinese-language-pack/"`,
      );
      expect(page).toContain(
        `hreflang="x-default" href="${siteUrl}/help/telegram-chinese-language-pack/"`,
      );
      const row = xml.split(`<loc>${siteUrl}/${route}</loc>`)[1]?.split("</url>")[0] ?? "";
      expect(row).not.toContain('hreflang="en"');
      expect(row).toContain('hreflang="zh-CN"');
      expect(row).toContain('hreflang="zh-Hant"');
    }
    expect(html("en/help/telegram-chinese-language-pack")).toContain('content="noindex"');
  });

  test("thin category listings stay crawlable but are kept out of the index and the sitemap", () => {
    // "games" has 61 channels, "tech" only 2 and "news" only 1.
    expect(html("channel/games")).not.toContain('<meta name="robots"');
    for (const route of ["channel/tech", "en/channel/tech", "channel/news"]) {
      expect(html(route), route).toContain('<meta name="robots" content="noindex, follow">');
    }
    const sitemap = readFileSync(path.join(client, "sitemap-channel-zh.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${siteUrl}/channel/games/</loc>`);
    expect(sitemap).not.toContain("/channel/tech/");
    expect(sitemap).not.toContain("/channel/news/");
    // The pages keep their place in the site's own navigation.
    expect(html("channel")).toContain('href="/channel/tech/"');
    expect(html("channel/games")).toContain('href="/channel/tech/"');
  });

  test("home, kind indexes, rankings and detail pages are indexed whatever their size", () => {
    for (const route of ["", "en/", "channel", "group", "bot", "rank", "detail/movieshare"]) {
      expect(html(route), route).not.toContain('<meta name="robots"');
    }
    const sitemap = readFileSync(path.join(client, "sitemap-bot-zh.xml"), "utf8");
    // Both bot categories hold a single entry, yet the kind index and the detail pages stay listed.
    expect(sitemap).toContain(`<loc>${siteUrl}/bot/</loc>`);
    expect(sitemap).toContain(`<loc>${siteUrl}/detail/helperbot/</loc>`);
    expect(sitemap).not.toContain("/bot/tools/");
  });

  test("paginated listings canonicalise to themselves so page 2 isn't folded into page 1", () => {
    for (const prefix of ["", "en/"]) {
      expect(html(`${prefix}channel/games`)).toContain(
        `<link rel="canonical" href="${siteUrl}/${prefix}channel/games/">`,
      );
      expect(html(`${prefix}channel/games/2`)).toContain(
        `<link rel="canonical" href="${siteUrl}/${prefix}channel/games/2/">`,
      );
    }
  });

  test("the Telegram Mini App ships four prerendered pages per locale, each one an island shell", () => {
    for (const prefix of ["", "en/"]) {
      for (const screen of ["app", "app/submit", "app/me", "app/promote"]) {
        const route = `${prefix}${screen}`;
        expect(existsSync(path.join(client, route, "index.html")), route).toBe(true);
        // One island, no SPA fallback and no hash routing: Telegram owns the URL fragment.
        const page = html(route);
        expect(page.match(/<astro-island/g)?.length, route).toBe(1);
        expect(page, route).toMatch(/component-url="[^"]*root\.[^"]*\.js"/);
      }
    }
  });

  test("app pages are noindex and absent from every sitemap", () => {
    for (const prefix of ["", "en/"]) {
      for (const screen of ["app", "app/submit", "app/me", "app/promote"]) {
        const route = `${prefix}${screen}`;
        expect(html(route), route).toContain('<meta name="robots" content="noindex, follow">');
        // noindex pages advertise neither a canonical nor hreflang alternates.
        expect(html(route), route).not.toContain('<link rel="canonical"');
      }
    }
    for (const file of allFiles(client).filter((name) => name.endsWith(".xml"))) {
      expect(readFileSync(file, "utf8"), file).not.toContain("/app/");
    }
    const robots = readFileSync(path.join(client, "robots.txt"), "utf8");
    expect(robots).toContain("Disallow: /app/");
    expect(robots).toContain("Disallow: /en/app/");
  });

  test("Google is asked to index only core pages, without changing other engines", () => {
    const robots = readFileSync(path.join(client, "robots.txt"), "utf8");
    expect(robots).not.toContain("Sitemap:");
    for (const rule of [
      "Disallow: /api/",
      "Disallow: /data/",
      "Disallow: /go/",
      "Disallow: /en/go/",
      "Disallow: /r/",
      "Disallow: /app/",
      "Disallow: /en/app/",
    ]) {
      expect(robots).toContain(rule);
    }

    const google = readFileSync(path.join(client, "sitemap-google.xml"), "utf8");
    expect(google).toContain("<urlset");
    expect(google).not.toContain("<sitemapindex");
    const fullIndex = readFileSync(path.join(client, "sitemap-index.xml"), "utf8");
    expect(fullIndex).not.toContain("sitemap-core");
    expect(fullIndex).toContain(`${siteUrl}/sitemap-channel-zh.xml`);

    for (const route of [
      "/",
      "/en/",
      "/zh-hant/",
      "/about/",
      "/en/about/",
      "/zh-hant/about/",
      "/rank/",
      "/tags/",
      "/tag/programming/",
      "/donate/",
      "/en/donate/",
      "/zh-hant/donate/",
      "/privacy-policy/",
      "/en/privacy-policy/",
      "/zh-hant/privacy-policy/",
    ]) {
      expect(google).toContain(`<loc>${siteUrl}${route}</loc>`);
    }
    for (const excluded of ["/enroll/", "/advertise/", "/links/", "/random/", "/tag/movies/"]) {
      expect(google).not.toContain(excluded);
    }

    const guides = readFileSync(path.join(client, "sitemap-guides.xml"), "utf8");
    expect(guides).toContain(`<loc>${siteUrl}/help/telegram-chinese-language-pack/</loc>`);
    expect(guides).toContain(`<loc>${siteUrl}/zh-hant/help/telegram-chinese-language-pack/</loc>`);
    expect(guides).not.toContain(`<loc>${siteUrl}/en/help/telegram-chinese-language-pack/</loc>`);

    expect(google).toContain(`<loc>${siteUrl}/channel/</loc>`);
    expect(google).toContain(`<loc>${siteUrl}/channel/games/</loc>`);
    expect(google).toContain(`<loc>${siteUrl}/channel/games/2/</loc>`);
    expect(google).not.toContain("/latest/");
    expect(google).not.toContain("/channel/tech/");
    expect(google).not.toContain("/detail/");
    expect(readFileSync(path.join(client, "sitemap-channel-zh.xml"), "utf8")).toContain(
      `<loc>${siteUrl}/detail/techdaily/</loc>`,
    );

    for (const prefix of ["", "en/", "zh-hant/"]) {
      for (const route of ["enroll", "advertise", "links", "random"]) {
        const page = html(`${prefix}${route}`);
        expect(page, `${prefix}${route}`).toContain(
          '<meta name="googlebot" content="noindex, follow">',
        );
        expect(page, `${prefix}${route}`).not.toContain('<meta name="robots"');
        expect(page, `${prefix}${route}`).toContain('<link rel="canonical"');
      }
      for (const route of ["about", "donate", "privacy-policy"]) {
        const page = html(`${prefix}${route}`);
        expect(page, `${prefix}${route}`).not.toContain('name="googlebot"');
        expect(page, `${prefix}${route}`).not.toContain('<meta name="robots"');
        expect(page, `${prefix}${route}`).toContain('<link rel="canonical"');
      }
      const detail = html(`${prefix}detail/techdaily`);
      expect(detail, `${prefix}detail/techdaily`).toContain(
        '<meta name="googlebot" content="noindex, follow">',
      );
      expect(detail, `${prefix}detail/techdaily`).not.toContain('<meta name="robots"');
      expect(detail, `${prefix}detail/techdaily`).toContain('<link rel="canonical"');
    }

    expect(html("")).not.toContain('name="googlebot"');
    expect(html("")).not.toContain('<meta name="robots"');
    for (const route of ["channel", "channel/games", "rank", "tag/programming", "guides"]) {
      expect(html(route), route).not.toContain('name="googlebot"');
      expect(html(route), route).not.toContain('<meta name="robots"');
    }
    for (const route of ["channel/tech", "tag/movies", "channel/games/latest"]) {
      expect(html(route), route).toContain('<meta name="robots" content="noindex, follow">');
      expect(html(route), route).not.toContain('name="googlebot"');
    }
  });

  test("the app reads entries, taxonomy and products as static files, not from the Worker", () => {
    const read = (name: string): unknown =>
      JSON.parse(readFileSync(path.join(client, "data", name), "utf8"));
    // The promoted entry leads the browse list, tagged, exactly as it leads the site's own
    // listings; the paid banners ride along so the app shows the site's ads too.
    expect(read("app-browse.json")).toMatchObject({
      entries: expect.arrayContaining([expect.anything()]),
      banners: [{ id: paidPromo.id }],
      announcements: [],
    });
    const browse = read("app-browse.json") as { entries: unknown[] };
    expect(browse.entries[0]).toMatchObject({ username: "aiwatch", kind: "channel", promo: "pin" });
    expect(browse.entries[0]).toMatchObject({ id: expect.any(Number) });
    const taxonomy = read("app-taxonomy.json");
    expect(taxonomy).toMatchObject({
      categories: expect.arrayContaining([
        expect.objectContaining({ slug: "tech", kind: "channel", id: expect.any(Number) }),
      ]),
    });
    // Submissions post category and tag ids, so the static taxonomy has to carry them.
    expect(taxonomy).toMatchObject({
      tags: expect.arrayContaining([
        expect.objectContaining({ slug: "programming", id: expect.any(Number) }),
      ]),
    });
    // The price list is public — the bot quotes the same products in chat — so it ships static too,
    // together with the methods a buyer can pay with: a price with no button behind it is the bug
    // this shape exists to prevent.
    expect(read("app-products.json")).toMatchObject({
      // Cheapest tier first, as the admin sorts them.
      products: [
        {
          id: 5,
          kind: "highlight",
          days: 7,
          priceStars: expect.any(Number),
          priceUsdt: expect.any(String),
        },
        { id: 6, kind: "highlight", days: 30 },
        { id: 7, kind: "category_pin", days: 7 },
        { id: 8, kind: "category_pin", days: 30 },
        { id: 1, kind: "pin", days: 7 },
        { id: 2, kind: "pin", days: 30 },
        { id: 3, kind: "banner", days: 7 },
        { id: 4, kind: "banner", days: 30 },
        { id: 9, kind: "announcement", days: 7 },
        { id: 10, kind: "announcement", days: 30 },
      ],
      payments: { stars: expect.any(Boolean), usdt: expect.any(Boolean) },
    });
  });
});

test("built detail and exports retain opt-in bot start payload on actual launch surfaces", () => {
  for (const prefix of ["", "en/", "zh-hant/"]) {
    const page = html(`${prefix}detail/gptbot`);
    expect(page).toContain('href="https://t.me/gptbot?start=botlist"');
    expect(page).toContain('href="tg://resolve?domain=gptbot&amp;start=botlist"');
    expect(page).toContain("u=gptbot&amp;kind=bot&amp;start=botlist");
    expect(page).toContain('data-pagefind-meta="startPayload:botlist"');
  }
  for (const file of ["entries.json", "app-browse.json"]) {
    const data = JSON.parse(readFileSync(path.join(client, "data", file), "utf8"));
    expect(
      data.entries.find((entry: { username: string }) => entry.username === "gptbot").startPayload,
    ).toBe("botlist");
  }
});

describe("AI group category HTML", () => {
  for (const [prefix, title, missingCount] of [
    ["", "AI 交流群组", "成员数未获取"],
    ["en/", "AI Telegram Groups", "Member count unavailable"],
    ["zh-hant/", "AI 討論群組", "尚未取得成員人數"],
  ]) {
    test(`localized facts, metadata and links for ${prefix || "zh"}`, () => {
      const page = html(`${prefix}group/ai`);
      expect(page).toContain(title);
      expect(page).toContain(`rel="canonical" href="${siteUrl}/${prefix}group/ai/"`);
      expect(page).toContain(`hreflang="en" href="${siteUrl}/en/group/ai/"`);
      expect(page).toContain("data-ai-introduction");
      expect(page).toContain("Discuss language models.");
      expect(page).toContain("@ai_group_zero");
      expect(page).toContain(missingCount);
      expect(page).toContain(prefix === "en/" ? "0 members" : prefix ? "0 位成員" : "0 名成员");
      expect(page).toContain(`href="/${prefix}tag/chatgpt/"`);
      expect(page).toContain(`href="/${prefix}channel/ai/"`);
      expect(page).toContain(`href="/${prefix}bot/ai/"`);
      expect(types(page)).toContain("ItemList");
      const ordered = [...page.matchAll(/data-entry-card="([^"]+)"/g)].map((match) => match[1]);
      expect(ordered).toEqual([
        "ai_group_en",
        "cliproxyapi",
        "openclaw_group",
        "cherrystudioai",
        "ai_group_zero",
        "ai_group_missing",
      ]);
      const latest = html(`${prefix}group/ai/latest`);
      expect(latest).toContain('content="noindex, follow"');
      expect([...latest.matchAll(/data-entry-card="([^"]+)"/g)].map((match) => match[1])).toEqual([
        "ai_group_missing",
        "ai_group_zero",
        "ai_group_en",
        "cherrystudioai",
        "openclaw_group",
        "cliproxyapi",
      ]);
      expect(html(`${prefix}group/tech`)).not.toContain("data-detailed");
      expect(html(`${prefix}rank`)).not.toContain("data-ai-introduction");
    });
  }
});

describe("ranking transparency HTML", () => {
  for (const [prefix, label, method] of [
    ["", "快照生成时间", "统计口径与排序规则"],
    ["en/", "Snapshot generated", "How the rankings are calculated"],
    ["zh-hant/", "快照產生時間", "資料如何計算與排序"],
  ]) {
    test(`server-rendered rules, timestamp and defaults for ${prefix || "zh"}`, () => {
      const page = html(`${prefix}rank`);
      expect(page).toContain(label);
      expect(page).toContain(`<time datetime="${fixtureNow.toISOString()}" data-rank-timestamp`);
      expect(page).toContain("UTC+08:00");
      expect(page).toMatch(new RegExp(`<summary[^>]*>${method}</summary>`));
      expect(page).not.toContain("{week}");
      expect(page).not.toContain("{month}");
      expect(page).toContain('data-default-rank="weekly"');
      expect(page).toMatch(/data-rank-panel="weekly"[^>]*data-active/);
      for (const kind of ["channel", "group", "bot"]) {
        expect(page).toContain(`href="/${prefix}${kind}/"`);
      }
      expect(page).toContain("data-rank-coverage");
      expect(page).not.toContain("每周更新");
      expect(page).not.toContain("updated weekly");
      const examples = page.split("data-rank-examples")[1]?.split("</section>")[0] ?? "";
      expect(examples.match(/data-growth-example=/g)).toHaveLength(2);
      expect(
        [...examples.matchAll(/data-baseline-count="(\d+)"/g)].map((match) => Number(match[1])),
      ).toEqual([2900, 2000]);
      expect(
        [...examples.matchAll(/data-current-count="(\d+)"/g)].map((match) => Number(match[1])),
      ).toEqual([3000, 3000]);
      expect(examples).toContain("3,000 − 2,900 = +100 (+3.4%)");
      expect(examples).toContain("3,000 − 2,000 = +1,000 (+50%)");
      expect(examples).toContain(`href="/${prefix}detail/devnotes/#detail-trend-title"`);
      expect(examples).toContain('datetime="2026-08-25T00:00:00.000Z"');
      expect(examples).toContain('datetime="2026-07-28T00:00:00.000Z"');
      expect(examples).toContain("data-earlier-baseline");
      expect(examples).not.toContain("NaN");
      expect(examples).not.toContain("Infinity");
      expect(examples).toContain(
        prefix === "en/" ? "Subscribers" : prefix ? "訂閱人數" : "订阅人数",
      );
      if (prefix === "zh-hant/") {
        expect(examples).toContain("這次成長怎麼算");
        expect(examples).toContain("查看歷史取樣");
        expect(page).toContain("週成長");
        expect(page).not.toContain("周漲粉");
      }
    });
  }
});
