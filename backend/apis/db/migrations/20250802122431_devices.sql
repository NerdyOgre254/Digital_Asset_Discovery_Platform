-- migrate:up
CREATE TABLE devices (
    id BIGSERIAL PRIMARY KEY
    hostname STRING,
    ipfour INET UNIQUE,
    ipsix INET UNIQUE,
    mac STRING UNIQUE,
    firstscanned TIMESTAMP DEFAULT NOW(),
    lastscanned TIMESTAMP DEFAULT NOW(),
    details JSONB
);

-- migrate:down
DROP TABLE devices;
