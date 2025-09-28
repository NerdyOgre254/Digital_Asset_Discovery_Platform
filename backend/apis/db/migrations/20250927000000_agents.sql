-- migrate:up
CREATE TABLE agents (
    id BIGSERIAL PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL UNIQUE,
    hostname VARCHAR(255),
    ip_address INET,
    status VARCHAR(50) NOT NULL DEFAULT 'offline',
    last_heartbeat TIMESTAMP,
    capabilities JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agents_status ON agents (status);
CREATE INDEX IF NOT EXISTS idx_agents_last_heartbeat ON agents (last_heartbeat);
CREATE INDEX IF NOT EXISTS idx_agents_name ON agents (agent_name);

-- migrate:down
DROP TABLE IF EXISTS agents;