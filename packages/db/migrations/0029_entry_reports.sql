-- A UUID separates incarnations even if SQLite reuses an entries integer ID after deletion.
CREATE TABLE entry_report_subjects (
 entry_id INTEGER PRIMARY KEY REFERENCES entries(id) ON DELETE CASCADE,
 subject_key TEXT NOT NULL UNIQUE
);
-- Deliberately no report FK: archived snapshots survive resource deletion.
CREATE TABLE entry_reports (
 id TEXT PRIMARY KEY NOT NULL,
 request_id TEXT NOT NULL,
 entry_id INTEGER NOT NULL,
 subject_key TEXT NOT NULL,
 username TEXT NOT NULL,
 title TEXT NOT NULL,
 kind TEXT NOT NULL,
 reason TEXT NOT NULL CHECK(reason IN ('unreachable','gone','changed','other')),
 note TEXT NOT NULL CHECK(length(note)<=500),
 source TEXT NOT NULL CHECK(source IN ('web','miniapp')),
 identity_kind TEXT NOT NULL CHECK(identity_kind IN ('telegram','anonymous')),
 identity_key TEXT NOT NULL,
 ip_key TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','resolved','dismissed')),
 handled_by TEXT,
 handled_at INTEGER,
 resolution TEXT,
 CHECK((status='pending' AND handled_by IS NULL AND handled_at IS NULL AND resolution IS NULL)
 OR (status!='pending' AND handled_by IS NOT NULL AND handled_at IS NOT NULL AND resolution IS NOT NULL)),
 CONSTRAINT entry_reports_identity_request UNIQUE(identity_key,request_id)
);
CREATE INDEX entry_reports_identity_time ON entry_reports(identity_key,created_at);
CREATE INDEX entry_reports_identity_entry_time ON entry_reports(identity_key,subject_key,created_at);
CREATE INDEX entry_reports_ip_time ON entry_reports(ip_key,created_at);
CREATE INDEX entry_reports_time ON entry_reports(created_at);
CREATE INDEX entry_reports_entry_status ON entry_reports(subject_key,status,created_at);
