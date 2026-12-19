CREATE TABLE home_featured_candidates (
  deployment_id TEXT PRIMARY KEY NOT NULL REFERENCES home_featured_deployments(id) ON DELETE CASCADE,
  evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json) AND length(CAST(evidence_json AS BLOB))<=8192),
  expected_revision INTEGER NOT NULL CHECK(expected_revision>=0),
  expected_active TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK(expires_at>created_at AND expires_at<=created_at+1800000),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rejected')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 3)
);
--> statement-breakpoint
CREATE INDEX featured_candidates_pending ON home_featured_candidates(status,expires_at,created_at);
