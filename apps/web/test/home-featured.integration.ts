import { env } from "cloudflare:workers";
import {
  defaultFeaturedConfig,
  type FeaturedPayload,
  HOME_FEATURED_KEY,
  HOME_FEATURED_MAX_BYTES,
} from "@tgbox/shared";
import { beforeEach, expect, test, vi } from "vitest";
import { probeFeaturedBuild } from "../../../scripts/lib/featured-probe.ts";
import { type FeaturedHomeRuntime, serveFeaturedHome } from "../src/lib/home-featured.ts";

function payload(): FeaturedPayload {
  const now = Date.now();
  const card = (title: string) => ({
    username: "test_bot",
    kind: "bot" as const,
    title,
    category: "tools",
    categoryName: "Tools & 工具",
    avatar: "https://media.example/avatars/test_bot.jpg?v=1&size=40",
    verified: true,
  });
  return {
    schemaVersion: 1,
    configVersion: 1,
    configRevision: 3,
    generation: 4,
    enabled: true,
    deploymentId: "test-build",
    authorityCheckedAt: now,
    generatedAt: now,
    validUntil: now + 900_000,
    nextRotationAt: now + 86_400_000,
    display: structuredClone(defaultFeaturedConfig.display),
    locales: {
      zh: [card("简体资源")],
      "zh-hant": [card("繁體資源")],
      en: [card("English resource")],
    },
  };
}
function runtime() {
  const get = vi.fn<NonNullable<FeaturedHomeRuntime["PUBLIC_CACHE"]>["get"]>((key, options) =>
    env.PUBLIC_CACHE.get(key, options),
  );
  const assets: FeaturedHomeRuntime["ASSETS"] = env.ASSETS;
  const context = {
    ASSETS: assets,
    PUBLIC_CACHE: { get },
    R2_PUBLIC_URL: "https://media.example",
  };
  Object.defineProperties(context, {
    DB: {
      get() {
        throw new Error("Home must not query D1");
      },
    },
    ANALYTICS_DB: {
      get() {
        throw new Error("Home must not query analytics D1");
      },
    },
  });
  return context;
}
beforeEach(async () => {
  await env.PUBLIC_CACHE.delete(HOME_FEATURED_KEY);
});
async function put(value: string) {
  await env.PUBLIC_CACHE.put(HOME_FEATURED_KEY, value);
}

