-- migrate:up
CREATE TABLE scan_schedules (
    id BIGSERIAL PRIMARY KEY,
    schedule_name VARCHAR(255) NOT NULL,
    agent_id BIGINT REFERENCES agents(id) ON DELETE CASCADE,
    ip_range VARCHAR(100) NOT NULL,
    scan_type VARCHAR(50) NOT NULL DEFAULT '-A',
    cron_expression VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMP,
    next_run_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scan_schedules_agent_id ON scan_schedules (agent_id);
CREATE INDEX IF NOT EXISTS idx_scan_schedules_is_active ON scan_schedules (is_active);
CREATE INDEX IF NOT EXISTS idx_scan_schedules_next_run ON scan_schedules (next_run_at);

-- migrate:down
DROP TABLE IF EXISTS scan_schedules;