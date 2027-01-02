// Clue Match content lives in db/content/: sources.json (the tiered source
// registry) and animals/*.json (one profile per animal). Postgres gets it from
// here, so git holds the history and the backup.
//   npm run content -- build --target phaser_june_dev|phaser_june [--remove <id>]...   profiles -> that database
//     (one transaction). Refuses, before anything changes, an animal with no range map, and a build that would take a
//     playable animal out of play, unless --remove names it by id.
//   npm run content -- check    validate the live pool and the chapters against it (exit 1 on errors)
//   npm run content -- ranges   realms and countries from the range maps -> profiles (all of them, or none)
//   npm run content -- photos   a Wikimedia Commons photo for profiles without one
//   npm run content -- preview [name]   the clues and facts profiles make, and their problems
// CLUE_USE_TUNNEL=1 connects through the agent SSH tunnel (127.0.0.1:55432).
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { drizzle } from 'drizzle-orm/postgres-js';
import type postgres from 'postgres';
import { buildCluePool } from '../src/lib/cluePool';
import { validatePool } from '../src/clueGame/validatePool';
import { checkChapter } from '../src/clueGame/chapterRules';
import { CHAPTERS } from '../src/clueGame/chapters';
import type { CluePool } from '../src/clueGame/pool';
import { makeBook } from '../src/clueGame/questionMatch';
import { checkCitations, checkProfile, contentRowsFromProfiles, tracedRangeProblems, type AnimalProfile, type TracedRangeRow } from '../src/clueGame/profiles';
import { animalsFromPool, witnessNameProblems } from '../src/clueGame/questionMatchContent';
import { countryName } from '../src/clueGame/regions';
import { citedPages, contentSources as sources } from '../src/lib/contentCitations';
import { ANIMALS_DIR, readProfiles } from '../src/lib/contentProfiles';
import { connect, run } from './connect';
import { COUNTRY_SHAPES_CTE } from './countryShapes';
import { assertEveryAnimalMapped, KEPT_POLYGONS_CTE, rangeAnimals } from './keptRanges';
import { findPhoto } from './photos';
import { parseTarget, writeTo, type Target } from './target';
import { rangeKeyOf } from './trace/traceFile';

async function writeProfile(file: string, profile: AnimalProfile): Promise<void> {
  await writeFile(path.join(ANIMALS_DIR, file), `${JSON.stringify(profile, null, 2)}\n`);
}

/** Insert or update rows by id. */
async function load(tx: postgres.TransactionSql, table: string, rows: ReadonlyArray<object>): Promise<void> {
  if (rows.length === 0) return;
  const columns = Object.keys(rows[0]);
  const update = columns.filter(column => column !== 'id').map(column => `${column} = EXCLUDED.${column}`).join(', ');
  await tx.unsafe(
    `INSERT INTO ${table} (${columns.join(', ')}) SELECT ${columns.join(', ')} FROM json_populate_recordset(NULL::${table}, $1::json) ON CONFLICT (id) DO UPDATE SET ${update}`,
    [tx.json(rows as postgres.JSONValue)],
  );
  await tx.unsafe(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT max(id) FROM ${table}))`);
  console.log(`${table}: ${rows.length} rows`);
}

// Each profile's realms (at least 10% of its range; the nearest realm for a range
// too small to touch one) and countries, from the range polygons (range_polygons:
// IUCN's maps and the traced ones), the One Earth bioregions and the game's country
// shapes (countryShapes.ts). The animals are the profiles themselves (rangeAnimals in
// keptRanges.ts, which also picks the polygons), so a new animal gets its realms and
// countries before any build.
const RANGES_SQL = `
WITH ${KEPT_POLYGONS_CTE}, kept AS (
  SELECT species_id, ST_Union(ST_MakeValid(geom)) AS geom FROM kept_polygons GROUP BY species_id
), realm_area AS (
  SELECT k.species_id, b.realm, sum(ST_Area(ST_Intersection(ST_MakeValid(b.wkb_geometry), k.geom)::geography)) AS area
  FROM kept k JOIN oneearth.oneearth_bioregion b ON ST_Intersects(b.wkb_geometry, k.geom)
  GROUP BY k.species_id, b.realm
), shares AS (
  SELECT species_id, realm, area / sum(area) OVER (PARTITION BY species_id) AS share FROM realm_area
), nearest AS (
  SELECT k.species_id, (SELECT b.realm FROM oneearth.oneearth_bioregion b ORDER BY b.wkb_geometry <-> k.geom LIMIT 1) AS realm, 1.0 AS share
  FROM kept k WHERE NOT EXISTS (SELECT 1 FROM shares s WHERE s.species_id = k.species_id)
), ${COUNTRY_SHAPES_CTE}, country_overlaps AS MATERIALIZED (
  SELECT c.adm0_a3, c.name, k.species_id, count(*) OVER (PARTITION BY c.adm0_a3) AS animals
  FROM country_shapes c
  JOIN kept k ON ST_Intersects(c.geom, k.geom)
  WHERE ST_Area(ST_Intersection(c.geom, k.geom)::geography) >= LEAST(0.05 * ST_Area(k.geom::geography), 5e9)
), country_animals AS ( -- shared by 2+ animals, or all of an animal's countries when it shares none
  SELECT o.adm0_a3, o.name, o.species_id FROM country_overlaps o
  WHERE o.animals >= 2 OR NOT EXISTS (SELECT 1 FROM country_overlaps x WHERE x.species_id = o.species_id AND x.animals >= 2)
)
SELECT species_id,
       array_agg(realm ORDER BY share DESC) FILTER (WHERE share >= 0.10) AS realms,
       (SELECT coalesce(json_agg(json_build_object('code', c.adm0_a3, 'name', c.name) ORDER BY c.name), '[]'::json)
          FROM country_animals c WHERE c.species_id = a.species_id) AS countries
