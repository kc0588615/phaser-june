// The game's countries, as SQL common table expressions to splice into a WITH list:
// country_parts (Natural Earth parts with their continents) and country_shapes
// (one shape per country code). Read by RANGES_SQL (scripts/content.ts) and the
// tracer's measure (scripts/trace-range.ts), so both count countries alike.
// The country rules repeat the places view's in db/schema.sql: change both together.
// The view splits Russia at 60°E for its continents; here the halves rejoin, so the
// split changes nothing (kept so the two copies read alike). Indonesia is split along
// Lydekker's Line (> 133.2°E, or > 130°E north of 3.5°S): its parts east of it are the
// project's own code IDP (Indonesian New Guinea, Oceania), a country of their own here
// as on the globe.
export const COUNTRY_SHAPES_CTE = `
country_parts AS (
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
), country_shapes AS MATERIALIZED (
  SELECT adm0_a3, name, ST_Union(geom) AS geom
  FROM country_parts
  WHERE continent = home OR adm0_a3 = 'RUS'
  GROUP BY adm0_a3, name, home
)`;
