import { env } from "cloudflare:workers";
import { REFRESH_INTERVAL_MS, runRefresh } from "@tgbox/core";
import {
  createDb,
  getEntryByUsername,
  getEntryHealthEvidence,
  getSiteState,
  insertApprovedEntry,
  listEntryHealth,
  listProfileFailures,
  setSiteState,
  upsertSetting,
} from "@tgbox/db";
import { type EntryKind, type EntryStatus, PostView, settingsDefaults } from "@tgbox/shared";
import { beforeEach, describe, expect, test, vi } from "vitest";
import channelFirstPost from "../../../../packages/telegram/fixtures/channel-first-post.html?raw";
import channelPosts from "../../../../packages/telegram/fixtures/channel-posts.html?raw";
import profileBanned from "../../../../packages/telegram/fixtures/profile-banned.html?raw";
import profileChannel from "../../../../packages/telegram/fixtures/profile-channel.html?raw";
import profileGroup from "../../../../packages/telegram/fixtures/profile-group.html?raw";
import profileNotFound from "../../../../packages/telegram/fixtures/profile-not-found.html?raw";

const db = createDb(env.DB);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
// Midnight UTC: an even minute, and an even cycle while all entries fit one batch.
const T0 = Date.UTC(2026, 8, 17);
const CHANNEL_MEMBERS = 9_538_357;

type Behaviour = "channel" | "group" | "not_found" | "banned" | "rate_limited";

/** Fake t.me + Telegram CDN + Bot API, serving saved fixtures; `pages.posts` swaps the post feed. */
function fakeTelegram(site: Record<string, Behaviour>, pages: { posts?: string } = {}) {
  const calls: { url: string; body: string | null }[] = [];
  const fetch = async (input: string, init?: RequestInit) => {
    const body = typeof init?.body === "string" ? init.body : null;
    calls.push({ url: input, body });
    const url = new URL(input);
    if (url.hostname === "api.telegram.org") return Response.json({ ok: true });
    if (url.hostname === "api.github.com") return new Response(null, { status: 204 });
    if (url.hostname.endsWith("telesco.pe")) {
      return new Response(new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]), {
        headers: { "content-type": "image/jpeg" },
      });
    }
    const [first, second, third] = url.pathname.split("/").filter(Boolean);
    const username = first === "s" ? second : first;
    const behaviour = username ? site[username] : undefined;
    if (!username || !behaviour) return new Response("not found", { status: 404 });
    if (behaviour === "rate_limited") return new Response("Too Many Requests", { status: 429 });
    if (first === "s")
      return new Response(third ? channelFirstPost : (pages.posts ?? channelPosts));
    const html = {
      channel: profileChannel,
      group: profileGroup,
      not_found: profileNotFound.replaceAll("zzqq_not_exist_987654", username),
      banned: profileBanned.replaceAll("qassambrigades", username),
    }[behaviour];
    return new Response(html);
  };
  const tme = (username: string) =>
    calls.filter((call) => new URL(call.url).pathname.split("/").includes(username));
  const dispatches = () => calls.filter((call) => call.url.startsWith("https://api.github.com/"));
  return { fetch, calls, tme, dispatches };
}

async function addEntry(
  username: string,
  options: { kind?: EntryKind; tier?: 0 | 1 | 2 | 3 | 4 | null } = {},
) {
  const { id } = await insertApprovedEntry(db, {
    entry: {
      username,
      kind: options.kind ?? "channel",
      categoryId: 1,
      title: username,
      listedAt: T0,
    },
    stats: { members: null, online: null, activityTier: options.tier ?? null, statsWrittenAt: T0 },
    tagIds: [],
    now: T0,
  });
  return id;
}

async function entry(username: string) {
  const row = await getEntryByUsername(db, username);
  if (!row) throw new Error(`missing ${username}`);
  return row;
}

async function statsOf(id: number) {
  return env.DB.prepare("SELECT * FROM entry_stats WHERE entry_id = ?").bind(id).first();
}

async function r2Snapshot() {
  const listed = await env.MEDIA.list();
  return listed.objects.map((object) => `${object.key}:${object.etag}`).sort();
}

const setStatus = (id: number, status: EntryStatus) =>
  env.DB.prepare("UPDATE entries SET status = ? WHERE id = ?").bind(status, id).run();

const adminEnv = { ...env, ADMIN_CHAT_ID: "-100123" };

beforeEach(async () => {
  await env.DB.batch(
    [
      "entries",
      "entry_stats",
      "entry_tags",
      "entries_fts",
      "site_state",
      "settings",
      "profile_failures",
    ].map((table) => env.DB.prepare(`DELETE FROM ${table}`)),
  );
  const listed = await env.MEDIA.list();
  if (listed.objects.length) await env.MEDIA.delete(listed.objects.map((object) => object.key));
});

