import { env } from "cloudflare:workers";
import {
  claimFeaturedGeneration,
  createDb,
  readFeaturedAuthority,
  saveFeaturedConfig,
  saveFeaturedRule,
  stageFeaturedPublication,
} from "@tgbox/db";
import {
  defaultFeaturedConfig,
  HOME_FEATURED_KEY,
  HOME_FEATURED_MAX_AGE_MS,
  parseFeaturedPayload,
} from "@tgbox/shared";
import { beforeEach, expect, test } from "vitest";
import {
  type FeaturedCacheWriter,
  refreshFeaturedPublication,
} from "../src/home-featured-publication.ts";

const db = createDb(env.DB);
let start = 0;
let clock = 0;
let writes: { raw: string; expiration: number }[];
const cache: FeaturedCacheWriter = {
  async put(key, raw, options) {
    expect(key).toBe(HOME_FEATURED_KEY);
    writes.push({ raw, expiration: options.expiration });
  },
};
const runtime = () => ({ db, cache, mediaOrigin: "https://media.example", now: () => clock });

import { readAdminFeatured } from "../../../apps/admin/src/server/home-featured.ts";
import { previewAdminFeatured } from "../../../apps/admin/src/server/home-featured-operations.ts";

const config = { ...defaultFeaturedConfig, enabled: true, count: 4 };
const latest = () => {
  const value = writes.at(-1);
  if (!value) throw new Error("No published bundle");
  return JSON.parse(value.raw);
};
beforeEach(async () => {
  start = Date.now();
  clock = start;
  writes = [];
  await env.DB.batch([
    env.DB.prepare("DELETE FROM home_featured_rules"),
    env.DB.prepare("DELETE FROM home_featured_pages"),
    env.DB.prepare("DELETE FROM home_featured_deployments"),
    env.DB.prepare("DELETE FROM home_featured_control"),
    env.DB.prepare("DELETE FROM entries WHERE id>=9000 AND id<9100"),
    env.DB.prepare(
      "INSERT INTO home_featured_control(id,config_json,active_deployment) VALUES(1,?,'test-build')",
    ).bind(JSON.stringify(config)),
    env.DB.prepare(
      "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at,confirmed_at) VALUES('test-build','abc',36,?,?)",
    ).bind(start - 1, start - 1),
  ]);
  for (let i = 0; i < 12; i++) {
    const username = `entry_${i}`;
    await env.DB.prepare(`INSERT INTO entries(id,username,kind,category_id,title,description,lang,listed_at,updated_at)
      VALUES(?,?,'bot',1,'Resource','A useful original resource description.',?,?,?)`)
      .bind(9000 + i, username, i % 2 ? "en" : "zh", start - 1000, start - 1000)
      .run();
    for (const locale of ["zh", "zh-hant", "en"]) {
      const card = {
        username,
        kind: "bot",
        title: `${locale} Resource ${i}`,
        category: `topic-${i % 3}`,
        categoryName: `${locale} Topic`,
        avatar: `https://media.example/avatars/${username}.jpg`,
        verified: false,
      };
      await env.DB.prepare(`INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind,card_json)
        VALUES('test-build',?,?,?,'bot',?)`)
        .bind(locale, 9000 + i, username, JSON.stringify(card))
        .run();
    }
  }
});

test("shared page set publishes the newly proven build and still checks current entry authority", async () => {
  await env.DB.prepare(
    "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at,confirmed_at,page_source_id) VALUES('new-build','def',36,?,?, 'test-build')",
  )
    .bind(start, start)
    .run();
  await env.DB.prepare("UPDATE home_featured_control SET active_deployment='new-build'").run();
  expect((await readFeaturedAuthority(db, clock)).pages).toHaveLength(36);
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "kv_written",
  });
  expect(latest().deploymentId).toBe("new-build");
  await env.DB.prepare("UPDATE entries SET username='changed_identity' WHERE id=9000").run();
  expect((await readFeaturedAuthority(db, clock)).pages).toHaveLength(33);
});

