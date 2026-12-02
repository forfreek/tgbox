-- Health diagnostics remain independent of publication status.
CREATE TABLE health_notice_subjects (
 subject TEXT PRIMARY KEY NOT NULL,
 entry_id INTEGER REFERENCES entries(id) ON DELETE CASCADE,
 binding TEXT NOT NULL,
 state TEXT NOT NULL,
 reason TEXT NOT NULL,
 episode TEXT NOT NULL,
 first_at INTEGER NOT NULL,
 last_at INTEGER NOT NULL,
 observations INTEGER NOT NULL
);
CREATE TABLE health_notice_events (
 id TEXT PRIMARY KEY NOT NULL,
 subject TEXT NOT NULL REFERENCES health_notice_subjects(subject) ON DELETE CASCADE,
 episode TEXT NOT NULL,
 state TEXT NOT NULL,
 reason TEXT NOT NULL,
 first_at INTEGER NOT NULL,
 last_at INTEGER NOT NULL,
 previous_episode TEXT,
 created_at INTEGER NOT NULL
);
CREATE INDEX health_notice_events_subject ON health_notice_events(subject, episode);
CREATE INDEX health_notice_events_created ON health_notice_events(created_at);
CREATE INDEX health_notice_events_previous ON health_notice_events(previous_episode);
CREATE TABLE health_notice_deliveries (
 event_id TEXT NOT NULL REFERENCES health_notice_events(id) ON DELETE CASCADE,
 chat_id TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sent')),
 attempts INTEGER NOT NULL DEFAULT 0,
 due_at INTEGER NOT NULL DEFAULT 0,
 lease_token TEXT,
 lease_until INTEGER NOT NULL DEFAULT 0,
 last_error TEXT,
 sent_at INTEGER,
 PRIMARY KEY(event_id,chat_id)
);
CREATE INDEX health_notice_due ON health_notice_deliveries(status,due_at);

CREATE TRIGGER health_notice_entry_insert AFTER INSERT ON entry_health
WHEN NEW.observation_id IS NOT NULL AND NEW.observed_at IS NOT NULL

AND NEW.reason NOT IN ('rate_limited','transport_error','http_error','parse_error')
AND EXISTS(SELECT 1 FROM entries e WHERE e.id=NEW.entry_id AND e.status='approved' AND e.username=NEW.binding_username AND e.kind=NEW.binding_kind)
BEGIN
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,previous_episode,created_at)
 SELECT 'entry:'||NEW.entry_id||':'||NEW.observation_id||':accessible',subject,NEW.observation_id,'accessible',coalesce(NEW.reason,'unknown'),first_at,NEW.observed_at,
 episode,NEW.observed_at FROM health_notice_subjects s
 WHERE subject='entry:'||NEW.entry_id AND binding=NEW.binding_username||':'||NEW.binding_kind AND state!='accessible' AND NEW.public_state='accessible'
 AND EXISTS(SELECT 1 FROM health_notice_deliveries d JOIN health_notice_events a ON a.id=d.event_id WHERE a.subject=s.subject AND a.episode=s.episode AND a.state!='accessible' AND d.status='sent')
 ON CONFLICT(id) DO NOTHING;
 INSERT INTO health_notice_subjects(subject,entry_id,binding,state,reason,episode,first_at,last_at,observations)
 VALUES('entry:'||NEW.entry_id,NEW.entry_id,NEW.binding_username||':'||NEW.binding_kind,NEW.public_state,coalesce(NEW.reason,'unknown'),NEW.observation_id,NEW.observed_at,NEW.observed_at,1)
 ON CONFLICT(subject) DO UPDATE SET
 binding=excluded.binding,state=excluded.state,reason=excluded.reason,
 episode=CASE WHEN (health_notice_subjects.state='accessible' AND excluded.state!='accessible') OR (health_notice_subjects.state!='accessible' AND excluded.state='accessible') OR health_notice_subjects.binding!=excluded.binding THEN excluded.episode ELSE health_notice_subjects.episode END,
 first_at=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN excluded.first_at ELSE health_notice_subjects.first_at END,
 observations=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN 1 ELSE health_notice_subjects.observations+1 END,
 last_at=excluded.last_at
 WHERE excluded.last_at>health_notice_subjects.last_at;
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,created_at)
 SELECT subject||':'||episode||':'||state,subject,episode,state,reason,first_at,last_at,last_at
 FROM health_notice_subjects WHERE subject='entry:'||NEW.entry_id AND
 (state='identity_review' OR
 (state='uncertain' AND observations>=2 AND last_at-first_at>=1800000) OR
 (state='source_down' AND observations>=2 AND last_at-first_at>=300000))
 ON CONFLICT(id) DO UPDATE SET reason=excluded.reason,last_at=excluded.last_at;
 END;

