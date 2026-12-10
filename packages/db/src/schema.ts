import type {
  ActivityTier,
  BannerContent,
  BroadcastAudience,
  BroadcastButton,
  BroadcastFormat,
  BroadcastMedia,
  BroadcastStatus,
  EntryKind,
  EntryStatus,
  FunctionHealth,
  HealthReason,
  Liveness,
  OrderStatus,
  PaymentCurrency,
  PaymentProvider,
  ProductKind,
  PublicHealth,
  SettingsKey,
  SiteLocale,
  SubmissionStatus,
} from "@tgbox/shared";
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

// Timestamps are unix epoch milliseconds (integer columns).
export * from "./home-featured-schema.ts";

export const homeFeaturedRules = sqliteTable(
  "home_featured_rules",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    locale: text().notNull(),
    username: text().notNull(),
    kind: text().notNull(),
    mode: text().notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.locale] }),
    check("featured_rule_locale", sql`${t.locale} IN ('zh','zh-hant','en')`),
    check("featured_rule_kind", sql`${t.kind} IN ('channel','group','bot')`),
    check("featured_rule_mode", sql`${t.mode} IN ('manual','excluded')`),
  ],
);

export const aiSummarySettings = sqliteTable(
  "ai_summary_settings",
  {
    id: integer().primaryKey(),
    enabled: integer({ mode: "boolean" }).notNull().default(false),
    autoScan: integer("auto_scan", { mode: "boolean" }).notNull().default(false),
    model: text().notNull().default("disabled"),
    promptVersion: text("prompt_version").notNull().default("v1"),
    paramsVersion: text("params_version").notNull().default("v1"),
    dailyCalls: integer("daily_calls").notNull().default(100),
    dailyNeurons: integer("daily_neurons").notNull().default(10000),
    reservation: integer().notNull().default(100),
    maxAttempts: integer("max_attempts").notNull().default(3),
  },
  (t) => [
    check(
      "ai_summary_settings_valid",
      sql`${t.id} = 1 AND ${t.dailyCalls} >= 0 AND ${t.dailyNeurons} >= 0 AND ${t.reservation} > 0 AND ${t.maxAttempts} BETWEEN 1 AND 10`,
    ),
  ],
);