describe("scheduling", () => {
  test("starts with the latest slice and persists the next unfinished ID", async () => {
    for (const name of ["a1", "a2", "a3", "a4"]) await addEntry(name, { kind: "group" });
    const tg = fakeTelegram({ a1: "group", a2: "group", a3: "group", a4: "group" });
    const sliced = { ...env, REFRESH_BATCH_SIZE: "2" };

    const first = await runRefresh(sliced, T0, tg);
    expect(first.processed).toEqual(["a3", "a4"]);
    const second = await runRefresh(sliced, T0 + REFRESH_INTERVAL_MS, tg);
    expect(second.processed).toEqual(["a1", "a2"]);
    expect(JSON.parse((await getSiteState(db, "refresh_progress_v1")) ?? "null")).toMatchObject({
      nextId: 3,
      cycle: 1,
      lease: null,
    });
  });

  test("rotates through every slot when the cron fires on its own interval", async () => {
    // 10 entries / 2 per batch = 5 batches, and the cron fires every 5 minutes. Deriving the slot
    // from the wall-clock minute would land on the same batch every single time, leaving 8 of the
    // 10 entries permanently unrefreshed while the logs still looked healthy.
    const names = Array.from({ length: 10 }, (_, index) => `slot${index}`);
    for (const name of names) await addEntry(name, { kind: "group" });
    const tg = fakeTelegram(Object.fromEntries(names.map((name) => [name, "group" as const])));
    const sliced = { ...env, REFRESH_BATCH_SIZE: "2" };

    const seen: string[] = [];
    for (let tick = 0; tick < 10; tick++) {
      const result = await runRefresh(sliced, T0 + tick * REFRESH_INTERVAL_MS, tg);
      seen.push(...result.processed);
    }
    expect([...new Set(seen)].sort()).toEqual([...names].sort());
  });

  test("skips removed and admin-hidden entries, and low-activity channels on odd cycles", async () => {
    await addEntry("quiet", { tier: 1 });
    await addEntry("busy", { tier: 3, kind: "group" });
    await setStatus(await addEntry("gone", { kind: "group" }), "removed");
    await setStatus(await addEntry("muted", { kind: "group" }), "hidden_by_admin");
    const tg = fakeTelegram({ quiet: "channel", busy: "group", gone: "group", muted: "group" });

    // Quiet entries with an already stored avatar retain the every-other-pass policy.
    await env.DB.prepare("UPDATE entries SET avatar_version='known' WHERE username='quiet'").run();
    await setSiteState(
      db,
      "refresh_progress_v1",
      JSON.stringify({ nextId: 1, cycle: 1, lastScheduledTime: 0, lease: null }),
    );
    const odd = await runRefresh(env, T0 + REFRESH_INTERVAL_MS, tg);
    expect(odd.processed).toEqual(["busy"]);
    const even = await runRefresh(env, T0 + 2 * REFRESH_INTERVAL_MS, tg);
    expect(even.processed).toEqual(["quiet", "busy"]);
  });

  test("new listings do not move an unfinished batch when the batch count grows", async () => {
    for (const name of ["a1", "a2", "a3", "a4"]) await addEntry(name, { kind: "group" });
    const tg = fakeTelegram({ a1: "group", a2: "group", a3: "group", a4: "group", a5: "group" });
    const sliced = { ...env, REFRESH_BATCH_SIZE: "2" };
    await runRefresh(sliced, T0, tg);
    await addEntry("a5", { kind: "group" });
    expect((await runRefresh(sliced, T0 + REFRESH_INTERVAL_MS, tg)).processed).toEqual(["a5"]);
    expect((await runRefresh(sliced, T0 + 2 * REFRESH_INTERVAL_MS, tg)).processed).toEqual([
      "a1",
      "a2",
    ]);
  });

  test("a shared budget postpones entries without advancing past them", async () => {
    await addEntry("a1", { kind: "group" });
    const tg = fakeTelegram({ a1: "group" });
    expect((await runRefresh(env, T0, tg, 25)).deferred).toEqual(["a1"]);
    expect((await runRefresh(env, T0 + REFRESH_INTERVAL_MS, tg)).processed).toEqual(["a1"]);
  });

  test("429 retries the affected entry on the next tick", async () => {
    await addEntry("a1", { kind: "group" });
    const site: Record<string, Behaviour> = { a1: "rate_limited" };
    const tg = fakeTelegram(site);
    const limited = await runRefresh(env, T0, tg);
    expect(limited.processed).toEqual([]);
    expect(limited.deferred).toEqual(["a1"]);
    site.a1 = "group";
    expect((await runRefresh(env, T0 + REFRESH_INTERVAL_MS, tg)).processed).toEqual(["a1"]);
  });

  test("a failed R2 write retains its checkpoint and publication intent", async () => {
    await addEntry("a1", { kind: "group" });
    const tg = fakeTelegram({ a1: "group" });
    // Avatar errors are deliberately recoverable, so fail the later channel history write.
    const broken = {
      ...env,
      MEDIA: {
        get: env.MEDIA.get.bind(env.MEDIA),
        head: env.MEDIA.head.bind(env.MEDIA),
        put: async () => {
          throw new Error("R2 unavailable");
        },
      },
    };
    // A group also appends member history after updating its D1 fields.
    await expect(runRefresh(broken, T0, tg)).rejects.toThrow("R2 unavailable");
    const state = JSON.parse((await getSiteState(db, "refresh_progress_v1")) ?? "null");
    expect(state).toMatchObject({ nextId: 1, lastScheduledTime: 0, lease: null });
    expect(await getSiteState(db, "dirty_since")).toBe(String(T0));
    expect((await runRefresh(env, T0, tg)).processed).toEqual(["a1"]);
  });
});

