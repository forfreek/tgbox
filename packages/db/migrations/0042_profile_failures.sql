CREATE TABLE profile_failures (
  check_id TEXT PRIMARY KEY NOT NULL,
  observed_at INTEGER NOT NULL,
  target TEXT NOT NULL,
  trigger_name TEXT NOT NULL,
  detail TEXT NOT NULL CHECK(json_valid(detail) AND length(detail) <= 16384)
);
--> statement-breakpoint
CREATE TRIGGER profile_failure_cap AFTER INSERT ON profile_failures BEGIN
  DELETE FROM profile_failures WHERE rowid IN (
    SELECT rowid FROM profile_failures ORDER BY observed_at DESC, rowid DESC LIMIT -1 OFFSET 64
  );
END;