FROM (SELECT * FROM shares UNION ALL SELECT * FROM nearest) a
GROUP BY species_id`;

type RangeRow = { species_id: number; realms: string[] | null; countries: Array<{ code: string; name: string }> };

const REALM_TAG: Record<string, string> = {
  Nearctic: 'realm:nearctic', Neotropics: 'realm:neotropical', Palearctic: 'realm:palearctic', Afrotropics: 'realm:afrotropical',
  IndoMalay: 'realm:indomalayan', Australasia: 'realm:australasian', Oceania: 'realm:oceanian', Antarctic: 'realm:antarctic',
};

/** Refuses unless there are profiles, every one passes checkProfile and checkCitations and no two share an id or an
 *  iucnId (species' keys, and the range query's). One line: `run` prints only the first. */
function assertProfilesReady(profiles: readonly AnimalProfile[]): void {
  if (profiles.length === 0) throw new Error('No profiles in db/content/animals.');
  const problems = profiles.flatMap(profile => [...checkProfile(profile, sources), ...checkCitations(profile, sources, citedPages).errors].map(problem => `${profile.commonName}: ${problem}`));
  for (const key of ['id', 'iucnId'] as const) {
    const first = new Map<number, string>();
    for (const profile of profiles) {
      if (first.has(profile[key])) problems.push(`${profile.commonName}: ${key} ${profile[key]} is ${first.get(profile[key])}'s too`);
      else first.set(profile[key], profile.commonName);
    }
  }
  if (problems.length) throw new Error(`Fix the profiles first: ${problems.join('; ')}`);
}

/** Refuses unless every traced-range credit in the profiles is true to range_traced (tracedRangeProblems). */
async function assertTracedRangesTrue(tx: postgres.TransactionSql, profiles: readonly AnimalProfile[]): Promise<void> {
  const rows = await tx.unsafe<Array<Omit<TracedRangeRow, 'creditKey'> & { legend: string }>>('SELECT id_no::integer AS "idNo", redlist_url AS "redlistUrl", citation, legend FROM range_traced');
  const traced = rows.map(({ legend, ...row }) => ({ ...row, creditKey: rangeKeyOf(legend) }));
  const problems = tracedRangeProblems(profiles, traced, citedPages);
  if (problems.length) throw new Error(`Traced ranges and profiles disagree: ${problems.join('; ')}`);
}

