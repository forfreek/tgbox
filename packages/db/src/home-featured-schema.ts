import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const homeFeaturedControl = sqliteTable(
  "home_featured_control",
  {
    id: integer().primaryKey(),
    revision: integer().notNull().default(0),
    configJson: text("config_json").notNull(),
    mutationToken: text("mutation_token"),
    generation: integer().notNull().default(0),
    leaseToken: text("lease_token"),
    leaseUntil: integer("lease_until"),
    authorityCheckedAt: integer("authority_checked_at"),
    pendingJson: text("pending_json"),
    status: text().notNull().default("saved"),
    kvWrittenAt: integer("kv_written_at"),
    error: text(),
    activeDeployment: text("active_deployment"),
    updatedAt: integer("updated_at").notNull().default(0),
    cycleSeed: text("cycle_seed"),
    cycleRevision: integer("cycle_revision"),
    cycleStartedAt: integer("cycle_started_at"),
    nextRotationAt: integer("next_rotation_at"),
    previousCycleJson: text("previous_cycle_json")
      .notNull()
      .default('{"zh":[],"zh-hant":[],"en":[]}'),
    selectionJson: text("selection_json"),
    publishedGeneration: integer("published_generation"),
    publishedJson: text("published_json"),
    publishedSourcesJson: text("published_sources_json"),
  },
  (t) => [
    check("featured_singleton", sql`${t.id}=1`),
    check("featured_revision", sql`${t.revision}>=0 AND ${t.generation}>=0`),
    check(
      "featured_json",
      sql`json_valid(${t.configJson}) AND (${t.pendingJson} IS NULL OR json_valid(${t.pendingJson}))`,
    ),
    check(
      "featured_status",
      sql`${t.status} IN ('saved','generating','generated','kv_written','failed')`,
    ),
    check(
      "featured_lease",
      sql`(${t.leaseToken} IS NULL AND ${t.leaseUntil} IS NULL) OR (${t.leaseToken} IS NOT NULL AND ${t.leaseUntil} IS NOT NULL)`,
    ),
  ],
);

// Entry FK is declared beside entries in schema.ts to avoid a circular module reference.
export const homeFeaturedDeployments = sqliteTable(
  "home_featured_deployments",
  {
    id: text().primaryKey().notNull(),
    buildRevision: text("build_revision").notNull(),
    expectedCount: integer("expected_count").notNull(),
    createdAt: integer("created_at").notNull(),
    confirmedAt: integer("confirmed_at"),
    pageSourceId: text("page_source_id"),
    pageParentId: text("page_parent_id"),
  },
  (t) => [check("featured_page_count", sql`${t.expectedCount} BETWEEN 0 AND 20000`)],
);

export const homeFeaturedCandidates = sqliteTable(
  "home_featured_candidates",
  {
    deploymentId: text("deployment_id")
      .primaryKey()
      .notNull()
      .references(() => homeFeaturedDeployments.id, { onDelete: "cascade" }),
    evidenceJson: text("evidence_json").notNull(),
    expectedRevision: integer("expected_revision").notNull(),
    expectedActive: text("expected_active"),
    createdAt: integer("created_at").notNull(),
    expiresAt: integer("expires_at").notNull(),
    status: text().notNull().default("pending"),
    attempts: integer().notNull().default(0),
    leaseToken: text("lease_token"),
    leaseUntil: integer("lease_until"),
  },
  (t) => [
    index("featured_candidates_pending").on(t.status, t.expiresAt, t.createdAt),
    check(
      "featured_candidate_evidence",
      sql`json_valid(${t.evidenceJson}) AND length(CAST(${t.evidenceJson} AS BLOB))<=8192`,
    ),
    check("featured_candidate_revision", sql`${t.expectedRevision}>=0`),
    check(
      "featured_candidate_expiry",
      sql`${t.expiresAt}>${t.createdAt} AND ${t.expiresAt}<=${t.createdAt}+1800000`,
    ),
    check("featured_candidate_status", sql`${t.status} IN ('pending','confirmed','rejected')`),
    check("featured_candidate_attempts", sql`${t.attempts} BETWEEN 0 AND 3`),
  ],
);

export const homeFeaturedPageRemovals = sqliteTable(
  "home_featured_page_removals",
  {
    deploymentId: text("deployment_id")
      .notNull()
      .references(() => homeFeaturedDeployments.id, { onDelete: "cascade" }),
    locale: text().notNull(),
    entryId: integer("entry_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.deploymentId, t.locale, t.entryId] }),
    check("featured_removal_locale", sql`${t.locale} IN ('zh','zh-hant','en')`),
  ],
);

export const homeFeaturedPages = sqliteTable(
  "home_featured_pages",
  {
    deploymentId: text("deployment_id")
      .notNull()
      .references(() => homeFeaturedDeployments.id, { onDelete: "cascade" }),
    locale: text().notNull(),
    entryId: integer("entry_id").notNull(),
    // SQL migration supplies NOCASE; this index also documents the public route identity.
    username: text().notNull(),
    kind: text().notNull(),
    cardJson: text("card_json"),
  },
  (t) => [
    primaryKey({ columns: [t.deploymentId, t.locale, t.entryId] }),
    uniqueIndex("featured_page_username").on(
      t.deploymentId,
      t.locale,
      sql`${t.username} COLLATE NOCASE`,
    ),
    check("featured_page_locale", sql`${t.locale} IN ('zh','zh-hant','en')`),
    check("featured_page_kind", sql`${t.kind} IN ('channel','group','bot')`),
  ],
);
