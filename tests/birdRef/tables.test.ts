// The ref loader's table readers (plan 2026-12-06-cc-birds-list; S3, failure modes F1–F9). Written before the code.
// `tables.ts` turns parsed rows (header first) into the rows of the four ref tables. Each of these must hold:
// F1. A missing required header isn't named. Columns are read by position, not header. Extra columns, and cells under
//     no header (the crosswalk's G–I), aren't ignored.
// F2. 'NA' or '' doesn't become null.
// F3. A non-number in a numeric column (mass, lengths, centroid, range) is accepted or becomes NaN; `migration`
//     outside 1–3 is accepted; a SIS ID that isn't an integer is accepted.
// F4. A BirdLife boolean (Seabird, PE, PEW) other than True/False is accepted, or a blank Migratory status isn't null.
// F5. An RL category outside the file's set (S3's distinct values) is accepted.
// F6. A duplicate or null key is accepted: SIS ID, BirdLife scientific name, AVONET species, the crosswalk pair
//     (nulls equal), eBird (version, code), eBird (version, scientific name).
// F7. Crosswalk: a row with both names null is accepted; a row with one NA name doesn't keep that side null; a match
//     type is trimmed, re-cased or mapped ('1BL to many ebird' must stay verbatim).
// F8. eBird: taxon_order is read from TAXON_ORDER instead of ORDER. EXTINCT must give true → true and blank → false,
//     and anything else (True, false, 1) must throw. A CATEGORY other than species must throw. Each row carries its
//     version.
// F9. An error message lacks the file, row or column. (Row = the file's row number; the header is row 1.)
// Accepted sets come from S3's distinct-value pass over the real files ($A/distinct-smoke.txt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avonetRows, birdlifeRows, crosswalkRows, ebirdRows } from '../../scripts/birdRef/tables';

type Cells = Record<string, string>;
const table = (header: string[], rows: Cells[]): string[][] => [header, ...rows.map((r) => header.map((h) => r[h] ?? ''))];

const BL_HEADER = ['SIS ID', 'Sequence', 'Family', 'Scientific name', 'Common name', 'RL Category', 'PE', 'PEW', 'Seabird', 'Waterbird', 'Migratory status'];
const bl = (over: Cells = {}): Cells => ({
  'SIS ID': '22688936', Sequence: '1', Family: 'Owls', 'Scientific name': 'Strix aluco', 'Common name': 'Tawny Owl',
  'RL Category': 'LC', PE: 'False', PEW: 'False', Seabird: 'False', Waterbird: 'False', 'Migratory status': 'Not a migrant', ...over,
});
const BL = 'birdlife.csv';

const AV_HEADER = ['Sequence', 'Species1', 'Family1', 'Order1', 'Beak.Length_Culmen', 'Tarsus.Length', 'Tail.Length', 'Mass', 'Mass.Source',
  'Inference', 'Traits.inferred', 'Habitat', 'Habitat.Density', 'Migration', 'Trophic.Level', 'Trophic.Niche', 'Primary.Lifestyle',
  'Centroid.Latitude', 'Centroid.Longitude', 'Range.Size'];
const av = (over: Cells = {}): Cells => ({
  Sequence: '1', Species1: 'Strix aluco', Family1: 'Strigidae', Order1: 'Strigiformes', 'Beak.Length_Culmen': '33.1', 'Tarsus.Length': '50.2',
  'Tail.Length': '166', Mass: '475.5', 'Mass.Source': 'Dunning', Inference: 'NO', 'Traits.inferred': 'NA', Habitat: 'Forest',
  'Habitat.Density': '1', Migration: '1', 'Trophic.Level': 'Carnivore', 'Trophic.Niche': 'Vertivore', 'Primary.Lifestyle': 'Insessorial',
  'Centroid.Latitude': '47.25', 'Centroid.Longitude': '-3.5e1', 'Range.Size': '12345678.9', ...over,
});
const AV = 'avonet.xlsx#AVONET1_BirdLife';

const CW_HEADER = ['Species1', 'Species2', 'Match.type', 'Match.notes', 'Avibase.ID1', 'Avibase.ID2', '', '', ''];
const cw = (b: string, e: string, type = '1BL to 1eBird'): Cells => ({ Species1: b, Species2: e, 'Match.type': type });
const CW = 'avonet.xlsx#crosswalk';

const EB_HEADER = ['SCIENTIFIC_NAME', 'COMMON_NAME', 'SPECIES_CODE', 'CATEGORY', 'TAXON_ORDER', 'ORDER', 'FAMILY_COM_NAME', 'FAMILY_SCI_NAME', 'EXTINCT', 'EXTINCT_YEAR'];
const eb = (over: Cells = {}): Cells => ({
  SCIENTIFIC_NAME: 'Strix aluco', COMMON_NAME: 'Tawny Owl', SPECIES_CODE: 'tawowl1', CATEGORY: 'species', TAXON_ORDER: '8920',
  ORDER: 'Strigiformes', FAMILY_COM_NAME: 'Owls', FAMILY_SCI_NAME: 'Strigidae', EXTINCT: '', ...over,
});
const EB = 'ebird-2026.csv';

