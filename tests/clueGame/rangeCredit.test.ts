// Traced-range credit (plan 2026-12-05-cc-birds-foundations, Goal 1 Range credit, D1, D10, D12). Written down first,
// the ways it could break (F7):
//  F7a one of the 78 (shapefile-mapped; credited traced birds are F7c's) generated range clues changes its source key from `iucn_range`, or gains a `source_url`.
//  F7b rangeCredit isn't null for an IUCN-mapped animal.
//  F7c a traced fixture's credit isn't exactly "Range traced from the IUCN Red List map (<map citation>). Accessed <date>.",
//      or its range clues aren't sourced iucn_range_traced at the traced page.
//  F7d a traced profile without a citations.json entry passes checkCitations.
//  F7e a traced page other than `redList.url#geographic-range` passes checkProfile.
//  F7f tracedRangeProblems misses any of its five rules, or flags a staged id (traced, no profile).
// A range traced from a BirdLife DataZone map (plan 2026-12-12-cc-birds-listed-ranges, The kind):
//  K2 a DataZone profile's range clues aren't birdlife_range at its page, or its credit isn't the exact text.
//  K3 no citations.json entry, or one with no cite, passes checkCitations.
//  K4 checkProfile passes another bird's page, a page without the fragment, or both range credits at once.
//  K5 tracedRangeProblems misses a credit that isn't the row's kind (both ways), a row of no known kind, or an id with
//     rows of both kinds; or flags a staged id.
//  K6 a birdlife fact citing the same factsheet changes the range credit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BIRDLIFE_RANGE_KEY, checkCitations, checkProfile, contentRowsFromProfiles, TRACED_RANGE_KEY, tracedRangeProblems, type AnimalProfile, type TracedRangeRow } from '@/clueGame/profiles';
import { poolFromRows, rangeCredit } from '@/clueGame/pool';
import { citedPages, contentPool, profiles, sources } from './contentPool';

const RANGE_PREFIXES = ['realm:', 'country:'];
const isRangeClue = (tags: readonly string[]) => tags.some(tag => RANGE_PREFIXES.some(prefix => tag.startsWith(prefix)));

const REDLIST = 'https://www.iucnredlist.org/species/22678111/264122517';
const PAGE = `${REDLIST}#geographic-range`;
const MAP_CITE = 'BirdLife International and Handbook of the Birds of the World 2013';

/** The shapefile-mapped profiles (no traced credit of either kind): F7a/F7b's legacy rules hold for these, not for credited traced birds. */
const shapefile = profiles.filter(profile => !profile.sources?.[TRACED_RANGE_KEY] && !profile.sources?.[BIRDLIFE_RANGE_KEY]);

/** A real profile turned into a traced one: its own Red List page, its range credited to the traced map. */
const traced = (): AnimalProfile => {
  const profile = structuredClone(shapefile[0]);
  profile.iucnId = 22678111;
  profile.redList.url = REDLIST;
  profile.sources = { ...profile.sources, [TRACED_RANGE_KEY]: PAGE };
  return profile;
};
const pages = { ...citedPages, [PAGE]: { accessed: '2026-12-05', cite: MAP_CITE } };

test('F7a: the 78 keep iucn_range with no source_url on every generated range clue', () => {
  // Not vacuous: all 78 today, and every one of them has range clues.
  assert.ok(shapefile.length > 0, 'no shapefile-mapped animals left: the filter is wrong');
  const rows = contentRowsFromProfiles(shapefile).clues.filter(row => isRangeClue(row.compare_tags));
  assert.equal(new Set(rows.map(row => row.species_id)).size, shapefile.length, 'every animal has range clues');
  assert.deepEqual(rows.filter(row => row.source_key !== 'iucn_range' || row.source_url !== null).map(row => row.id), []);
});

test('F7b: rangeCredit is null for every IUCN-mapped animal, from profiles and from database-style rows', () => {
  assert.deepEqual(shapefile.filter(profile => rangeCredit(contentPool, profile.id) !== null).map(profile => profile.commonName), []);
  // The database door fills source_url with the registry URL (cluePool.ts coalesce), which has no citations.json entry.
  const registryUrl = sources.find(source => source.key === 'iucn_range')!.url;
  const rows = contentRowsFromProfiles(shapefile);
  const dbRows = { ...rows, clues: rows.clues.map(row => ({ ...row, source_url: row.source_url ?? sources.find(source => source.key === row.source_key)?.url ?? null })) };
  assert.ok(dbRows.clues.some(row => row.source_url === registryUrl));
  const dbPool = poolFromRows(dbRows, { registry: sources, pages: citedPages });
  assert.deepEqual(shapefile.filter(profile => rangeCredit(dbPool, profile.id) !== null).map(profile => profile.commonName), []);
});

