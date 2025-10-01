-- migrate:up
ALTER TABLE devices ADD COLUMN os TEXT;
ALTER TABLE devices ADD COLUMN vendor TEXT;

-- migrate:down
ALTER TABLE devices DROP COLUMN vendor;
ALTER TABLE devices DROP COLUMN os;