test('F1 a missing required header is named, with the file', () => {
  assert.throws(() => birdlifeRows(table(BL_HEADER.filter((h) => h !== 'RL Category'), [bl()]), BL), /birdlife\.csv.*RL Category/);
  assert.throws(() => avonetRows(table(AV_HEADER.filter((h) => h !== 'Mass.Source'), [av()]), AV), /AVONET1_BirdLife.*Mass\.Source/);
  assert.throws(() => crosswalkRows(table(['Species1', 'Match.type'], [cw('A b', 'A b')]), CW), /crosswalk.*Species2/);
  assert.throws(() => ebirdRows(table(EB_HEADER.filter((h) => h !== 'ORDER'), [eb()]), '2026', EB), /ebird-2026\.csv.*ORDER/);
});

test('F1 columns are read by header name, whatever their order', () => {
  const fwd = birdlifeRows(table(BL_HEADER, [bl()]), BL);
  const rev = birdlifeRows(table([...BL_HEADER].reverse(), [bl()]), BL);
  assert.deepEqual(rev, fwd);
  assert.deepEqual(avonetRows(table([...AV_HEADER].reverse(), [av()]), AV), avonetRows(table(AV_HEADER, [av()]), AV));
});

test('F1 extra columns and cells under blank headers are ignored', () => {
  const rows = table(CW_HEADER, [cw('Strix aluco', 'Strix aluco')]);
  rows[1][6] = 'stray';
  rows[1][8] = '12';
  assert.deepEqual(crosswalkRows(rows, CW), [{ birdlife_name: 'Strix aluco', ebird_name: 'Strix aluco', match_type: '1BL to 1eBird' }]);
  assert.deepEqual(Object.keys(birdlifeRows(table([...BL_HEADER, 'Landbird'], [bl({ Landbird: 'x' })]), BL)[0]).sort(),
    ['common_name', 'family_en', 'migratory_status', 'pe', 'pew', 'rl_category', 'scientific_name', 'seabird', 'sis_id']);
});

test('F1 each reader gives exactly the D3 columns', () => {
  assert.deepEqual(birdlifeRows(table(BL_HEADER, [bl()]), BL), [{
    sis_id: 22688936, scientific_name: 'Strix aluco', common_name: 'Tawny Owl', family_en: 'Owls', rl_category: 'LC',
    pe: false, pew: false, seabird: false, migratory_status: 'Not a migrant',
  }]);
  assert.deepEqual(avonetRows(table(AV_HEADER, [av()]), AV), [{
    species: 'Strix aluco', family: 'Strigidae', taxon_order: 'Strigiformes', mass_g: 475.5, mass_source: 'Dunning', inference: 'NO',
    traits_inferred: null, beak_culmen_mm: 33.1, tarsus_mm: 50.2, tail_mm: 166, habitat: 'Forest', habitat_density: 1, migration: 1,
    trophic_level: 'Carnivore', trophic_niche: 'Vertivore', primary_lifestyle: 'Insessorial', centroid_lat: 47.25, centroid_lon: -35,
    range_km2: 12345678.9,
  }]);
  assert.deepEqual(ebirdRows(table(EB_HEADER, [eb()]), '2026', EB), [{
    version: '2026', species_code: 'tawowl1', scientific_name: 'Strix aluco', common_name: 'Tawny Owl', taxon_order: 'Strigiformes',
    family_sci_name: 'Strigidae', extinct: false,
  }]);
});

test('F2 NA and empty cells become null', () => {
  const [a] = avonetRows(table(AV_HEADER, [av({ Mass: 'NA', 'Traits.inferred': 'NA', Habitat: '', 'Tail.Length': '', Migration: 'NA', 'Range.Size': 'NA' })]), AV);
  assert.equal(a.mass_g, null);
  assert.equal(a.traits_inferred, null);
  assert.equal(a.habitat, null);
  assert.equal(a.tail_mm, null);
  assert.equal(a.migration, null);
  assert.equal(a.range_km2, null);
  const [b] = birdlifeRows(table(BL_HEADER, [bl({ 'Common name': 'NA' })]), BL);
  assert.equal(b.common_name, null);
});