test.each([
  ["/", "zh", "精选资源", "/detail/test_bot/"],
  ["/zh-hant/", "zh-hant", "精選資源", "/zh-hant/detail/test_bot/"],
  ["/en/", "en", "Featured Resources", "/en/detail/test_bot/"],
] as const)(
  "native HTMLRewriter injects %s with one KV read and preserves the rest of the static document",
  async (path, locale, title, href) => {
    await put(JSON.stringify(payload()));
    const request = new Request(`https://site.example${path}`);
    const original = await (await env.ASSETS.fetch(request)).text();
    const context = runtime();
    const response = await serveFeaturedHome(request, context, locale);
    const html = await response.text();
    expect(context.PUBLIC_CACHE.get).toHaveBeenCalledExactlyOnceWith(HOME_FEATURED_KEY, {
      type: "stream",
      cacheTtl: 60,
    });
    expect(html).toContain(title);
    expect(html).toContain(`href="${href}"`);
    expect(html).toContain('data-featured-valid-until="');
    expect(html.match(/<section\b[^>]*>/)?.[0]).not.toMatch(/\shidden(?:[ >]|=)/);
    expect(html.split("<section")[0]).toBe(original.split("<section")[0]);
    expect(html.split("</section>")[1]).toBe(original.split("</section>")[1]);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("etag")).toBe(false);
    if (locale === "zh-hant") {
      expect(html).toContain("機器人");
      expect(html).toContain("已認證");
    }
  },
);
test("escapes names, category labels and avatar attributes rather than accepting arbitrary HTML", async () => {
  const p = payload();
  const card = p.locales.zh[0];
  if (!card) throw new Error("Missing card");
  card.title = '<script>alert("x")</script> & name';
  card.categoryName = '<img src=x onerror="bad">';
  await put(JSON.stringify(p));
  const html = await (
    await serveFeaturedHome(new Request("https://site.example/"), runtime(), "zh")
  ).text();
  expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; name");
  expect(html).toContain("&lt;img src=x onerror=&quot;bad&quot;&gt;");
  expect(html).toContain("?v=1&amp;size=40");
  expect(html).not.toContain('<script>alert("x")');
  expect(html).not.toContain("<img src=x");
});
const faults: Array<[string, (p: FeaturedPayload) => string | null]> = [
  ["missing", () => null],
  ["empty locale", (p) => JSON.stringify({ ...p, locales: { ...p.locales, zh: [] } })],
  ["invalid JSON", () => "{"],
  ["schema", (p) => JSON.stringify({ ...p, schemaVersion: 2 })],
  ["configuration version", (p) => JSON.stringify({ ...p, configVersion: 2 })],
  ["wrong build", (p) => JSON.stringify({ ...p, deploymentId: "another-build" })],
  [
    "disabled",
    (p) => JSON.stringify({ ...p, enabled: false, locales: { zh: [], "zh-hant": [], en: [] } }),
  ],
  [
    "expired",
    (p) =>
      JSON.stringify({
        ...p,
        authorityCheckedAt: p.generatedAt - 900_000,
        generatedAt: p.generatedAt - 900_000,
        validUntil: p.generatedAt,
      }),
  ],
  ["future", (p) => JSON.stringify({ ...p, authorityCheckedAt: p.generatedAt + 1000 })],
  ["oversized", () => " ".repeat(HOME_FEATURED_MAX_BYTES + 1)],
  ["incomplete languages", (p) => JSON.stringify({ ...p, locales: { zh: p.locales.zh } })],
  [
    "malicious URL",
    (p) =>
      JSON.stringify({
        ...p,
        locales: {
          ...p.locales,
          zh: p.locales.zh.map((c) => ({ ...c, avatar: "javascript:alert(1)" })),
        },
      }),
  ],
  [
    "foreign media",
    (p) =>
      JSON.stringify({
        ...p,
        locales: {
          ...p.locales,
          zh: p.locales.zh.map((c) => ({ ...c, avatar: "https://evil.example/avatars/a.jpg" })),
        },
      }),
  ],
  [
    "path injection",
    (p) =>
      JSON.stringify({
        ...p,
        locales: { ...p.locales, zh: p.locales.zh.map((c) => ({ ...c, username: "../bad" })) },
      }),
  ],
];

test.each(
  faults.filter(([name]) => ["missing", "disabled", "expired", "wrong build"].includes(name)),
)("deployment proof accepts native rewritten hidden homes with %s data", async (_name, make) => {
  const raw = make(payload());
  if (raw !== null) await put(raw);
  const context = runtime();
  const homes: string[] = [];
  await probeFeaturedBuild(
    { siteOrigin: "https://site.example", deployment: { id: "test-build" } },
    async (input, init) => {
      const request = new Request(input, init);
      const pathname = new URL(request.url).pathname;
      const locale = pathname === "/en/" ? "en" : pathname === "/zh-hant/" ? "zh-hant" : "zh";
      const response = await serveFeaturedHome(request, context, locale);
      const html = await response.text();
      homes.push(html);
      return new Response(html, response);
    },
  );
  expect(homes).toHaveLength(3);
  for (const html of homes) {
    expect(html).toMatch(/<section\b[^>]*\shidden(?:[ >]|=)[^>]*>\s*<\/section>/);
    expect(html).not.toContain("featured-card");
  }
  expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(3);
});
test.each(faults)(
  "%s hides the module and never restores a stale fallback",
  async (_name, make) => {
    const raw = make(payload());
    if (raw !== null) await put(raw);
    const original = await (await env.ASSETS.fetch(new Request("https://site.example/"))).text();
    const stale = original.replace(
      "</section>",
      '<a href="/detail/stale/">Stale fallback</a></section>',
    );
    const context = {
      ...runtime(),
      ASSETS: {
        async fetch() {
          return new Response(stale, { headers: { "content-type": "text/html" } });
        },
      },
    };
    const html = await (
      await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
    ).text();
    expect(html).toContain('data-featured-build="test-build"');
    expect(html).toMatch(/<section\b[^>]*\shidden(?:[ >]|=)[^>]*><\/section>/);
    expect(html).not.toContain("Stale fallback");
    expect(html).toContain("Original hero");
    expect(html).toContain("Original promotions");
    expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(1);
  },
);
test("KV errors and a stalled lookup keep other home content available", async () => {
  for (const get of [
    async () => {
      throw new Error("private details");
    },
    () => new Promise<ReadableStream<Uint8Array> | null>(() => undefined),
  ]) {
    const context = { ...runtime(), PUBLIC_CACHE: { get } };
    const html = await (
      await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
    ).text();
    expect(html).toContain("Original promotions");
    expect(html).toContain('data-featured-build="test-build"');
    expect(html).toMatch(/<section\b[^>]*\shidden(?:[ >]|=)[^>]*><\/section>/);
  }
}, 5000);
test("bounded stream reads cancel oversized or stalled bodies", async () => {
  for (const oversize of [true, false]) {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        if (oversize) controller.enqueue(new Uint8Array(HOME_FEATURED_MAX_BYTES + 1));
      },
      cancel() {
        cancelled = true;
      },
    });
    const context = {
      ...runtime(),
      PUBLIC_CACHE: {
        async get() {
          return stream;
        },
      },
    };
    const html = await (
      await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
    ).text();
    expect(html).toContain('data-featured-build="test-build"');
    expect(html).toMatch(/<section\b[^>]*\shidden(?:[ >]|=)[^>]*><\/section>/);
    expect(cancelled).toBe(true);
  }
}, 5000);

