-- migrate:up
CREATE TABLE IF NOT EXISTS cves (
    id TEXT PRIMARY KEY, -- CVE identifier like "CVE-2023-1234"
    description TEXT NOT NULL,
    base_score DECIMAL(3,1), -- CVSS base score (0.0-10.0)
    base_severity TEXT, -- LOW, MEDIUM, HIGH, CRITICAL
    vector_string TEXT, -- CVSS vector string
    cpe_matches TEXT[] NOT NULL, -- Array of CPE patterns this CVE affects
    published_date TIMESTAMP,
    modified_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS device_cves (
    id BIGSERIAL PRIMARY KEY,
    device_id BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    cve_id TEXT NOT NULL REFERENCES cves(id) ON DELETE CASCADE,
    matched_cpe TEXT NOT NULL, -- The specific CPE that matched
    detected_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(device_id, cve_id, matched_cpe)
);

-- Indexes for performance (only create if they don't exist)
CREATE INDEX IF NOT EXISTS idx_cves_base_score ON cves(base_score);
CREATE INDEX IF NOT EXISTS idx_cves_base_severity ON cves(base_severity);
CREATE INDEX IF NOT EXISTS idx_device_cves_device_id ON device_cves(device_id);
CREATE INDEX IF NOT EXISTS idx_device_cves_cve_id ON device_cves(cve_id);
CREATE INDEX IF NOT EXISTS idx_device_cves_detected_at ON device_cves(detected_at);

-- migrate:down
DROP TABLE device_cves;
DROP TABLE cves;