// Draws the maps made from natural_earth.countries (small islands dropped,
// simplified to half a degree or less). Rerun only if that table changes.
//   public/assets/clue-match/world-land.svg      merged land, under Clue Match range maps
//   public/assets/clue-match/world-land.geojson  merged land, on the home globe
//   src/clueGame/regionShapes.json               one shape per region, for the region questions' map
//   npm run clue:world-map
// CLUE_USE_TUNNEL=1 connects through the agent SSH tunnel (127.0.0.1:55432).
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Box, RegionShapes } from '../src/clueGame/regionMap';
import { COUNTRY_REGIONS, REGIONS } from '../src/clueGame/regions';
import { WORLD_LAND_GEOJSON_URL, WORLD_LAND_URL, WORLD_VIEWBOX } from '../src/clueGame/worldMap';
import { connect, run } from './connect';
import { COUNTRY_SHAPES_CTE } from './countryShapes';

const OUT = path.join(process.cwd(), 'public', WORLD_LAND_URL);
const OUT_GEOJSON = path.join(process.cwd(), 'public', WORLD_LAND_GEOJSON_URL);
const OUT_REGIONS = path.join(process.cwd(), 'src/clueGame/regionShapes.json');
const LAND_FILL = '#1a3f49';

/** Not a region of the game: "the USA and Canada" doesn't name Greenland, so the map draws it as plain land. */
const GREENLAND = 'greenland';
/** Every part of these is under the area limit. */
const TOO_SMALL = ['micronesia', 'polynesia'];
/** Degrees. A region wider than this has a part on the far side of the 180° line, except Russia's. */
const MOST_WIDE = 130;
/** South America reaches this far west only with the Galápagos. */
const GALAPAGOS_WEST = -91;

/** One shape per region. A part is kept when it is over 0.5 square degrees, the limit of the other two maps, which also drops
 *  every part of the USA, New Zealand and Fiji across the 180° line; the Galápagos are kept by name. Russia is too large
 *  for that, so it runs on past 180. `$1` and `$2`: country codes and their regions. */
const REGIONS_SQL = `
WITH ${COUNTRY_SHAPES_CTE},
named AS (SELECT * FROM unnest($1::text[], $2::text[]) AS n(code, region)),
parts AS (
  SELECT p.adm0_a3 AS code,
         CASE WHEN p.adm0_a3 = 'FRA' AND p.continent = 'South America' THEN 'south-america' ELSE n.region END AS region,
         CASE WHEN p.adm0_a3 = 'RUS' THEN ST_ShiftLongitude(d.geom) ELSE d.geom END AS geom
  FROM country_parts p LEFT JOIN named n ON n.code = p.adm0_a3 CROSS JOIN LATERAL ST_Dump(p.geom) d
), kept AS (
  SELECT * FROM parts WHERE ST_Area(geom) > 0.5 OR (code = 'ECU' AND ST_XMax(geom) < -89)
), shapes AS (
  SELECT region, string_agg(DISTINCT code, ', ') AS codes, ST_SimplifyPreserveTopology(ST_Union(geom), 0.5) AS geom
  FROM kept GROUP BY region
)
SELECT region, codes, ST_AsSVG(geom, 0, 1) AS d,
       ARRAY[ST_XMin(geom), -ST_YMax(geom), ST_XMax(geom), -ST_YMin(geom)] AS box,
       ARRAY[ST_X(circle.center), -ST_Y(circle.center)] AS at
FROM shapes CROSS JOIN LATERAL ST_MaximumInscribedCircle(geom) circle
ORDER BY region`;

interface RegionRow { region: string | null; codes: string; d: string; box: number[]; at: number[] }

/** Throws when the shapes can't be right, so that a bad result writes no file. */
function checkRegions(rows: readonly RegionRow[]): void {
  const unnamed = rows.find(row => row.region === null);
  if (unnamed) throw new Error(`These countries have no region: ${unnamed.codes}.`);
  const missing = [...Object.keys(REGIONS), GREENLAND].filter(key => !TOO_SMALL.includes(key) && !rows.some(row => row.region === key));
  if (missing.length) throw new Error(`These regions have no shape: ${missing.join(', ')}.`);
  for (const { region, box } of rows) {
    const width = box[2] - box[0];
    if (region !== 'eastern-europe' && width > MOST_WIDE) throw new Error(`${region} is ${Math.round(width)}° wide: a part lies across the 180° line.`);
    if (region === 'south-america' && box[0] > GALAPAGOS_WEST) throw new Error('south-america has lost the Galápagos.');
  }
}

const round = (degrees: number) => Math.round(degrees * 10) / 10;

run(async () => {
  const sql = connect();
  try {
    const named = COUNTRY_REGIONS.map(([code, , region]) => [code, code === 'GRL' ? GREENLAND : region]);
    const rows = await sql.unsafe<RegionRow[]>(REGIONS_SQL, [named.map(([code]) => code), named.map(([, region]) => region)]);
    checkRegions(rows);

    const [row] = await sql<{ path: string }[]>`
      WITH land AS (SELECT (ST_Dump(ST_Union(geom))).geom AS part FROM natural_earth.countries)
      SELECT ST_AsSVG(ST_SimplifyPreserveTopology(ST_Collect(part), 0.5), 0, 1) AS path
      FROM land
      WHERE ST_Area(part) > 0.5 AND ST_YMax(part) > ${-(WORLD_VIEWBOX.y + WORLD_VIEWBOX.height)}`;
    if (!row?.path) throw new Error('natural_earth.countries returned no land.');
    const { x, y, width, height } = WORLD_VIEWBOX;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}"><path fill="${LAND_FILL}" fill-rule="evenodd" d="${row.path}"/></svg>\n`;
    await mkdir(path.dirname(OUT), { recursive: true });
    await writeFile(OUT, svg);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)} (${Math.round(svg.length / 1024)} KB).`);

    const [land] = await sql<{ geojson: string }[]>`
      WITH land AS (SELECT (ST_Dump(ST_Union(geom))).geom AS part FROM natural_earth.countries)
      SELECT ST_AsGeoJSON(ST_SimplifyPreserveTopology(ST_Collect(part), 0.3), 2) AS geojson
      FROM land
      WHERE ST_Area(part) > 0.5`;
    const feature = { type: 'Feature', properties: {}, geometry: JSON.parse(land.geojson) };
    const json = `${JSON.stringify(feature)}\n`;
    await writeFile(OUT_GEOJSON, json);
    console.log(`Wrote ${path.relative(process.cwd(), OUT_GEOJSON)} (${Math.round(json.length / 1024)} KB).`);

    const shapes: RegionShapes = { regions: {}, greenland: rows.find(row => row.region === GREENLAND)!.d };
    for (const { region, box, at, d } of rows) {
      if (region && region !== GREENLAND) shapes.regions[region] = { box: box.map(round) as unknown as Box, at: [round(at[0]), round(at[1])], d };
    }
    const regionsJson = `${JSON.stringify(shapes)}\n`;
    await writeFile(OUT_REGIONS, regionsJson);
    console.log(`Wrote ${path.relative(process.cwd(), OUT_REGIONS)} (${Math.round(regionsJson.length / 1024)} KB).`);
  } finally {
    await sql.end({ timeout: 5 });
  }
});
