import { afterEach, expect, test, vi } from "vitest";
import { probeFeaturedConfirmationAccess } from "./home-featured-access-probe.ts";

afterEach(() => vi.restoreAllMocks());
const site = "https://tgsearch.app";
function response(url: RequestInfo | URL) {
  const path = new URL(String(url)).pathname;
  const locale = path === "/en/" ? "en" : path === "/zh-hant/" ? "zh-hant" : "zh";
  return new Response(
    `<link rel="canonical" href="${site}${path}"><section data-home-featured data-featured-build="build-a" data-featured-locale="${locale}" hidden></section>`,
    {
      headers: { "content-type": "text/html" },
    },
  );
}

test("disabled and invalid-origin diagnosis does not contact any network", async () => {
  const fetcher = vi.fn<typeof fetch>();
  expect((await probeFeaturedConfirmationAccess({ SITE_URL: site }, fetcher)).status).toBe(
    "disabled",
  );
  expect(
    (
      await probeFeaturedConfirmationAccess(
        { HOME_FEATURED_CONFIRM_PROBE_ENABLED: "1", SITE_URL: "https://evil.example" },
        fetcher,
      )
    ).status,
  ).toBe("invalid_origin");
  expect(fetcher).not.toHaveBeenCalled();
});

test("enabled diagnosis fetches only three public homes using the original probe headers, without D1 or KV", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  const fetcher = vi.fn<typeof fetch>(async (url) => response(url));
  const env = { HOME_FEATURED_CONFIRM_PROBE_ENABLED: "1", SITE_URL: site };
  Object.defineProperties(env, {
    DB: {
      get() {
        throw new Error("No D1");
      },
    },
    PUBLIC_CACHE: {
      get() {
        throw new Error("No KV");
      },
    },
  });
  const result = await probeFeaturedConfirmationAccess(env, fetcher);
  expect(result.status).toBe("reachable");
  expect(fetcher.mock.calls.map((c) => c[0])).toEqual([
    `${site}/`,
    `${site}/zh-hant/`,
    `${site}/en/`,
  ]);
  for (const call of fetcher.mock.calls) {
    expect(call[1]?.redirect).toBe("manual");
    expect(call[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(call[1]?.headers).toEqual({
      "Cache-Control": "no-cache",
      "User-Agent": "tgbox-featured-receipt/1.0",
    });
  }
});

test.each(["challenge", "redirect", "non-html", "wrong-canonical", "missing-marker"])(
  "%s is reported as blocked",
  async (fault) => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const fetcher = vi.fn<typeof fetch>(async (url) => {
      if (fault === "challenge")
        return new Response("private challenge body", {
          status: 403,
          headers: { "cf-mitigated": "challenge" },
        });
      if (fault === "redirect") return new Response(null, { status: 302 });
      if (fault === "non-html") return new Response("{}");
      const html = await response(url).text();
      return new Response(
        fault === "wrong-canonical"
          ? html.replace('rel="canonical"', 'rel="bad"')
          : html.replace("data-home-featured", "data-unrelated"),
        { headers: { "content-type": "text/html" } },
      );
    });
    const result = await probeFeaturedConfirmationAccess(
      { HOME_FEATURED_CONFIRM_PROBE_ENABLED: "1", SITE_URL: site },
      fetcher,
    );
    expect(result.status).toBe("blocked");
    expect(JSON.stringify(vi.mocked(console.log).mock.calls)).not.toContain(
      "private challenge body",
    );
  },
);

test("oversized bodies are cancelled and request errors never expose their message", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const cancel = vi.fn();
  const env = { HOME_FEATURED_CONFIRM_PROBE_ENABLED: "1", SITE_URL: site };
  const oversized = vi.fn<typeof fetch>(
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(2 * 1024 * 1024 + 1));
          },
          cancel,
        }),
        { headers: { "content-type": "text/html" } },
      ),
  );
  expect((await probeFeaturedConfirmationAccess(env, oversized)).status).toBe("blocked");
  expect(cancel).toHaveBeenCalledTimes(3);
  expect(
    (
      await probeFeaturedConfirmationAccess(
        env,
        vi.fn<typeof fetch>(async () => {
          throw new Error("private credential sentinel");
        }),
      )
    ).status,
  ).toBe("blocked");
  expect(JSON.stringify(log.mock.calls)).not.toContain("private credential sentinel");
});
