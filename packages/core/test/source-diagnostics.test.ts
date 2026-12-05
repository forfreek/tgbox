import { fetchResourceSnapshot } from "@tgbox/core";
import { readHealthSources, setSiteState } from "@tgbox/db";
import { expect, test, vi } from "vitest";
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
