-- Required extensions for phaser-june
-- Runs on first container init only (empty data dir)

CREATE EXTENSION IF NOT EXISTS postgis;

-- Optional: monitoring
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