test.each(["PUBLIC_CACHE", "R2_PUBLIC_URL"] as const)(
  "missing %s preserves hidden build proof and clears stale fallback without reading KV",
  async (binding) => {
    const original = await (await env.ASSETS.fetch(new Request("https://site.example/"))).text();
    const context = runtime();
    const html = await (
      await serveFeaturedHome(
        new Request("https://site.example/"),
        {
          ...context,
          [binding]: undefined,
          ASSETS: {
            async fetch() {
              return new Response(original.replace("</section>", "Stale fallback</section>"), {
                headers: { "content-type": "text/html" },
              });
            },
          },
        },
        "zh",
      )
    ).text();
    expect(html).toContain('data-featured-build="test-build"');
    expect(html).toMatch(/<section\b[^>]*\shidden(?:[ >]|=)[^>]*><\/section>/);
    expect(html).not.toContain("Stale fallback");
    expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  },
);
test("HEAD bypasses KV; conditionals/ranges/compression are removed only for the upstream home read", async () => {
  let seen: Request | undefined;
  const context = {
    ...runtime(),
    ASSETS: {
      async fetch(r: Request) {
        seen = r;
        return env.ASSETS.fetch(r);
      },
    },
  };
  const response = await serveFeaturedHome(
    new Request("https://site.example/?x=1", {
      method: "HEAD",
      headers: { "if-none-match": '"old"', range: "bytes=0-10", "accept-encoding": "gzip" },
    }),
    context,
    "zh",
  );
  expect(await response.text()).toBe("");
  expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  expect(seen?.headers.get("if-none-match")).toBeNull();
  expect(seen?.headers.get("range")).toBeNull();
  expect(seen?.headers.get("accept-encoding")).toBe("identity");
  expect(seen?.url).toContain("?x=1");
  expect(response.headers.get("cache-control")).toBe("no-store");
});
test.each(["/en", "/zh-hant", "/index.html", "/en/index.html"])(
  "native Static Assets canonicalizes %s with no recommendation read",
  async (path) => {
    const context = runtime();
    const response = await env.ASSETS.fetch(
      new Request(`https://site.example${path}?x=1`, { redirect: "manual" }),
    );
    expect([301, 307, 308]).toContain(response.status);
    expect(new URL(response.headers.get("location") ?? "", "https://site.example").search).toBe(
      "?x=1",
    );
    const target = path === "/zh-hant" ? "/zh-hant/" : path.startsWith("/en") ? "/en/" : "/";
    expect(new URL(response.headers.get("location") ?? "", "https://site.example").pathname).toBe(
      target,
    );
    expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  },
);
test("other routes, methods and non-HTML responses never invoke recommendation rendering", async () => {
  const context = runtime();
  await serveFeaturedHome(new Request("https://site.example/app.css"), context, "zh");
  expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  const post = await serveFeaturedHome(
    new Request("https://site.example/", { method: "POST" }),
    context,
    "zh",
  );
  expect(post.status).toBe(405);
  expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  for (const status of [302, 304, 404]) {
    const response = await serveFeaturedHome(
      new Request("https://site.example/"),
      {
        ...context,
        ASSETS: {
          async fetch() {
            return new Response(null, { status });
          },
        },
      },
      "zh",
    );
    expect(response.status).toBe(status);
    expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  }
});
test("missing build identities and unrelated HTML elements do not read KV", async () => {
  const original = await (await env.ASSETS.fetch(new Request("https://site.example/"))).text();
  for (const html of [
    original.replace('data-featured-build="test-build"', 'data-featured-build=""'),
    "<div data-home-featured>Unrelated container</div>",
  ]) {
    const context = {
      ...runtime(),
      ASSETS: {
        async fetch() {
          return new Response(html, { headers: { "content-type": "text/html" } });
        },
      },
    };
    await (await serveFeaturedHome(new Request("https://site.example/"), context, "zh")).text();
    expect(context.PUBLIC_CACHE.get).not.toHaveBeenCalled();
  }
});