test('F7c: a traced profile credits the traced map, with the map\'s citation', () => {
  const profile = traced();
  const rows = contentRowsFromProfiles([profile]);
  const range = rows.clues.filter(row => isRangeClue(row.compare_tags));
  assert.ok(range.length > 0);
  assert.deepEqual([...new Set(range.map(row => `${row.source_key} ${row.source_url}`))], [`${TRACED_RANGE_KEY} ${PAGE}`]);
  const pool = poolFromRows(rows, { registry: sources, pages });
  assert.equal(rangeCredit(pool, profile.id)?.text, `Range traced from the IUCN Red List map (${MAP_CITE}). Accessed 5 Dec 2026.`);
  assert.equal(rangeCredit(pool, profile.id)?.url, PAGE);
});

test('F7d: a traced page with no citations.json entry, or no cite, is a checkCitations error', () => {
  const profile = traced();
  assert.deepEqual(checkCitations(profile, sources, pages).errors, []);
  assert.ok(checkCitations(profile, sources, citedPages).errors.some(error => error.includes(PAGE)));
  const noCite = checkCitations(profile, sources, { ...citedPages, [PAGE]: { accessed: '2026-12-05' } }).errors;
  assert.ok(noCite.some(error => error.includes(PAGE) && error.includes('cite')), noCite.join('\n'));
});

test('F7e: checkProfile wants the traced page to be redList.url#geographic-range', () => {
  const profile = traced();
  assert.deepEqual(checkProfile(profile, sources), []);
  for (const wrong of [REDLIST, `${REDLIST}#range`, 'https://www.iucnredlist.org/species/1/2#geographic-range']) {
    const bad = traced();
    bad.sources[TRACED_RANGE_KEY] = wrong;
    assert.ok(checkProfile(bad, sources).some(problem => problem.includes(TRACED_RANGE_KEY)), wrong);
  }
});

