import { env } from "cloudflare:workers";
import { defaultFeaturedConfig, HOME_FEATURED_MAX_AGE_MS } from "@tgbox/shared";
import { beforeAll, beforeEach, expect, test } from "vitest";
import {
  claimFeaturedGeneration,
  createDb,
  readFeaturedConfig,
  saveFeaturedConfig,
  saveFeaturedRule,
} from "./index.ts";

const db = createDb(env.DB);
const now = 1_800_000_000_000;
beforeAll(async () => {
  expect(await readFeaturedConfig(db)).toEqual({ revision: 0, config: defaultFeaturedConfig });
});
beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM home_featured_rules"),
    env.DB.prepare("DELETE FROM home_featured_pages"),
    env.DB.prepare("DELETE FROM home_featured_deployments"),
    env.DB.prepare("DELETE FROM entries WHERE id=9001"),
    env.DB.prepare("DELETE FROM audit_log WHERE action LIKE 'home_featured.%'"),
    env.DB.prepare(`UPDATE home_featured_control SET revision=0,config_json=?,mutation_token=NULL,
      generation=0,lease_token=NULL,lease_until=NULL,authority_checked_at=NULL,pending_json=NULL,
      status='saved',kv_written_at=NULL,error=NULL,active_deployment=NULL,updated_at=0 WHERE id=1`).bind(
      JSON.stringify(defaultFeaturedConfig),
    ),
  ]);
});
async function entry() {
  await env.DB.prepare(`INSERT INTO entries(id,username,kind,category_id,title,listed_at,updated_at)
    VALUES(9001,'test_bot','bot',1,'Test',?,?)`)
    .bind(now, now)
    .run();
}

test("manual generation guard and audit are one atomic batch under concurrency", async () => {
  const before = await env.DB.prepare(
    "SELECT COUNT(*) n FROM audit_log WHERE action='home_featured.publish'",
  ).first<number>("n");
  const outcomes = await Promise.all([
    claimFeaturedGeneration(db, 0, now, { generation: 0, actor: "email:a" }),
    claimFeaturedGeneration(db, 0, now, { generation: 0, actor: "email:b" }),
  ]);
  expect(outcomes.filter(Boolean)).toHaveLength(1);
  expect(
    await env.DB.prepare("SELECT generation FROM home_featured_control").first("generation"),
  ).toBe(1);
  expect(
    await env.DB.prepare(
      "SELECT COUNT(*) n FROM audit_log WHERE action='home_featured.publish'",
    ).first<number>("n"),
  ).toBe((before ?? 0) + 1);
});
test("manual publication audit failure rolls back generation and lease", async () => {
  await env.DB.prepare(
    "CREATE TRIGGER reject_featured_publish BEFORE INSERT ON audit_log WHEN NEW.action='home_featured.publish' BEGIN SELECT RAISE(ABORT,'test'); END",
  ).run();
  try {
    await expect(
      claimFeaturedGeneration(db, 0, now, { generation: 0, actor: "email:a" }),
    ).rejects.toThrow();
    expect(
      await env.DB.prepare("SELECT generation FROM home_featured_control").first("generation"),
    ).toBe(0);
    expect(
      await env.DB.prepare("SELECT lease_token FROM home_featured_control").first("lease_token"),
    ).toBeNull();
  } finally {
    await env.DB.prepare("DROP TRIGGER reject_featured_publish").run();
  }
});

