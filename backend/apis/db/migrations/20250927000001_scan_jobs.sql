-- migrate:up
CREATE TABLE scan_jobs (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES agents(id) ON DELETE CASCADE,
    ip_range VARCHAR(100) NOT NULL,
    scan_type VARCHAR(50) NOT NULL DEFAULT '-A',
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    scan_history_id BIGINT REFERENCES scan_history(id),
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scan_jobs_agent_id ON scan_jobs (agent_id);
CREATE INDEX IF NOT EXISTS idx_scan_jobs_status ON scan_jobs (status);
CREATE INDEX IF NOT EXISTS idx_scan_jobs_scheduled_at ON scan_jobs (scheduled_at);

-- migrate:down
DROP TABLE IF EXISTS scan_jobs;