CREATE TRIGGER health_notice_entry_update AFTER UPDATE ON entry_health
WHEN NEW.observation_id IS NOT NULL AND NEW.observed_at IS NOT NULL
AND NEW.observation_id IS NOT OLD.observation_id
AND NEW.reason NOT IN ('rate_limited','transport_error','http_error','parse_error')
AND EXISTS(SELECT 1 FROM entries e WHERE e.id=NEW.entry_id AND e.status='approved' AND e.username=NEW.binding_username AND e.kind=NEW.binding_kind)
BEGIN
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,previous_episode,created_at)
 SELECT 'entry:'||NEW.entry_id||':'||NEW.observation_id||':accessible',subject,NEW.observation_id,'accessible',coalesce(NEW.reason,'unknown'),first_at,NEW.observed_at,
 episode,NEW.observed_at FROM health_notice_subjects s
 WHERE subject='entry:'||NEW.entry_id AND binding=NEW.binding_username||':'||NEW.binding_kind AND state!='accessible' AND NEW.public_state='accessible'
 AND EXISTS(SELECT 1 FROM health_notice_deliveries d JOIN health_notice_events a ON a.id=d.event_id WHERE a.subject=s.subject AND a.episode=s.episode AND a.state!='accessible' AND d.status='sent')
 ON CONFLICT(id) DO NOTHING;
 INSERT INTO health_notice_subjects(subject,entry_id,binding,state,reason,episode,first_at,last_at,observations)
 VALUES('entry:'||NEW.entry_id,NEW.entry_id,NEW.binding_username||':'||NEW.binding_kind,NEW.public_state,coalesce(NEW.reason,'unknown'),NEW.observation_id,NEW.observed_at,NEW.observed_at,1)
 ON CONFLICT(subject) DO UPDATE SET
 binding=excluded.binding,state=excluded.state,reason=excluded.reason,
 episode=CASE WHEN (health_notice_subjects.state='accessible' AND excluded.state!='accessible') OR (health_notice_subjects.state!='accessible' AND excluded.state='accessible') OR health_notice_subjects.binding!=excluded.binding THEN excluded.episode ELSE health_notice_subjects.episode END,
 first_at=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN excluded.first_at ELSE health_notice_subjects.first_at END,
 observations=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN 1 ELSE health_notice_subjects.observations+1 END,
 last_at=excluded.last_at
 WHERE excluded.last_at>health_notice_subjects.last_at;
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,created_at)
 SELECT subject||':'||episode||':'||state,subject,episode,state,reason,first_at,last_at,last_at
 FROM health_notice_subjects WHERE subject='entry:'||NEW.entry_id AND
 (state='identity_review' OR
 (state='uncertain' AND observations>=2 AND last_at-first_at>=1800000) OR
 (state='source_down' AND observations>=2 AND last_at-first_at>=300000))
 ON CONFLICT(id) DO UPDATE SET reason=excluded.reason,last_at=excluded.last_at;
 END;

CREATE TRIGGER health_notice_source_insert AFTER INSERT ON site_state
WHEN NEW.key IN ('health_source_v1:tme_profile','health_source_v1:tme_preview')
AND json_valid(NEW.value) AND json_extract(NEW.value,'$.lastObservedAt') IS NOT NULL
BEGIN
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,previous_episode,created_at)
 SELECT NEW.key||':'||CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT)||':accessible',subject,CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT),'accessible','source_health',first_at,json_extract(NEW.value,'$.lastObservedAt'),
 episode,json_extract(NEW.value,'$.lastObservedAt') FROM health_notice_subjects s
 WHERE subject=NEW.key AND binding=NEW.key AND state!='accessible' AND CASE WHEN json_extract(NEW.value,'$.failures')=0 THEN 'accessible' ELSE 'source_down' END='accessible'
 AND EXISTS(SELECT 1 FROM health_notice_deliveries d JOIN health_notice_events a ON a.id=d.event_id WHERE a.subject=s.subject AND a.episode=s.episode AND a.state!='accessible' AND d.status='sent')
 ON CONFLICT(id) DO NOTHING;
 INSERT INTO health_notice_subjects(subject,entry_id,binding,state,reason,episode,first_at,last_at,observations)
 VALUES(NEW.key,NULL,NEW.key,CASE WHEN json_extract(NEW.value,'$.failures')=0 THEN 'accessible' ELSE 'source_down' END,'source_health',CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT),json_extract(NEW.value,'$.lastObservedAt'),json_extract(NEW.value,'$.lastObservedAt'),1)
 ON CONFLICT(subject) DO UPDATE SET
 binding=excluded.binding,state=excluded.state,reason=excluded.reason,
 episode=CASE WHEN (health_notice_subjects.state='accessible' AND excluded.state!='accessible') OR (health_notice_subjects.state!='accessible' AND excluded.state='accessible') OR health_notice_subjects.binding!=excluded.binding THEN excluded.episode ELSE health_notice_subjects.episode END,
 first_at=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN excluded.first_at ELSE health_notice_subjects.first_at END,
 observations=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN 1 ELSE health_notice_subjects.observations+1 END,
 last_at=excluded.last_at
 WHERE excluded.last_at>health_notice_subjects.last_at;
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,created_at)
 SELECT subject||':'||episode||':'||state,subject,episode,state,reason,first_at,last_at,last_at
 FROM health_notice_subjects WHERE subject=NEW.key AND
 (state='identity_review' OR
 (state='uncertain' AND observations>=2 AND last_at-first_at>=1800000) OR
 (state='source_down' AND observations>=2 AND last_at-first_at>=300000))
 ON CONFLICT(id) DO UPDATE SET reason=excluded.reason,last_at=excluded.last_at;
 END;