test('F3 a non-number in a numeric column throws', () => {
  for (const bad of ['abc', '1,5', 'NaN', 'Infinity', '0x10', ' 12', '12 ', '1.2.3']) {
    assert.throws(() => avonetRows(table(AV_HEADER, [av({ Mass: bad })]), AV), /Mass/, `Mass ${JSON.stringify(bad)}`);
  }
  for (const col of ['Beak.Length_Culmen', 'Tarsus.Length', 'Tail.Length', 'Centroid.Latitude', 'Centroid.Longitude', 'Range.Size']) {
    assert.throws(() => avonetRows(table(AV_HEADER, [av({ [col]: 'x' })]), AV), new RegExp(col.replace('.', '\\.')));
  }
  const [n] = avonetRows(table(AV_HEADER, [av({ Mass: '-1.5E2', 'Tail.Length': '.5', 'Range.Size': '7' })]), AV);
  assert.deepEqual([n.mass_g, n.tail_mm, n.range_km2], [-150, 0.5, 7]);
});

test('F3 migration and habitat density outside 1–3 throw', () => {
  for (const bad of ['0', '4', '1.5', 'x']) {
    assert.throws(() => avonetRows(table(AV_HEADER, [av({ Migration: bad })]), AV), /Migration/, `Migration ${bad}`);
    assert.throws(() => avonetRows(table(AV_HEADER, [av({ 'Habitat.Density': bad })]), AV), /Habitat\.Density/, `Habitat.Density ${bad}`);
  }
  assert.deepEqual(avonetRows(table(AV_HEADER, [av({ Migration: '3' })]), AV)[0].migration, 3);
});

test('F3 a SIS ID that is not a positive integer throws', () => {
  for (const bad of ['12.5', '-3', 'x', '1e3', '0']) {
    assert.throws(() => birdlifeRows(table(BL_HEADER, [bl({ 'SIS ID': bad })]), BL), /SIS ID/, `SIS ID ${bad}`);
  }
});

test('F4 BirdLife booleans are True or False only', () => {
  const [r] = birdlifeRows(table(BL_HEADER, [bl({ PE: 'True', PEW: 'False', Seabird: 'True' })]), BL);
  assert.deepEqual([r.pe, r.pew, r.seabird], [true, false, true]);
  for (const col of ['Seabird', 'PE', 'PEW']) {
    for (const bad of ['true', 'TRUE', 'yes', '1', '', 'NA']) {
      assert.throws(() => birdlifeRows(table(BL_HEADER, [bl({ [col]: bad })]), BL), new RegExp(col), `${col} ${JSON.stringify(bad)}`);
    }
  }
});

test('F4 a blank Migratory status is null; other values stay verbatim', () => {
  const rows = birdlifeRows(table(BL_HEADER, [bl({ 'Migratory status': '' }), bl({ 'SIS ID': '2', 'Scientific name': 'B c', 'Migratory status': 'Unknown' })]), BL);
  assert.deepEqual(rows.map((r) => r.migratory_status), [null, 'Unknown']);
});

test('F5 RL category is one of the file\'s eight', () => {
  const cats = ['LC', 'NT', 'VU', 'EN', 'CR', 'EX', 'DD', 'EW'];
  const rows = birdlifeRows(table(BL_HEADER, cats.map((c, i) => bl({ 'SIS ID': String(i + 1), 'Scientific name': `G s${i}`, 'RL Category': c }))), BL);
  assert.deepEqual(rows.map((r) => r.rl_category), cats);
  for (const bad of ['NE', 'lc', '', 'NA', 'CR(PE)']) {
    assert.throws(() => birdlifeRows(table(BL_HEADER, [bl({ 'RL Category': bad })]), BL), /RL Category/, `RL ${JSON.stringify(bad)}`);
  }
});

test('F6 duplicate or null BirdLife keys throw', () => {
  assert.throws(() => birdlifeRows(table(BL_HEADER, [bl(), bl({ 'Scientific name': 'Other one' })]), BL), /SIS ID.*22688936/);
  assert.throws(() => birdlifeRows(table(BL_HEADER, [bl(), bl({ 'SIS ID': '2' })]), BL), /Scientific name.*Strix aluco/);
  assert.throws(() => birdlifeRows(table(BL_HEADER, [bl({ 'SIS ID': '' })]), BL), /SIS ID/);
  assert.throws(() => birdlifeRows(table(BL_HEADER, [bl({ 'Scientific name': 'NA' })]), BL), /Scientific name/);
});

test('F6 duplicate or null AVONET species throw', () => {
  assert.throws(() => avonetRows(table(AV_HEADER, [av(), av()]), AV), /Species1.*Strix aluco/);
  assert.throws(() => avonetRows(table(AV_HEADER, [av({ Species1: 'NA' })]), AV), /Species1/);
});

