// Loads the bird reference data into schema ref on the dev copy (plan 2026-12-06-cc-birds-list, D2–D4), for choosing
// birds and drafting profiles. The app, the content build and the tests never read ref.
//   node scripts/run-typescript.mjs scripts/bird-ref.ts load <data dir> --target phaser_june_dev
// Run it inside the dev-copy guard (docs/DATABASE_ACCESS.md, "Reference data (ref)") with the dev copy's DATABASE_URL
// exported. It refuses before connecting without one (connect() would fall back to .env.local, which is live) or with
// another --target, and inside its transaction unless the connection is phaser_june_dev as critter_dev.
// Each input's row count must match its pinned count (EXPECTED_ROWS) before it connects.
// Each run drops and rebuilds its four tables (no CASCADE: anything depending on them aborts the load) and touches
// nothing else. The files stay in <data dir>, outside git; their terms forbid redistribution (CONTENT_LICENSE.md).
// The pure code is scripts/birdRef/; this file does the I/O.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type postgres from 'postgres';
import { connect, run } from './connect';
import { parseCsv } from './birdRef/csv';
import { countRefusal, preConnectRefusal, refusal } from './birdRef/guard';
import { avonetRows, birdlifeRows, crosswalkRows, ebirdRows } from './birdRef/tables';
import { readSheet } from './birdRef/xlsx';

const USAGE = 'Usage: node scripts/run-typescript.mjs scripts/bird-ref.ts load <data dir> --target phaser_june_dev';

// File names inside <data dir>; a newer download means changing its line here.
const BIRDLIFE_CSV = 'birdlife-datazone-2026-12-05.csv';
const AVONET_XLSX = 'avonet/avonet-supplementary-1.xlsx';
const AVONET_SHEET = 'AVONET1_BirdLife';
const CROSSWALK_SHEET = 'BirdLife-eBird crosswalk';
const EBIRD_VERSIONS = ['2021', '2026']; // 2021: the crosswalk's eBird; 2026: pinned, so a reload repeats
const ebirdCsv = (version: string) => `ebird/ebird-taxonomy-${version}.csv`;
const sheet = (name: string) => `${AVONET_XLSX}#${name}`;
// Rows each input gives, counted on the 2026-12-06 downloads; a new download means updating its count here.
const EXPECTED_ROWS: Record<string, number> = {
  [BIRDLIFE_CSV]: 11185,
  [sheet(AVONET_SHEET)]: 11009,
  [sheet(CROSSWALK_SHEET)]: 11352,
  [ebirdCsv('2021')]: 10824,
  [ebirdCsv('2026')]: 11201,
};

const NOT_READ = 'Loaded by scripts/bird-ref.ts; never read by the app, the content build or the tests.';
const BIRDLIFE_TERMS = 'BirdLife International Data Zone terms: research use, no redistribution, cite BirdLife';
const AVONET_TERMS = 'AVONET (Tobias et al. 2022, Ecology Letters, doi 10.1111/ele.13898; figshare 16586228): private research use only, not a size source';

type Input = { file: string; rows: object[] };
type Table = { name: string; ddl: string; comment: string; inputs: Input[] };

