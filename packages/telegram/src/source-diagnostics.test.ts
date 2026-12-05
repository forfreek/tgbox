import { describe, expect, test, vi } from "vitest";
import { fixture } from "./fixtures.ts";
import { fetchEntrySnapshot, type SnapshotSourceResult } from "./snapshot.ts";

const now = new Date("2026-12-05T00:00:00Z");
const options = { now, knownKind: "bot" as const, needCreatedAt: false };

describe("source diagnostics", () => {
  test.each([403, 429, 503])(
    "retains HTTP %i and normalized Retry-After without body or headers",
    async (status) => {
      const observed = vi.fn();
      const snapshot = await fetchEntrySnapshot("example_bot", {
        ...options,
        onSourceResult: observed,
        fetch: async () =>
          new Response("private-body", {
            status,
            headers: { "retry-after": "60", "set-cookie": "private-cookie" },
          }),
      });
      const result = snapshot.sourceResults.tme_profile;
      expect(result).toMatchObject({
        outcome: status === 429 ? "rate_limited" : "server_error",
        retryAfterMs: 60000,
        diagnostic: {
          target: "example_bot",
          requestKind: "profile",
          httpStatus: status,
          errorName: null,
          errorCode: null,
        },
      });
      expect(result?.diagnostic?.durationMs).toBeGreaterThanOrEqual(0);
      expect(result?.diagnostic?.checkId).toMatch(/^[\da-f-]{36}$/);
      expect(observed).toHaveBeenCalledWith("tme_profile", result);
      expect(JSON.stringify(result)).not.toContain("private");
    },
  );

  test.each(["TimeoutError", "AbortError", "TypeError", "secret-error-name"])(
    "retains safe error identity for %s",
    async (name) => {
      const error = Object.assign(new Error("secret-url-and-token"), { name, code: "ECONNRESET" });
      const snapshot = await fetchEntrySnapshot("example_bot", {
        ...options,
        fetch: async () => {
          throw error;
        },
      });
      const result = snapshot.sourceResults.tme_profile;
      expect(result).toMatchObject({
        outcome: "transport_error",
        diagnostic: {
          errorName: name === "secret-error-name" ? "Error" : name,
          errorCode: "ECONNRESET",
          httpStatus: null,
        },
      });
      expect(JSON.stringify(result)).not.toContain("secret");
    },
  );

  test("arbitrary error codes are discarded and body read failures retain HTTP status", async () => {
    const response = new Response(
      new ReadableStream({
        start(controller) {
          controller.error(Object.assign(new Error("secret-message"), { code: "secret-code" }));
        },
      }),
    );
    const snapshot = await fetchEntrySnapshot("example_bot", {
      ...options,
      fetch: async () => response,
    });
    expect(snapshot.sourceResults.tme_profile).toMatchObject({
      outcome: "transport_error",
      diagnostic: { httpStatus: 200, errorCode: null },
    });
    expect(JSON.stringify(snapshot.sourceResults)).not.toContain("secret");
  });

  test("malformed HTML is distinguishable from HTTP and transport errors", async () => {
    const snapshot = await fetchEntrySnapshot("example_bot", {
      ...options,
      fetch: async () => new Response("<html>private-page</html>"),
    });
    expect(snapshot.sourceResults.tme_profile).toMatchObject({
      outcome: "parse_error",
      diagnostic: { httpStatus: 200, errorName: null },
    });
  });

  test("preview and first-post diagnostics retain their own request IDs", async () => {
    const observed: SnapshotSourceResult[] = [];
    const snapshot = await fetchEntrySnapshot("telegram", {
      now,
      knownKind: "channel",
      needCreatedAt: true,
      onSourceResult: (_, result) => observed.push(result),
      fetch: async (url) =>
        new Response(
          url.endsWith("/1")
            ? ""
            : fixture(url.includes("/s/") ? "channel-posts.html" : "profile-channel.html"),
          { status: url.endsWith("/1") ? 503 : 200 },
        ),
    });
    expect(observed.map((r) => r.diagnostic?.requestKind)).toEqual([
      "profile",
      "preview",
      "first_post",
    ]);
    expect(new Set(observed.map((r) => r.diagnostic?.checkId)).size).toBe(3);
    expect(snapshot.sourceResults.tme_preview).toMatchObject({
      outcome: "server_error",
      diagnostic: { requestKind: "first_post", httpStatus: 503 },
    });
    expect(snapshot.sourceResults.tme_profile?.diagnostic?.requestKind).toBe("profile");
  });

  test("cooldown produces neither requests nor diagnostic callbacks", async () => {
    const fetch = vi.fn(),
      onSourceResult = vi.fn();
    await fetchEntrySnapshot("example_bot", {
      ...options,
      fetch,
      onSourceResult,
      cooldowns: { tme_profile: now.getTime() + 1 },
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(onSourceResult).not.toHaveBeenCalled();
  });
});

test("transport cause code and request phase are retained without the nested message", async () => {
  const snapshot = await fetchEntrySnapshot("example_bot", {
    ...options,
    fetch: async () => {
      throw new TypeError("secret-url", {
        cause: Object.assign(new Error("secret-cause"), { code: "ENOTFOUND" }),
      });
    },
  });
  expect(snapshot.sourceResults.tme_profile).toMatchObject({
    outcome: "transport_error",
    diagnostic: {
      errorName: "TypeError",
      errorCode: "ENOTFOUND",
      phase: "fetch",
      requestStartedAt: expect.any(Number),
    },
  });
  expect(JSON.stringify(snapshot.sourceResults)).not.toContain("secret");
});
