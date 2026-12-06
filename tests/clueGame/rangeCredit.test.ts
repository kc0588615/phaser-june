// Traced-range credit (plan 2026-12-05-cc-birds-foundations, Goal 1 Range credit, D1, D10, D12). Written down first,
// the ways it could break (F7):
//  F7a one of the 78 (shapefile-mapped; credited traced birds are F7c's) generated range clues changes its source key from `iucn_range`, or gains a `source_url`.
//  F7b rangeCredit isn't null for an IUCN-mapped animal.
//  F7c a traced fixture's credit isn't exactly "Range traced from the IUCN Red List map (<map citation>). Accessed <date>.",
//      or its range clues aren't sourced iucn_range_traced at the traced page.
//  F7d a traced profile without a citations.json entry passes checkCitations.
//  F7e a traced page other than `redList.url#geographic-range` passes checkProfile.
//  F7f tracedRangeProblems misses any of its five rules, or flags a staged id (traced, no profile).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCitations, checkProfile, contentRowsFromProfiles, TRACED_RANGE_KEY, tracedRangeProblems, type AnimalProfile } from '@/clueGame/profiles';
import { poolFromRows, rangeCredit } from '@/clueGame/pool';
import { citedPages, contentPool, profiles, sources } from './contentPool';

const RANGE_PREFIXES = ['realm:', 'country:'];
const isRangeClue = (tags: readonly string[]) => tags.some(tag => RANGE_PREFIXES.some(prefix => tag.startsWith(prefix)));

const REDLIST = 'https://www.iucnredlist.org/species/22678111/264122517';
const PAGE = `${REDLIST}#geographic-range`;
const MAP_CITE = 'BirdLife International and Handbook of the Birds of the World 2013';

/** The shapefile-mapped profiles (no traced credit): F7a/F7b's legacy rules hold for these, not for credited traced birds. */
const shapefile = profiles.filter(profile => !profile.sources?.[TRACED_RANGE_KEY]);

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
  const row = { idNo: profile.iucnId, redlistUrl: REDLIST, citation: MAP_CITE };
  const check = (list: AnimalProfile[], table: typeof row[], pagesIn = pages) => tracedRangeProblems(list, table, pagesIn);

  assert.deepEqual(check([profile, plain], [row]), [], 'consistent');
  assert.deepEqual(check([profile, plain], [row, { idNo: 999999999, redlistUrl: 'https://www.iucnredlist.org/species/999999999/1', citation: 'x' }]), [], 'staged id');
  assert.deepEqual(check([plain], [row]), [], 'staged id whose profile is absent');

  const one = (list: AnimalProfile[], table: typeof row[], pattern: RegExp, pagesIn = pages) => {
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
