-- range_traced's guards (Goal 4 of plans/2026-12-05-cc-birds-foundations.md; F9): the CHECKs and the trigger that keeps
-- an id_no out of both iucn and range_traced. Dev copy only; writes nothing (ends in ROLLBACK). Under the dev-copy guard:
--   ./scripts/db -1 -f tests/db/range-traced.sql
-- The race between two writers of one id is tests/db/range-traced-race.sh.
\set ON_ERROR_STOP on
SELECT 1 / (current_database() = 'phaser_june_dev')::int AS guard_dev;
-- 900000001 and 900000002 are test ids: free in both tables.
SELECT 1 / (NOT EXISTS (SELECT 1 FROM range_traced WHERE id_no IN (900000001, 900000002))
        AND NOT EXISTS (SELECT 1 FROM iucn WHERE id_no IN (900000001, 900000002)))::int AS test_ids_free;

-- The INSERT for one traced row: a clean row unless told otherwise.
CREATE FUNCTION pg_temp.traced_insert(id bigint, presence int DEFAULT 1,
                                      wkt text DEFAULT 'MULTIPOLYGON(((140 -6,141 -6,141 -5,140 -5,140 -6)))')
RETURNS text LANGUAGE sql AS $$
  SELECT format('INSERT INTO range_traced (id_no, presence, origin, seasonal, legend, assessment_id, citation, traced_on, wkb_geometry)'
                ' VALUES (%s, %s, 1, 1, %L, 1, %L, %L, ST_GeomFromText(%L, 4326))',
                id, presence, 'Extant (resident)', 'tests/db/range-traced.sql', '2026-12-06', wkt)
$$;

-- Runs stmt; passes only if it raises want_state with want_text in its message or constraint name.
CREATE FUNCTION pg_temp.expect_error(label text, stmt text, want_state text, want_text text)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  state text;
  message text;
  constraint_name text;
BEGIN
  BEGIN
    EXECUTE stmt;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS state = RETURNED_SQLSTATE, message = MESSAGE_TEXT, constraint_name = CONSTRAINT_NAME;
    IF state = want_state AND (message || ' ' || constraint_name) LIKE '%' || want_text || '%' THEN
      RAISE NOTICE 'ok: % refused (%: %)', label, state, message;
      RETURN;
    END IF;
    RAISE EXCEPTION 'FAIL: % refused for the wrong reason (%: %)', label, state, message;
  END;
  RAISE EXCEPTION 'FAIL: % was accepted', label;
END $$;

-- A clean row inserts.
DO $$ BEGIN EXECUTE pg_temp.traced_insert(900000001); END $$;
SELECT 1 / (count(*) = 1)::int AS clean_row_inserted FROM range_traced WHERE id_no = 900000001;

SELECT pg_temp.expect_error('a traced row with an iucn id',
  pg_temp.traced_insert((SELECT min(id_no)::bigint FROM iucn)), 'P0001', 'would have range rows in both');
SELECT pg_temp.expect_error('an iucn row with a traced id',
  'INSERT INTO iucn (id_no, presence, origin, seasonal, wkb_geometry)'
  ' VALUES (900000001, 1, 1, 1, ST_GeomFromText(''MULTIPOLYGON(((140 -6,141 -6,141 -5,140 -5,140 -6)))'', 4326))',
  'P0001', 'would have range rows in both');
SELECT pg_temp.expect_error('a traced row moved to an iucn id',
  format('UPDATE range_traced SET id_no = %s WHERE id_no = 900000001', (SELECT min(id_no)::bigint FROM iucn)),
  'P0001', 'would have range rows in both');
SELECT pg_temp.expect_error('presence 3',
  pg_temp.traced_insert(900000002, 3), '23514', 'range_traced_presence_check');
SELECT pg_temp.expect_error('an invalid geometry (bow tie)',
  pg_temp.traced_insert(900000002, 1, 'MULTIPOLYGON(((0 0,1 1,1 0,0 1,0 0)))'), '23514', 'range_traced_wkb_geometry_check');

\echo 'range-traced.sql: all passed'
ROLLBACK;
