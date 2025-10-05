-- name: CreateUser :one
INSERT INTO users (username, password)
VALUES ($1, $2)
RETURNING id, username, password, created_at;

-- name: GetUserByUsername :one
SELECT * FROM users
WHERE username = $1 LIMIT 1;

-- name: DoesTableExist :one
SELECT EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name = $1
);

-- name: MakeAdmin :one
INSERT INTO admins (user_id, assigned_by)
VALUES ($1, $2)
RETURNING user_id, assigned_at, assigned_by;

-- name: IsSetup :one
SELECT CASE 
           WHEN EXISTS (SELECT 1 FROM users) 
           THEN TRUE 
           ELSE FALSE 

       END AS is_not_empty;

-- =========================== EVENTS TABLE QUERIES ===========================

-- Front end discussion to occur about return limits on events to generate limits and offsets
-- backend discussion on whether we want each col to be a filter option, ListEventsByType is an example of how each would look

-- name: CreateEvent :one
INSERT INTO events (type, source, device_id, vuln_code, payload)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, type, source, device_id, vuln_code, payload, created_at;

-- name: GetEvent :one
SELECT id, type, source, device_id, vuln_code, payload, created_at
FROM events
WHERE id = $1;

-- name: ListEvents :many
SELECT id, type, source, device_id, vuln_code, payload, created_at
FROM events
ORDER BY created_at DESC
LIMIT $1 OFFSET $2; 

-- name: ListEventsByType :many
SELECT id, type, source, device_id, vuln_code, payload, created_at
FROM events
WHERE type = $1
ORDER BY created_at DESC
LIMIT $2 OFFSET $3; 

-- name: UpdateEventPayload :one
UPDATE events
SET payload = $2
WHERE id = $1
RETURNING id, type, source, device_id, vuln_code, payload, created_at;

-- name: DeleteEventByID :exec
DELETE FROM events WHERE id = $1;

-- =========================== END EVENTS TABLE QUERIES ===========================

-- name: AddDevice :one
INSERT INTO devices (hostname, ipfour, ipsix, mac, os, vendor, network_name)
VALUES ($1::text, $2::inet, $3::inet, $4::text, $5::text, $6::text, $7::text)
ON CONFLICT (mac)
DO UPDATE SET
  hostname     = EXCLUDED.hostname,
  ipfour       = EXCLUDED.ipfour,
  ipsix        = EXCLUDED.ipsix,
  os           = EXCLUDED.os,
  vendor       = EXCLUDED.vendor,
  network_name = EXCLUDED.network_name,
  lastscanned  = NOW()
RETURNING id;
  

-- name: GetDevices :many
SELECT * FROM devices;

-- name: GetDevicesWithCVECounts :many
SELECT
    d.*,
    COALESCE(COUNT(dc.device_id), 0) as cve_count
FROM devices d
LEFT JOIN device_cves dc ON d.id = dc.device_id
GROUP BY d.id, d.hostname, d.ipfour, d.ipsix, d.mac, d.os, d.vendor, d.network_name, d.firstscanned, d.lastscanned
ORDER BY cve_count DESC, d.id ASC;

-- =========================== API USERS TABLE QUERIES ===========================

-- name: CreateAPIUser :one
INSERT INTO apiusers (nickname, password)
VALUES ($1, $2)
RETURNING id, nickname, password, created_at;

-- name: GetAPIUserByNickname :one
SELECT * FROM apiusers
WHERE nickname = $1 LIMIT 1;

-- name: ListAPIUsers :many
SELECT id, nickname, created_at FROM apiusers
ORDER BY created_at DESC;

-- name: DeleteAPIUser :exec
DELETE FROM apiusers WHERE id = $1;

-- =========================== END API USERS TABLE QUERIES ===========================

-- =========================== CVE TABLE QUERIES ===========================

-- name: UpsertCVE :one
INSERT INTO cves (id, description, base_score, base_severity, vector_string, cpe_matches, published_date, modified_date)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (id) 
DO UPDATE SET 
    description = EXCLUDED.description,
    base_score = EXCLUDED.base_score,
    base_severity = EXCLUDED.base_severity,
    vector_string = EXCLUDED.vector_string,
    cpe_matches = EXCLUDED.cpe_matches,
    published_date = EXCLUDED.published_date,
    modified_date = EXCLUDED.modified_date,
    updated_at = NOW()
RETURNING *;

-- name: GetCVE :one
SELECT * FROM cves WHERE id = $1;

-- name: GetCVEsBySeverity :many
SELECT * FROM cves 
WHERE base_severity = $1
ORDER BY base_score DESC, published_date DESC
LIMIT $2 OFFSET $3;

