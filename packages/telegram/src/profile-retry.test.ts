import { expect, test, vi } from "vitest";
import { fixture } from "./fixtures.ts";
import { fetchEntrySnapshot } from "./snapshot.ts";

const options = {
  now: new Date("2026-12-29T06:46:45Z"),
  knownKind: null,
  needCreatedAt: false,
  retryIncompleteProfile: true,
};
const shell =
  '<title>private-title</title><div class="tgme_page"><a href="tg://resolve?domain=botfather">Open</a></div>';
const html = (body = shell, headers = {}) =>
  new Response(body, { headers: { "content-type": "text/html", ...headers } });

test("a second, matching profile can recover the submission with correlated, redacted diagnostics", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      html(shell, { "cf-cache-status": "HIT", age: "128", "set-cookie": "private-cookie" }),
    )
    .mockResolvedValueOnce(
      html(fixture("profile-bot.html"), { "cf-cache-status": "private-value", age: "private-age" }),
    );
  const observed = vi.fn();
  const snap = await fetchEntrySnapshot("botfather", {
    ...options,
    fetch,
    onSourceResult: observed,
  });
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    "https://t.me/botfather",
    "https://t.me/botfather/",
  ]);
  expect(snap).toMatchObject({ liveness: "active", kind: "bot", subrequests: 2 });
  const first = observed.mock.calls[0]?.[1];
  expect(first).toMatchObject({
    outcome: "parse_error",
    diagnostic: {
      cache: { cacheStatus: "HIT", ageSeconds: 128 },
      page: { matchesTarget: true, titleKind: "other", ogTitleKind: "missing", shape: "malformed" },
    },
  });
  const result = snap.sourceResults.tme_profile;
  expect(result).toMatchObject({
    outcome: "parsed",
    diagnostic: {
      retryOf: first.diagnostic.checkId,
      cache: { cacheStatus: "other", ageSeconds: null },
      page: { matchesTarget: true, shape: "entity", kind: "bot" },
    },
  });
  expect(result?.diagnostic?.checkId).not.toBe(first.diagnostic.checkId);
  expect(JSON.stringify(observed.mock.calls)).not.toContain("private");
});

test.each([
  html(`${shell}Too Many Requests`),
  html(`${shell}cf-chl-`),
  html(shell, { "retry-after": "60" }),
  html("<html>unexpected</html>"),
  html(fixture("profile-not-found.html").replaceAll("zzqq_not_exist_987654", "botfather")),
  html(shell.replace("botfather", "someone_else")),
  new Response(null, { status: 429 }),
  new Response(shell, { headers: { "content-type": "text/plain" } }),
])("never retries unrelated errors, rate limits or challenge pages (%#)", async (response) => {
  const fetch = vi.fn().mockResolvedValue(response);
  const snap = await fetchEntrySnapshot("botfather", { ...options, fetch });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(snap.liveness).toBe("unknown");
});

test.each([
  [html(fixture("profile-group.html")), "parse_error"],
  [html("unrelated HTML"), "parse_error"],
  [new Response(null, { status: 302 }), "parse_error"],
  [new Response(null, { status: 429, headers: { "retry-after": "600" } }), "rate_limited"],
  [new Response(null, { status: 503 }), "server_error"],
  [null, "transport_error"],
] as const)(
  "a failed or wrong-target retry cannot produce an active result (%#)",
  async (response, outcome) => {
    const fetch = vi.fn().mockResolvedValueOnce(html());
    if (response) fetch.mockResolvedValueOnce(response);
    else fetch.mockRejectedValueOnce(new TypeError());
    const snap = await fetchEntrySnapshot("botfather", { ...options, fetch });
    expect(snap).toMatchObject({
      liveness: "unknown",
      kind: null,
      subrequests: 2,
      sourceResults: { tme_profile: { outcome } },
    });
    if (outcome === "rate_limited") {
      expect(snap.rateLimited).toBe(true);
      expect(snap.sourceResults.tme_profile?.retryAfterMs).toBe(600000);
    }
  },
);
