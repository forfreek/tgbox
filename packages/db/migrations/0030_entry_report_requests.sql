CREATE TABLE entry_report_attempts (
 id TEXT PRIMARY KEY NOT NULL,
 ip_key TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX entry_report_attempts_ip_time ON entry_report_attempts(ip_key,created_at);
CREATE INDEX entry_report_attempts_time ON entry_report_attempts(created_at);
CREATE TABLE entry_report_proofs (
 token_key TEXT PRIMARY KEY NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX entry_report_proofs_time ON entry_report_proofs(created_at);