test('F7f: tracedRangeProblems, one case per rule, and a staged id is ignored', () => {
  const profile = traced();
  const plain = shapefile[1];
  const row: TracedRangeRow = { idNo: profile.iucnId, redlistUrl: REDLIST, citation: MAP_CITE, creditKey: TRACED_RANGE_KEY };
  const check = (list: AnimalProfile[], table: TracedRangeRow[], pagesIn = pages) => tracedRangeProblems(list, table, pagesIn);

  assert.deepEqual(check([profile, plain], [row]), [], 'consistent');
  assert.deepEqual(check([profile, plain], [row, { idNo: 999999999, redlistUrl: 'https://www.iucnredlist.org/species/999999999/1', citation: 'x', creditKey: TRACED_RANGE_KEY }]), [], 'staged id');
  assert.deepEqual(check([plain], [row]), [], 'staged id whose profile is absent');

  const one = (list: AnimalProfile[], table: TracedRangeRow[], pattern: RegExp, pagesIn = pages) => {
    const problems = check(list, table, pagesIn);
    assert.equal(problems.length, 1, problems.join('\n'));
    assert.match(problems[0], pattern);
  };
  // 1. a traced id whose profile doesn't credit the trace
  one([plain, profile].map(p => (p === profile ? { ...profile, sources: { ...plain.sources } } : p)), [row], /doesn't credit/);
  // 2. a profile crediting a trace the table lacks
  one([profile], [], /no range_traced rows/);
  // 3. a redlist_url other than the profile's redList.url
  one([profile], [{ ...row, redlistUrl: 'https://www.iucnredlist.org/species/22678111/1' }], /redlist_url/);
  // 4. a cite other than the table's citation
  one([profile], [row], /cite/, { ...pages, [PAGE]: { accessed: '2026-12-05', cite: 'BirdLife International 2013' } });
  // 5. an id with more than one (redlist_url, citation) pair
  one([profile], [row, { ...row, citation: `${MAP_CITE}.` }], /more than one/);
});

const KORI_REDLIST = 'https://www.iucnredlist.org/species/22691928/246077557';
const FACTSHEET = 'https://datazone.birdlife.org/species/factsheet/kori-bustard-ardeotis-kori';
const DATAZONE_PAGE = `${FACTSHEET}#range-map`;
const DATAZONE_CITE = 'BirdLife International (2026) Species factsheet: Ardeotis kori';
const DATAZONE_CREDIT = `Range traced from the BirdLife DataZone map (${DATAZONE_CITE}). Accessed 12 Dec 2026.`;

/** A real profile turned into one whose range was traced from its DataZone map. */
const datazone = (): AnimalProfile => {
  const profile = structuredClone(shapefile[0]);
  profile.iucnId = 22691928;
  profile.scientificName = 'Ardeotis kori';
  profile.redList.url = KORI_REDLIST;
  profile.sources = { ...profile.sources, [BIRDLIFE_RANGE_KEY]: DATAZONE_PAGE };
  return profile;
};
const datazonePages = { ...citedPages, [DATAZONE_PAGE]: { accessed: '2026-12-12', cite: DATAZONE_CITE } };
const creditOf = (profile: AnimalProfile, pagesIn = datazonePages) => rangeCredit(poolFromRows(contentRowsFromProfiles([profile]), { registry: sources, pages: pagesIn }), profile.id);

test('K2: a DataZone profile credits its factsheet\'s map', () => {
  const profile = datazone();
  const range = contentRowsFromProfiles([profile]).clues.filter(row => isRangeClue(row.compare_tags));
  assert.ok(range.length > 0);
  assert.deepEqual([...new Set(range.map(row => `${row.source_key} ${row.source_url}`))], [`${BIRDLIFE_RANGE_KEY} ${DATAZONE_PAGE}`]);
  assert.equal(creditOf(profile)?.text, DATAZONE_CREDIT);
  assert.equal(creditOf(profile)?.url, DATAZONE_PAGE);
});

test('K3: a DataZone page with no citations.json entry, or no cite, is a checkCitations error', () => {
  const profile = datazone();
  assert.deepEqual(checkCitations(profile, sources, datazonePages).errors, []);
  const noEntry = Object.fromEntries(Object.entries(citedPages).filter(([url]) => url !== DATAZONE_PAGE)); // the Kori's (116) real entry
  assert.ok(checkCitations(profile, sources, noEntry).errors.some(error => error.includes(DATAZONE_PAGE)));
  const noCite = checkCitations(profile, sources, { ...citedPages, [DATAZONE_PAGE]: { accessed: '2026-12-12' } }).errors;
  assert.ok(noCite.some(error => error.includes(DATAZONE_PAGE) && error.includes('cite')), noCite.join('\n'));
});

test('K4: checkProfile wants the bird\'s own DataZone page, and one range credit', () => {
  assert.deepEqual(checkProfile(datazone(), sources), []);
  const wrongPages = [
    FACTSHEET, // no fragment
    `${FACTSHEET}#geographic-range`,
    'https://datazone.birdlife.org/species/factsheet/great-indian-bustard-ardeotis-nigriceps#range-map', // another bird
    'https://datazone.birdlife.org/species/factsheet/ardeotis-kori#range-map', // no common name
    `${FACTSHEET}-struthiunculus#range-map`,
    DATAZONE_PAGE.replace('https://datazone.birdlife.org', 'https://example.org'),
    '',
  ];
  for (const wrong of wrongPages) {
    const bad = datazone();
    bad.sources[BIRDLIFE_RANGE_KEY] = wrong;
    assert.ok(checkProfile(bad, sources).some(problem => problem.includes(BIRDLIFE_RANGE_KEY)), wrong);
  }
  const both = datazone();
  both.sources[TRACED_RANGE_KEY] = `${KORI_REDLIST}#geographic-range`;
  assert.ok(checkProfile(both, sources).some(problem => /one range/.test(problem)));
});

test('K5: tracedRangeProblems wants the credit to be the row\'s kind', () => {
  const profile = datazone();
  const redList = traced();
  const allPages = { ...pages, ...datazonePages };
  const row: TracedRangeRow = { idNo: profile.iucnId, redlistUrl: KORI_REDLIST, citation: DATAZONE_CITE, creditKey: BIRDLIFE_RANGE_KEY };
  const redListRow: TracedRangeRow = { idNo: redList.iucnId, redlistUrl: REDLIST, citation: MAP_CITE, creditKey: TRACED_RANGE_KEY };
  assert.deepEqual(tracedRangeProblems([profile, redList], [row, redListRow], allPages), [], 'consistent');
  assert.deepEqual(tracedRangeProblems([redList], [redListRow, { ...row, creditKey: null }], allPages), [], 'staged id, even of no known kind');

  const one = (list: AnimalProfile[], table: TracedRangeRow[], pattern: RegExp) => {
    const problems = tracedRangeProblems(list, table, allPages);
    assert.equal(problems.length, 1, problems.join('\n'));
    assert.match(problems[0], pattern);
  };
  one([profile], [{ ...row, creditKey: TRACED_RANGE_KEY }], /credits birdlife_range.*iucn_range_traced/);
  one([redList], [{ ...redListRow, creditKey: BIRDLIFE_RANGE_KEY }], /credits iucn_range_traced.*birdlife_range/);
  one([profile], [{ ...row, creditKey: null }], /legend/);
  one([profile], [row, { ...row, creditKey: TRACED_RANGE_KEY }], /more than one/);
  one([profile], [{ ...row, creditKey: TRACED_RANGE_KEY }, row], /more than one/);
  // No credit at all: the message names the key to set.
  one([{ ...profile, sources: { ...shapefile[0].sources } }], [row], /doesn't credit.*birdlife_range/);
});

test('K6: a birdlife fact on the same factsheet leaves the range credit alone', () => {
  const profile = datazone();
  profile.sources.birdlife = FACTSHEET;
  profile.facts = [{ category: 'key_fact', text: 'A fact from the factsheet.', source: 'birdlife' }, ...profile.facts];
  const both = { ...datazonePages, [FACTSHEET]: { accessed: '2026-12-10', cite: 'BirdLife International (2025) Species factsheet: Ardeotis kori.' } };
  assert.equal(creditOf(profile, both)?.text, DATAZONE_CREDIT);
  assert.equal(creditOf(profile, both)?.url, DATAZONE_PAGE);
});