describe("writes only on change", () => {
  test("scheme-relative avatars download over HTTPS and do not interrupt the batch", async () => {
    await addEntry("gmailbot", { kind: "bot" });
    await addEntry("following", { kind: "group" });
    const tg = fakeTelegram({ following: "group" });
    const calls: string[] = [];
    let query = "1";
    const deps = {
      fetch: async (input: string, init?: RequestInit) => {
        calls.push(input);
        if (input === "https://t.me/gmailbot") {
          return new Response(
            `<div class="tgme_page"><img class="tgme_page_photo_image" src="//telegram.org/img/tgme/gmailbot.png?${query}"><div class="tgme_page_title">Gmail Bot</div><div class="tgme_page_extra">@gmailbot</div><a class="tgme_action_button_new">Start Bot</a></div>`,
          );
        }
        if (input.startsWith("https://telegram.org/img/tgme/gmailbot.png?")) {
          return new Response(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), {
            headers: { "content-type": "image/png" },
          });
        }
        return tg.fetch(input, init);
      },
    };

    const first = await runRefresh(env, T0, deps);
    expect(first.processed).toEqual(["gmailbot", "following"]);
    const version = (await entry("gmailbot")).avatarVersion;
    expect(version).toMatch(/^[a-f0-9]{16}$/);
    const avatar = await env.MEDIA.get("avatars/gmailbot.jpg");
    expect(avatar?.httpMetadata?.contentType).toBe("image/png");
    expect(await avatar?.arrayBuffer()).toEqual(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer);
    expect((await entry("following")).title).toBe("grammY");

    // Telegram query changes keep the existing path-based version and stored avatar.
    query = "2";
    const second = await runRefresh(env, T0 + REFRESH_INTERVAL_MS, deps);
    expect(second.processed).toEqual(["gmailbot", "following"]);
    expect(second.r2Writes).toBe(0);
    expect((await entry("gmailbot")).avatarVersion).toBe(version);
    expect(calls.filter((url) => url.startsWith("https://telegram.org/"))).toEqual([
      "https://telegram.org/img/tgme/gmailbot.png?1",
    ]);
  });

  test("second refresh of an unchanged channel writes 0 rows and no R2 objects", async () => {
    const id = await addEntry("telegram");
    const tg = fakeTelegram({ telegram: "channel" });

    const first = await runRefresh(env, T0, tg);
    expect(first.rowsWritten).toBeGreaterThan(0);
    expect(first.dirty).toBe(true);
    const refreshed = await entry("telegram");
    expect(refreshed.title).toBe("Telegram News");
    expect(refreshed.avatarVersion).not.toBeNull();
    expect(refreshed.tgCreatedAt).not.toBeNull();
    expect(await statsOf(id)).toMatchObject({ members: CHANNEL_MEMBERS });
    const posts = await env.MEDIA.get("posts/telegram.json");
    expect(PostView.array().parse(await posts?.json()).length).toBeGreaterThan(0);
    expect(await env.MEDIA.head("avatars/telegram.jpg")).not.toBeNull();
    const history = await env.MEDIA.get("history/telegram.json");
    expect(await history?.json()).toEqual([
      { t: new Date(T0).toISOString(), members: CHANNEL_MEMBERS },
    ]);

    await env.DB.prepare("DELETE FROM site_state").run();
    const objects = await r2Snapshot();
    const second = await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(second.processed).toEqual(["telegram"]);
    expect(second.rowsWritten).toBeGreaterThan(0);
    expect(await getEntryHealthEvidence(db, (await entry("telegram")).id)).toHaveLength(1);
    expect(second.r2Writes).toBe(0);
    expect(second.dirty).toBe(false);
    expect(await r2Snapshot()).toEqual(objects);
    expect((await entry("telegram")).updatedAt).toBe(refreshed.updatedAt);
    expect(await getSiteState(db, "dirty_since")).toBeUndefined();
    // No t.me/s/{u}/1 once the creation date is known.
    expect(tg.calls.filter((call) => call.url.endsWith("/1"))).toHaveLength(1);
  });

  test("stats are written on a ≥1% member change or when a week old, not for small drifts", async () => {
    const id = await addEntry("telegram");
    const tg = fakeTelegram({ telegram: "channel" });
    await runRefresh(env, T0, tg);
    const setMembers = (members: number, writtenAt: number) =>
      env.DB.prepare("UPDATE entry_stats SET members = ?, stats_written_at = ? WHERE entry_id = ?")
        .bind(members, writtenAt, id)
        .run();

    await setMembers(CHANNEL_MEMBERS - 1_000, T0);
    await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(await statsOf(id)).toMatchObject({ members: CHANNEL_MEMBERS - 1_000 });

    await setMembers(CHANNEL_MEMBERS - 200_000, T0);
    await runRefresh(env, T0 + 4 * MINUTE, tg);
    expect(await statsOf(id)).toMatchObject({ members: CHANNEL_MEMBERS });

    const weekLater = T0 + 8 * DAY;
    await setMembers(CHANNEL_MEMBERS - 1_000, T0);
    await runRefresh(env, weekLater, tg);
    expect(await statsOf(id)).toMatchObject({
      members: CHANNEL_MEMBERS,
      stats_written_at: weekLater,
    });
    const history = await env.MEDIA.get("history/telegram.json");
    expect(await history?.json()).toHaveLength(2);
  });
});

