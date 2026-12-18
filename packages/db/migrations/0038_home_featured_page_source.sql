-- Immutable page sets may be shared by separately proven deployments.
-- NULL means this deployment owns its page set (existing rows remain compatible).
ALTER TABLE home_featured_deployments ADD COLUMN page_source_id TEXT
REFERENCES home_featured_deployments(id);
