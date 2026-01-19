-- Create database (run as postgres admin)
-- CREATE DATABASE ipgeo;

-- Create table
CREATE TABLE IF NOT EXISTS ip_range_cache (
    network CIDR PRIMARY KEY,
    country_code CHAR(2) NOT NULL,
    source VARCHAR(20) DEFAULT 'auto',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index for longest prefix match
CREATE INDEX IF NOT EXISTS idx_network_gist ON ip_range_cache USING gist (network inet_ops);