test("publishes one bounded three-language bundle and distinguishes KV write from propagation", async () => {
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "kv_written",
    propagation: "pending",
  });
  expect(writes).toHaveLength(1);
  expect(latest().locales.zh).toHaveLength(4);
  expect(latest().locales.en).toHaveLength(4);
  expect(latest().locales["zh-hant"][0].title).toContain("zh-hant");
  expect(
    parseFeaturedPayload(writes[0]?.raw ?? "", clock, "https://media.example", "test-build"),
  ).not.toBeNull();
  expect(writes[0]?.expiration).toBe(Math.floor((start + HOME_FEATURED_MAX_AGE_MS) / 1000));
  expect(await env.DB.prepare("SELECT status FROM home_featured_control").first("status")).toBe(
    "kv_written",
  );
  expect(latest()).not.toHaveProperty("actor");
});

test("delta authority resolves changed cards and withdrawals without changing the retained parent", async () => {
  await env.DB.prepare(
    "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at,confirmed_at,page_parent_id) VALUES('delta','xyz',35,?,?,'test-build')",
  )
    .bind(start, start)
    .run();
  await env.DB.prepare("INSERT INTO home_featured_page_removals VALUES('delta','en',9000)").run();
  await env.DB.prepare(`INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind,card_json)
    SELECT 'delta',locale,entry_id,username,kind,json_set(card_json,'$.title','Delta card') FROM home_featured_pages WHERE deployment_id='test-build' AND locale='zh' AND entry_id=9000`).run();
  await env.DB.prepare("UPDATE home_featured_control SET active_deployment='delta'").run();
  const state = await readFeaturedAuthority(db, clock);
  expect(state.pages).toHaveLength(35);
  expect(
    state.pages.some(
      (r) =>
        (r as Record<string, unknown>).entry_id === 9000 &&
        (r as Record<string, unknown>).locale === "en",
    ),
  ).toBe(false);
  expect(
    state.pages.find(
      (r) =>
        (r as Record<string, unknown>).entry_id === 9000 &&
        (r as Record<string, unknown>).locale === "zh",
    ),
  ).toMatchObject({
    card_json: expect.stringContaining("Delta card"),
  });
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "kv_written",
  });
  expect(latest().deploymentId).toBe("delta");
  await env.DB.prepare("UPDATE home_featured_control SET active_deployment='test-build'").run();
  const parent = await readFeaturedAuthority(db, clock);
  expect(parent.pages).toHaveLength(36);
  expect(
    parent.pages.find(
      (r) =>
        (r as Record<string, unknown>).entry_id === 9000 &&
        (r as Record<string, unknown>).locale === "zh",
    ),
  ).toMatchObject({
    card_json: expect.not.stringContaining("Delta card"),
  });
});
test("real local Workers KV round-trip uses the shared key and immutable absolute expiration", async () => {
  await env.PUBLIC_CACHE.delete(HOME_FEATURED_KEY);
  expect(
    await refreshFeaturedPublication({ ...runtime(), cache: env.PUBLIC_CACHE }, "cron"),
  ).toMatchObject({ status: "kv_written" });
  const raw = await env.PUBLIC_CACHE.get(HOME_FEATURED_KEY);
  expect(raw).not.toBeNull();
  expect(
    parseFeaturedPayload(raw ?? "", clock, "https://media.example", "test-build")?.locales.zh,
  ).toHaveLength(4);
  const list = await env.PUBLIC_CACHE.list({ prefix: HOME_FEATURED_KEY });
  expect(list.keys).toHaveLength(1);
  expect(list.keys[0]?.expiration).toBe(Math.floor((start + HOME_FEATURED_MAX_AGE_MS) / 1000));
  await env.PUBLIC_CACHE.delete(HOME_FEATURED_KEY);
});
test("cron renewals keep the cycle stable; explicit rotation persists a new cycle", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  const first = latest();
  const seed = await env.DB.prepare("SELECT cycle_seed FROM home_featured_control").first(
    "cycle_seed",
  );
  clock += 300_000;
  await refreshFeaturedPublication(runtime(), "cron");
  expect(latest().locales).toEqual(first.locales);
  expect(latest().generation).toBeGreaterThan(first.generation);
  expect(latest().authorityCheckedAt).toBe(clock);
  expect(
    await env.DB.prepare("SELECT cycle_seed FROM home_featured_control").first("cycle_seed"),
  ).toBe(seed);
  clock += 1000;
  await refreshFeaturedPublication(runtime(), "rotate");
  expect(
    await env.DB.prepare("SELECT cycle_seed FROM home_featured_control").first("cycle_seed"),
  ).not.toBe(seed);
});
test("daily expiry rotates while preserving a separate previous-cycle set", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  const previous = latest().locales;
  clock += 86_400_000;
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "kv_written",
  });
  const row = await env.DB.prepare(
    "SELECT previous_cycle_json FROM home_featured_control",
  ).first<string>("previous_cycle_json");
  expect(JSON.parse(row ?? "{}").zh).toEqual(
    previous.zh.map((c: { username: string }) => c.username),
  );
});
test("a safety renewal preserves eligible current-cycle resources when source priorities change", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  const selected: string[] = latest().locales.zh.map((c: { username: string }) => c.username);
  await env.DB.prepare("UPDATE entries SET listed_at=? WHERE id>=9000 AND id<9100")
    .bind(start - 40 * 86_400_000)
    .run();
  clock += 300_000;
  await refreshFeaturedPublication(runtime(), "cron");
  expect(latest().locales.zh.map((c: { username: string }) => c.username)).toEqual(selected);
  const removed = selected[0];
  if (!removed) throw new Error("Missing selected fixture");
  await env.DB.prepare("UPDATE entries SET liveness='banned' WHERE username=?").bind(removed).run();
  clock += 300_000;
  await refreshFeaturedPublication(runtime(), "cron");
  const names = latest().locales.zh.map((c: { username: string }) => c.username);
  expect(names).not.toContain(removed);
  for (const name of selected.slice(1)) expect(names).toContain(name);
});
test("disabled configuration writes an explicit empty tombstone", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  clock += 1000;
  await saveFeaturedConfig(db, { ...config, enabled: false }, 0, "test", clock);
  await refreshFeaturedPublication(runtime(), "refresh");
  expect(latest().enabled).toBe(false);
  expect(latest().locales).toEqual({ zh: [], "zh-hant": [], en: [] });
  const count = writes.length;
  clock += 300_000;
  expect(await refreshFeaturedPublication(runtime(), "cron")).toEqual({ status: "disabled" });
  expect(writes).toHaveLength(count);
});
test("D1 staging rejects a fabricated extension of a generation's original expiry", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  const p = latest();
  clock += 1000;
  const lease = await claimFeaturedGeneration(db, 0, clock);
  if (!lease) throw new Error("Lease missing");
  const forged = {
    ...p,
    generation: lease.generation,
    authorityCheckedAt: clock,
    generatedAt: clock,
    validUntil: lease.lease_until - 1,
  };
  expect(
    await stageFeaturedPublication(
      db,
      lease,
      forged,
      { seed: "test", startedAt: clock, previousJson: '{"zh":[],"zh-hant":[],"en":[]}' },
      clock,
    ),
  ).toBe(false);
});
test("unconfirmed or incomplete deployment manifests cannot yield recommendations", async () => {
  await env.DB.prepare("UPDATE home_featured_deployments SET confirmed_at=NULL").run();
  await refreshFeaturedPublication(runtime(), "cron");
  expect(latest().locales.zh).toEqual([]);
  await env.DB.prepare("UPDATE home_featured_deployments SET confirmed_at=?,expected_count=37")
    .bind(start)
    .run();
  clock += 300_000;
  await refreshFeaturedPublication(runtime(), "cron");
  expect(latest().locales.zh).toEqual([]);
});
test("authority updates, translated cards, and exclusions cannot bypass source eligibility", async () => {
  await env.DB.prepare("UPDATE entries SET status='removed' WHERE id=9000").run();
  await env.DB.prepare("UPDATE entries SET username='renamed' WHERE id=9002").run();
  await env.DB.prepare("UPDATE entries SET lang='ru' WHERE id=9004").run();
  await saveFeaturedRule(
    db,
    { entryId: 9006, username: "entry_6", kind: "bot", locale: "zh", mode: "excluded" },
    0,
    "test",
    clock,
  );
  await refreshFeaturedPublication(runtime(), "cron");
  const names = latest().locales.zh.map((c: { username: string }) => c.username);
  expect(names).not.toContain("entry_0");
  expect(names).not.toContain("entry_2");
  expect(names).not.toContain("entry_4");
  expect(names).not.toContain("entry_6");
});
test("failed KV write preserves the previous bundle and the generated cycle for retry", async () => {
  await refreshFeaturedPublication(runtime(), "cron");
  const previous = writes.at(-1);
  clock += 300_000;
  const broken = {
    ...runtime(),
    cache: {
      async put() {
        throw new Error("upstream private details");
      },
    },
  };
  expect(await refreshFeaturedPublication(broken, "cron")).toMatchObject({
    status: "failed",
    phase: "kv_write",
  });
  expect(writes.at(-1)).toEqual(previous);
  expect(
    await env.DB.prepare("SELECT published_generation FROM home_featured_control").first(
      "published_generation",
    ),
  ).toBe(JSON.parse(previous?.raw ?? "{}").generation);
  expect(await env.DB.prepare("SELECT error FROM home_featured_control").first("error")).toBe(
    "kv_write",
  );
  clock += 1000;
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "kv_written",
  });
  expect(latest().locales).toEqual(JSON.parse(previous?.raw ?? "{}").locales);
});
test("concurrent job is busy while the first external write is suspended", async () => {
  let release: () => void = () => undefined;
  let entered: () => void = () => undefined;
  const ready = new Promise<void>((resolve) => {
    entered = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const first = refreshFeaturedPublication(
    {
      ...runtime(),
      cache: {
        async put(key, raw, options) {
          entered();
          await pending;
          await cache.put(key, raw, options);
        },
      },
    },
    "cron",
  );
  await ready;
  expect(await refreshFeaturedPublication(runtime(), "rotate")).toEqual({ status: "busy" });
  release();
  await first;
  expect(writes).toHaveLength(1);
});
test("stale external write is detected and repaired with the newer disabled bundle", async () => {
  let intercepted = false;
  const racing: FeaturedCacheWriter = {
    async put(key, raw, options) {
      if (!intercepted) {
        intercepted = true;
        clock += 1000;
        await saveFeaturedConfig(db, { ...config, enabled: false }, 0, "test", clock);
        expect(await refreshFeaturedPublication(runtime(), "refresh")).toMatchObject({
          status: "kv_written",
        });
      }
      await cache.put(key, raw, options);
    },
  };
  expect(await refreshFeaturedPublication({ ...runtime(), cache: racing }, "cron")).toEqual({
    status: "stale",
  });
  expect(latest().enabled).toBe(false);
  expect(writes).toHaveLength(3);
  expect(writes[1]?.expiration).toBe(Math.floor((start + HOME_FEATURED_MAX_AGE_MS) / 1000));
});
test("overlong generation never writes a newly extended safety lifetime", async () => {
  let calls = 0;
  const delayed = {
    ...runtime(),
    now: () => (calls++ === 0 ? start : start + HOME_FEATURED_MAX_AGE_MS + 1),
  };
  expect(await refreshFeaturedPublication(delayed, "cron")).toMatchObject({
    status: "failed",
    phase: "generate",
  });
  expect(writes).toHaveLength(0);
});
test("deployment changes during KV write cannot be recorded as a current-build publication", async () => {
  const switched: FeaturedCacheWriter = {
    async put(key, raw, options) {
      await env.DB.prepare(
        "UPDATE home_featured_control SET active_deployment='other-build'",
      ).run();
      await cache.put(key, raw, options);
    },
  };
  expect(await refreshFeaturedPublication({ ...runtime(), cache: switched }, "cron")).toEqual({
    status: "stale",
  });
  expect(
    parseFeaturedPayload(writes.at(-1)?.raw ?? "", clock, "https://media.example", "other-build"),
  ).toBeNull();
  expect(await env.DB.prepare("SELECT status FROM home_featured_control").first("status")).toBe(
    "failed",
  );
});
test("failed stale-write repair cannot make an expired old payload valid again", async () => {
  let intercepted = false;
  const racing: FeaturedCacheWriter = {
    async put(key, raw, options) {
      if (intercepted) throw new Error("repair unavailable");
      intercepted = true;
      clock += HOME_FEATURED_MAX_AGE_MS + 1000;
      await saveFeaturedConfig(db, { ...config, enabled: false }, 0, "test", clock);
      await refreshFeaturedPublication(runtime(), "refresh");
      // Simulate the worst ordering even though a real expired KV put may be rejected.
      await cache.put(key, raw, options);
    },
  };
  expect(await refreshFeaturedPublication({ ...runtime(), cache: racing }, "cron")).toMatchObject({
    status: "failed",
    phase: "commit",
  });
  expect(
    parseFeaturedPayload(writes.at(-1)?.raw ?? "", clock, "https://media.example", "test-build"),
  ).toBeNull();
  expect(await env.DB.prepare("SELECT status FROM home_featured_control").first("status")).toBe(
    "kv_written",
  );
});
test("unsafe media is not published and does not leak errors", async () => {
  await env.DB.prepare(
    "UPDATE home_featured_pages SET card_json=replace(card_json,'media.example','evil.example')",
  ).run();
  expect(await refreshFeaturedPublication(runtime(), "cron")).toMatchObject({
    status: "failed",
    phase: "generate",
  });
  expect(writes).toHaveLength(0);
});
test("authority bounds card JSON by UTF-8 bytes before loading candidates", async () => {
  const oversized = JSON.stringify({ unexpected: "中".repeat(1000) });
  expect(oversized.length).toBeLessThan(2048);
  expect(new TextEncoder().encode(oversized).byteLength).toBeGreaterThan(2048);
  await env.DB.prepare("UPDATE home_featured_pages SET card_json=?").bind(oversized).run();
  expect((await readFeaturedAuthority(db, clock)).pages).toHaveLength(0);
});

test("draft preview shares filtering without saving, claiming or publishing", async () => {
  const before = await env.DB.prepare("SELECT * FROM home_featured_control").first();
  const result = await previewAdminFeatured(
    db,
    { config: { ...config, count: 2 }, expectedRevision: 0 },
    "https://media.example",
    clock,
  );
  expect(result.results.zh.cards).toHaveLength(2);
  expect(result.results.en.candidateCount).toBeGreaterThan(0);
  expect(await env.DB.prepare("SELECT * FROM home_featured_control").first()).toEqual(before);
  expect(writes).toHaveLength(0);
  await expect(
    previewAdminFeatured(db, { config, expectedRevision: 99 }, "https://media.example", clock),
  ).rejects.toThrow("配置已变化");
});
test("manual generation CAS prevents replay after a completed publication and audits once", async () => {
  const expected = { revision: 0, generation: 0, actor: "email:operator" };
  const before = await env.DB.prepare(
    "SELECT COUNT(*) n FROM audit_log WHERE action='home_featured.publish'",
  ).first<number>("n");
  expect(await refreshFeaturedPublication({ ...runtime(), expected }, "rotate")).toMatchObject({
    status: "kv_written",
  });
  expect(await refreshFeaturedPublication({ ...runtime(), expected }, "rotate")).toMatchObject({
    status: "busy",
  });
  expect(writes).toHaveLength(1);
  expect(
    await env.DB.prepare(
      "SELECT COUNT(*) n FROM audit_log WHERE action='home_featured.publish'",
    ).first<number>("n"),
  ).toBe((before ?? 0) + 1);
  expect(
    await refreshFeaturedPublication(
      { ...runtime(), expected: { ...expected, revision: 99 } },
      "refresh",
    ),
  ).toMatchObject({ status: "stale" });
});
test("admin search executes real schema joins and treats SQL punctuation as literal input", async () => {
  const result = await readAdminFeatured(
    db,
    { kind: "search", query: "entry_", offset: 0 },
    "https://media.example",
    clock,
  );
  expect(result.kind === "search" && result.rows.length).toBe(12);
  expect(result.kind === "search" && result.rows[0]?.category).toBeTypeOf("string");
  const empty = await readAdminFeatured(
    db,
    { kind: "search", query: "%' OR 1=1--", offset: 0 },
    "https://media.example",
    clock,
  );
  expect(empty.kind === "search" && empty.rows).toEqual([]);
});
test("unsafe media is rejected by draft preview without changing control", async () => {
  await env.DB.prepare(
    "UPDATE home_featured_pages SET card_json=replace(card_json,'media.example','evil.example')",
  ).run();
  await expect(
    previewAdminFeatured(db, { config, expectedRevision: 0 }, "https://media.example", clock),
  ).rejects.toThrow("安全规则");
  expect(
    await env.DB.prepare("SELECT generation FROM home_featured_control").first("generation"),
  ).toBe(0);
  expect(writes).toHaveLength(0);
});

test("confirmed provenance survives later rule edits and remains private", async () => {
  await saveFeaturedRule(
    db,
    { entryId: 9001, username: "entry_1", kind: "bot", locale: "en", mode: "manual" },
    0,
    "email:operator",
    clock,
  );
  expect(await refreshFeaturedPublication(runtime(), "refresh")).toMatchObject({
    status: "kv_written",
  });
  const state = await readAdminFeatured(db, { kind: "state" }, "https://media.example", clock);
  expect(state.kind === "state" && state.confirmedSources.en.entry_1).toBe("manual");
  expect(state.kind === "state" && state.generatedAt).toBe(clock);
  expect(latest()).not.toHaveProperty("published_sources_json");
  await saveFeaturedRule(
    db,
    { entryId: 9001, username: "entry_1", kind: "bot", locale: "en", mode: "excluded" },
    1,
    "email:operator",
    clock,
  );
  const later = await readAdminFeatured(db, { kind: "state" }, "https://media.example", clock);
  expect(later.kind === "state" && later.confirmedSources.en.entry_1).toBe("manual");
  expect(later.kind === "state" && later.confirmedMatchesSaved).toBe(false);
});
test("legacy publications without provenance are unknown rather than inferred", async () => {
  await refreshFeaturedPublication(runtime(), "refresh");
  await env.DB.prepare("UPDATE home_featured_control SET published_sources_json=NULL").run();
  const state = await readAdminFeatured(db, { kind: "state" }, "https://media.example", clock);
  expect(
    state.kind === "state" &&
      Object.values(state.confirmedSources.en).every((v) => v === "unknown"),
  ).toBe(true);
});
test("missing provenance migration fails before any KV write", async () => {
  await env.DB.prepare(
    "ALTER TABLE home_featured_control RENAME COLUMN published_sources_json TO legacy_sources_json",
  ).run();
  try {
    expect(await refreshFeaturedPublication(runtime(), "refresh")).toMatchObject({
      status: "failed",
      phase: "authority",
    });
    expect(writes).toHaveLength(0);
  } finally {
    await env.DB.prepare(
      "ALTER TABLE home_featured_control RENAME COLUMN legacy_sources_json TO published_sources_json",
    ).run();
  }
});
