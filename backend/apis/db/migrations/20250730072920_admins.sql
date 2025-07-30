-- migrate:up
CREATE TABLE admins (
    user_id BIGINT PRIMARY KEY,
    assigned_by BIGINT,
    assigned_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- migrate:down
DROP TABLE admins;
