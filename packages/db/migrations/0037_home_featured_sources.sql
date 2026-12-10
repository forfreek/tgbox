-- Private provenance of the last confirmed KV publication. Older binaries ignore this nullable column.
ALTER TABLE home_featured_control ADD COLUMN published_sources_json TEXT
CHECK(published_sources_json IS NULL OR json_valid(published_sources_json));
