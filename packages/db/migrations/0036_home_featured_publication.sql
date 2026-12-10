ALTER TABLE home_featured_control ADD COLUMN cycle_seed TEXT;
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN cycle_revision INTEGER;
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN cycle_started_at INTEGER;
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN next_rotation_at INTEGER;
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN previous_cycle_json TEXT NOT NULL DEFAULT '{"zh":[],"zh-hant":[],"en":[]}' CHECK(json_valid(previous_cycle_json));
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN selection_json TEXT CHECK(selection_json IS NULL OR json_valid(selection_json));
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN published_generation INTEGER;
--> statement-breakpoint
ALTER TABLE home_featured_control ADD COLUMN published_json TEXT CHECK(published_json IS NULL OR json_valid(published_json));
--> statement-breakpoint
-- Only the confirmed-build manifest importer may populate this; legacy rows are ineligible.
ALTER TABLE home_featured_pages ADD COLUMN card_json TEXT CHECK(card_json IS NULL OR json_valid(card_json));
