import { fetchResourceSnapshot } from "@tgbox/core";
import { readHealthSources, setSiteState } from "@tgbox/db";
import { expect, test, vi } from "vitest";
import channelHtml from "../../telegram/fixtures/profile-channel.html?raw";
import { saveSourceResults, sourceFailureLogger } from "../src/health.ts";
import { db, NOW, setup } from "./fake.ts";

test("failures are logged before persistence; cooldown and ordinary success are quiet; recovery is correlated", async () => {
  const { ctx } = await setup();
  const healthyFetch = ctx.fetch;
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const info = vi.spyOn(console, "info").mockImplementation(() => {});
  try {
    const opts = {
      knownKind: "bot" as const,
      needCreatedAt: false,
      trigger: "bot_submit" as const,
    };
    await fetchResourceSnapshot(ctx, "some_bot", opts);
    expect(warn).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    ctx.now = () => NOW + 1;
    ctx.fetch = async () => new Response(null, { status: 429, headers: { "retry-after": "60" } });
    await fetchResourceSnapshot(ctx, "some_bot", opts);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        event: "health_source_failure",
        trigger: "bot_submit",
        subject: "health_source_v1:tme_profile",
        outcome: "rate_limited",
        httpStatus: 429,
        target: "some_bot",
      }),
    );
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "health_source_backoff",
        accepted: true,
        proposedFailures: 1,
        proposedNotBefore: NOW + 300001,
      }),
    );
    await fetchResourceSnapshot(ctx, "some_bot", opts);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
    ctx.now = () => NOW + 300002;
    ctx.fetch = healthyFetch;
    await fetchResourceSnapshot(ctx, "some_bot", opts);
    expect(info).toHaveBeenLastCalledWith(
      expect.objectContaining({
        event: "health_source_recovered",
        eventId: `health_source_v1:tme_profile:${NOW + 300002}:accessible`,
        previousFailures: 1,
        target: "some_bot",
      }),
    );
    await fetchResourceSnapshot(ctx, "some_bot", opts);
    expect(info).toHaveBeenCalledTimes(2);
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

test("rejected stale recovery never logs a recovery; failure callback does not require D1", async () => {
  await setup();
  await setSiteState(
    db,
    "health_source_v1:tme_profile",
    JSON.stringify({ failures: 1, lastObservedAt: NOW, notBefore: NOW + 300000 }),
  );
  const stale = await readHealthSources(db);
  await setSiteState(
    db,
    "health_source_v1:tme_profile",
    JSON.stringify({ failures: 2, lastObservedAt: NOW + 1, notBefore: NOW + 600000 }),
  );
  const info = vi.spyOn(console, "info").mockImplementation(() => {});
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    await saveSourceResults(
      { db },
      stale,
      { tme_profile: { at: NOW + 900000, outcome: "parsed" } },
      "cron_refresh",
    );
    expect(info).not.toHaveBeenCalled();
    sourceFailureLogger("cron_avatar")("tme_profile", { at: NOW, outcome: "parse_error" });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ trigger: "cron_avatar", outcome: "parse_error" }),
    );
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

const submit = { knownKind: null, needCreatedAt: false, trigger: "bot_submit" } as const;
const broken = '<div class="tgme_page"><a href="tg://resolve?domain=bad">Send Message</a></div>';

test("bad submissions do not poison the source or borrow the reference profile", async () => {
  const { ctx } = await setup();
  const requests: string[] = [];
  ctx.fetch = async (url) => {
    requests.push(url);
    return new Response(url.endsWith("/telegram") ? channelHtml : broken);
  };
  for (const [i, target] of ["gglist", "keyringkodak"].entries()) {
    ctx.now = () => NOW + i * 341000;
    const snap = await fetchResourceSnapshot(ctx, target, submit);
    expect(snap).toMatchObject({
      liveness: "unknown",
      subrequests: 2,
      profile: { pageShape: "malformed" },
    });
    expect(snap.sourceResults.tme_profile?.outcome).toBe("parse_error");
  }
  expect(requests).toEqual([
    "https://t.me/gglist",
    "https://t.me/telegram",
    "https://t.me/keyringkodak",
    "https://t.me/telegram",
  ]);
  expect((await readHealthSources(db)).tme_profile.state.failures).toBe(0);
});

