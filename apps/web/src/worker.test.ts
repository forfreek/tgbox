import { expect, test, vi } from "vitest";

const fallback = vi.hoisted(() => vi.fn(async () => new Response("original Astro")));
vi.mock("@astrojs/cloudflare/entrypoints/server", () => ({ default: { fetch: fallback } }));

import worker from "./worker.ts";

test.each(["/", "/en/", "/zh-hant/"])(
  "canonical home %s takes the asset path without invoking Astro or D1",
  async (path) => {
    fallback.mockClear();
    const fetch = vi.fn(
      async () => new Response(null, { headers: { "content-type": "text/html" } }),
    );
    const env = { ASSETS: { fetch } };
    Object.defineProperty(env, "DB", {
      get() {
        throw new Error("D1 forbidden");
      },
    });
    const response = await Reflect.apply(worker.fetch, worker, [
      new Request(`https://site.example${path}`, { method: "HEAD" }),
      env,
      {},
    ]);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fallback).not.toHaveBeenCalled();
  },
);

test.each([
  "/api/search",
  "/r/promotion",
  "/detail/test/",
  "/group/ai/",
  "/tag/tools/",
  "/pagefind/pagefind.js",
  "/app.css",
  "/image.jpg",
  "/en",
  "/en/index.html",
])("preserves the original Astro handler for %s when invoked directly", async (path) => {
  fallback.mockClear();
  const request = new Request(`https://site.example${path}`);
  const env = {};
  const ctx = {};
  const response = await Reflect.apply(worker.fetch, worker, [request, env, ctx]);
  expect(await response.text()).toBe("original Astro");
  expect(fallback).toHaveBeenCalledExactlyOnceWith(request, env, ctx);
});