test.each(["zh", "zh-hant", "en"] as const)(
  "rollover serves only emitted %s detail routes with one KV read",
  async (locale) => {
    const p = payload();
    p.deploymentId = "previous-build";
    await put(JSON.stringify(p));
    const context = runtime();
    const original = context.ASSETS;
    context.ASSETS = {
      fetch: async (request) => {
        const response = await original.fetch(request);
        return new Response(
          (await response.text()).replace(
            "data-home-featured",
            'data-home-featured data-featured-pages="test_bot"',
          ),
          response,
        );
      },
    };
    const route = locale === "zh" ? "/" : `/${locale}/`;
    const response = await serveFeaturedHome(
      new Request(`https://site.example${route}`),
      context,
      locale,
    );
    const html = await response.text();
    expect(html).toContain('class="featured-card"');
    expect(html).toContain(`${route}detail/test_bot/`);
    expect(html).not.toContain("data-featured-pages");
    expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(1);
  },
);

test("rollover never links a resource missing from the serving static build", async () => {
  const p = payload();
  p.deploymentId = "previous-build";
  await put(JSON.stringify(p));
  const context = runtime();
  const original = context.ASSETS;
  context.ASSETS = {
    fetch: async (request) =>
      new Response(
        (await (await original.fetch(request)).text()).replace(
          "data-home-featured",
          'data-home-featured data-featured-pages="other_bot"',
        ),
        { headers: { "content-type": "text/html" } },
      ),
  };
  const html = await (
    await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
  ).text();
  expect(html).not.toContain('class="featured-card"');
  expect(html).not.toContain("data-featured-pages");
  expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(1);
});

test.each(["expired", "disabled", "malformed static proof"])(
  "rollover still hides %s data",
  async (fault) => {
    const p = payload();
    p.deploymentId = "previous-build";
    if (fault === "expired") {
      p.authorityCheckedAt -= 900001;
      p.generatedAt -= 900001;
      p.validUntil -= 900001;
    }
    if (fault === "disabled") {
      p.enabled = false;
      p.locales = { zh: [], "zh-hant": [], en: [] };
    }
    await put(JSON.stringify(p));
    const context = runtime();
    const original = context.ASSETS;
    const names = fault === "malformed static proof" ? "test_bot,<unsafe>" : "test_bot";
    context.ASSETS = {
      fetch: async (request) =>
        new Response(
          (await (await original.fetch(request)).text()).replace(
            "data-home-featured",
            `data-home-featured data-featured-pages="${names}"`,
          ),
          { headers: { "content-type": "text/html" } },
        ),
    };
    const html = await (
      await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
    ).text();
    expect(html).not.toContain('class="featured-card"');
    expect(html).not.toContain("data-featured-pages");
    expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(
      fault === "malformed static proof" ? 0 : 1,
    );
  },
);

test("a production-sized static route list survives native rewriting without leaking to clients", async () => {
  const p = payload();
  p.deploymentId = "previous-build";
  await put(JSON.stringify(p));
  const names = ["test_bot", ...Array.from({ length: 3000 }, (_, i) => `resource_${i}`)].join(",");
  const context = runtime();
  const original = context.ASSETS;
  context.ASSETS = {
    fetch: async (request) =>
      new Response(
        (await (await original.fetch(request)).text()).replace(
          "data-home-featured",
          `data-home-featured data-featured-pages="${names}"`,
        ),
        { headers: { "content-type": "text/html" } },
      ),
  };
  const html = await (
    await serveFeaturedHome(new Request("https://site.example/"), context, "zh")
  ).text();
  expect(html).toContain('class="featured-card"');
  expect(html).not.toContain("resource_2999");
  expect(html).not.toContain("data-featured-pages");
  expect(context.PUBLIC_CACHE.get).toHaveBeenCalledTimes(1);
});
