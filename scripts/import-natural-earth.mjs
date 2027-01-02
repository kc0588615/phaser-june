// Natural Earth's countries (GeoJSON) -> natural_earth.countries, replacing them all.
//   node scripts/import-natural-earth.mjs <countries.geojson> --target phaser_june_dev|phaser_june
// Reads DATABASE_URL from the environment only, never .env.local.
import postgres from 'postgres';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { run } from './connect.ts';
import { parseTarget, writeTo } from './target.ts';

async function readGeoJson(path) {
  const file = await readFile(path, 'utf8');
  const data = JSON.parse(file);
  if (!Array.isArray(data.features)) {
    throw new Error(`${path} is not a GeoJSON FeatureCollection`);
  }
  return data.features;
}

function value(properties, ...keys) {
  for (const key of keys) {
    const found = properties[key];
    if (found !== undefined && found !== null && found !== '') return found;
  }
  return null;
}

function textValue(properties, ...keys) {
  const found = value(properties, ...keys);
  return found === null ? null : String(found);
}

function boundedTextValue(properties, maxLength, ...keys) {
  const found = textValue(properties, ...keys);
  return found && found.length <= maxLength ? found : null;
}

function numberValue(properties, ...keys) {
  const found = value(properties, ...keys);
  const n = Number(found);
  return Number.isFinite(n) ? n : null;
}

function asGeometryJson(feature) {
  if (!feature.geometry) return null;
  return JSON.stringify(feature.geometry);
}

async function importCountries(tx, features) {
  await tx`TRUNCATE natural_earth.countries`;

  let gid = 1;
  for (const feature of features) {
    const properties = feature.properties || {};
    const geom = asGeometryJson(feature);
    if (!geom || !['Polygon', 'MultiPolygon'].includes(feature.geometry.type)) continue;

    await tx`
      INSERT INTO natural_earth.countries (
        gid, name, name_long, admin, adm0_a3, iso_a2, iso_a3,
        continent, region_un, subregion, pop_est, geom
      )
      VALUES (
        ${gid++},
        ${textValue(properties, 'name', 'NAME')},
        ${textValue(properties, 'name_long', 'NAME_LONG')},
        ${textValue(properties, 'admin', 'ADMIN')},
        ${boundedTextValue(properties, 3, 'adm0_a3', 'ADM0_A3')},
        ${boundedTextValue(properties, 2, 'iso_a2', 'ISO_A2')},
        ${boundedTextValue(properties, 3, 'iso_a3', 'ISO_A3')},
        ${textValue(properties, 'continent', 'CONTINENT')},
        ${textValue(properties, 'region_un', 'REGION_UN')},
        ${textValue(properties, 'subregion', 'SUBREGION')},
        ${numberValue(properties, 'pop_est', 'POP_EST')},
        ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON(${geom}), 4326))::geometry(MultiPolygon, 4326)
      )
    `;
  }

  return gid - 1;
}

run(async () => {
  const { values, positionals: [countriesPath, ...words] } = parseArgs({ allowPositionals: true, options: { target: { type: 'string', multiple: true } } });
  if (!countriesPath) throw new Error('Usage: node scripts/import-natural-earth.mjs <countries.geojson> --target phaser_june_dev|phaser_june');
  if (words.length) throw new Error(`Unexpected '${words.join(' ')}' after ${countriesPath}.`);
  const target = parseTarget(values.target);
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('Set DATABASE_URL before running this script.');

  const countries = await readGeoJson(countriesPath);
  const sql = postgres(databaseUrl, { max: 1, idle_timeout: 20, connect_timeout: 10 });
  try {
    const count = await writeTo(sql, target, tx => importCountries(tx, countries));
    console.log(`Imported ${count} countries.`);
  } finally {
    await sql.end();
  }
});
