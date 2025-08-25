-- migrate:up
CREATE TABLE IF NOT EXISTS events (
  id         BIGSERIAL PRIMARY KEY,
  type       TEXT      NOT NULL,
  source     TEXT      NOT NULL,
  device_id  BIGINT,                 -- nullable devices(id) may not be part of event 
  vuln_code  TEXT,                   -- nullable (e.g., CVE-2025-1234)
  payload    JSONB     NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_time         ON events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_type_time    ON events (type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_device_time  ON events (device_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_payload_gin  ON events USING GIN (payload);

-- migrate:down
DROP TABLE IF EXISTS events;