CREATE TRIGGER health_notice_source_update AFTER UPDATE ON site_state
WHEN NEW.key IN ('health_source_v1:tme_profile','health_source_v1:tme_preview')
AND json_valid(NEW.value) AND json_extract(NEW.value,'$.lastObservedAt') IS NOT NULL
BEGIN
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,previous_episode,created_at)
 SELECT NEW.key||':'||CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT)||':accessible',subject,CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT),'accessible','source_health',first_at,json_extract(NEW.value,'$.lastObservedAt'),
 episode,json_extract(NEW.value,'$.lastObservedAt') FROM health_notice_subjects s
 WHERE subject=NEW.key AND binding=NEW.key AND state!='accessible' AND CASE WHEN json_extract(NEW.value,'$.failures')=0 THEN 'accessible' ELSE 'source_down' END='accessible'
 AND EXISTS(SELECT 1 FROM health_notice_deliveries d JOIN health_notice_events a ON a.id=d.event_id WHERE a.subject=s.subject AND a.episode=s.episode AND a.state!='accessible' AND d.status='sent')
 ON CONFLICT(id) DO NOTHING;
 INSERT INTO health_notice_subjects(subject,entry_id,binding,state,reason,episode,first_at,last_at,observations)
 VALUES(NEW.key,NULL,NEW.key,CASE WHEN json_extract(NEW.value,'$.failures')=0 THEN 'accessible' ELSE 'source_down' END,'source_health',CAST(json_extract(NEW.value,'$.lastObservedAt') AS TEXT),json_extract(NEW.value,'$.lastObservedAt'),json_extract(NEW.value,'$.lastObservedAt'),1)
 ON CONFLICT(subject) DO UPDATE SET
 binding=excluded.binding,state=excluded.state,reason=excluded.reason,
 episode=CASE WHEN (health_notice_subjects.state='accessible' AND excluded.state!='accessible') OR (health_notice_subjects.state!='accessible' AND excluded.state='accessible') OR health_notice_subjects.binding!=excluded.binding THEN excluded.episode ELSE health_notice_subjects.episode END,
 first_at=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN excluded.first_at ELSE health_notice_subjects.first_at END,
 observations=CASE WHEN health_notice_subjects.state!=excluded.state OR health_notice_subjects.binding!=excluded.binding THEN 1 ELSE health_notice_subjects.observations+1 END,
 last_at=excluded.last_at
 WHERE excluded.last_at>health_notice_subjects.last_at;
 INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,created_at)
 SELECT subject||':'||episode||':'||state,subject,episode,state,reason,first_at,last_at,last_at
 FROM health_notice_subjects WHERE subject=NEW.key AND
 (state='identity_review' OR
 (state='uncertain' AND observations>=2 AND last_at-first_at>=1800000) OR
 (state='source_down' AND observations>=2 AND last_at-first_at>=300000))
 ON CONFLICT(id) DO UPDATE SET reason=excluded.reason,last_at=excluded.last_at;
 END;

-- Seed existing diagnostics, without inventing repeated observations or historical sends.
INSERT INTO health_notice_subjects(subject,entry_id,binding,state,reason,episode,first_at,last_at,observations)
SELECT 'entry:'||h.entry_id,h.entry_id,h.binding_username||':'||h.binding_kind,h.public_state,
coalesce(h.reason,'unknown'),coalesce(h.observation_id,'initial-'||h.entry_id),h.observed_at,h.observed_at,1
FROM entry_health h JOIN entries e ON e.id=h.entry_id
WHERE e.status='approved' AND e.username=h.binding_username AND e.kind=h.binding_kind
AND h.observed_at IS NOT NULL AND h.public_state IN ('uncertain','identity_review')
AND h.reason NOT IN ('rate_limited','transport_error','http_error','parse_error');
INSERT INTO health_notice_events(id,subject,episode,state,reason,first_at,last_at,created_at)
SELECT subject||':'||episode||':'||state,subject,episode,state,reason,first_at,last_at,last_at
FROM health_notice_subjects WHERE state='identity_review';
