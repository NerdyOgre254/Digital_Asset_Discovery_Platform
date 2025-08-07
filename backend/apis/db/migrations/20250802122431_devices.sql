-- migrate:up
CREATE TABLE devices (
    id BIGSERIAL PRIMARY KEY
    hostname STRING,
    ipfour INET,
    ipsix INET,
    mac STRING UNIQUE,
    firstscanned TIMESTAMP DEFAULT NOW(),
    lastscanned TIMESTAMP DEFAULT NOW(),
    details JSONB
);

-- migrate:down
DROP TABLE devices;
