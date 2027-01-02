-- Applied: phaser_june_dev 2027-01-02T13:59:58Z as critter_dev (no dump: dev copy; post-checks passed). phaser_june: straight after this file's merge; species 4 has iucn_id 17585 where it has run.
-- Proposal 07 (cc-turtle-ids; plans/2027-01-02-cc-turtle-ids.md, part 1).
--
-- Nine turtles were filed under another animal's IUCN number, in species.iucn_id and in iucn.id_no. This gives both
-- tables the number in each animal's own Red List link, together: both views find a map by iucn.id_no =
-- species.iucn_id, so one table alone would lose nine maps at the next refresh. The profiles in db/content/animals
-- change in the same PR. The polygons and every other column stay as they are; the checks hold them to an md5.
--
-- The same file is the way back, with -v rollback=true.
--
-- Every run names its target; a missing or different name, or the wrong role, stops before any change (scripts/db
-- defaults to live). The dev copy first, as critter_dev, its owner. Load its settings so that a failed load stops,
-- since scripts/db would otherwise fall back to .env.local, which is live:
--   ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
--     : "${DATABASE_URL:?dev-copy settings not loaded}"
--     ./scripts/db -v target=phaser_june_dev -f db/proposals/07-renumber-nine-turtles.sql )
-- Then live, as postgres, after a fresh dump (deploy/backup/pg-backup.sh on the server, AGENTS.md):
--   ./scripts/db -v target=phaser_june -f db/proposals/07-renumber-nine-turtles.sql
-- No view refresh and no content build: nothing a player sees changes.
--
-- A second run stops at guard_hold_was, with the nine rows printed above it, and changes nothing. If the connection
-- drops at COMMIT, ask SELECT iucn_id FROM species WHERE id = 4: 17585 means it is done.
--
-- Risk:
--   - Locks, until COMMIT, about a second: SHARE ROW EXCLUSIVE on species, iucn and range_traced. It holds off other
--     writers (a content build, an import, a trace load), no reader. lock_timeout gives up after 5 s; nothing changes
--     then: rerun later.
--   - Data loss: none. 18 rows change one number each, or none does.
--   - An old checkout still holds the wrong numbers: a content build from one puts them back in species alone. Pull
--     main before the next build.
\set ON_ERROR_STOP on
\if :{?rollback}
\else
  \set rollback false
\endif
-- Only these two words: psql would take a typo for true or false without stopping.
SELECT 1 / (:'rollback' IN ('true', 'false'))::int AS guard_rollback;
\if :rollback
  \set from_col correct
  \set to_col wrong
\else
  \set from_col wrong
  \set to_col correct
\endif

BEGIN ISOLATION LEVEL READ COMMITTED;  -- iucn_one_source refuses any other
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = public;

\if :{?target}
\else
  \echo 'Stopped: name the target, -v target=phaser_june_dev (rehearsal) or -v target=phaser_june (live). Nothing was changed.'
  \set target '(not set)'
\endif
SELECT current_database() AS connected_to, :'target' AS target, current_user AS run_as, :'rollback' AS rollback;
SELECT 1 / (current_database() = :'target' AND :'target' IN ('phaser_june_dev', 'phaser_june'))::int AS guard_target;
SELECT 1 / ((current_database(), current_user::text) IN (('phaser_june_dev', 'critter_dev'), ('phaser_june', 'postgres')))::int AS guard_role;

-- Lock, then check: from here no other writer can change what the checks see.
LOCK TABLE species, iucn, range_traced IN SHARE ROW EXCLUSIVE MODE;

