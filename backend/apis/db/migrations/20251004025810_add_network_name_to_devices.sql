-- migrate:up
ALTER TABLE devices ADD COLUMN network_name TEXT;

-- migrate:down
ALTER TABLE devices DROP COLUMN network_name;