test("failed reference counts once; a source cooldown skips both requests", async () => {
  const { ctx } = await setup();
  const urls: string[] = [];
  ctx.fetch = async (url) => {
    urls.push(url);
    return new Response(broken);
  };
  await fetchResourceSnapshot(ctx, "telegram", submit);
  expect((await readHealthSources(db)).tme_profile.state).toMatchObject({
    failures: 1,
    notBefore: NOW + 300000,
  });
  expect(urls).toEqual(["https://t.me/telegram", "https://t.me/durov"]);
  expect((await fetchResourceSnapshot(ctx, "another", submit)).subrequests).toBe(0);
});

test("a placeholder control cannot clear a previous failure or increment it", async () => {
  const { ctx } = await setup();
  const state = { failures: 1, lastObservedAt: NOW - 400000, notBefore: NOW - 100000 };
  await setSiteState(db, "health_source_v1:tme_profile", JSON.stringify(state));
  ctx.fetch = async (url) =>
    new Response(
      url.endsWith("/telegram")
        ? '<title>Telegram: View @telegram</title><div class="tgme_page">'
        : broken,
    );
  await fetchResourceSnapshot(ctx, "some_bot", submit);
  expect((await readHealthSources(db)).tme_profile.state).toEqual(state);
});

test("Workers logs correlate the redacted failure, reference Retry-After and backoff", async () => {
  const { ctx } = await setup();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const info = vi.spyOn(console, "info").mockImplementation(() => {});
  try {
    ctx.fetch = async (url) => {
      if (url.endsWith("/telegram")) {
        expect(warn).toHaveBeenCalledTimes(1);
        return new Response(null, { status: 429, headers: { "retry-after": "900" } });
      }
      return new Response(`<title>private-title</title><script>secret</script>${broken}`);
    };
    const snap = await fetchResourceSnapshot(ctx, "some_bot", submit);
    const checkId = snap.sourceResults.tme_profile?.diagnostic?.checkId;
    const controlCheckId = warn.mock.calls[1]?.[0]?.checkId;
    expect(controlCheckId).toEqual(expect.any(String));
    expect(controlCheckId).not.toEqual(checkId);
    expect(warn.mock.calls[0]?.[0]).toMatchObject({
      event: "health_source_failure",
      checkId,
      trigger: "bot_submit",
      outcome: "parse_error",
      evidence: { html: expect.stringContaining("Send Message"), title: { masked: "[redacted]" } },
    });
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private-title|secret|domain=bad/);
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "health_profile_control",
        checkId,
        controlCheckId,
        decision: "backoff",
        httpStatus: 429,
      }),
    );
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "health_source_backoff",
        checkId: controlCheckId,
        accepted: true,
      }),
    );
    expect((await readHealthSources(db)).tme_profile.state.notBefore).toBe(NOW + 900000);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

test.each(["submission", "interactive"] as const)(
  "also isolates %s submission failures",
  async (trigger) => {
    const { ctx } = await setup();
    ctx.fetch = async (url) => new Response(url.endsWith("/telegram") ? channelHtml : broken);
    await fetchResourceSnapshot(ctx, "test_target", { ...submit, trigger });
    expect((await readHealthSources(db)).tme_profile.state.failures).toBe(0);
  },
);

test("explicit Retry-After prevents a reference fetch even on a malformed 200", async () => {
  const { ctx } = await setup();
  ctx.fetch = async () => new Response(broken, { headers: { "retry-after": "700" } });
  const snap = await fetchResourceSnapshot(ctx, "test_target", submit);
  expect(snap.subrequests).toBe(1);
  expect((await readHealthSources(db)).tme_profile.state.notBefore).toBe(NOW + 700000);
});