describe("posts", () => {
  const viewsOnly = channelPosts.replace(/(tgme_widget_message_views">)[^<]*/g, "$11.99M");
  const newText = channelPosts.replace(/(tgme_widget_message_text[^>]*>)/, "$1Breaking: ");

  async function postsOf(username: string) {
    const object = await env.MEDIA.get(`posts/${username}.json`);
    return PostView.array().parse(await object?.json());
  }

  test("a views-only change is not a change within 24h", async () => {
    await addEntry("telegram");
    const pages: { posts?: string } = {};
    const tg = fakeTelegram({ telegram: "channel" }, pages);
    await runRefresh(env, T0, tg);
    const before = await postsOf("telegram");

    pages.posts = viewsOnly;
    const run = await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(run.r2Writes).toBe(0);
    expect(run.dirty).toBe(false);
    expect(await postsOf("telegram")).toEqual(before);
  });

  test("after 24h fresh view counts are written without marking the site dirty", async () => {
    await addEntry("telegram");
    const pages: { posts?: string } = {};
    const tg = fakeTelegram({ telegram: "channel" }, pages);
    await runRefresh(env, T0, tg);
    await env.DB.prepare("DELETE FROM site_state").run();

    pages.posts = viewsOnly;
    const run = await runRefresh(env, T0 + DAY, tg);
    expect(run.r2Writes).toBe(1);
    expect(run.dirty).toBe(false);
    expect(await getSiteState(db, "dirty_since")).toBeUndefined();
    expect((await postsOf("telegram")).every((post) => post.views === 1_990_000)).toBe(true);

    // Nothing new since that write: no rewrite.
    const again = await runRefresh(env, T0 + DAY + 2 * MINUTE, tg);
    expect(again.r2Writes).toBe(0);
  });

  test("a text change writes the posts and marks the site dirty", async () => {
    await addEntry("telegram");
    const pages: { posts?: string } = {};
    const tg = fakeTelegram({ telegram: "channel" }, pages);
    await runRefresh(env, T0, tg);
    await env.DB.prepare("DELETE FROM site_state").run();

    pages.posts = newText;
    const run = await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(run.r2Writes).toBe(1);
    expect(run.dirty).toBe(true);
    expect(await getSiteState(db, "dirty_since")).toBe(String(T0 + 2 * MINUTE));
    expect((await postsOf("telegram")).some((post) => post.text.startsWith("Breaking: "))).toBe(
      true,
    );
  });
});

describe("build dispatch", () => {
  const prefixed = (prefix: string) =>
    channelPosts.replace(/(tgme_widget_message_text[^>]*>)/, `$1${prefix}: `);

  /** What the build workflow does when it finishes: the flag is cleared, the timestamp stays. */
  const buildFinished = () =>
    env.DB.prepare("DELETE FROM site_state WHERE key = ?").bind("dirty_since").run();

  test("a change found by the cron dispatches a build, then at most one every 30 minutes", async () => {
    await addEntry("telegram");
    const pages: { posts?: string } = {};
    const tg = fakeTelegram({ telegram: "channel" }, pages);

    // First listing refresh: everything is new, so the site is dirty and a build goes out.
    const first = await runRefresh(env, T0, tg);
    expect(first.dirty).toBe(true);
    expect(tg.dispatches()).toHaveLength(1);
    expect(await getSiteState(db, "build_dispatched_at")).toBe(String(T0));

    // `dirty_since` is still set (the build has not finished), but a fresh change soon after
    // must not dispatch again.
    pages.posts = prefixed("Breaking");
    const soon = await runRefresh(env, T0 + 6 * MINUTE, tg);
    expect(soon.dirty).toBe(true);
    expect(tg.dispatches()).toHaveLength(1);

    pages.posts = prefixed("Later");
    const later = await runRefresh(env, T0 + 32 * MINUTE, tg);
    expect(later.dirty).toBe(true);
    expect(tg.dispatches()).toHaveLength(2);
    expect(await getSiteState(db, "build_dispatched_at")).toBe(String(T0 + 32 * MINUTE));
    expect(later.subrequests).toBeLessThanOrEqual(50);
  });

  test("the throttle also holds for the first change after a build cleared the flag", async () => {
    await addEntry("telegram");
    const pages: { posts?: string } = {};
    const tg = fakeTelegram({ telegram: "channel" }, pages);
    await runRefresh(env, T0, tg);
    expect(tg.dispatches()).toHaveLength(1);
    // That build ran and cleared `dirty_since`, so the next change is a fresh transition —
    // which used to dispatch immediately, giving a build every few minutes.
    await buildFinished();

    pages.posts = prefixed("Two");
    await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(await getSiteState(db, "dirty_since")).toBe(String(T0 + 2 * MINUTE));
    expect(tg.dispatches()).toHaveLength(1);

    pages.posts = prefixed("Twenty");
    await runRefresh(env, T0 + 20 * MINUTE, tg);
    expect(tg.dispatches()).toHaveLength(1);

    pages.posts = prefixed("ThirtyOne");
    await runRefresh(env, T0 + 31 * MINUTE, tg);
    expect(tg.dispatches()).toHaveLength(2);
    // The change from minute 2 was never lost: the flag stayed set until this build.
    expect(await getSiteState(db, "dirty_since")).toBe(String(T0 + 2 * MINUTE));
  });

  test("a refresh that changes nothing dispatches nothing", async () => {
    await addEntry("telegram");
    const tg = fakeTelegram({ telegram: "channel" });
    await runRefresh(env, T0, tg);
    await env.DB.prepare("DELETE FROM site_state").run();

    const second = await runRefresh(env, T0 + 2 * MINUTE, tg);
    expect(second.dirty).toBe(false);
    expect(tg.dispatches()).toHaveLength(1);
    expect(await getSiteState(db, "build_dispatched_at")).toBeUndefined();
  });

  test("without a GitHub repo the refresh still marks dirty", async () => {
    await addEntry("telegram");
    const tg = fakeTelegram({ telegram: "channel" });
    const run = await runRefresh({ ...env, GITHUB_REPO: "" }, T0, tg);
    expect(run.dirty).toBe(true);
    expect(tg.dispatches()).toEqual([]);
    expect(await getSiteState(db, "dirty_since")).toBe(String(T0));
    expect(await getSiteState(db, "build_dispatched_at")).toBeUndefined();
  });
});

describe("liveness", () => {
  test("existing placeholders never accumulate failures or hide after repeated checks", async () => {
    await addEntry("vanished", { kind: "group" });
    for (const [index, shape] of (["not_found", "banned"] as const).entries()) {
      const tg = fakeTelegram({ vanished: shape });
      for (const at of [T0, T0 + 5 * MINUTE, T0 + 48 * HOUR].map((at) => at + index * 72 * HOUR)) {
        const result = await runRefresh(adminEnv, at, tg);
        expect(result.hidden).toEqual([]);
      }
      expect(await entry("vanished")).toMatchObject({ status: "approved", failCount: 0 });
      expect(tg.calls.some((call) => call.url.includes("api.telegram.org"))).toBe(false);
    }
  });

  test("type changes require review and cannot hide or notify", async () => {
    await addEntry("changed", { kind: "group" });
    const tg = fakeTelegram({ changed: "channel" });
    await runRefresh(adminEnv, T0, tg);
    await runRefresh(adminEnv, T0 + 5 * MINUTE, tg);
    const row = await entry("changed");
    expect(row).toMatchObject({ status: "approved", failCount: 0, kind: "group" });
    expect((await listEntryHealth(db, [row.id])).get(row.id)?.publicState).toBe("identity_review");
    expect(tg.calls.some((call) => call.url.includes("api.telegram.org"))).toBe(false);
  });
  test.each(["chat", "admins"] as const)(
    "web checks cannot send failure notices in %s review mode",
    async (mode) => {
      await upsertSetting(
        db,
        "bot",
        JSON.stringify({
          ...settingsDefaults.bot,
          reviewMode: mode,
          reviewChatId: "-100777",
          extraAdminIds: ["902"],
        }),
        T0,
      );
      await addEntry("changed", { kind: "group" });
      const tg = fakeTelegram({ changed: "channel" });
      await runRefresh(adminEnv, T0, tg);
      const run = await runRefresh(adminEnv, T0 + 5 * MINUTE, tg);
      expect(run.hidden).toEqual([]);
      expect(run.restored).toEqual([]);
      expect(tg.calls.some((call) => call.url.includes("api.telegram.org"))).toBe(false);
    },
  );
  test("normal web evidence does not restore a historical system hide or reset legacy failures", async () => {
    const id = await addEntry("old_hidden", { kind: "group" });
    await env.DB.prepare(
      "UPDATE entries SET status='hidden_by_system',liveness='banned',fail_count=9 WHERE id=?",
    )
      .bind(id)
      .run();
    const run = await runRefresh(adminEnv, T0, fakeTelegram({ old_hidden: "group" }));
    expect(run.restored).toEqual([]);
    expect(await entry("old_hidden")).toMatchObject({
      status: "hidden_by_system",
      liveness: "banned",
      failCount: 9,
    });
    expect((await listEntryHealth(db, [id])).get(id)?.publicState).toBe("accessible");
  });
  test("several identity mismatches do not share failure counters", async () => {
    await addEntry("b1", { kind: "group" });
    await addEntry("b2", { kind: "group" });
    const tg = fakeTelegram({ b1: "channel", b2: "channel" });
    await runRefresh(adminEnv, T0, tg);
    const run = await runRefresh(adminEnv, T0 + 5 * MINUTE, tg);
    expect(run.hidden).toEqual([]);
    for (const u of ["b1", "b2"])
      expect(await entry(u)).toMatchObject({ status: "approved", failCount: 0 });
  });

  test("a 429 is unknown: no failure recorded and the rest of the batch is deferred", async () => {
    await addEntry("limited", { kind: "group" });
    await addEntry("later", { kind: "group" });
    const tg = fakeTelegram({ limited: "rate_limited", later: "group" });

    const run = await runRefresh(env, T0, tg);
    expect(run.rowsWritten).toBeGreaterThan(0);
    const limited = await entry("limited");
    expect((await listEntryHealth(db, [limited.id])).get(limited.id)?.publicState).toBe(
      "uncertain",
    );
    expect(run.deferred).toEqual(["limited", "later"]);
    expect(tg.tme("later")).toHaveLength(0);
    expect(await entry("limited")).toMatchObject({ failCount: 0, liveness: "active" });
  });
});

test("stays within the subrequest budget when every entry needs full writes", async () => {
  const names = ["c1", "c2", "c3", "c4", "c5", "c6"];
  for (const name of names) await addEntry(name);
  const tg = fakeTelegram(Object.fromEntries(names.map((name) => [name, "channel" as const])));

  const run = await runRefresh(env, T0, tg);
  expect(run.subrequests).toBeLessThanOrEqual(45);
  expect(run.processed.length).toBeGreaterThan(0);
  expect(run.deferred.length).toBeGreaterThan(0);
  expect([...run.processed, ...run.deferred]).toEqual(names);
  for (const name of run.deferred) expect(tg.tme(name)).toHaveLength(0);
});

test("the cron's default fetch is called the way the Workers runtime requires", async () => {
  await addEntry("default_fetch", { kind: "group" });
  const tg = fakeTelegram({ default_fetch: "group" });
  // workerd rejects a detached fetch invoked as a method of another object ("Illegal invocation").
  vi.stubGlobal("fetch", function (this: unknown, input: string, init?: RequestInit) {
    if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation");
    return tg.fetch(input, init);
  });
  try {
    const run = await runRefresh(env, T0);
    expect(run.processed).toEqual(["default_fetch"]);
    expect(await entry("default_fetch")).toMatchObject({ liveness: "active" });
    expect(await statsOf((await entry("default_fetch")).id)).toMatchObject({ members: 1874 });
  } finally {
    vi.unstubAllGlobals();
  }
});

test("missing avatars bypass the directory cursor and retain independent progress", async () => {
  const old = await addEntry("old", { kind: "group" });
  const empty = await addEntry("empty", { kind: "group" });
  const recent = await addEntry("recent", { kind: "group" });
  await env.DB.prepare("UPDATE entries SET avatar_version = 'existing' WHERE id = ?")
    .bind(old)
    .run();
  await setSiteState(
    db,
    "refresh_progress_v1",
    JSON.stringify({ nextId: old, avatarNextId: 1, cycle: 0, lastScheduledTime: 0, lease: null }),
  );
  const tg = fakeTelegram({ old: "group", empty: "not_found", recent: "group" });
  const sliced = { ...env, REFRESH_BATCH_SIZE: "1" };
  const first = await runRefresh(sliced, T0, tg);
  expect(first.lane).toBe("missing_avatar");
  expect(first.processed).toEqual(["empty"]);
  expect(JSON.parse((await getSiteState(db, "refresh_progress_v1")) ?? "null")).toMatchObject({
    nextId: old,
    avatarNextId: empty + 1,
  });
  const normal = await runRefresh(sliced, T0 + REFRESH_INTERVAL_MS, tg);
  expect(normal.lane).toBe("regular");
  expect(normal.processed).toEqual(["old"]);
  const next = await runRefresh(sliced, T0 + 2 * REFRESH_INTERVAL_MS, tg);
  expect(next.processed).toEqual(["recent"]);
  expect((await entry("recent")).avatarVersion).not.toBeNull();
  expect(await env.MEDIA.head("avatars/recent.jpg")).not.toBeNull();
  expect(recent).toBe(next.to);
});

test("priority lane preserves its checkpoint on rate limit and shares the request budget", async () => {
  const id = await addEntry("limited", { kind: "group" });
  await setSiteState(
    db,
    "refresh_progress_v1",
    JSON.stringify({ nextId: id, avatarNextId: id, cycle: 0, lastScheduledTime: 0, lease: null }),
  );
  const limited = await runRefresh(env, T0, fakeTelegram({ limited: "rate_limited" }));
  expect(limited.deferred).toEqual(["limited"]);
  expect(JSON.parse((await getSiteState(db, "refresh_progress_v1")) ?? "null")).toMatchObject({
    nextId: id,
    avatarNextId: id,
    lease: null,
  });
  const budget = await runRefresh(
    env,
    T0 + 2 * REFRESH_INTERVAL_MS,
    fakeTelegram({ limited: "group" }),
    35,
  );
  expect(budget.processed).toEqual([]);
  expect(budget.deferred).toEqual(["limited"]);
  expect(budget.subrequests).toBeLessThanOrEqual(45);
  const retry = await runRefresh(
    env,
    T0 + 4 * REFRESH_INTERVAL_MS,
    fakeTelegram({ limited: "group" }),
  );
  expect(retry.processed).toEqual(["limited"]);
  expect((await entry("limited")).avatarVersion).not.toBeNull();
});

test("exhausted avatar lane falls back to regular refresh and wraps without selecting hidden rows", async () => {
  const id = await addEntry("visible", { kind: "group" });
  const hidden = await addEntry("hidden", { kind: "group" });
  await env.DB.prepare("UPDATE entries SET status='hidden_by_admin' WHERE id=?").bind(hidden).run();
  await env.DB.prepare("UPDATE entries SET avatar_version='existing' WHERE id=?").bind(id).run();
  await setSiteState(
    db,
    "refresh_progress_v1",
    JSON.stringify({ nextId: id, avatarNextId: 1, cycle: 0, lastScheduledTime: 0, lease: null }),
  );
  const tg = fakeTelegram({ visible: "group", hidden: "group" });
  const result = await runRefresh(env, T0, tg);
  expect(result.lane).toBe("regular");
  expect(result.processed).toEqual(["visible"]);
  expect(tg.tme("hidden")).toHaveLength(0);
  expect(JSON.parse((await getSiteState(db, "refresh_progress_v1")) ?? "null")).toMatchObject({
    avatarNextId: 1,
    lease: null,
  });
});

test.each(["banned", "not_found", "channel"] as const)(
  "avatar lane cannot mutate health for %s",
  async (shape) => {
    const id = await addEntry("suspect", { kind: "group" });
    await env.DB.prepare(
      "UPDATE entries SET fail_count=9, liveness='type_changed', first_fail_at=? WHERE id=?",
    )
      .bind(T0 - 1000, id)
      .run();
    await setSiteState(
      db,
      "refresh_progress_v1",
      JSON.stringify({ nextId: 1, avatarNextId: 1, cycle: 0, lastScheduledTime: 0, lease: null }),
    );
    const tg = fakeTelegram({ suspect: shape });
    const run = await runRefresh(adminEnv, T0, tg);
    expect(run.lane).toBe("missing_avatar");
    expect(run.hidden).toEqual([]);
    expect(run.restored).toEqual([]);
    expect(await entry("suspect")).toMatchObject({
      status: "approved",
      failCount: 9,
      liveness: "type_changed",
      firstFailAt: T0 - 1000,
    });
    expect(tg.calls.some((call) => call.url.includes("api.telegram.org"))).toBe(false);
  },
);

test("avatar lane writes the image without changing profile, stats or post media", async () => {
  const id = await addEntry("photo", { kind: "channel" });
  const before = await entry("photo");
  const stats = await statsOf(id);
  await setSiteState(
    db,
    "refresh_progress_v1",
    JSON.stringify({ nextId: 1, avatarNextId: 1, cycle: 0, lastScheduledTime: 0, lease: null }),
  );
  const result = await runRefresh(env, T0, fakeTelegram({ photo: "channel" }));
  expect(result.lane).toBe("missing_avatar");
  expect((await entry("photo")).avatarVersion).not.toBeNull();
  expect(await entry("photo")).toMatchObject({
    title: before.title,
    description: before.description,
    verified: before.verified,
    lang: before.lang,
  });
  expect(await statsOf(id)).toEqual(stats);
  expect((await env.MEDIA.list()).objects.map((o) => o.key)).toEqual(["avatars/photo.jpg"]);
});

test("exhausted sibling budget performs no fetch or checkpoint write", async () => {
  await addEntry("budget");
  const tg = fakeTelegram({ budget: "channel" });
  const before = await getSiteState(db, "refresh_progress_v1");
  const run = await runRefresh(env, T0, tg, 39);
  expect(run.subrequests).toBe(39);
  expect(tg.calls).toEqual([]);
  expect(await getSiteState(db, "refresh_progress_v1")).toEqual(before);
});
test("source cooldown survives cron ticks and clears only after a successful later probe", async () => {
  const id = await addEntry("source", { kind: "group" });
  const first = await runRefresh(env, T0, fakeTelegram({ source: "rate_limited" }));
  expect(first.subrequests).toBeLessThanOrEqual(45);
  const healthy = fakeTelegram({ source: "group" });
  const skipped = await runRefresh(env, T0 + MINUTE, healthy);
  expect(healthy.tme("source")).toEqual([]);
  expect(skipped.deferred).toContain("source");
  const recovered = await runRefresh(env, T0 + 6 * MINUTE, healthy);
  expect(recovered.subrequests).toBeLessThanOrEqual(45);
  expect((await listEntryHealth(db, [id])).get(id)?.publicState).toBe("accessible");
  expect((await entry("source")).status).toBe("approved");
});

test("a full-write tick remains bounded with 2092 directory entries", async () => {
  await setSiteState(
    db,
    "refresh_progress_v1",
    JSON.stringify({ nextId: 1, cycle: 0, lastScheduledTime: 0, lease: null }),
  );
  for (let start = 1; start <= 2092; start += 100) {
    await env.DB.batch(
      Array.from({ length: Math.min(100, 2093 - start) }, (_, i) =>
        env.DB.prepare(
          "INSERT INTO entries(id,username,kind,category_id,title,listed_at,updated_at) VALUES(?,?,'channel',1,'scale',?,?)",
        ).bind(start + i, `scale_${start + i}`, T0, T0),
      ),
    );
  }
  const tg = fakeTelegram(
    Object.fromEntries(
      Array.from({ length: 2092 }, (_, i) => [`scale_${i + 1}`, "channel" as const]),
    ),
  );
  const run = await runRefresh(env, T0, tg);
  expect(run.subrequests).toBeLessThanOrEqual(45);
  expect(run.processed.length).toBeGreaterThan(0);
  expect(run.deferred.length).toBeGreaterThan(0);
  expect(run.processed.length + run.deferred.length).toBe(6);
  for (const name of run.deferred) expect(tg.tme(name)).toHaveLength(0);
  expect(await env.DB.prepare("SELECT count(*) FROM entry_health").first("count(*)")).toBe(
    run.processed.length,
  );
  console.log(
    "health-integration-scale",
    JSON.stringify({
      entries: 2092,
      batch: 6,
      subrequests: run.subrequests,
      processed: run.processed.length,
      deferred: run.deferred.length,
      rowsWritten: run.rowsWritten,
    }),
  );
});

test.each([false, true])(
  "cron diagnostics retain target, lane, backoff and recovery (avatar=%s)",
  async (avatar) => {
    const id = await addEntry("diagnostic_group", { kind: "group" });
    if (avatar)
      await setSiteState(
        db,
        "refresh_progress_v1",
        JSON.stringify({
          nextId: id,
          avatarNextId: id,
          cycle: 0,
          lastScheduledTime: 0,
          lease: null,
        }),
      );
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      const site: Record<string, Behaviour> = { diagnostic_group: "rate_limited" };
      const tg = fakeTelegram(site);
      const failed = await runRefresh(env, T0, tg);
      expect(failed.subrequests).toBeLessThanOrEqual(45);
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          event: "health_source_failure",
          trigger: avatar ? "cron_avatar" : "cron_refresh",
          target: "diagnostic_group",
          httpStatus: 429,
          requestKind: "profile",
        }),
      );
      expect(info).toHaveBeenCalledWith(
        expect.objectContaining({ event: "health_source_backoff", accepted: true }),
      );
      site.diagnostic_group = "group";
      await runRefresh(env, T0 + REFRESH_INTERVAL_MS, tg);
      expect(info).toHaveBeenCalledWith(
        expect.objectContaining({
          event: "health_source_recovered",
          subject: "health_source_v1:tme_profile",
          target: "diagnostic_group",
          previousFailures: 1,
        }),
      );
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  },
);

test("cron saves a malformed profile within budget without probing another channel", async () => {
  await addEntry("diagnostic_group", { kind: "group" });
  const fetch = vi.fn(
    async (_input: string) => new Response('<div class="tgme_page">unrecognized</div>'),
  );
  const result = await runRefresh(env, T0, { fetch });
  expect(result.subrequests).toBeLessThanOrEqual(45);
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(["https://t.me/diagnostic_group"]);
  expect(await listProfileFailures(db, T0)).toMatchObject([
    { target: "diagnostic_group", trigger: "cron_refresh", decision: null },
  ]);
  expect((await entry("diagnostic_group")).status).toBe("approved");
});