/** Refuses unless the playable animals this build would leave without clues are exactly the ones named with --remove. */
async function assertOnlyNamedLeave(tx: postgres.TransactionSql, clueAnimals: ReadonlySet<number>, named: ReadonlySet<number>): Promise<void> {
  const playable = await tx.unsafe<{ id: number; name: string }[]>('SELECT id, common_name AS name FROM species WHERE id IN (SELECT species_id FROM species_deduction_clues) ORDER BY id');
  const leaving = playable.filter(({ id }) => !clueAnimals.has(id));
  const unnamed = leaving.filter(({ id }) => !named.has(id));
  const staying = [...named].filter(id => !leaving.some(animal => animal.id === id));
  const problems = [
    ...(unnamed.length ? [`this build would take out of play: ${unnamed.map(({ id, name }) => `${id} ${name}`).join(', ')}. Bring back the profile, or name each with --remove <id>.`] : []),
    ...(staying.length ? [`--remove names an animal that isn't leaving: ${staying.join(', ')}.`] : []),
  ];
  if (problems.length) throw new Error(`Nothing was written: ${problems.join(' Also, ')}`);
}

/** One line per chapter, then its problems. Returns how many there are. */
function reportChapters(pool: CluePool): number {
  const book = makeBook(animalsFromPool(pool));
  let count = 0;
  for (const chapter of CHAPTERS) {
    const problems = checkChapter(chapter, pool, book);
    console.log(`Chapter ${chapter.key}: ${Object.keys(chapter.animals).length} animals, ${chapter.rounds.length} rounds, ${problems.length} problems.`);
    for (const problem of problems) console.log(`  ERROR ${problem}`);
    count += problems.length;
  }
  return count;
}

/** Every profile's rows into the target, in one transaction: the clues and facts anew, the species and sources by id.
 *  Only the animals in `removed` may go out of play; their species row stays. */
async function build(sql: postgres.Sql, target: Target, removed: ReadonlySet<number>): Promise<void> {
  const profiles = (await readProfiles()).map(entry => entry.profile);
  assertProfilesReady(profiles);
  console.log(`${profiles.reduce((sum, profile) => sum + checkCitations(profile, sources, citedPages).warnings.length, 0)} citation warnings (see preview).`);
  const rows = contentRowsFromProfiles(profiles);
  await writeTo(sql, target, async tx => {
    // Before the checks, so what they saw still holds at the write: no other build can add an animal this one would
    // delete, and no renumbering (db/proposals/07, which locks species first too) can move a map. Players still read.
    await tx.unsafe('LOCK TABLE species, species_deduction_clues IN SHARE ROW EXCLUSIVE MODE');
    await assertTracedRangesTrue(tx, profiles);
    await assertEveryAnimalMapped(tx, profiles);
    await assertOnlyNamedLeave(tx, new Set(rows.clues.map(clue => clue.species_id)), removed);
    await tx.unsafe('DELETE FROM species_facts');
    await tx.unsafe('DELETE FROM species_deduction_clues');
    // Only the table's columns: sources.json also holds citation fields (citeAs, license).
    await load(tx, 'content_sources', sources.map(({ id, key, tier, name, url, notes }) => ({ id, key, tier, name, url, notes })));
    await load(tx, 'species', rows.species);
    await load(tx, 'species_deduction_clues', rows.clues);
    await load(tx, 'species_facts', rows.facts);
  });
  console.log('Built. Refresh the views if ranges or the set of animals changed (docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal).');
}

/** The animals' ids given with --remove. */
function parseRemoved(given: readonly string[] = []): ReadonlySet<number> {
  const bad = given.filter(id => !/^[1-9]\d*$/.test(id));
  if (bad.length) throw new Error(`--remove takes an animal's id, a whole number (got ${bad.map(id => `'${id}'`).join(', ')}).`);
  return new Set(given.map(Number));
}