async function readTables(dir: string): Promise<Table[]> {
  const csv = async (file: string) => parseCsv(await readFile(path.join(dir, file), 'utf8'), file);
  const xlsx = await readFile(path.join(dir, AVONET_XLSX));
  const ebird = await Promise.all(EBIRD_VERSIONS.map(async (v): Promise<Input> => {
    const file = ebirdCsv(v);
    return { file, rows: ebirdRows(await csv(file), v, file) };
  }));
  return [
    {
      name: 'birdlife_checklist',
      ddl: `sis_id integer PRIMARY KEY, scientific_name text NOT NULL UNIQUE, common_name text, family_en text,
        rl_category text NOT NULL, pe boolean NOT NULL, pew boolean NOT NULL, seabird boolean NOT NULL, migratory_status text`,
      comment: `${BIRDLIFE_CSV}: BirdLife International Data Zone checklist. ${BIRDLIFE_TERMS}. ${NOT_READ}`,
      inputs: [{ file: BIRDLIFE_CSV, rows: birdlifeRows(await csv(BIRDLIFE_CSV), BIRDLIFE_CSV) }],
    },
    {
      name: 'avonet_birdlife',
      ddl: `species text PRIMARY KEY, family text, taxon_order text, mass_g real, mass_source text, inference text,
        traits_inferred text, beak_culmen_mm real, tarsus_mm real, tail_mm real, habitat text, habitat_density smallint,
        migration smallint, trophic_level text, trophic_niche text, primary_lifestyle text, centroid_lat real,
        centroid_lon real, range_km2 real`,
      comment: `${AVONET_XLSX}, sheet ${AVONET_SHEET}: AVONET traits, BirdLife taxonomy. ${AVONET_TERMS}. ${NOT_READ}`,
      inputs: [{ file: sheet(AVONET_SHEET), rows: avonetRows(readSheet(xlsx, AVONET_SHEET), sheet(AVONET_SHEET)) }],
    },
    {
      name: 'avonet_crosswalk',
      ddl: `birdlife_name text, ebird_name text, match_type text NOT NULL,
        UNIQUE NULLS NOT DISTINCT (birdlife_name, ebird_name),
        CHECK (birdlife_name IS NOT NULL OR ebird_name IS NOT NULL)`,
      comment: `${AVONET_XLSX}, sheet ${CROSSWALK_SHEET}: AVONET's BirdLife to eBird (2021) crosswalk. ${AVONET_TERMS}. ${NOT_READ}`,
      inputs: [{ file: sheet(CROSSWALK_SHEET), rows: crosswalkRows(readSheet(xlsx, CROSSWALK_SHEET), sheet(CROSSWALK_SHEET)) }],
    },
    {
      name: 'ebird_taxonomy',
      ddl: `version text NOT NULL, species_code text NOT NULL, scientific_name text NOT NULL, common_name text,
        taxon_order text, family_sci_name text, extinct boolean NOT NULL,
        PRIMARY KEY (version, species_code), UNIQUE (version, scientific_name)`,
      comment: `${EBIRD_VERSIONS.map(ebirdCsv).join(', ')}: eBird taxonomy API (api.ebird.org/v2/ref/taxonomy/ebird), species only;`
        + ` taxon_order is eBird's ORDER. eBird API terms: non-commercial, attribute eBird.org. ${NOT_READ}`,
      inputs: ebird,
    },
  ];
}

// Drops and rebuilds each table in one transaction, after checking where it is connected.
async function loadTables(sql: postgres.Sql, tables: Table[]): Promise<void> {
  await sql.begin(async (tx) => {
    const [{ db, role }] = await tx.unsafe<{ db: string; role: string }[]>('SELECT current_database() AS db, current_user AS role');
    const refused = refusal({ db, role });
    if (refused) throw new Error(refused);
    console.log(`database ${db}, role ${role}`);
    await tx.unsafe('SET LOCAL client_min_messages = warning'); // no "already exists, skipping" notices on a reload
    await tx.unsafe('CREATE SCHEMA IF NOT EXISTS ref');
    for (const t of tables) {
      const name = `ref.${t.name}`;
      await tx.unsafe(`DROP TABLE IF EXISTS ${name}`);
      await tx.unsafe(`CREATE TABLE ${name} (${t.ddl})`);
      await tx.unsafe(`COMMENT ON TABLE ${name} IS ${literal(t.comment)}`);
      await tx.unsafe(`INSERT INTO ${name} SELECT * FROM json_populate_recordset(NULL::${name}, $1::json)`, [tx.json(t.inputs.flatMap((i) => i.rows) as postgres.JSONValue)]);
    }
    for (const t of tables) {
      const [{ n }] = await tx.unsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM ref.${t.name}`);
      console.log(`${t.name} ${n}`);
    }
  });
}

// COMMENT takes no bind parameters; the comments are this file's own constants.
const literal = (text: string) => `'${text.replaceAll("'", "''")}'`;

run(async () => {
  const [command, dir, flag, target, ...rest] = process.argv.slice(2);
  if (command !== 'load' || !dir || flag !== '--target' || rest.length > 0) throw new Error(USAGE);
  // Before anything calls connect().
  const refused = preConnectRefusal(process.env, target);
  if (refused) throw new Error(refused);
  const tables = await readTables(dir); // every file parsed and counted before any database work
  const counts = Object.fromEntries(tables.flatMap((t) => t.inputs.map((i) => [i.file, i.rows.length])));
  const short = countRefusal(EXPECTED_ROWS, counts);
  if (short) throw new Error(short);
  const sql = connect();
  try {
    await loadTables(sql, tables);
  } finally {
    await sql.end();
  }
});