-- map_md5 is the polygon's, rest_md5 every other column's but id_no. Read on 2027-01-02, the same on live and the dev copy.
CREATE TEMP TABLE nine ON COMMIT DROP AS
SELECT species_id, :from_col AS was, :to_col AS becomes, map_md5, rest_md5
FROM (VALUES
  ( 4,   9605,  17585, '72049f748cbaaae6ebe494bca1f0762b', 'e5b90ceeb3a6a940df20b45ed26afcbe'),  -- Big-headed Turtle
  (12, 104303,   9942, '6364454dc91c6bc4d702b2c489d52f8a', '7d786fd47a236ef3bcc0b625023a9a36'),  -- Spiny Hill Turtle
  (15,   9041,  12696, '5a6192d8eabac352d57f9d157277fe25', '2fbd871ad6b5372f4ef7edf9abc3577f'),  -- Pancake Tortoise
  (17,  28859,   3898, '27a16f87f97ecdd79b9a3f4ae1ca0b0e', '28ac55059d3cb67c80c35d94c1571b22'),  -- Pig-nosed Turtle
  (18,  22971,  39621, '19373286bbe923dd3fed62f89dc54be9', '6cd452c3806950177f6110b17378cafb'),  -- Yangtze Giant Softshell Turtle
  (19,   9010,   9023, 'e670a1ec52b8316f4abfded55c3261db', 'dcd76cb5784d704feb7efc326b58378a'),  -- Floreana Giant Tortoise
  (20,   9781, 163423, 'e9e5971dd21e0117fd8f1d2cf3bac884', 'b61b59e0b5f52c4b05af83c4c551d30f'),  -- African Spurred Tortoise
  (21,   3901,   9014, '809b23f8280506041be218f5595c184a', 'da73b9a32f48523aecd8141a61d91ee2'),  -- Radiated Tortoise
  (22,   3902,   9017, 'c20f33c65f8d5280eb0678e176071256', '46c5c9a7d95cb209df89398455b4c184')   -- Pinta Island Tortoise
) AS t (species_id, wrong, correct, map_md5, rest_md5);

-- Before: the nine as they stand, for whoever reads a refusal.
SELECT n.species_id, s.common_name, s.iucn_id AS holds, n.was, n.becomes,
       (SELECT count(*) FROM iucn i WHERE i.id_no = s.iucn_id) AS iucn_rows
FROM nine n LEFT JOIN species s ON s.id = n.species_id ORDER BY n.species_id;

SELECT 1 / (count(*) = 9)::int AS guard_hold_was FROM nine n JOIN species s ON s.id = n.species_id AND s.iucn_id = n.was;
-- One iucn row each, and it is the one we know.
SELECT 1 / (count(*) = 9 AND count(DISTINCT n.species_id) = 9
        AND count(*) FILTER (WHERE md5(ST_AsEWKB(i.wkb_geometry)) = n.map_md5
                               AND md5((to_jsonb(i) - 'id_no' - 'wkb_geometry')::text) = n.rest_md5) = 9)::int AS guard_maps
FROM nine n JOIN iucn i ON i.id_no = n.was;
SELECT 1 / (count(*) = 0)::int AS guard_becomes_free
FROM nine n JOIN (SELECT iucn_id AS used FROM species UNION ALL SELECT id_no FROM iucn UNION ALL SELECT id_no FROM range_traced) u
  ON u.used = n.becomes;
SELECT 1 / (count(*) = 0)::int AS guard_all_mapped
FROM species s WHERE NOT EXISTS (SELECT 1 FROM range_polygons r WHERE r.id_no = s.iucn_id);

WITH changed AS (
  UPDATE species s SET iucn_id = n.becomes FROM nine n WHERE s.id = n.species_id AND s.iucn_id = n.was RETURNING s.id
) SELECT 1 / (count(*) = 9)::int AS nine_species FROM changed;
WITH changed AS (
  UPDATE iucn i SET id_no = n.becomes FROM nine n WHERE i.id_no = n.was RETURNING i.ogc_fid
) SELECT 1 / (count(*) = 9)::int AS nine_maps FROM changed;

-- After: each of the nine finds, by its own number, the join both views make, its one map with nothing else changed.
SELECT 1 / (count(*) = 9)::int AS hold_becomes FROM nine n JOIN species s ON s.id = n.species_id AND s.iucn_id = n.becomes;
SELECT 1 / (count(*) = 9 AND count(DISTINCT n.species_id) = 9
        AND count(*) FILTER (WHERE md5(ST_AsEWKB(i.wkb_geometry)) = n.map_md5
                               AND md5((to_jsonb(i) - 'id_no' - 'wkb_geometry')::text) = n.rest_md5) = 9)::int AS same_maps
FROM nine n JOIN species s ON s.id = n.species_id JOIN iucn i ON i.id_no = s.iucn_id;
SELECT 1 / (count(*) = 0)::int AS none_left
FROM nine n JOIN (SELECT iucn_id AS used FROM species UNION ALL SELECT id_no FROM iucn UNION ALL SELECT id_no FROM range_traced) u
  ON u.used = n.was;
SELECT 1 / (count(*) = 0)::int AS all_mapped
FROM species s WHERE NOT EXISTS (SELECT 1 FROM range_polygons r WHERE r.id_no = s.iucn_id);

COMMIT;
