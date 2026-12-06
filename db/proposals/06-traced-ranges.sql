-- Applied: phaser_june_dev 2026-12-06T03:38:36Z as critter_dev (no dump: dev copy; 1m59.8s, readers blocked ~0.31 s; post-checks passed). phaser_june: live: pending H27.
-- Proposal 06 (cc-birds-foundations, Goals 4-5; plans/2026-12-05-cc-birds-foundations.md; docs/DATABASE_SCHEMA.md).
--
-- Storage for ranges traced from IUCN Red List distribution-map PNGs (npm run trace), for species IUCN publishes no
-- polygons for (birds):
--   - range_traced, a sibling of iucn: one row per kept legend class (presence 1-2, resident), MultiPolygon 4326;
--   - range_id_in_one_table(), a trigger on both tables: an id_no is never in both, for every writer (the loader,
--     npm run iucn -- import, hand SQL). A per-id advisory lock serialises two writers of one id across the tables;
--   - range_polygons, a plain view, iucn UNION ALL range_traced with iucn's column names and types, which RANGES_SQL
--     (scripts/content.ts) and both materialized views read instead of iucn.
-- clue_match_ranges and clue_match_places are rebuilt to read range_polygons: built beside the old ones as *_next,
-- compared with them inside this transaction, then swapped in under the old names and indexes, and the grant block
-- re-run. The comparison proves the views' inputs unchanged (the same definitions apart from range_polygons, which
-- holds exactly iucn's rows) and every scalar a player sees equal; if not, the DO block stops the run, naming the row,
-- and nothing changes. Shapes may come out redrawn, as any refresh can redraw them (see the DO block).
--
-- Every run names its target; a missing or different name, or the wrong role, stops before any change (scripts/db
-- defaults to live). The dev copy first, as critter_dev, its owner. Load its settings so that a failed load stops,
-- since scripts/db would otherwise fall back to .env.local, which is live:
--   ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
--     : "${DATABASE_URL:?dev-copy settings not loaded}"
--     ./scripts/db -v target=phaser_june_dev -f db/proposals/06-traced-ranges.sql )
-- Then live, as postgres, after a fresh dump (deploy/backup/pg-backup.sh on the server, AGENTS.md):
--   ./scripts/db -v target=phaser_june -f db/proposals/06-traced-ranges.sql
-- Afterwards, on either: REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges, then clue_match_places, then
-- npm run content -- check (78 playable, 0 errors, 0 warnings). Owners need no ALTER: whoever runs this owns what it
-- creates (critter_dev on the copy, postgres on live), as the role guard asserts.
--
-- Risk:
--   - Time: about 2-3 minutes (two concurrent refreshes and two view builds; clue_match_places is ~45 s each).
--     statement_timeout is 0 for this transaction, since critter_dev's 60 s would stop it.
--   - Locks, until COMMIT: SHARE ROW EXCLUSIVE on iucn (CREATE TRIGGER), which holds off range imports only;
--     EXCLUSIVE on both old views (the refreshes), which holds off other refreshes, not readers; and ACCESS EXCLUSIVE
--     on both old views from their DROP to COMMIT, the only time readers (/api/places, the pool's ranges) wait:
--     the renames, the grants and the after-checks, well under a second. lock_timeout gives up after 5 s rather than
--     queue players behind a long reader; if it times out, nothing changed: rerun it later.
--   - Rewrites and data loss: none. iucn's rows are untouched; range_traced starts empty.
--   - Players: nothing, apart from that wait. The app reads only the two materialized views, with the same rows.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL statement_timeout = 0;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = public;

-- Before: the named target is this database and its owner role runs this; the new objects don't exist yet; both
-- materialized views exist with their unique indexes, matched by full definition; both grantee roles exist.
\if :{?target}
\else
  \echo 'Stopped: name the target, -v target=phaser_june_dev (rehearsal) or -v target=phaser_june (live). Nothing was changed.'
  \set target '(not set)'
\endif
SELECT current_database() AS connected_to, :'target' AS target, current_user AS run_as;
SELECT 1 / (current_database() = :'target' AND :'target' IN ('phaser_june_dev', 'phaser_june'))::int AS guard_target;
SELECT 1 / ((current_database(), current_user::text) IN (('phaser_june_dev', 'critter_dev'), ('phaser_june', 'postgres')))::int AS guard_role;
SELECT 1 / (to_regclass('range_traced') IS NULL AND to_regclass('range_polygons') IS NULL
        AND to_regprocedure('range_id_in_one_table()') IS NULL
        AND to_regclass('clue_match_ranges_next') IS NULL AND to_regclass('clue_match_places_next') IS NULL)::int AS guard_new_absent;
SELECT 1 / (count(*) = 2)::int AS guard_old_views FROM pg_index x JOIN pg_class v ON v.oid = x.indrelid
WHERE v.relkind = 'm' AND x.indisunique AND x.indisvalid AND pg_get_indexdef(x.indexrelid) IN (
  'CREATE UNIQUE INDEX clue_match_ranges_species_id ON public.clue_match_ranges USING btree (species_id)',
  'CREATE UNIQUE INDEX clue_match_places_key ON public.clue_match_places USING btree (key)');
SELECT 1 / (count(*) = 2)::int AS guard_roles FROM pg_roles WHERE rolname IN ('critter_app', 'critter_reader');

-- The traced table, its one-source trigger on both tables, and the union view (db/schema.sql, the same text).
CREATE TABLE range_traced (
  id_no          bigint   NOT NULL,              -- IUCN taxon id = species.iucn_id, from the PNG name T<id_no>A<assessment_id>
  presence       smallint NOT NULL CHECK (presence IN (1, 2)),   -- IUCN codes of the traced legend class: kept classes only
  origin         smallint NOT NULL CHECK (origin IN (1, 2)),     -- native, reintroduced
  seasonal       smallint NOT NULL CHECK (seasonal = 1),         -- resident
  legend         text     NOT NULL,              -- the class as the map's legend names it
  assessment_id  bigint   NOT NULL,
  redlist_url    text     GENERATED ALWAYS AS ('https://www.iucnredlist.org/species/' || id_no::text || '/' || assessment_id::text) STORED,
  citation       text     NOT NULL CHECK (citation <> ''),       -- the map's own citation line
  traced_on      date     NOT NULL,
  wkb_geometry   geometry(MultiPolygon, 4326) NOT NULL CHECK (ST_IsValid(wkb_geometry) AND NOT ST_IsEmpty(wkb_geometry)),
  PRIMARY KEY (id_no, presence, origin, seasonal)
);

-- No id_no in both tables, for every writer (the loader, `npm run iucn -- import`,
-- hand SQL). The per-id advisory lock makes two writers of one id wait for each
-- other across the tables, so both can't pass the check and commit
-- (tests/db/range-traced-race.sh). That holds only under READ COMMITTED, where the
-- waiter's check sees the other's commit; a REPEATABLE READ or SERIALIZABLE writer
-- keeps its older snapshot, so it is refused. Audit: SELECT id_no FROM iucn INTERSECT
-- SELECT id_no FROM range_traced returns no rows.
CREATE FUNCTION range_id_in_one_table() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(NEW.id_no::bigint);  -- one writer per id, across both tables, until COMMIT
  IF current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'id_no %: writing iucn or range_traced needs READ COMMITTED, not %; under a snapshot the one-source check can miss the other table''s commit', NEW.id_no::bigint, current_setting('transaction_isolation');
  END IF;
  IF (TG_TABLE_NAME = 'range_traced' AND EXISTS (SELECT 1 FROM iucn WHERE id_no = NEW.id_no))
     OR (TG_TABLE_NAME = 'iucn' AND EXISTS (SELECT 1 FROM range_traced WHERE id_no = NEW.id_no)) THEN
    RAISE EXCEPTION 'id_no % would have range rows in both iucn and range_traced; delete the other first (docs/SHAPEFILE_BEST_PRACTICES.md)', NEW.id_no::bigint;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER range_traced_one_source BEFORE INSERT OR UPDATE OF id_no ON range_traced FOR EACH ROW EXECUTE FUNCTION range_id_in_one_table();
CREATE TRIGGER iucn_one_source BEFORE INSERT OR UPDATE OF id_no ON iucn FOR EACH ROW EXECUTE FUNCTION range_id_in_one_table();
REVOKE EXECUTE ON FUNCTION range_id_in_one_table() FROM PUBLIC;  -- triggers still fire; nobody calls it directly

-- Every range polygon, IUCN's and traced, with iucn's column names and types, so
-- RANGES_SQL (scripts/content.ts) and both materialized views read one relation.
-- The cast keeps the geometry column typed (SRID 4326 in geometry_columns).
CREATE VIEW range_polygons AS
  SELECT id_no, presence, wkb_geometry, false AS traced FROM iucn
  UNION ALL
  SELECT id_no::numeric, presence::numeric, wkb_geometry::geometry(Geometry, 4326), true FROM range_traced;

-- Refresh the old views first, so the comparison compares like with like. Readers keep the old rows meanwhile.
REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges;
REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_places;

-- The new views, beside the old: db/schema.sql's text, reading range_polygons, under *_next names.
CREATE MATERIALIZED VIEW clue_match_ranges_next AS
WITH playable AS (
  SELECT DISTINCT species_id FROM species_deduction_clues
), ranges AS (
  SELECT s.id AS species_id, i.wkb_geometry AS geom, i.presence
  FROM species s
  JOIN playable p ON p.species_id = s.id
  JOIN range_polygons i ON i.id_no = s.iucn_id
), kept AS (
  SELECT r.species_id, ST_MakeValid(r.geom) AS geom
  FROM ranges r
  WHERE r.presence IN (1, 2)
     OR NOT EXISTS (SELECT 1 FROM ranges x WHERE x.species_id = r.species_id AND x.presence IN (1, 2))
), merged AS (
  SELECT species_id, ST_Union(geom) AS geom FROM kept GROUP BY species_id
), parts AS (
  SELECT species_id, part, ST_Area(part) AS area, max(ST_Area(part)) OVER (PARTITION BY species_id) AS biggest
  FROM (SELECT species_id, (ST_Dump(geom)).geom AS part FROM merged) dumped
), shapes AS (
  SELECT species_id,
         ST_Collect(part) FILTER (WHERE area >= 0.05 OR area = biggest) AS geom,
         (array_agg(part ORDER BY area DESC))[1] AS main_part
  FROM parts
  GROUP BY species_id
), simple AS (
  SELECT species_id, main_part, ST_SimplifyPreserveTopology(geom, LEAST(0.3, GREATEST(0.01, sqrt(ST_Area(geom)) / 30))) AS geom
  FROM shapes
)
SELECT sh.species_id,
       ST_AsSVG(sh.geom, 0, 1) AS svg_path,
       ST_AsGeoJSON(sh.geom, 1) AS geojson,
       round(ST_X(ST_PointOnSurface(sh.main_part))::numeric, 2)::float8 AS lon,
       round(ST_Y(ST_PointOnSurface(sh.main_part))::numeric, 2)::float8 AS lat,
       round(ST_Area(m.geom::geography) / 1e6)::bigint AS area_km2
FROM simple sh
JOIN merged m USING (species_id);
CREATE UNIQUE INDEX clue_match_ranges_next_species_id ON clue_match_ranges_next (species_id);

CREATE MATERIALIZED VIEW clue_match_places_next AS
WITH playable AS (
  SELECT DISTINCT species_id FROM species_deduction_clues
), ranges AS (
  SELECT s.id AS species_id, i.wkb_geometry AS geom, i.presence
  FROM species s
  JOIN playable p ON p.species_id = s.id
  JOIN range_polygons i ON i.id_no = s.iucn_id
), kept AS (
  SELECT r.species_id, ST_Union(ST_MakeValid(r.geom)) AS geom
  FROM ranges r
  WHERE r.presence IN (1, 2)
     OR NOT EXISTS (SELECT 1 FROM ranges x WHERE x.species_id = r.species_id AND x.presence IN (1, 2))
  GROUP BY r.species_id
), country_parts AS (
  -- Each polygon of each country, with the continent it actually sits on.
  SELECT c.adm0_a3, c.name, c.continent AS home, d.geom,
         CASE
           WHEN c.adm0_a3 = 'FRA' AND ST_X(ST_Centroid(d.geom)) < -30 THEN 'South America'
           WHEN c.adm0_a3 = 'FRA' AND ST_X(ST_Centroid(d.geom)) > 40 THEN 'Africa'
           ELSE c.continent
         END AS continent
  FROM natural_earth.countries c
  CROSS JOIN LATERAL ST_Dump(ST_MakeValid(c.geom)) d
  WHERE c.continent NOT IN ('Seven seas (open ocean)', 'Antarctica') AND c.adm0_a3 NOT IN ('RUS', 'IDN')
  UNION ALL
  SELECT c.adm0_a3, c.name, 'Asia', ST_Intersection(ST_MakeValid(c.geom), ST_MakeEnvelope(60, -90, 180, 90, 4326)), 'Asia'
  FROM natural_earth.countries c WHERE c.adm0_a3 = 'RUS'
  UNION ALL
  SELECT c.adm0_a3, c.name, 'Asia', ST_Intersection(ST_MakeValid(c.geom), ST_MakeEnvelope(-180, -90, 60, 90, 4326)), 'Europe'
  FROM natural_earth.countries c WHERE c.adm0_a3 = 'RUS'
  UNION ALL
  -- Indonesia west of Lydekker's Line (Sumatra through Maluku/Wallacea: Seram, Halmahera, Gorong/Watubela, Kai, Tanimbar) stays Asia.
  SELECT c.adm0_a3, c.name, c.continent, d.geom, c.continent
  FROM natural_earth.countries c CROSS JOIN LATERAL ST_Dump(ST_MakeValid(c.geom)) d
  WHERE c.adm0_a3 = 'IDN'
    AND NOT (ST_X(ST_Centroid(d.geom)) > 133.2 OR (ST_X(ST_Centroid(d.geom)) > 130 AND ST_Y(ST_Centroid(d.geom)) > -3.5))
  UNION ALL
  -- Its parts east of Lydekker's Line (mainland Papua, Raja Ampat, Cenderawasih Bay, Adi/Karas, Aru) are Oceania,
  -- under the project code IDP (regions.ts: melanesia). Same name literal as regions.ts.
  SELECT 'IDP', 'Indonesian New Guinea', 'Oceania', d.geom, 'Oceania'
  FROM natural_earth.countries c CROSS JOIN LATERAL ST_Dump(ST_MakeValid(c.geom)) d
  WHERE c.adm0_a3 = 'IDN'
    AND (ST_X(ST_Centroid(d.geom)) > 133.2 OR (ST_X(ST_Centroid(d.geom)) > 130 AND ST_Y(ST_Centroid(d.geom)) > -3.5))
), areas AS (
  SELECT 'continent'::text AS kind, 'continent:' || lower(replace(continent, ' ', '-')) AS key, continent AS name, 'Continents' AS grp, ST_Union(geom) AS geom
  FROM country_parts
  GROUP BY continent
), lives_in AS (
  SELECT a.key, k.species_id
  FROM areas a
  JOIN kept k ON ST_Intersects(a.geom, k.geom)
  WHERE ST_Area(ST_Intersection(a.geom, k.geom)::geography) >= LEAST(0.05 * ST_Area(k.geom::geography), 5e9)
), place_species AS (
  SELECT key, array_agg(species_id ORDER BY species_id) AS species_ids
  FROM lives_in
  GROUP BY key
  HAVING count(*) >= 2
), largest AS (
  SELECT a.key, (SELECT d.geom FROM ST_Dump(a.geom) d ORDER BY ST_Area(d.geom) DESC LIMIT 1) AS part
  FROM areas a
  JOIN place_species ps USING (key)
)
SELECT a.kind, a.key, a.name, a.grp,
       ps.species_ids,
       round(ST_XMin(l.part)::numeric, 3)::float8 AS west,
       round(ST_YMin(l.part)::numeric, 3)::float8 AS south,
       round(ST_XMax(l.part)::numeric, 3)::float8 AS east,
       round(ST_YMax(l.part)::numeric, 3)::float8 AS north,
       round(ST_X(ST_PointOnSurface(l.part))::numeric, 3)::float8 AS lon,
       round(ST_Y(ST_PointOnSurface(l.part))::numeric, 3)::float8 AS lat,
       ST_SimplifyPreserveTopology(a.geom, LEAST(0.1, GREATEST(0.01, sqrt(ST_Area(a.geom)) / 100))) AS outline
FROM areas a
JOIN place_species ps USING (key)
JOIN largest l USING (key);
CREATE UNIQUE INDEX clue_match_places_next_key ON clue_match_places_next (key);

-- Compare old and new. Neither view redraws its shapes reproducibly: their parts reach ST_Collect in no set order, and
-- ST_SimplifyPreserveTopology's result depends on that order, so two builds of the same SQL can differ in geojson,
-- svg_path and outline (measured on dev 2026-12-06: 7 of 78 ranges, up to 0.23 degrees apart, and all 5 outlines).
-- So the proof is in the inputs, which this change is all about:
--   1. each new view's definition is the old one's with its one `JOIN iucn i` read as `JOIN range_polygons i`;
--   2. range_polygons holds exactly iucn's rows (id_no, presence, geometry; range_traced is empty);
--   3. every scalar a player sees is equal, row for row (these don't depend on part order).
-- Shapes are then counted as identical text, ST_Equals (on ST_MakeValid of both sides; geojson is rounded to 0.1
-- degrees, and ST_Equals throws on invalid input; svg_path has no parser, so it isn't compared there) or redrawn,
-- with the largest Hausdorff distance, in the NOTICEs. Any other difference stops the run, naming the row.
DO $$
DECLARE
  r record;
  identical integer := 0;
  redrawn_ids integer[] := '{}';
  redrawn_keys text[] := '{}';
  equal integer := 0;
  far float8 := 0;
BEGIN
  IF (SELECT count(*) FROM regexp_matches(pg_get_viewdef('clue_match_ranges'), 'JOIN iucn i ', 'g')) <> 1
     OR replace(pg_get_viewdef('clue_match_ranges'), 'JOIN iucn i ', 'JOIN range_polygons i ') <> pg_get_viewdef('clue_match_ranges_next') THEN
    RAISE EXCEPTION 'Stopped, nothing changed: clue_match_ranges_next is not clue_match_ranges reading range_polygons';
  END IF;
  IF (SELECT count(*) FROM regexp_matches(pg_get_viewdef('clue_match_places'), 'JOIN iucn i ', 'g')) <> 1
     OR replace(pg_get_viewdef('clue_match_places'), 'JOIN iucn i ', 'JOIN range_polygons i ') <> pg_get_viewdef('clue_match_places_next') THEN
    RAISE EXCEPTION 'Stopped, nothing changed: clue_match_places_next is not clue_match_places reading range_polygons';
  END IF;
  IF EXISTS (SELECT id_no, presence, ST_AsEWKB(wkb_geometry) FROM range_polygons
             EXCEPT ALL SELECT id_no, presence, ST_AsEWKB(wkb_geometry) FROM iucn)
     OR EXISTS (SELECT id_no, presence, ST_AsEWKB(wkb_geometry) FROM iucn
                EXCEPT ALL SELECT id_no, presence, ST_AsEWKB(wkb_geometry) FROM range_polygons) THEN
    RAISE EXCEPTION 'Stopped, nothing changed: range_polygons does not hold exactly iucn''s rows';
  END IF;
  RAISE NOTICE 'inputs: both definitions match apart from range_polygons, which holds exactly iucn''s rows';

  FOR r IN
    SELECT coalesce(o.species_id, n.species_id) AS id,
           o.species_id IS NULL OR n.species_id IS NULL AS one_side,
           (o.lon, o.lat, o.area_km2) IS NOT DISTINCT FROM (n.lon, n.lat, n.area_km2) AS same_scalars,
           o.geojson IS NOT DISTINCT FROM n.geojson AS same_geojson,
           o.svg_path IS NOT DISTINCT FROM n.svg_path AS same_svg,
           ST_MakeValid(ST_GeomFromGeoJSON(o.geojson)) AS old_shape, ST_MakeValid(ST_GeomFromGeoJSON(n.geojson)) AS new_shape
    FROM clue_match_ranges o FULL JOIN clue_match_ranges_next n ON n.species_id = o.species_id
    ORDER BY 1
  LOOP
    IF r.one_side THEN
      RAISE EXCEPTION 'Stopped, nothing changed: clue_match_ranges species_id % is in only one of the old and new views', r.id;
    ELSIF NOT r.same_scalars THEN
      RAISE EXCEPTION 'Stopped, nothing changed: clue_match_ranges species_id % has a different lon, lat or area_km2', r.id;
    ELSIF r.same_geojson AND r.same_svg THEN
      identical := identical + 1;
    ELSIF ST_Equals(r.old_shape, r.new_shape) THEN
      equal := equal + 1;
    ELSE
      redrawn_ids := redrawn_ids || r.id;
      far := greatest(far, ST_HausdorffDistance(r.old_shape, r.new_shape));
    END IF;
  END LOOP;
  RAISE NOTICE 'clue_match_ranges: % rows identical, % ST_Equals (svg_path not compared), % redrawn (scalars equal; at most % degrees apart): %',
    identical, equal, cardinality(redrawn_ids), round(far::numeric, 3), redrawn_ids;

  identical := 0;
  equal := 0;
  far := 0;
  FOR r IN
    SELECT coalesce(o.key, n.key) AS id,
           o.key IS NULL OR n.key IS NULL AS one_side,
           (o.kind, o.name, o.grp, o.species_ids, o.west, o.south, o.east, o.north, o.lon, o.lat)
             IS NOT DISTINCT FROM (n.kind, n.name, n.grp, n.species_ids, n.west, n.south, n.east, n.north, n.lon, n.lat) AS same_scalars,
           o.outline::text IS NOT DISTINCT FROM n.outline::text AS same_outline,
           ST_MakeValid(o.outline) AS old_shape, ST_MakeValid(n.outline) AS new_shape
    FROM clue_match_places o FULL JOIN clue_match_places_next n ON n.key = o.key
    ORDER BY 1
  LOOP
    IF r.one_side THEN
      RAISE EXCEPTION 'Stopped, nothing changed: clue_match_places key % is in only one of the old and new views', r.id;
    ELSIF NOT r.same_scalars THEN
      RAISE EXCEPTION 'Stopped, nothing changed: clue_match_places key % has a different kind, name, grp, species_ids, bbox or centre', r.id;
    ELSIF r.same_outline THEN
      identical := identical + 1;
    ELSIF ST_Equals(r.old_shape, r.new_shape) THEN
      equal := equal + 1;
    ELSE
      redrawn_keys := redrawn_keys || r.id;
      far := greatest(far, ST_HausdorffDistance(r.old_shape, r.new_shape));
    END IF;
  END LOOP;
  RAISE NOTICE 'clue_match_places: % rows identical, % ST_Equals, % redrawn (scalars equal; at most % degrees apart): %',
    identical, equal, cardinality(redrawn_keys), round(far::numeric, 3), redrawn_keys;
END $$;

-- Swap: readers wait from here to COMMIT.
DROP MATERIALIZED VIEW clue_match_ranges, clue_match_places;
ALTER MATERIALIZED VIEW clue_match_ranges_next RENAME TO clue_match_ranges;
ALTER INDEX clue_match_ranges_next_species_id RENAME TO clue_match_ranges_species_id;
ALTER MATERIALIZED VIEW clue_match_places_next RENAME TO clue_match_places;
ALTER INDEX clue_match_places_next_key RENAME TO clue_match_places_key;

-- Grants (db/schema.sql's block): the app reads only the two materialized views; the agents' read-only role reads
-- them and the two new relations.
GRANT SELECT ON clue_match_places, clue_match_ranges TO critter_app;
GRANT SELECT ON clue_match_places, clue_match_ranges, range_traced, range_polygons TO critter_reader;

-- After: the objects with their owner (whoever ran this), the unique indexes, both triggers, no PUBLIC EXECUTE on the
-- function, the grants (and nothing new for the app), a typed geometry column, and every range row in the union.
SELECT 1 / (count(*) = 4)::int AS objects_owned FROM pg_class c
WHERE c.relnamespace = 'public'::regnamespace AND pg_get_userbyid(c.relowner) = current_user
  AND (c.relname, c.relkind) IN (('range_traced', 'r'), ('range_polygons', 'v'), ('clue_match_ranges', 'm'), ('clue_match_places', 'm'));
SELECT 1 / (count(*) = 2)::int AS unique_indexes FROM pg_index x
WHERE x.indisunique AND x.indisvalid AND pg_get_indexdef(x.indexrelid) IN (
  'CREATE UNIQUE INDEX clue_match_ranges_species_id ON public.clue_match_ranges USING btree (species_id)',
  'CREATE UNIQUE INDEX clue_match_places_key ON public.clue_match_places USING btree (key)');
SELECT 1 / (count(*) = 2)::int AS triggers FROM pg_trigger
WHERE tgfoid = 'range_id_in_one_table()'::regprocedure AND tgenabled = 'O'
  AND tgrelid::regclass::text || '.' || tgname IN ('range_traced.range_traced_one_source', 'iucn.iucn_one_source');
SELECT 1 / (pg_get_userbyid(p.proowner) = current_user AND NOT has_function_privilege('public', p.oid, 'EXECUTE'))::int AS function_closed
FROM pg_proc p WHERE p.oid = 'range_id_in_one_table()'::regprocedure;
SELECT 1 / (has_table_privilege('critter_app', 'clue_match_ranges', 'SELECT') AND has_table_privilege('critter_app', 'clue_match_places', 'SELECT')
        AND NOT has_table_privilege('critter_app', 'range_traced', 'SELECT') AND NOT has_table_privilege('critter_app', 'range_polygons', 'SELECT')
        AND has_table_privilege('critter_reader', 'clue_match_ranges', 'SELECT') AND has_table_privilege('critter_reader', 'clue_match_places', 'SELECT')
        AND has_table_privilege('critter_reader', 'range_traced', 'SELECT') AND has_table_privilege('critter_reader', 'range_polygons', 'SELECT'))::int AS grants;
SELECT 1 / (count(*) = 1)::int AS typed_geometry FROM geometry_columns
WHERE f_table_schema = 'public' AND f_table_name = 'range_polygons' AND f_geometry_column = 'wkb_geometry' AND srid = 4326;
SELECT 1 / ((SELECT count(*) FROM range_polygons) = (SELECT count(*) FROM iucn) + (SELECT count(*) FROM range_traced))::int AS union_count;
SELECT (SELECT count(*) FROM clue_match_ranges) AS ranges_rows, (SELECT count(*) FROM clue_match_places) AS places_rows,
       (SELECT count(*) FROM range_polygons) AS range_polygons_rows;

COMMIT;

-- Rollback (refuses while range_traced holds a trace: unload it first, or its species loses its range). The two views
-- come back from db/schema.sql before this change, git show 38c67a63:db/schema.sql, lines 103-141 (clue_match_ranges
-- and its index) and 163-252 (clue_match_places, its index and the grant block); built populated, no refresh needed.
--   BEGIN;
--   SET LOCAL statement_timeout = 0;
--   SET LOCAL lock_timeout = '5s';
--   LOCK TABLE range_traced IN ACCESS EXCLUSIVE MODE;  -- before the check, so no load can commit a trace between it and DROP
--   SELECT 1 / (NOT EXISTS (SELECT 1 FROM range_traced))::int AS traced_empty;
--   DROP MATERIALIZED VIEW clue_match_ranges, clue_match_places;
--   DROP VIEW range_polygons;
--   DROP TRIGGER iucn_one_source ON iucn;
--   DROP TABLE range_traced;
--   DROP FUNCTION range_id_in_one_table();
--   <git show 38c67a63:db/schema.sql | sed -n '103,141p;163,252p'>
--   COMMIT;
