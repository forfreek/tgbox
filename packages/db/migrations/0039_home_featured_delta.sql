ALTER TABLE home_featured_deployments ADD COLUMN page_parent_id TEXT
REFERENCES home_featured_deployments(id)
CHECK(page_parent_id IS NULL OR page_source_id IS NULL);
--> statement-breakpoint
CREATE TABLE home_featured_page_removals (
  deployment_id TEXT NOT NULL REFERENCES home_featured_deployments(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK(locale IN ('zh','zh-hant','en')),
  entry_id INTEGER NOT NULL,
  PRIMARY KEY(deployment_id,locale,entry_id)
);
