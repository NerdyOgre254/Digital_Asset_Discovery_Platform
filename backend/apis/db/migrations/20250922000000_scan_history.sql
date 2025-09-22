-- migrate:up
CREATE TABLE scan_history (
    id BIGSERIAL PRIMARY KEY,
    scan_name TEXT,
    scanner_source TEXT NOT NULL,
    total_hosts INTEGER NOT NULL DEFAULT 0,
    new_devices INTEGER NOT NULL DEFAULT 0,
    updated_devices INTEGER NOT NULL DEFAULT 0,
    total_cves INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'in_progress',
    scan_metadata JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMP NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_scan_history_started_at ON scan_history (started_at DESC);
CREATE INDEX IF NOT EXISTS idx_scan_history_status ON scan_history (status);
CREATE INDEX IF NOT EXISTS idx_scan_history_source ON scan_history (scanner_source);

-- migrate:down
DROP TABLE IF EXISTS scan_history;