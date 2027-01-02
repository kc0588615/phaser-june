-- One line per table the content and range scripts write, name|rows|md5 of every row in key order. Read only, about 2 s.
-- Two runs on one database are equal only if no row changed in between:
--   ./scripts/db -qAt -f tests/db/fingerprint.sql
BEGIN TRANSACTION READ ONLY;
SELECT 'content_sources', count(*), md5(string_agg(md5(t::text), '' ORDER BY id)) FROM content_sources t;
SELECT 'species', count(*), md5(string_agg(md5(t::text), '' ORDER BY id)) FROM species t;
SELECT 'species_deduction_clues', count(*), md5(string_agg(md5(t::text), '' ORDER BY id)) FROM species_deduction_clues t;
SELECT 'species_facts', count(*), md5(string_agg(md5(t::text), '' ORDER BY id)) FROM species_facts t;
SELECT 'iucn', count(*), md5(string_agg(md5(t::text), '' ORDER BY ogc_fid)) FROM iucn t;
SELECT 'range_traced', count(*), md5(string_agg(md5(t::text), '' ORDER BY id_no, presence, origin, seasonal)) FROM range_traced t;
SELECT 'natural_earth.countries', count(*), md5(string_agg(md5(t::text), '' ORDER BY gid)) FROM natural_earth.countries t;
COMMIT;
