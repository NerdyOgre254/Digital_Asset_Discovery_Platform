-- migrate:up
CREATE TABLE devices (
    id BIGSERIAL PRIMARY KEY,
    hostname TEXT,
    ipfour INET,
    ipsix INET,
    mac TEXT UNIQUE,
    firstscanned TIMESTAMP DEFAULT NOW(),
    lastscanned TIMESTAMP DEFAULT NOW(),
    details JSONB
);

-- migrate:down
DROP TABLE devices;
