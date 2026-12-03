CREATE TABLE entry_report_totals (
 subject_key TEXT PRIMARY KEY NOT NULL,username TEXT NOT NULL,title TEXT NOT NULL,
 reports INTEGER NOT NULL,pending INTEGER NOT NULL,resolved INTEGER NOT NULL,dismissed INTEGER NOT NULL,
 web INTEGER NOT NULL,miniapp INTEGER NOT NULL,latest_at INTEGER NOT NULL,through_seq INTEGER NOT NULL
);
INSERT INTO entry_report_totals
 SELECT r.subject_key,max(r.username),max(r.title),count(*),sum(status='pending'),sum(status='resolved'),
 sum(status='dismissed'),sum(source='web'),sum(source='miniapp'),max(created_at),max(e.seq)
 FROM entry_reports r JOIN entry_report_events e ON e.report_id=r.id GROUP BY r.subject_key;
CREATE INDEX entry_report_totals_pending ON entry_report_totals(through_seq) WHERE pending>0;
CREATE INDEX entry_report_totals_resolved ON entry_report_totals(through_seq) WHERE resolved>0;
CREATE INDEX entry_report_totals_dismissed ON entry_report_totals(through_seq) WHERE dismissed>0;
CREATE TRIGGER entry_report_total_insert AFTER INSERT ON entry_report_events BEGIN
 INSERT INTO entry_report_totals
 SELECT r.subject_key,r.username,r.title,1,r.status='pending',r.status='resolved',r.status='dismissed',
 r.source='web',r.source='miniapp',r.created_at,NEW.seq FROM entry_reports r WHERE r.id=NEW.report_id
 ON CONFLICT(subject_key) DO UPDATE SET username=excluded.username,title=excluded.title,
 reports=reports+1,pending=pending+excluded.pending,resolved=resolved+excluded.resolved,dismissed=dismissed+excluded.dismissed,
 web=web+excluded.web,miniapp=miniapp+excluded.miniapp,latest_at=max(latest_at,excluded.latest_at),through_seq=excluded.through_seq;
END;
CREATE TRIGGER entry_report_total_status AFTER UPDATE OF status ON entry_reports BEGIN
 UPDATE entry_report_totals SET pending=pending-(OLD.status='pending')+(NEW.status='pending'),
 resolved=resolved-(OLD.status='resolved')+(NEW.status='resolved'),dismissed=dismissed-(OLD.status='dismissed')+(NEW.status='dismissed')
 WHERE subject_key=NEW.subject_key;
END;
CREATE TRIGGER entry_report_total_delete AFTER DELETE ON entry_reports BEGIN
 UPDATE entry_report_totals SET reports=reports-1,pending=pending-(OLD.status='pending'),
 resolved=resolved-(OLD.status='resolved'),dismissed=dismissed-(OLD.status='dismissed'),
 web=web-(OLD.source='web'),miniapp=miniapp-(OLD.source='miniapp') WHERE subject_key=OLD.subject_key;
 DELETE FROM entry_report_totals WHERE subject_key=OLD.subject_key AND reports=0;
END;
