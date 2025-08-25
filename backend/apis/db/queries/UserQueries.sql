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