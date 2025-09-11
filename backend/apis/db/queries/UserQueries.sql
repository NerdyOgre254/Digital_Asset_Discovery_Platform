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

-- name: AddDevice :exec
INSERT INTO devices (hostname, ipfour, ipsix, mac, details)
VALUES ($1::text, $2::inet, $3::inet, $4::macaddr, $5::jsonb)
ON CONFLICT (mac)
DO UPDATE SET
  hostname   = EXCLUDED.hostname,
  ipfour     = EXCLUDED.ipfour,
  ipsix      = EXCLUDED.ipsix,
  details    = EXCLUDED.details,
  lastscanned = NOW()
WHERE devices.hostname IS DISTINCT FROM EXCLUDED.hostname
   OR devices.ipfour   IS DISTINCT FROM EXCLUDED.ipfour
   OR devices.ipsix    IS DISTINCT FROM EXCLUDED.ipsix
   OR devices.details  IS DISTINCT FROM EXCLUDED.details;
  

-- name: GetDevices :many
SELECT * FROM devices;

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