test('F6 a duplicate crosswalk pair throws, nulls counting as equal', () => {
  assert.throws(() => crosswalkRows(table(CW_HEADER, [cw('A b', 'A b'), cw('A b', 'A b', 'Many BL to 1eBird')]), CW), /duplicate/);
  assert.throws(() => crosswalkRows(table(CW_HEADER, [cw('NA', 'A b', 'Newly described species'), cw('NA', 'A b', 'Newly described species')]), CW), /duplicate/);
  assert.equal(crosswalkRows(table(CW_HEADER, [cw('A b', 'A b'), cw('A b', 'A c', '1BL to many eBird')]), CW).length, 2);
});

test('F6 duplicate or null eBird keys throw within a version', () => {
  assert.throws(() => ebirdRows(table(EB_HEADER, [eb(), eb({ SCIENTIFIC_NAME: 'Strix other' })]), '2026', EB), /SPECIES_CODE.*tawowl1/);
  assert.throws(() => ebirdRows(table(EB_HEADER, [eb(), eb({ SPECIES_CODE: 'tawowl2' })]), '2026', EB), /SCIENTIFIC_NAME.*Strix aluco/);
  assert.throws(() => ebirdRows(table(EB_HEADER, [eb({ SPECIES_CODE: '' })]), '2026', EB), /SPECIES_CODE/);
});

test('F7 crosswalk: both names null throws; one NA side stays null; match type verbatim', () => {
  assert.throws(() => crosswalkRows(table(CW_HEADER, [cw('NA', 'NA', 'Newly described species')]), CW), /both/);
  assert.deepEqual(crosswalkRows(table(CW_HEADER, [
    cw('NA', 'Zosterops a', 'Newly described species'), cw('Zosterops b', 'NA', 'Newly described species'),
    cw('A b', 'A c', '1BL to many ebird'), cw('A d', 'A d', '1BL to 1eBird*'),
  ]), CW), [
    { birdlife_name: null, ebird_name: 'Zosterops a', match_type: 'Newly described species' },
    { birdlife_name: 'Zosterops b', ebird_name: null, match_type: 'Newly described species' },
    { birdlife_name: 'A b', ebird_name: 'A c', match_type: '1BL to many ebird' },
    { birdlife_name: 'A d', ebird_name: 'A d', match_type: '1BL to 1eBird*' },
  ]);
  assert.throws(() => crosswalkRows(table(CW_HEADER, [cw('A b', 'A b', '')]), CW), /Match\.type/);
});

test('F8 eBird: taxon_order from ORDER, never TAXON_ORDER; each row carries its version', () => {
  const [r] = ebirdRows(table(EB_HEADER, [eb({ TAXON_ORDER: '123.5', ORDER: 'Strigiformes' })]), '2021', 'ebird-2021.csv');
  assert.equal(r.taxon_order, 'Strigiformes');
  assert.equal(r.version, '2021');
});

test('F8 eBird: EXTINCT true → true, blank → false, anything else throws', () => {
  const rows = ebirdRows(table(EB_HEADER, [eb({ EXTINCT: 'true' }), eb({ SPECIES_CODE: 'b', SCIENTIFIC_NAME: 'B b', EXTINCT: '' })]), '2026', EB);
  assert.deepEqual(rows.map((r) => r.extinct), [true, false]);
  for (const bad of ['True', 'false', '1', 'NA']) {
    assert.throws(() => ebirdRows(table(EB_HEADER, [eb({ EXTINCT: bad })]), '2026', EB), /EXTINCT/, `EXTINCT ${bad}`);
  }
});

test('F8 eBird: a CATEGORY other than species throws', () => {
  for (const bad of ['issf', 'slash', 'Species', '']) {
    assert.throws(() => ebirdRows(table(EB_HEADER, [eb({ CATEGORY: bad })]), '2026', EB), /CATEGORY/, `CATEGORY ${bad}`);
  }
});

test('F9 errors name the file, the row and the column', () => {
  const rows = table(AV_HEADER, [av(), av({ Species1: 'B c', Mass: 'heavy' })]);
  assert.throws(() => avonetRows(rows, AV), (e: Error) => e.message.includes(AV) && /row 3\b/.test(e.message) && e.message.includes('Mass') && e.message.includes('"heavy"'));
  assert.throws(() => birdlifeRows(table(BL_HEADER, [bl(), bl({ 'SIS ID': '5', 'Scientific name': 'X y', Seabird: 'yes' })]), BL),
    (e: Error) => e.message.includes(BL) && /row 3\b/.test(e.message) && e.message.includes('Seabird'));
  assert.throws(() => ebirdRows(table(EB_HEADER, [eb({ EXTINCT: 'x' })]), '2026', EB), (e: Error) => e.message.includes(EB) && /row 2\b/.test(e.message));
  assert.throws(() => crosswalkRows(table(CW_HEADER, [cw('A', 'A'), cw('B', 'B'), cw('NA', 'NA')]), CW), (e: Error) => e.message.includes(CW) && /row 4\b/.test(e.message));
});
