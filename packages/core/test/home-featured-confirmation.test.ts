import { env } from "cloudflare:workers";
import { defaultFeaturedConfig } from "@tgbox/shared";
import { beforeEach, expect, test, vi } from "vitest";
import { confirmAdminFeatured } from "../../../apps/admin/src/server/home-featured-confirmation.ts";
import { featuredProjectionText } from "../../db/src/home-featured-evidence.ts";

const now = 1800000000000;
const digest = async (s: string) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
const runtime = () => ({
  DB: env.DB,
  HOME_FEATURED_CONFIRM_ENABLED: "1",
  SITE_URL: "https://tgsearch.app",
  R2_PUBLIC_URL: "https://media.example",
});
const html = (url: RequestInfo | URL) => {
  const path = new URL(String(url)).pathname;
  const locale = path === "/en/" ? "en" : path === "/zh-hant/" ? "zh-hant" : "zh";
  return new Response(
    `<link rel="canonical" href="https://tgsearch.app${path}"><section data-home-featured data-featured-build="candidate" data-featured-locale="${locale}"></section>`,
    { headers: { "content-type": "text/html" } },
  );
};
beforeEach(async () => {
  await env.DB.batch(
    [
      "DELETE FROM home_featured_candidates",
      "DELETE FROM home_featured_page_removals",
      "DELETE FROM home_featured_pages",
      "DELETE FROM home_featured_deployments",
      "DELETE FROM home_featured_control",
    ].map((s) => env.DB.prepare(s)),
  );
  await env.DB.prepare("INSERT INTO home_featured_control(id,config_json) VALUES(1,?)")
    .bind(JSON.stringify(defaultFeaturedConfig))
    .run();
  const card = JSON.stringify({
    username: "sample_bot",
    kind: "bot",
    title: "Sample",
    category: "tools",
    categoryName: "Tools",
    verified: false,
    avatar: null,
  });
  await env.DB.prepare(
    "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at) VALUES('candidate',?,1,?)",
  )
    .bind("a".repeat(40), now - 100)
    .run();
  await env.DB.prepare(
    "INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind,card_json) VALUES('candidate','en',9001,'sample_bot','bot',?)",
  )
    .bind(card)
    .run();
  const rows = (
    await env.DB.prepare(
      "SELECT locale,entry_id,username,kind,card_json FROM home_featured_pages",
    ).all()
  ).results;
  const evidence = {
    version: 1,
    deployment: {
      id: "candidate",
      buildRevision: "a".repeat(40),
      expectedCount: 1,
      createdAt: now - 100,
    },
    siteOrigin: "https://tgsearch.app",
    mediaOrigin: "https://media.example",
    workerVersion: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    manifestSha256: "a".repeat(64),
    projectionSha256: await digest(featuredProjectionText(rows)),
  };
  await env.DB.prepare(
    "INSERT INTO home_featured_candidates(deployment_id,evidence_json,expected_revision,created_at,expires_at) VALUES('candidate',?,0,?,?)",
  )
    .bind(JSON.stringify(evidence), now - 50, now + 600000)
    .run();
});
const state = () =>
  env.DB.prepare("SELECT active_deployment,revision FROM home_featured_control").first();