-- name: GetAllCVEs :many
SELECT * FROM cves
ORDER BY base_score DESC, published_date DESC
LIMIT $1 OFFSET $2;

-- name: GetHighSeverityCVEs :many
SELECT * FROM cves
WHERE base_severity IN ('HIGH', 'CRITICAL')
ORDER BY base_score DESC, published_date DESC
LIMIT $1 OFFSET $2;

-- name: SearchCVEsByCPE :many
SELECT * FROM cves 
WHERE $1 = ANY(cpe_matches)
ORDER BY base_score DESC, published_date DESC;

-- name: AddDeviceCVE :one
INSERT INTO device_cves (device_id, cve_id, matched_cpe)
VALUES ($1, $2, $3)
ON CONFLICT (device_id, cve_id, matched_cpe) DO NOTHING
RETURNING *;

-- name: GetDeviceCVEs :many
SELECT 
    dc.id,
    dc.device_id,
    dc.cve_id,
    dc.matched_cpe,
    dc.detected_at,
    c.description,
    c.base_score,
    c.base_severity,
    c.vector_string,
    c.published_date
FROM device_cves dc
JOIN cves c ON dc.cve_id = c.id
WHERE dc.device_id = $1
ORDER BY c.base_score DESC, dc.detected_at DESC;

-- name: GetDevicesWithCVE :many
SELECT 
    d.id,
    d.hostname,
    d.ipfour,
    d.mac,
    dc.matched_cpe,
    dc.detected_at
FROM devices d
JOIN device_cves dc ON d.id = dc.device_id
WHERE dc.cve_id = $1
ORDER BY dc.detected_at DESC;

-- name: GetCVEStats :one
SELECT 
    COUNT(*) as total_cves,
    COUNT(CASE WHEN base_severity = 'CRITICAL' THEN 1 END) as critical_count,
    COUNT(CASE WHEN base_severity = 'HIGH' THEN 1 END) as high_count,
    COUNT(CASE WHEN base_severity = 'MEDIUM' THEN 1 END) as medium_count,
    COUNT(CASE WHEN base_severity = 'LOW' THEN 1 END) as low_count
FROM cves;

-- name: GetDeviceVulnerabilityStats :one
SELECT 
    COUNT(DISTINCT dc.device_id) as vulnerable_devices,
    COUNT(dc.id) as total_vulnerabilities,
    COUNT(CASE WHEN c.base_severity = 'CRITICAL' THEN 1 END) as critical_vulns,
    COUNT(CASE WHEN c.base_severity = 'HIGH' THEN 1 END) as high_vulns
FROM device_cves dc
JOIN cves c ON dc.cve_id = c.id;

-- name: RemoveDeviceCVE :exec
DELETE FROM device_cves 
WHERE device_id = $1 AND cve_id = $2;

-- name: RemoveAllDeviceCVEs :exec
DELETE FROM device_cves WHERE device_id = $1;

-- =========================== END CVE TABLE QUERIES ===========================

-- =========================== SCAN HISTORY TABLE QUERIES ===========================

-- name: CreateScanHistory :one
INSERT INTO scan_history (scan_name, scanner_source, scan_metadata)
VALUES ($1, $2, $3)
RETURNING id, scan_name, scanner_source, total_hosts, new_devices, updated_devices, total_cves, status, scan_metadata, started_at, completed_at;

-- name: GetScanHistory :one
SELECT * FROM scan_history WHERE id = $1;

-- name: ListScanHistory :many
SELECT * FROM scan_history
ORDER BY started_at DESC
LIMIT $1 OFFSET $2;

-- name: UpdateScanHistoryProgress :exec
UPDATE scan_history
SET
    total_hosts = $2,
    new_devices = $3,
    updated_devices = $4,
    total_cves = $5,
    status = $6,
    completed_at = CASE WHEN $6 = 'completed' THEN NOW() ELSE completed_at END
WHERE id = $1;

-- name: GetRecentScans :many
SELECT * FROM scan_history
ORDER BY started_at DESC
LIMIT $1;

-- name: GetScanStats :one
SELECT
    COUNT(*) as total_scans,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_scans,
    COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_scans,
    COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_scans,
    SUM(total_hosts) as total_hosts_scanned,
    SUM(new_devices) as total_new_devices,
    SUM(total_cves) as total_cves_found
FROM scan_history;

-- name: GetScansBySource :many
SELECT * FROM scan_history
WHERE scanner_source = $1
ORDER BY started_at DESC
LIMIT $2 OFFSET $3;

-- =========================== END SCAN HISTORY TABLE QUERIES ===========================

-- =========================== AGENTS TABLE QUERIES ===========================

