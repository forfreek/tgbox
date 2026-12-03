-- Monotonic batch boundaries survive retention pruning and reused entry integer IDs.
CREATE TABLE entry_report_events (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 report_id TEXT NOT NULL UNIQUE REFERENCES entry_reports(id) ON DELETE CASCADE,
 subject_key TEXT NOT NULL
);
CREATE INDEX entry_report_events_subject ON entry_report_events(subject_key,seq);
INSERT INTO entry_report_events(report_id,subject_key)
 SELECT id,subject_key FROM entry_reports ORDER BY created_at,rowid;
CREATE TRIGGER entry_report_event_insert AFTER INSERT ON entry_reports BEGIN
 INSERT INTO entry_report_events(report_id,subject_key) VALUES(NEW.id,NEW.subject_key);
END;
-- Audit and transition commit together, including callers of the earlier repository helper.
CREATE TRIGGER entry_report_handle_audit AFTER UPDATE OF status ON entry_reports
 WHEN OLD.status='pending' AND NEW.status!='pending' BEGIN
 INSERT INTO audit_log(actor,action,target,payload,created_at)
 VALUES(NEW.handled_by,'entry_report.handle','entry_report:'||NEW.id,
 json_object('status',NEW.status,'resolution',NEW.resolution),NEW.handled_at);
END;
CREATE TABLE entry_report_notices (
 subject_key TEXT NOT NULL,
 chat_id TEXT NOT NULL,
 token TEXT NOT NULL UNIQUE,
 through_seq INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('sending','sent','retry','failed','uncertain')),
 attempts INTEGER NOT NULL,
 next_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(subject_key,chat_id)
);
CREATE INDEX entry_report_notices_time ON entry_report_notices(status,next_at);
