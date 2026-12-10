import { type Db, readFeaturedConfig, saveFeaturedConfig, saveFeaturedRule } from "@tgbox/db";
import { FeaturedConfig, FeaturedRuleInput, parseFeaturedPayload } from "@tgbox/shared";
import { z } from "zod";

const revision = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const offset = z.number().int().min(0).max(60_000).default(0);
export const FeaturedAdminQuery = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("state") }),
  z.strictObject({ kind: z.literal("rules"), offset }),
  z.strictObject({ kind: z.literal("search"), query: z.string().trim().min(2).max(80), offset }),
]);
export const FeaturedAdminCommand = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("config"), expectedRevision: revision, config: FeaturedConfig }),
  z.strictObject({ kind: z.literal("rule"), expectedRevision: revision, rule: FeaturedRuleInput }),
]);

/** Private admin reads. Only explicit projections leave D1; no lease tokens or pending payloads. */
export async function readAdminFeatured(
  db: Db,
  raw: unknown,
  mediaOrigin: string,
  now = Date.now(),
) {
  const input = FeaturedAdminQuery.parse(raw);
  if (input.kind === "state") {
    const row = await db.$client
      .prepare(`SELECT revision,config_json,status,generation,
      published_generation,kv_written_at,authority_checked_at,next_rotation_at,
      active_deployment,published_json FROM home_featured_control WHERE id=1`)
      .first<{
        revision: number;
        config_json: string;
        status: string;
        generation: number;
        published_generation: number | null;
        kv_written_at: number | null;
        authority_checked_at: number | null;
        next_rotation_at: number | null;
        active_deployment: string | null;
        published_json: string | null;
      }>();
    if (!row) throw new Error("Missing featured control");
    const config = FeaturedConfig.parse(JSON.parse(row.config_json));
    const confirmed =
      row.published_json && row.active_deployment
        ? parseFeaturedPayload(row.published_json, now, mediaOrigin, row.active_deployment)
        : null;
    return {
      kind: "state" as const,
      revision: row.revision,
      config,
      status: row.status,
      generation: row.generation,
      publishedGeneration: row.published_generation,
      kvWrittenAt: row.kv_written_at,
      authorityCheckedAt: row.authority_checked_at,
      nextRotationAt: row.next_rotation_at,
      deploymentId: row.active_deployment,
      // Last confirmed write is not a globally synchronized live KV read.
      confirmed,
      confirmedMatchesSaved: confirmed?.configRevision === row.revision,
    };
  }
  if (input.kind === "rules") {
    const rows = await db.$client
      .prepare(`SELECT entry_id,username,kind,locale,mode
      FROM home_featured_rules ORDER BY entry_id,locale LIMIT 51 OFFSET ?`)
      .bind(input.offset)
      .all<{
        entry_id: number;
        username: string;
        kind: string;
        locale: string;
        mode: string;
      }>();
    return {
      kind: "rules" as const,
      offset: input.offset,
      hasMore: rows.results.length > 50,
      rows: rows.results.slice(0, 50).map((r) =>
        FeaturedRuleInput.parse({
          entryId: r.entry_id,
          username: r.username,
          kind: r.kind,
          locale: r.locale,
          mode: r.mode,
        }),
      ),
    };
  }
  // Literal substring, not a SQL wildcard search. Parameters never become SQL source.
  const rows = await db.$client
    .prepare(`SELECT id,username,title,kind,category,lang,status,liveness
    FROM entries WHERE instr(lower(username),lower(?))>0 OR instr(lower(title),lower(?))>0
    ORDER BY username COLLATE NOCASE,id LIMIT 51 OFFSET ?`)
    .bind(input.query, input.query, input.offset)
    .all<{
      id: number;
      username: string;
      title: string;
      kind: string;
      category: string;
      lang: string | null;
      status: string;
      liveness: string;
    }>();
  return {
    kind: "search" as const,
    offset: input.offset,
    hasMore: rows.results.length > 50,
    rows: rows.results.slice(0, 50).map((r) => ({
      id: r.id,
      username: r.username,
      title: r.title,
      kind: r.kind,
      category: r.category,
      lang: r.lang,
      status: r.status,
      liveness: r.liveness,
    })),
  };
}

/** Saving never publishes, rotates or bypasses quality/deployment gates. Actor comes from auth. */
export async function changeAdminFeatured(db: Db, raw: unknown, actor: string, now = Date.now()) {
  const input = FeaturedAdminCommand.parse(raw);
  const status =
    input.kind === "config"
      ? await saveFeaturedConfig(db, input.config, input.expectedRevision, actor, now)
      : (await saveFeaturedRule(db, input.rule, input.expectedRevision, actor, now))
        ? "saved"
        : "not_applied";
  return { status, revision: (await readFeaturedConfig(db)).revision };
}
