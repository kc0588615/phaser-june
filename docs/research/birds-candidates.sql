-- The clean bird pool for choosing birds (plan 2026-12-06-cc-birds-list, D5 and D6).
-- Read-only, on the dev copy only: reads schema ref (scripts/bird-ref.ts loads it;
-- docs/DATABASE_ACCESS.md) and the game's own clue_match_places and natural_earth.countries.
-- Run inside the dev-copy guard (the plan's Steps, "G"):
--   ./scripts/db -q --csv -f docs/research/birds-candidates.sql > birds-pool.csv
-- The output names birds and holds AVONET numbers: keep it out of git (CONTENT_LICENSE.md).
--
-- A bird is in the pool when all of these hold:
--   join      BirdLife name = AVONET species = crosswalk birdlife_name, match type exactly
--             '1BL to 1eBird', and neither name is on any other crosswalk row;
--   eBird     the crosswalk's eBird name has a 2021 code, and 2026 keeps that code with the
--             same scientific name, not extinct;
--   genus     unchanged since AVONET (2019), both ways: no non-EX BirdLife species of the genus
--             is missing from AVONET (a split, rename or new species), and no AVONET species of
--             the genus is missing from BirdLife (a lump or move);
--   resident  BirdLife 'Not a migrant' and AVONET migration = 1;
--   land      not a BirdLife seabird, AVONET habitat not Marine;
--   status    not EX, EW or DD, not possibly extinct (pe, pew);
--   mass      measured (Dunning, Updated_literature, Updated_live.sample), Traits.inferred
--             doesn't name Body Mass, and the centroid is known.
-- Continent: the clue_match_places outline holding the AVONET centroid, else the nearest
-- outline within 2 degrees (coastal and island centroids can fall in the sea), else null.
-- centroid_country: the Natural Earth country holding the centroid (null at sea), with
-- Indonesia east of Lydekker's Line as IDP, as in scripts/countryShapes.ts.
-- size_band: profiles.ts's bands on AVONET mass (tiny < 100 g, small <= 2 kg,
-- medium <= 30 kg, large <= 300 kg, else huge).

BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15min';
-- The simplified outlines are invalid polygons; ST_MakeValid below fixes them, and its
-- "Nested shells" notices are noise.
SET LOCAL client_min_messages = warning;

WITH bl AS (
  SELECT b.*, split_part(b.scientific_name, ' ', 1) AS genus
  FROM ref.birdlife_checklist b
), av AS (
  SELECT a.*, split_part(a.species, ' ', 1) AS genus
  FROM ref.avonet_birdlife a
), changed_genus AS (
  SELECT bl.genus FROM bl
  WHERE bl.rl_category <> 'EX'
    AND NOT EXISTS (SELECT 1 FROM av WHERE av.species = bl.scientific_name)
  UNION
  SELECT av.genus FROM av
  WHERE NOT EXISTS (SELECT 1 FROM bl WHERE bl.scientific_name = av.species)
), crosswalk AS (
  SELECT x.*,
         count(*) OVER (PARTITION BY x.birdlife_name) AS bl_rows,
         count(*) OVER (PARTITION BY x.ebird_name) AS eb_rows
  FROM ref.avonet_crosswalk x
), one_to_one AS (
  SELECT birdlife_name, ebird_name FROM crosswalk
  WHERE match_type = '1BL to 1eBird' AND bl_rows = 1 AND eb_rows = 1
), pool AS (
  SELECT bl.sis_id, bl.scientific_name, bl.common_name AS birdlife_name, bl.rl_category,
         e26.species_code AS ebird_code, e26.common_name AS ebird_name,
         av.taxon_order AS avonet_order, av.family AS avonet_family,
         e26.taxon_order AS ebird_order, e26.family_sci_name AS ebird_family,
         av.mass_g, av.mass_source,
         av.trophic_level, av.trophic_niche, av.primary_lifestyle, av.habitat,
         av.range_km2, av.centroid_lat, av.centroid_lon,
         ST_SetSRID(ST_MakePoint(av.centroid_lon, av.centroid_lat), 4326) AS pt
  FROM bl
  JOIN av ON av.species = bl.scientific_name
  JOIN one_to_one x ON x.birdlife_name = bl.scientific_name
  JOIN ref.ebird_taxonomy e21 ON e21.version = '2021' AND e21.scientific_name = x.ebird_name
  JOIN ref.ebird_taxonomy e26 ON e26.version = '2026' AND e26.species_code = e21.species_code
                             AND e26.scientific_name = e21.scientific_name
  WHERE NOT e26.extinct
    AND bl.genus NOT IN (SELECT genus FROM changed_genus)
    AND bl.migratory_status = 'Not a migrant' AND av.migration = 1
    AND NOT bl.seabird AND av.habitat IS DISTINCT FROM 'Marine'
    AND bl.rl_category NOT IN ('EX', 'EW', 'DD') AND NOT bl.pe AND NOT bl.pew
    AND av.mass_source IN ('Dunning', 'Updated_literature', 'Updated_live.sample')
    AND coalesce(av.traits_inferred, '') NOT LIKE '%Body Mass%'
    AND av.centroid_lat IS NOT NULL AND av.centroid_lon IS NOT NULL
), continents AS MATERIALIZED (
  SELECT name, ST_MakeValid(outline) AS geom FROM clue_match_places WHERE kind = 'continent'
)
SELECT p.sis_id, p.scientific_name, p.birdlife_name, p.ebird_code, p.ebird_name,
       p.avonet_order, p.avonet_family, p.ebird_order, p.ebird_family,
       p.mass_g, p.mass_source,
       CASE WHEN p.mass_g < 100 THEN 'tiny' WHEN p.mass_g <= 2000 THEN 'small'
            WHEN p.mass_g <= 30000 THEN 'medium' WHEN p.mass_g <= 300000 THEN 'large'
            ELSE 'huge' END AS size_band,
       p.trophic_level, p.trophic_niche, p.primary_lifestyle, p.habitat, p.range_km2,
       p.centroid_lat, p.centroid_lon,
       cont.name AS continent, cont.how AS continent_by,
       CASE WHEN ctry.adm0_a3 = 'IDN' AND (p.centroid_lon > 133.2 OR (p.centroid_lon > 130 AND p.centroid_lat > -3.5))
            THEN 'IDP' ELSE ctry.adm0_a3 END AS centroid_country,
       p.rl_category
FROM pool p
LEFT JOIN LATERAL (
  SELECT c.name, CASE WHEN ST_Covers(c.geom, p.pt) THEN 'inside' ELSE 'nearest' END AS how
  FROM continents c
  WHERE ST_DWithin(c.geom, p.pt, 2)
  ORDER BY ST_Distance(c.geom, p.pt), c.name
  LIMIT 1
) cont ON true
LEFT JOIN LATERAL (
  SELECT n.adm0_a3 FROM natural_earth.countries n
  WHERE ST_Covers(n.geom, p.pt)
  ORDER BY n.adm0_a3
  LIMIT 1
) ctry ON true
ORDER BY cont.name NULLS LAST, p.avonet_order, p.avonet_family, p.scientific_name;

COMMIT;