-- name: RegisterAgent :one
INSERT INTO agents (agent_name, hostname, ip_address, status, capabilities)
VALUES ($1, $2, $3, $4, $5)
ON CONFLICT (agent_name)
DO UPDATE SET
    hostname = EXCLUDED.hostname,
    ip_address = EXCLUDED.ip_address,
    status = EXCLUDED.status,
    capabilities = EXCLUDED.capabilities,
    updated_at = NOW()
RETURNING *;

-- name: GetAgent :one
SELECT * FROM agents WHERE id = $1;

-- name: GetAgentByName :one
SELECT * FROM agents WHERE agent_name = $1;

-- name: ListAgents :many
SELECT * FROM agents
ORDER BY agent_name ASC
LIMIT $1 OFFSET $2;

-- name: ListActiveAgents :many
SELECT * FROM agents
WHERE status = 'online'
ORDER BY agent_name ASC;

-- name: UpdateAgentHeartbeat :exec
UPDATE agents
SET last_heartbeat = NOW(), status = $2, updated_at = NOW()
WHERE id = $1;

-- name: UpdateAgentStatus :exec
UPDATE agents
SET status = $2, updated_at = NOW()
WHERE id = $1;

-- name: UpdateStaleAgentsOffline :exec
UPDATE agents
SET status = 'offline', updated_at = NOW()
WHERE status = 'online'
  AND (last_heartbeat IS NULL OR last_heartbeat < NOW() - INTERVAL '30 seconds');

-- name: GetAndUpdateStaleAgentsOffline :many
UPDATE agents
SET status = 'offline', updated_at = NOW()
WHERE status != 'offline'
  AND (last_heartbeat IS NULL OR last_heartbeat < NOW() - INTERVAL '30 seconds')
RETURNING id, agent_name;

-- name: DeleteAgent :exec
DELETE FROM agents WHERE id = $1;

-- =========================== END AGENTS TABLE QUERIES ===========================

-- =========================== SCAN JOBS TABLE QUERIES ===========================

-- name: CreateScanJob :one
INSERT INTO scan_jobs (agent_id, ip_range, scan_type, scheduled_at)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetScanJob :one
SELECT * FROM scan_jobs WHERE id = $1;

-- name: ListScanJobs :many
SELECT * FROM scan_jobs
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: ListPendingJobs :many
SELECT * FROM scan_jobs
WHERE status = 'pending' AND (scheduled_at IS NULL OR scheduled_at <= NOW())
ORDER BY created_at ASC
LIMIT $1;

-- name: ListJobsForAgent :many
SELECT * FROM scan_jobs
WHERE agent_id = $1
ORDER BY created_at DESC
LIMIT $2 OFFSET $3;

-- name: UpdateJobStatus :exec
UPDATE scan_jobs
SET status = $2, updated_at = NOW(),
    started_at = CASE WHEN $2::VARCHAR = 'running' THEN NOW() ELSE started_at END,
    completed_at = CASE WHEN $2::VARCHAR IN ('completed', 'failed') THEN NOW() ELSE completed_at END
WHERE id = $1;

-- name: UpdateJobWithScanHistory :exec
UPDATE scan_jobs
SET scan_history_id = $2, status = $3, completed_at = NOW(), updated_at = NOW()
WHERE id = $1;

-- name: UpdateJobError :exec
UPDATE scan_jobs
SET error_message = $2, status = 'failed', completed_at = NOW(), updated_at = NOW()
WHERE id = $1;

-- name: DeleteScanJob :exec
DELETE FROM scan_jobs WHERE id = $1;

-- =========================== END SCAN JOBS TABLE QUERIES ===========================

-- =========================== SCAN SCHEDULES TABLE QUERIES ===========================

-- name: CreateScanSchedule :one
INSERT INTO scan_schedules (schedule_name, agent_id, ip_range, scan_type, cron_expression, next_run_at)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: GetScanSchedule :one
SELECT * FROM scan_schedules WHERE id = $1;

-- name: ListScanSchedules :many
SELECT * FROM scan_schedules
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: ListActiveSchedules :many
SELECT * FROM scan_schedules
WHERE is_active = true
ORDER BY next_run_at ASC;

-- name: ListSchedulesForAgent :many
SELECT * FROM scan_schedules
WHERE agent_id = $1
ORDER BY created_at DESC
LIMIT $2 OFFSET $3;

-- name: UpdateScheduleNextRun :exec
UPDATE scan_schedules
SET last_run_at = NOW(), next_run_at = $2, updated_at = NOW()
WHERE id = $1;

-- name: UpdateScheduleStatus :exec
UPDATE scan_schedules
SET is_active = $2, updated_at = NOW()
WHERE id = $1;

-- name: DeleteScanSchedule :exec
DELETE FROM scan_schedules WHERE id = $1;

-- =========================== END SCAN SCHEDULES TABLE QUERIES ===========================