test("migration seeds disabled defaults and leaves legacy settings usable", async () => {
  expect(await readFeaturedConfig(db)).toEqual({ revision: 0, config: defaultFeaturedConfig });
  await env.DB.prepare("INSERT INTO settings(key,value,updated_at) VALUES('site','{}',?)")
    .bind(now)
    .run();
  await saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 20 }, 0, "test", now);
  expect(await env.DB.prepare("SELECT value FROM settings WHERE key='site'").first("value")).toBe(
    "{}",
  );
});
test("config CAS prevents stale writes and records only successful mutations", async () => {
  expect(
    await saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 20 }, 0, "admin", now),
  ).toBe("saved");
  expect(
    await saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 22 }, 0, "stale", now),
  ).toBe("conflict");
  expect(
    await saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 20 }, 1, "admin", now),
  ).toBe("unchanged");
  expect(
    await env.DB.prepare(
      "SELECT count(*) AS n FROM audit_log WHERE action='home_featured.config'",
    ).first("n"),
  ).toBe(1);
  expect((await readFeaturedConfig(db)).revision).toBe(1);
});
test("invalid config is rejected before any revision or audit write", async () => {
  await expect(
    saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 0 }, 0, "test", now),
  ).rejects.toThrow();
  expect((await readFeaturedConfig(db)).revision).toBe(0);
});
test("audit failure rolls back the configuration mutation in the same D1 batch", async () => {
  await env.DB.prepare(`CREATE TRIGGER featured_test_audit BEFORE INSERT ON audit_log
    WHEN NEW.action='home_featured.config' BEGIN SELECT RAISE(ABORT,'test audit failure'); END`).run();
  try {
    await expect(
      saveFeaturedConfig(db, { ...defaultFeaturedConfig, count: 20 }, 0, "test", now),
    ).rejects.toThrow();
    expect(await readFeaturedConfig(db)).toEqual({ revision: 0, config: defaultFeaturedConfig });
  } finally {
    await env.DB.prepare("DROP TRIGGER featured_test_audit").run();
  }
});
test("rule identity, locale uniqueness, CAS and removal", async () => {
  await entry();
  const rule = {
    entryId: 9001,
    username: "test_bot",
    kind: "bot" as const,
    locale: "en" as const,
    mode: "manual" as const,
  };
  expect(await saveFeaturedRule(db, { ...rule, username: "wrong" }, 0, "test", now)).toBe(false);
  expect(await saveFeaturedRule(db, rule, 0, "test", now)).toBe(true);
  expect(await saveFeaturedRule(db, { ...rule, mode: "excluded" }, 0, "test", now)).toBe(false);
  expect(await saveFeaturedRule(db, { ...rule, mode: "excluded" }, 1, "test", now)).toBe(true);
  expect(await env.DB.prepare("SELECT count(*) FROM home_featured_rules").first("count(*)")).toBe(
    1,
  );
  expect(await env.DB.prepare("SELECT mode FROM home_featured_rules").first("mode")).toBe(
    "excluded",
  );
  expect(await saveFeaturedRule(db, { ...rule, mode: null }, 2, "test", now)).toBe(true);
  expect(await env.DB.prepare("SELECT count(*) FROM home_featured_rules").first("count(*)")).toBe(
    0,
  );
});
test("rule mutation invalidates a running generator and shares configuration revision", async () => {
  await entry();
  expect(await claimFeaturedGeneration(db, 0, now)).not.toBeNull();
  await saveFeaturedRule(
    db,
    { entryId: 9001, username: "test_bot", kind: "bot", locale: "zh", mode: "excluded" },
    0,
    "test",
    now + 1,
  );
  expect(
    await env.DB.prepare("SELECT lease_token FROM home_featured_control").first("lease_token"),
  ).toBeNull();
  expect(await claimFeaturedGeneration(db, 0, now + 2)).toBeNull();
  expect(await claimFeaturedGeneration(db, 1, now + 2)).not.toBeNull();
});
test("lease acquisition excludes competing writers and never renews the original generation", async () => {
  const first = await claimFeaturedGeneration(db, 0, now);
  expect(first).toMatchObject({
    generation: 1,
    authority_checked_at: now,
    lease_until: now + HOME_FEATURED_MAX_AGE_MS,
  });
  expect(await claimFeaturedGeneration(db, 0, now + 1)).toBeNull();
  const second = await claimFeaturedGeneration(db, 0, now + HOME_FEATURED_MAX_AGE_MS);
  expect(second?.generation).toBe(2);
  expect(second?.token).not.toBe(first?.token);
});
test("concurrent config updates have exactly one winner", async () => {
  const results = await Promise.all(
    [20, 22].map((count) =>
      saveFeaturedConfig(db, { ...defaultFeaturedConfig, count }, 0, "test", now),
    ),
  );
  expect(results.sort()).toEqual(["conflict", "saved"]);
});
test("deployment pages retain historical identities, reject duplicate routes and cascade by deployment", async () => {
  await env.DB.prepare(
    "INSERT INTO home_featured_deployments(id,build_revision,expected_count,created_at,confirmed_at) VALUES('build-a','abc',3,?,NULL)",
  )
    .bind(now)
    .run();
  await env.DB.prepare(
    "INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind) VALUES('build-a','en',9001,'Test_Bot','bot')",
  ).run();
  await expect(
    env.DB.prepare(
      "INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind) VALUES('build-a','en',9002,'test_bot','bot')",
    ).run(),
  ).rejects.toThrow();
  await expect(
    env.DB.prepare(
      "INSERT INTO home_featured_pages(deployment_id,locale,entry_id,username,kind) VALUES('build-a','bad',9003,'other','bot')",
    ).run(),
  ).rejects.toThrow();
  expect(
    await env.DB.prepare("SELECT confirmed_at FROM home_featured_deployments").first(
      "confirmed_at",
    ),
  ).toBeNull();
  await env.DB.prepare("DELETE FROM home_featured_deployments WHERE id='build-a'").run();
  expect(await env.DB.prepare("SELECT count(*) FROM home_featured_pages").first("count(*)")).toBe(
    0,
  );
});