test("disabled confirmation performs no IO", async () => {
  const fetcher = vi.fn(async () => html("https://tgsearch.app/"));
  expect(
    await confirmAdminFeatured(
      { ...runtime(), HOME_FEATURED_CONFIRM_ENABLED: "0" },
      fetcher,
      () => now,
    ),
  ).toEqual({ status: "disabled" });
  expect(fetcher).not.toHaveBeenCalled();
});
test("two exact three-language proofs atomically confirm and invalidate old generator lease", async () => {
  await env.DB.prepare(
    "UPDATE home_featured_control SET lease_token='old',lease_until=9999999999999,pending_json='{}'",
  ).run();
  const f = vi.fn(async (url: RequestInfo | URL) => html(url));
  expect(await confirmAdminFeatured(runtime(), f, () => now)).toMatchObject({
    status: "confirmed",
  });
  expect(f).toHaveBeenCalledTimes(6);
  expect(await state()).toMatchObject({ active_deployment: "candidate", revision: 1 });
  expect(
    await env.DB.prepare("SELECT status,lease_token FROM home_featured_candidates").first(),
  ).toEqual({ status: "confirmed", lease_token: null });
  expect(
    await env.DB.prepare("SELECT lease_token,pending_json FROM home_featured_control").first(),
  ).toEqual({ lease_token: null, pending_json: null });
});
test.each([
  "UPDATE home_featured_candidates SET evidence_json=json_set(evidence_json,'$.version',2)",
  "UPDATE home_featured_candidates SET evidence_json=json_set(evidence_json,'$.projectionSha256','bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb')",
  "UPDATE home_featured_pages SET card_json=json_set(card_json,'$.title','Tampered')",
  "UPDATE home_featured_control SET revision=1",
])("invalid evidence/projection/fence is rejected without network: %s", async (sql) => {
  await env.DB.prepare(sql).run();
  const f = vi.fn(async (url: RequestInfo | URL) => html(url));
  expect(await confirmAdminFeatured(runtime(), f, () => now)).toEqual({ status: "rejected" });
  expect(f).not.toHaveBeenCalled();
  expect((await state())?.active_deployment).toBeNull();
});
test("expired candidates are not claimed", async () => {
  await env.DB.prepare("UPDATE home_featured_candidates SET expires_at=?")
    .bind(now - 1)
    .run();
  expect(await confirmAdminFeatured(runtime(), fetch, () => now)).toEqual({ status: "idle" });
});
test("WAF challenges never activate and retries stop at three attempts", async () => {
  const f = vi.fn(
    async () => new Response("", { status: 403, headers: { "cf-mitigated": "challenge" } }),
  );
  for (let i = 0; i < 3; i++) await confirmAdminFeatured(runtime(), f, () => now);
  expect(await confirmAdminFeatured(runtime(), f, () => now)).toEqual({ status: "idle" });
  expect(f).toHaveBeenCalledTimes(3);
  expect((await state())?.active_deployment).toBeNull();
  expect(
    await env.DB.prepare("SELECT attempts,status FROM home_featured_candidates").first(),
  ).toEqual({ attempts: 3, status: "rejected" });
});
test("concurrent consumers have one lease winner", async () => {
  const f = vi.fn(async (url: RequestInfo | URL) => html(url));
  const results = await Promise.all([
    confirmAdminFeatured(runtime(), f, () => now),
    confirmAdminFeatured(runtime(), f, () => now),
  ]);
  expect(results.filter((r) => r.status === "confirmed")).toHaveLength(1);
  expect(f).toHaveBeenCalledTimes(6);
});
test.each(["fence", "expiry", "lease"])(
  "a late %s change between proof and commit prevents activation",
  async (kind) => {
    let clock = now,
      calls = 0;
    const f = vi.fn(async (url: RequestInfo | URL) => {
      if (++calls === 6) {
        if (kind === "fence")
          await env.DB.prepare("UPDATE home_featured_control SET revision=revision+1").run();
        else clock = kind === "expiry" ? now + 1800000 : now + 180001;
      }
      return html(url);
    });
    expect(await confirmAdminFeatured(runtime(), f, () => clock)).toEqual({ status: "rejected" });
    expect((await state())?.active_deployment).toBeNull();
  },
);
test("wrong live build is never proof", async () => {
  const f = vi.fn(
    async () =>
      new Response(
        '<link rel="canonical" href="https://tgsearch.app/"><section data-home-featured data-featured-build="old" data-featured-locale="zh"></section>',
        { headers: { "content-type": "text/html" } },
      ),
  );
  expect(await confirmAdminFeatured(runtime(), f, () => now)).toEqual({ status: "retry" });
  expect((await state())?.active_deployment).toBeNull();
});

test.each([
  ["https://media.example/avatars/sample_bot.jpg?v=0123456789abcdef", true],
  ["https://media.example/avatars/sample_bot.jpg?v=a1", true],
  ["https://media.example/avatars/sample_bot.jpg", true],
  ["https://media.example/avatars/sample_bot.jpg?v=abc&redirect=https://evil.example", false],
  ["https://media.example/avatars/sample_bot.jpg?v=abc&v=def", false],
  ["https://media.example/avatars/sample_bot.jpg?v=javascript:alert(1)", false],
  ["https://evil.example/avatars/sample_bot.jpg?v=0123456789abcdef", false],
])("avatar version contract %s", async (avatar, allowed) => {
  const stored = await env.DB.prepare("SELECT card_json FROM home_featured_pages").first<{
    card_json: string;
  }>();
  if (!stored) throw Error("Missing fixture");
  const card = JSON.parse(stored.card_json);
  card.avatar = avatar;
  await env.DB.prepare("UPDATE home_featured_pages SET card_json=?")
    .bind(JSON.stringify(card))
    .run();
  const rows = (
    await env.DB.prepare(
      "SELECT locale,entry_id,username,kind,card_json FROM home_featured_pages",
    ).all()
  ).results;
  await env.DB.prepare(
    "UPDATE home_featured_candidates SET evidence_json=json_set(evidence_json,'$.projectionSha256',?)",
  )
    .bind(await digest(featuredProjectionText(rows)))
    .run();
  const f = vi.fn(async (url: RequestInfo | URL) => html(url));
  expect(await confirmAdminFeatured(runtime(), f, () => now)).toMatchObject({
    status: allowed ? "confirmed" : "rejected",
  });
  expect(f).toHaveBeenCalledTimes(allowed ? 6 : 0);
});