run(async () => {
  const { values, positionals: [mode, ...words] } = parseArgs({ allowPositionals: true, options: { target: { type: 'string', multiple: true }, remove: { type: 'string', multiple: true } } });
  if (!['build', 'check', 'ranges', 'photos', 'preview'].includes(mode)) throw new Error('Choose build, check, ranges, photos or preview.');
  const filter = mode === 'preview' ? words.shift() : undefined;
  if (words.length) throw new Error(`Unexpected '${words.join(' ')}' after ${mode}.`);
  if (mode !== 'build' && (values.target || values.remove)) throw new Error('Only build takes --target and --remove.');
  const target = mode === 'build' ? parseTarget(values.target) : undefined;
  const removed = parseRemoved(values.remove);

  if (mode === 'preview') {
    const profiles = (await readProfiles()).map(entry => entry.profile).filter(profile => !filter || profile.commonName.toLowerCase().includes(filter.toLowerCase()));
    const rows = contentRowsFromProfiles(profiles);
    for (const profile of profiles) {
      console.log(`\n## ${profile.id} ${profile.commonName}`);
      for (const problem of checkProfile(profile, sources)) console.log(`  PROBLEM ${problem}`);
      for (const problem of witnessNameProblems([profile])) console.log(`  PROBLEM ${problem}`);
      const { errors, warnings } = checkCitations(profile, sources, citedPages);
      for (const problem of errors) console.log(`  PROBLEM ${problem}`);
      for (const warning of warnings) console.log(`  cite warn ${warning}`);
      for (const clue of rows.clues.filter(row => row.species_id === profile.id)) console.log(`  ${clue.category}/${clue.reveal_order} [${clue.compare_tags.join(', ')}] ${clue.label}`);
      for (const fact of rows.facts.filter(row => row.species_id === profile.id)) console.log(`  fact ${fact.category}: ${fact.fact_text}`);
    }
    return;
  }

  if (mode === 'photos') {
    for (const { file, profile } of await readProfiles()) {
      if (profile.photo !== undefined) continue;
      const photo = await findPhoto(profile.scientificName, profile.commonName);
      if (!photo) { console.log(`  no photo: ${profile.commonName}`); continue; }
      await writeProfile(file, { ...profile, photo });
      console.log(`${profile.commonName}: ${photo.license}, ${photo.credit}`);
    }
    return;
  }

  const sql = connect();
  try {
    if (mode === 'check') {
      const pool = await buildCluePool(drizzle(sql));
      const report = validatePool(pool);
      const { summary } = report;
      console.log(`Pool: ${summary.playable} playable of ${summary.species} species, ${summary.clues} clues (${summary.deductiveClues} deductive), ${summary.facts} facts.`);
      for (const warning of report.warnings) console.log(`  warn  ${warning}`);
      for (const error of report.errors) console.log(`  ERROR ${error}`);
      console.log(`${report.errors.length} errors, ${report.warnings.length} warnings.`);
      if (reportChapters(pool) + report.errors.length) process.exitCode = 1;
      return;
    }

    if (mode === 'ranges') {
      const entries = await readProfiles();
      const profiles = entries.map(({ profile }) => profile);
      assertProfilesReady(profiles); // before the query: it keys ranges on id and iucnId
      // Read only and bounded: critter_dev stops statements at 60 s, and its Postgres serves the live game.
      const rows = await sql.begin('read only', async tx => {
        await tx.unsafe("SET LOCAL statement_timeout = '15min'");
        await assertTracedRangesTrue(tx, profiles);
        await assertEveryAnimalMapped(tx, profiles);
        return tx.unsafe<RangeRow[]>(RANGES_SQL, [tx.json(rangeAnimals(profiles))]);
      });
      const bySpecies = new Map(rows.map(row => [row.species_id, row]));
      // Every range first, then the files, so a failure leaves them all as they were.
      const found = entries.map(({ file, profile }) => {
        const row = bySpecies.get(profile.id);
        if (!row) throw new Error(`The range query found nothing for ${profile.commonName} (iucnId ${profile.iucnId}). No file was written.`);
        const range = {
          realms: (row.realms ?? []).map(realm => REALM_TAG[realm] ?? `realm:${realm.toLowerCase()}`),
          countries: row.countries.map(({ code, name }) => ({ code, name: countryName(code) ?? name })),
        };
        return { file, profile, range };
      });
      for (const { file, profile, range } of found) {
        await writeProfile(file, { ...profile, range });
        console.log(`${profile.commonName}: ${range.realms.join(', ')}; ${range.countries.length} countries`);
      }
      return;
    }

    if (target) await build(sql, target, removed);
  } finally {
    await sql.end({ timeout: 5 });
  }
});
