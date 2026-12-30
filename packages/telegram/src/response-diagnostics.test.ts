import { expect, test } from "vitest";
import { fixture } from "./fixtures.ts";
import { profileEvidence } from "./profile-evidence.ts";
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
      evidence: { parseReason: "missing_exact_profile_container" },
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

test("preserves a masked template and mismatched metadata without arbitrary text or tokens", async () => {
  const html = `<title>Telegram: View @someone</title>
    <meta content='Telegram: Contact @example' property='og:title'>
    <script>private-secret</script><div class="tgme_page">
    <a href="tg://resolve?domain=someone&token=private">Send Message</a>
    <div class="tgme_page_description private">private-name</div></div>`;
  const snap = await fetchEntrySnapshot("example", {
    now: new Date(),
    knownKind: null,
    needCreatedAt: false,
    fetch: async () => new Response(html),
  });
  const evidence = snap.sourceResults.tme_profile?.diagnostic?.evidence;
  expect(evidence).toMatchObject({
    parseReason: "no_entity_or_matching_placeholder",
    title: { matchesTarget: false },
    ogTitle: { matchesTarget: true },
    exactContact: false,
    resolveMatchesTarget: false,
  });
  expect(evidence?.html).toContain("Send Message");
  expect(JSON.stringify(evidence)).not.toMatch(/private|someone|token|<script/);
});

test("retains the real contact template without retaining the username or download link", () => {
  const sample = profileEvidence(fixture("profile-not-found.html"), "zzqq_not_exist_987654");
  expect(sample.ogTitle?.matchesTarget).toBe(true);
  expect(sample.resolveMatchesTarget).toBe(true);
  expect(sample.html).toContain("you can contact");
  expect(JSON.stringify(sample)).not.toMatch(/zzqq|https?:|tg:|tme=/);
});

test("caps capture even for repeated markup and discards unclosed scripts", () => {
  const evidence = profileEvidence("<div>".repeat(20000), "sample");
  expect(evidence.html.length).toBeLessThanOrEqual(2048);
  expect(evidence.truncated).toBe(true);
  expect(profileEvidence("<script>Send Message", "sample").html).toBe("");
});
