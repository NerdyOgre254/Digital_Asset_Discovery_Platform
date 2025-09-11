-- migrate:up
ALTER TABLE devices DROP COLUMN details;

-- migrate:down
ALTER TABLE devices ADD COLUMN details JSONB;