-- Additive only. No changes to entries, existing settings, AI budgets or live cache.
CREATE TABLE home_featured_control (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  config_json TEXT NOT NULL CHECK (json_valid(config_json)),
  mutation_token TEXT,
  generation INTEGER NOT NULL DEFAULT 0 CHECK (generation >= 0),
  lease_token TEXT,
  lease_until INTEGER,
  authority_checked_at INTEGER,
  pending_json TEXT CHECK (pending_json IS NULL OR json_valid(pending_json)),
  status TEXT NOT NULL DEFAULT 'saved' CHECK (status IN ('saved','generating','generated','kv_written','failed')),
  kv_written_at INTEGER,
  error TEXT,
  active_deployment TEXT,
  updated_at INTEGER NOT NULL DEFAULT 0,
  CHECK ((lease_token IS NULL AND lease_until IS NULL) OR (lease_token IS NOT NULL AND lease_until IS NOT NULL))
);
--> statement-breakpoint
INSERT INTO home_featured_control(id,config_json) VALUES (1,
'{"version":1,"enabled":false,"count":30,"rotationHours":24,"quotas":{"channel":40,"bot":40,"group":20},"categoryLimit":3,"excludePromoted":true,"chineseFallback":true,"quotaFallback":true,"display":{"desktopSpeed":[35,30],"mobileSpeed":[22,18],"resumeDelayMs":2000}}');
--> statement-breakpoint
CREATE TABLE home_featured_rules (
  entry_id INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('zh','zh-hant','en')),
  username TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('channel','group','bot')),
  mode TEXT NOT NULL CHECK (mode IN ('manual','excluded')),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(entry_id,locale)
);
--> statement-breakpoint
CREATE TABLE home_featured_deployments (
  id TEXT PRIMARY KEY NOT NULL,
  build_revision TEXT NOT NULL,
  expected_count INTEGER NOT NULL CHECK (expected_count BETWEEN 0 AND 20000),
  created_at INTEGER NOT NULL,
  confirmed_at INTEGER
);
--> statement-breakpoint
CREATE TABLE home_featured_pages (
  deployment_id TEXT NOT NULL REFERENCES home_featured_deployments(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('zh','zh-hant','en')),
  entry_id INTEGER NOT NULL,
  username TEXT NOT NULL COLLATE NOCASE,
  kind TEXT NOT NULL CHECK (kind IN ('channel','group','bot')),
  PRIMARY KEY(deployment_id,locale,entry_id),
  UNIQUE(deployment_id,locale,username)
);
