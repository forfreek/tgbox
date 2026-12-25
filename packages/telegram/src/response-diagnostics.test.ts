import { expect, test } from "vitest";
import { responseMediaType, responseStructure } from "./response-diagnostics.ts";
import { fetchEntrySnapshot } from "./snapshot.ts";

test("distinguishes empty bodies, challenge pages, and changed profile markup without text", () => {
  expect(responseStructure(" \n")).toMatchObject({ emptyBody: true, looksLikeHtml: false });
  expect(
    responseStructure('<html><script src="/cdn-cgi/challenge-platform/private"></script></html>'),
  ).toMatchObject({ hasChallengeMarker: true, hasTelegramBrand: false });
  const changed = responseStructure(
    "<div class='tgme_page changed'><div class='tgme_page_title'>private-title</div></div>",
  );
  expect(changed).toMatchObject({
    exactProfileContainer: false,
    hasProfileContainer: true,
    hasProfileTitle: true,
    hasTelegramBrand: true,
  });
  expect(JSON.stringify(changed)).not.toContain("private");
  expect(responseStructure("Too Many Requests")).toMatchObject({ hasRateLimitText: true });
});

test("logs structural evidence for HTTP 200 parse failures through the existing callback", async () => {
  const observed: unknown[] = [];
  const snapshot = await fetchEntrySnapshot("example_bot", {
    now: new Date("2026-12-25T00:00:00Z"),
    knownKind: null,
    needCreatedAt: false,
    onSourceResult: (_source, result) => observed.push(result),
    fetch: async () =>
      new Response("private-response", {
        headers: { "content-type": "text/plain; charset=utf-8", "set-cookie": "private-cookie" },
      }),
  });
  expect(snapshot.liveness).toBe("unknown");
  expect(snapshot.sourceResults.tme_profile).toMatchObject({
    outcome: "parse_error",
    diagnostic: {
      responseMediaType: "text/plain",
      responseStructure: { bodyChars: 16, emptyBody: false, hasProfileContainer: false },
    },
  });
  expect(observed).toHaveLength(1);
  expect(JSON.stringify(observed)).not.toContain("private");
});

test("content types are normalized to an allowlist", () => {
  expect(responseMediaType("TEXT/HTML; charset=utf-8")).toBe("text/html");
  expect(responseMediaType("application/private-token")).toBe("other");
  expect(responseMediaType(null)).toBe("missing");
});