export const aiSummarySources = sqliteTable("ai_summary_sources", {
  entryId: integer("entry_id")
    .primaryKey()
    .references(() => entries.id, { onDelete: "cascade" }),
  generation: integer().notNull(),
  fingerprint: text().notNull(),
  input: text().notNull(),
  decision: text().notNull(),
  sourceGuard: text("source_guard").notNull(),
  observationToken: text("observation_token").notNull(),
  locked: integer({ mode: "boolean" }).notNull().default(false),
  editVersion: integer("edit_version").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const aiSummaryJobs = sqliteTable(
  "ai_summary_jobs",
  {
    id: text().primaryKey(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    generation: integer().notNull(),
    fingerprint: text().notNull(),
    input: text().notNull(),
    sourceGuard: text("source_guard").notNull(),
    model: text().notNull(),
    promptVersion: text("prompt_version").notNull(),
    paramsVersion: text("params_version").notNull(),
    editVersion: integer("edit_version").notNull(),
    status: text().notNull(),
    reason: text(),
    priority: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    dueAt: integer("due_at").notNull(),
    dispatchedAt: integer("dispatched_at"),
    leaseToken: text("lease_token"),
    leaseUntil: integer("lease_until"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("ai_summary_job_variant").on(
      t.entryId,
      t.generation,
      t.model,
      t.promptVersion,
      t.paramsVersion,
    ),
    index("ai_summary_jobs_due").on(t.status, t.dueAt, t.priority),
    index("ai_summary_jobs_entry").on(t.entryId, t.generation),
    check(
      "ai_summary_job_status",
      sql`${t.status} IN ('pending','queued','running','retry_wait','succeeded','skipped','blocked','superseded','failed')`,
    ),
  ],
);

/** Reservations are immutable, including calls whose outcome was lost on Worker termination. */
export const aiSummaryAttempts = sqliteTable(
  "ai_summary_attempts",
  {
    token: text().primaryKey(),
    // Preserve quota reservations when a resource/job is permanently deleted.
    jobId: text("job_id").notNull(),
    attempt: integer().notNull(),
    day: text().notNull(),
    neurons: integer().notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("ai_summary_attempts_day").on(t.day),
    uniqueIndex("ai_summary_attempt_number").on(t.jobId, t.attempt),
    check("ai_summary_attempt_positive", sql`${t.neurons} > 0 AND ${t.attempt} > 0`),
  ],
);

export const aiSummaryRevisions = sqliteTable(
  "ai_summary_revisions",
  {
    id: text().primaryKey(),
    jobId: text("job_id")
      .notNull()
      .unique()
      .references(() => aiSummaryJobs.id, { onDelete: "cascade" }),
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    generation: integer().notNull(),
    editVersion: integer("edit_version").notNull(),
    input: text().notNull(),
    output: text().notNull(),
    reviewStatus: text("review_status").notNull().default("pending"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("ai_summary_revisions_entry").on(t.entryId, t.createdAt)],
);

/** Public build projection. No actor, private revisions, prompts or source bodies. */
export const aiSummaryPublic = sqliteTable("ai_summary_public", {
  entryId: integer("entry_id")
    .primaryKey()
    .references(() => entries.id, { onDelete: "cascade" }),
  zh: text().notNull(),
  hant: text().notNull(),
  en: text().notNull(),
  fingerprint: text().notNull(),
  // 1 = human three-language text; 2 = machine zh/en with hant derived during static build.
  contractVersion: integer("contract_version").notNull().default(1),
});

export const aiSummaryReviews = sqliteTable(
  "ai_summary_reviews",
  {
    entryId: integer("entry_id")
      .primaryKey()
      .references(() => entries.id, { onDelete: "cascade" }),
    revisionId: text("revision_id").references(() => aiSummaryRevisions.id, {
      onDelete: "cascade",
    }),
    zh: text().notNull(),
    hant: text().notNull(),
    en: text().notNull(),
    status: text().notNull().default("draft"),
    version: integer().notNull(),
    actor: text().notNull(),
    updatedAt: integer("updated_at").notNull(),
    sampledAt: integer("sampled_at"),
  },
  (t) => [check("ai_summary_review_status", sql`${t.status} IN ('draft','approved','withdrawn')`)],
);

export const manualIntroVersions = sqliteTable(
  "manual_intro_versions",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    version: integer().notNull(),
    zh: text().notNull(),
    hant: text().notNull(),
    en: text().notNull(),
    kind: text().notNull(),
    actor: text().notNull(),
    createdAt: integer("created_at").notNull(),
    token: text().notNull().unique(),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.version] }),
    check("manual_intro_kind", sql`${t.kind} IN ('draft','published','restored')`),
  ],
);

export const aiSummaryRuns = sqliteTable(
  "ai_summary_runs",
  {
    id: text().primaryKey(),
    cursor: integer().notNull().default(0),
    upperBound: integer("upper_bound").notNull(),
    status: text().notNull().default("active"),
    leaseToken: text("lease_token"),
    leaseUntil: integer("lease_until"),
  },
  (t) => [check("ai_summary_run_status", sql`${t.status} IN ('active','paused','completed')`)],
);

export const categories = sqliteTable(
  "categories",
  {
    id: integer().primaryKey(),
    slug: text().notNull(),
    kind: text().$type<EntryKind>().notNull(),
    nameZh: text("name_zh").notNull(),
    nameEn: text("name_en").notNull(),
    sort: integer().notNull(),
    /** Icon key rendered by the web (see `categoryIcons` in @tgbox/shared); null = generic icon. */
    icon: text(),
  },
  // Conflict target for taxonomy sync; slugs repeat across kinds.
  (t) => [uniqueIndex("categories_kind_slug_unique").on(t.kind, t.slug)],
);

export const tags = sqliteTable("tags", {
  id: integer().primaryKey(),
  slug: text().notNull().unique(),
  nameZh: text("name_zh").notNull(),
  nameEn: text("name_en").notNull(),
});

export const entries = sqliteTable(
  "entries",
  {
    id: integer().primaryKey(),
    username: text().notNull().unique(),
    /** Reviewed opt-in bot deep-link payload; null for legacy and non-bot rows. */
    startPayload: text("start_payload"),
    kind: text().$type<EntryKind>().notNull(),
    categoryId: integer("category_id").notNull(),
    title: text().notNull(),
    description: text().notNull().default(""),
    /**
     * Workers AI translations of `description`, written by the hourly cron. Both are cleared when
     * the source description changes, so a stale translation never reaches the site.
     */
    descriptionZh: text("description_zh"),
    descriptionEn: text("description_en"),
    /** Last translation attempt, including the ones skipped as too short/long (so they aren't retried). */
    descriptionTranslatedAt: integer("description_translated_at"),
    lang: text(),
    verified: integer({ mode: "boolean" }).notNull().default(false),
    avatarVersion: text("avatar_version"),
    tgCreatedAt: integer("tg_created_at"),
    listedAt: integer("listed_at").notNull(),
    status: text().$type<EntryStatus>().notNull().default("approved"),
    liveness: text().$type<Liveness>().notNull().default("active"),
    failCount: integer("fail_count").notNull().default(0),
    firstFailAt: integer("first_fail_at"),
    lastFailAt: integer("last_fail_at"),
    isPromoted: integer("is_promoted", { mode: "boolean" }).notNull().default(false),
    /** Hide every post preview of this entry on the site. */
    hidePosts: integer("hide_posts", { mode: "boolean" }).notNull().default(false),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    check(
      "entries_start_payload_valid",
      sql`${t.startPayload} IS NULL OR (${t.kind} = 'bot' AND length(${t.startPayload}) BETWEEN 1 AND 64 AND instr(${t.startPayload}, char(0)) = 0 AND ${t.startPayload} NOT GLOB '*[^A-Za-z0-9_-]*')`,
    ),
  ],
);

export const entryStats = sqliteTable("entry_stats", {
  entryId: integer("entry_id").primaryKey(),
  members: integer(),
  online: integer(),
  activityTier: integer("activity_tier").$type<ActivityTier>(),
  statsWrittenAt: integer("stats_written_at").notNull(),
});

export const entryTags = sqliteTable(
  "entry_tags",
  {
    entryId: integer("entry_id").notNull(),
    tagId: integer("tag_id").notNull(),
  },
  (t) => [primaryKey({ columns: [t.entryId, t.tagId] })],
);

export const submissions = sqliteTable(
  "submissions",
  {
    id: integer().primaryKey(),
    tgUserId: integer("tg_user_id").notNull(),
    username: text().notNull(),
    kind: text().$type<EntryKind>().notNull(),
    categoryId: integer("category_id").notNull(),
    tagIds: text("tag_ids", { mode: "json" }).$type<number[]>().notNull(),
    fetchedTitle: text("fetched_title"),
    fetchedDescription: text("fetched_description"),
    fetchedMembers: integer("fetched_members"),
    status: text().$type<SubmissionStatus>().notNull().default("pending"),
    rejectReason: text("reject_reason"),
    reviewerId: integer("reviewer_id"),
    reviewedAt: integer("reviewed_at"),
    createdAt: integer("created_at").notNull(),
    adminMessageId: integer("admin_message_id"),
  },
  (t) => [
    uniqueIndex("submissions_pending_username_unique")
      .on(t.username)
      .where(sql`status = 'pending'`),
    // The Mini App lists a user's own submissions on every app open (see .agents/database.md).
    index("submissions_user").on(t.tgUserId, t.id),
  ],
);

export const blacklist = sqliteTable(
  "blacklist",
  {
    type: text().$type<"user" | "username">().notNull(),
    value: text().notNull(),
    reason: text(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.type, t.value] })],
);

export const botDrafts = sqliteTable("bot_drafts", {
  tgUserId: integer("tg_user_id").primaryKey(),
  step: text().notNull(),
  payload: text({ mode: "json" }).$type<unknown>().notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const siteState = sqliteTable("site_state", {
  key: text().primaryKey(),
  value: text().notNull(),
});

// Append-only admin/bot action log. Only the primary key: every extra index costs a row per write.
export const auditLog = sqliteTable("audit_log", {
  id: integer().primaryKey(),
  /** `tg:<user id>`, `email:<address>` or `system` */
  actor: text().notNull(),
  action: text().notNull(),
  target: text(),
  payload: text({ mode: "json" }).$type<unknown>(),
  createdAt: integer("created_at").notNull(),
});

// One row per top-level settings key; `value` is JSON validated by the zod schemas in @tgbox/shared.
export const settings = sqliteTable("settings", {
  key: text().$type<SettingsKey>().primaryKey(),
  value: text().notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/** Third-party secrets entered in the admin, AES-GCM encrypted with SETTINGS_KEY. Write-only. */
export const credentials = sqliteTable("credentials", {
  key: text().$type<"cryptopay_token" | "trongrid_key">().primaryKey(),
  ciphertext: text().notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/** Chats the bot is a member of (from `my_chat_member`), for picking review/publish chats. */
export const botChats = sqliteTable("bot_chats", {
  chatId: text("chat_id").primaryKey(),
  type: text().$type<"private" | "group" | "supergroup" | "channel">().notNull(),
  title: text().notNull(),
  username: text(),
  /** Telegram chat member status of the bot: creator, administrator, member, restricted, left, kicked. */
  status: text().notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const products = sqliteTable("products", {
  id: integer().primaryKey(),
  kind: text().$type<ProductKind>().notNull(),
  nameZh: text("name_zh").notNull(),
  nameEn: text("name_en").notNull(),
  days: integer().notNull(),
  priceStars: integer("price_stars").notNull(),
  /** Decimal string, e.g. "10" or "9.5". */
  priceUsdt: text("price_usdt").notNull(),
  /** Concurrent slots for the kind = max `slots` over that kind's products. */
  slots: integer().notNull(),
  active: integer({ mode: "boolean" }).notNull().default(true),
  sort: integer().notNull().default(0),
});

// Private (user ids): never exported to the site build.
export const orders = sqliteTable(
  "orders",
  {
    id: integer().primaryKey(),
    tgUserId: integer("tg_user_id").notNull(),
    productId: integer("product_id").notNull(),
    kind: text().$type<ProductKind>().notNull(),
    days: integer().notNull(),
    targetUsername: text("target_username"),
    banner: text({ mode: "json" }).$type<BannerContent>(),
    status: text().$type<OrderStatus>().notNull().default("pending"),
    provider: text().$type<PaymentProvider>(),
    amount: text(),
    currency: text().$type<PaymentCurrency>(),
    invoiceId: text("invoice_id"),
    chargeId: text("charge_id"),
    note: text(),
    createdAt: integer("created_at").notNull(),
    paidAt: integer("paid_at"),
    startsAt: integer("starts_at"),
    endsAt: integer("ends_at"),
    /** Set once the renewal reminder was sent. */
    remindedAt: integer("reminded_at"),
  },
  (t) => [
    // Idempotency for payment callbacks; partial so unpaid orders don't pay the index row.
    uniqueIndex("orders_provider_charge_unique")
      .on(t.provider, t.chargeId)
      .where(sql`charge_id IS NOT NULL`),
    // The Mini App lists a buyer's own orders on every app open (see .agents/database.md).
    index("orders_user").on(t.tgUserId, t.id),
  ],
);

// Public: exported to the site build. Rows are deleted when they expire.
export const promotions = sqliteTable("promotions", {
  id: integer().primaryKey(),
  kind: text().$type<ProductKind>().notNull(),
  /** null for promotions created manually in the admin */
  orderId: integer("order_id"),
  entryUsername: text("entry_username"),
  banner: text({ mode: "json" }).$type<BannerContent>(),
  startsAt: integer("starts_at").notNull(),
  endsAt: integer("ends_at").notNull(),
  createdAt: integer("created_at").notNull(),
});

/**
 * One order awaiting an on-chain USDT transfer. `amount_micro` is the order's fingerprint: the
 * watcher matches an incoming transfer to an order by its exact integer amount, so no two unpaid
 * orders may hold the same value. Only the receiving address is ever stored — never a key.
 *
 * Migration 0010 puts a partial index on `amount_micro WHERE status = 'pending'` (drizzle-kit
 * can't express the predicate), so a row only pays for the index while it is actually waiting.
 */
export const usdtPayments = sqliteTable("usdt_payments", {
  orderId: integer("order_id").primaryKey(),
  chain: text().$type<"trc20">().notNull().default("trc20"),
  /** USDT x 1e6, compared as an integer so no rounding can decide whether an order was paid. */
  amountMicro: integer("amount_micro").notNull(),
  /** The receiving address as configured when the order was placed, not as configured now. */
  address: text().notNull(),
  status: text().$type<"pending" | "paid" | "expired">().notNull().default("pending"),
  txHash: text("tx_hash"),
  createdAt: integer("created_at").notNull(),
  expiresAt: integer("expires_at").notNull(),
  paidAt: integer("paid_at"),
});

/** Bot language chosen with /lang; absent = follow the Telegram client language. */
export const userPrefs = sqliteTable("user_prefs", {
  tgUserId: integer("tg_user_id").primaryKey(),
  locale: text().$type<SiteLocale>().notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/** One forum topic per user in the support group; the relay maps both ways through this table. */
export const supportThreads = sqliteTable(
  "support_threads",
  {
    tgUserId: integer("tg_user_id").primaryKey(),
    topicId: integer("topic_id").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  // Lookup key for the admin side of the relay (message_thread_id → user).
  (t) => [uniqueIndex("support_threads_topic_unique").on(t.topicId)],
);

/** Post previews hidden by a moderator; the snapshot drops them from the site. */
export const hiddenPosts = sqliteTable(
  "hidden_posts",
  {
    entryId: integer("entry_id").notNull(),
    postId: integer("post_id").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.entryId, t.postId] })],
);

/**
 * Clicks on paid promotions, aggregated per UTC day. The public redirect route (`/r/:id`) upserts
 * `clicks = clicks + 1`, so a click costs exactly one row written; the primary key is the only
 * index, so there is no second row per write. Rows outlive the promotion they belong to: a
 * promotion is deleted when it expires, but the advertiser's report must survive it.
 *
 * Migration 0008 creates the table `WITHOUT ROWID` (drizzle-kit can't express that): the
 * primary key is then the table itself, so a click costs one row written instead of two.
 */
export const promotionClicks = sqliteTable(
  "promotion_clicks",
  {
    promotionId: integer("promotion_id").notNull(),
    /** UTC calendar day, `YYYY-MM-DD`. */
    day: text().notNull(),
    clicks: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.promotionId, t.day] })],
);

/**
 * Private: everyone who has used the bot in a private chat. Never exported to the site build.
 * Refreshed by a conditional upsert per private update, so a returning user costs a row only when
 * their profile changed or on their first update of a UTC day (`last_seen_day`).
 */
export const botUsers = sqliteTable("bot_users", {
  tgUserId: integer("tg_user_id").primaryKey(),
  /** Null for users backfilled from older tables until they next talk to the bot. */
  firstName: text("first_name"),
  lastName: text("last_name"),
  username: text(),
  languageCode: text("language_code"),
  firstSeenAt: integer("first_seen_at").notNull(),
  /** UTC calendar day, `YYYY-MM-DD`. */
  lastSeenDay: text("last_seen_day").notNull(),
  /** Set when a message to the user failed with 403 (they blocked the bot); cleared on return. */
  blockedAt: integer("blocked_at"),
  /**
   * R2 key of the profile photo the admin shows, null when the user has none. Keys are keyed
   * hashes of the id, so the public media host doesn't turn ids into photos.
   */
  avatarKey: text("avatar_key"),
  /** Last time the admin asked Telegram for the photo; null = never. */
  avatarCheckedAt: integer("avatar_checked_at"),
});

/**
 * An admin broadcast. Recipients are walked in `tg_user_id` order; `cursor` is the last id handed
 * to a batch, and claiming a batch is a conditional update on it, so two senders never overlap.
 */
export const broadcasts = sqliteTable("broadcasts", {
  id: integer().primaryKey(),
  /** The message, or the caption when there is media. */
  text: text().notNull(),
  format: text().$type<BroadcastFormat>().notNull().default("plain"),
  /** A file Telegram already holds (uploaded once through the preview), re-sent by id. */
  media: text({ mode: "json" }).$type<BroadcastMedia>(),
  buttons: text({ mode: "json" }).$type<BroadcastButton[]>().notNull().default(sql`'[]'`),
  /** Buttons per keyboard row. */
  buttonsPerRow: integer("buttons_per_row").notNull().default(1),
  silent: integer({ mode: "boolean" }).notNull().default(false),
  protect: integer({ mode: "boolean" }).notNull().default(false),
  noPreview: integer("no_preview", { mode: "boolean" }).notNull().default(false),
  audience: text().$type<BroadcastAudience>().notNull(),
  status: text().$type<BroadcastStatus>().notNull().default("running"),
  cursor: integer().notNull().default(0),
  /** Audience size when the broadcast was created, for the progress bar. */
  total: integer().notNull(),
  sent: integer().notNull().default(0),
  failed: integer().notNull().default(0),
  blocked: integer().notNull().default(0),
  /** Telegram asked us to slow down: no batch before this time. */
  notBefore: integer("not_before").notNull().default(0),
  createdBy: text("created_by").notNull(),
  createdAt: integer("created_at").notNull(),
  finishedAt: integer("finished_at"),
});

export type FriendLinkRequestStatus = "pending" | "approved" | "rejected";

/**
 * Link-exchange applications from the bot. Private (applicant ids), so it never enters the site
 * snapshot; approved links are copied into the `site` settings, which the build reads.
 */
export const friendLinkRequests = sqliteTable(
  "friend_link_requests",
  {
    id: integer().primaryKey(),
    tgUserId: integer("tg_user_id").notNull(),
    url: text().notNull(),
    name: text().notNull(),
    description: text().notNull(),
    /** The applicant's page linked back to the site when they applied. */
    backlink: integer({ mode: "boolean" }).notNull(),
    status: text().$type<FriendLinkRequestStatus>().notNull().default("pending"),
    reviewedAt: integer("reviewed_at"),
    createdAt: integer("created_at").notNull(),
  },
  // One open application per applicant; the bot checks it before inserting.
  (t) => [
    uniqueIndex("friend_link_requests_pending_user_unique")
      .on(t.tgUserId)
      .where(sql`status = 'pending'`),
  ],
);

/** Private diagnostic state, deliberately excluded from public snapshot exports. */
export const entryHealth = sqliteTable(
  "entry_health",
  {
    entryId: integer("entry_id")
      .primaryKey()
      .references(() => entries.id, { onDelete: "cascade" }),
    bindingUsername: text("binding_username").notNull(),
    bindingKind: text("binding_kind").notNull(),
    publicState: text("public_state").$type<PublicHealth>().notNull().default("unverified"),
    observedAt: integer("observed_at"),
    confirmedAt: integer("confirmed_at"),
    reason: text().$type<HealthReason>(),
    observationId: text("observation_id"),
    functionState: text("function_state").$type<FunctionHealth>().notNull().default("unverified"),
    functionAt: integer("function_at"),
    functionObservationId: text("function_observation_id"),
    functionEvidence: text("function_evidence"),
    evidenceToken: text("evidence_token"),
    revision: integer().notNull().default(0),
    evidenceSeq: integer("evidence_seq").notNull().default(0),
    identityReviewedAt: integer("identity_reviewed_at"),
    evidenceAt: integer("evidence_at"),
    writeToken: text("write_token"),
  },
  (t) => [
    index("entry_health_state").on(t.publicState, t.entryId),
    check(
      "entry_health_public_state",
      sql`${t.publicState} IN ('unverified','accessible','uncertain','identity_review')`,
    ),
    check(
      "entry_health_function_evidence",
      sql`${t.functionEvidence} IS NULL OR json_valid(${t.functionEvidence})`,
    ),
    check(
      "entry_health_function_state",
      sql`${t.functionState} IN ('unverified','responded','no_response','reported_issue')`,
    ),
  ],
);
export const entryHealthEvidence = sqliteTable(
  "entry_health_evidence",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    slot: integer().notNull(),
    observationId: text("observation_id").notNull().unique(),
    observedAt: integer("observed_at").notNull(),
    source: text().notNull(),
    evidence: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.slot] }),
    index("entry_health_evidence_time").on(t.entryId, t.observedAt),
    check("entry_health_evidence_slot", sql`${t.slot} >= 0 AND ${t.slot} < 16`),
    check(
      "entry_health_evidence_source",
      sql`${t.source} IN ('tme_profile','manual_function_check','manual_identity_review')`,
    ),
    check("entry_health_evidence_json", sql`json_valid(${t.evidence})`),
  ],
);
// Migration 0029 preserves report snapshots independently of the live subject mapping.
export const entryReportSubjects = sqliteTable("entry_report_subjects", {
  entryId: integer("entry_id")
    .primaryKey()
    .references(() => entries.id, { onDelete: "cascade" }),
  subjectKey: text("subject_key").notNull().unique(),
});
export const entryReportAttempts = sqliteTable(
  "entry_report_attempts",
  {
    id: text().primaryKey(),
    ipKey: text("ip_key").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("entry_report_attempts_ip_time").on(t.ipKey, t.createdAt),
    index("entry_report_attempts_time").on(t.createdAt),
  ],
);
export const entryReportProofs = sqliteTable(
  "entry_report_proofs",
  {
    tokenKey: text("token_key").primaryKey(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("entry_report_proofs_time").on(t.createdAt)],
);
export const entryReports = sqliteTable(
  "entry_reports",
  {
    id: text().primaryKey(),
    requestId: text("request_id").notNull(),
    entryId: integer("entry_id").notNull(),
    subjectKey: text("subject_key").notNull(),
    username: text().notNull(),
    title: text().notNull(),
    kind: text().notNull(),
    reason: text().notNull(),
    note: text().notNull(),
    source: text().notNull(),
    identityKind: text("identity_kind").notNull(),
    identityKey: text("identity_key").notNull(),
    ipKey: text("ip_key").notNull(),
    createdAt: integer("created_at").notNull(),
    status: text().notNull().default("pending"),
    handledBy: text("handled_by"),
    handledAt: integer("handled_at"),
    resolution: text(),
  },
  (t) => [
    uniqueIndex("entry_reports_identity_request").on(t.identityKey, t.requestId),
    index("entry_reports_identity_time").on(t.identityKey, t.createdAt),
    index("entry_reports_identity_entry_time").on(t.identityKey, t.subjectKey, t.createdAt),
    index("entry_reports_ip_time").on(t.ipKey, t.createdAt),
    index("entry_reports_time").on(t.createdAt),
    index("entry_reports_entry_status").on(t.subjectKey, t.status, t.createdAt),
    check("entry_reports_reason", sql`${t.reason} IN ('unreachable','gone','changed','other')`),
    check("entry_reports_note", sql`length(${t.note}) <= 500`),
    check("entry_reports_source", sql`${t.source} IN ('web','miniapp')`),
    check("entry_reports_identity_kind", sql`${t.identityKind} IN ('telegram','anonymous')`),
    check("entry_reports_status", sql`${t.status} IN ('pending','resolved','dismissed')`),
    check(
      "entry_reports_resolution",
      sql`(${t.status}='pending' AND ${t.handledBy} IS NULL AND ${t.handledAt} IS NULL AND ${t.resolution} IS NULL) OR (${t.status}!='pending' AND ${t.handledBy} IS NOT NULL AND ${t.handledAt} IS NOT NULL AND ${t.resolution} IS NOT NULL)`,
    ),
  ],
);
