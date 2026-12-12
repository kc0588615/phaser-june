// The loader's file check (plan 2026-12-05-cc-birds-foundations; S11, failure modes F11). Written before the code.
// `trace -- load` checks the GeoJSON in TS before it opens a transaction; the database's CHECKs and trigger are the
// final guard. Each of these must throw before any row is built:
// F11a. Not a FeatureCollection, or no features.
// F11b. A feature's `traced` isn't true.
// F11c. Mixed id_no, or mixed assessment_id, across features.
// F11d. No citation (missing or blank), or citations that differ across features.
// F11e. A code that isn't kept (presence 3; origin 3; seasonal 2), or a label whose vocabulary codes differ from the
//       feature's codes (a relabelled class).
// F11f. A geometry that isn't a Polygon or MultiPolygon; a traced_on that isn't YYYY-MM-DD.
// K1 (plan 2026-12-12-cc-birds-listed-ranges, The kind). The DataZone legend loads with codes other than 1/1/1, or doesn't
//     with them; a file mixing it with a Red List legend loads (either order, codes that differ); an unknown legend gets a
//     source key; a Red List sidecar may use that legend.
// Also: a well-formed file (two kept classes) gives one row per feature, in file order, with its geometry as text.
// The database side of F11 (a --target other than current_database(), or the wrong role) is checked on dev by the
// S11 CLI runs, whose output is in the mission's artifacts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTraceFile, rangeKeyOf } from '../../scripts/trace/traceFile';
import { VOCABULARY } from '../../scripts/trace/legend';
import { BIRDLIFE_RANGE_KEY, BIRDLIFE_RANGE_LEGEND, TRACED_RANGE_KEY } from '@/clueGame/profiles';

const SQUARE = { type: 'MultiPolygon', coordinates: [[[[142, -5], [143, -5], [143, -6], [142, -6], [142, -5]]]] };

function feature(props: Record<string, unknown> = {}, geometry: unknown = SQUARE) {
  return {
    type: 'Feature',
    properties: {
      traced: true, id_no: 22678111, assessment_id: 264122517, citation: 'BirdLife International 2013',
      legend: 'Extant (resident)', presence: 1, origin: 1, seasonal: 1, traced_on: '2026-12-06', ...props,
    },
    geometry,
  };
}

const file = (...features: unknown[]) => ({ type: 'FeatureCollection', features });
const refuses = (json: unknown, reason: RegExp) => assert.throws(() => parseTraceFile(json), reason);

test('a well-formed file gives one row per feature, in order', () => {
  const rows = parseTraceFile(file(feature(), feature({ legend: 'Probably Extant (resident)', presence: 2 })));
  assert.equal(rows.length, 2);
  assert.deepEqual(
    rows.map(({ geometry, ...r }) => r),
    [
      { idNo: 22678111, assessmentId: 264122517, citation: 'BirdLife International 2013', legend: 'Extant (resident)', presence: 1, origin: 1, seasonal: 1, tracedOn: '2026-12-06' },
      { idNo: 22678111, assessmentId: 264122517, citation: 'BirdLife International 2013', legend: 'Probably Extant (resident)', presence: 2, origin: 1, seasonal: 1, tracedOn: '2026-12-06' },
    ],
  );
  assert.deepEqual(JSON.parse(rows[0].geometry), SQUARE);
});

test('F11a: not a FeatureCollection, or empty', () => {
  refuses({ type: 'Feature' }, /FeatureCollection/);
  refuses([], /FeatureCollection/);
  refuses(file(), /no features/);
});

test('F11b: traced must be true', () => {
  refuses(file(feature({ traced: false })), /traced/);
  refuses(file(feature({ traced: 'true' })), /traced/);
  refuses(file(feature({ traced: undefined })), /traced/);
});

test('F11c: one id_no and one assessment per file', () => {
  refuses(file(feature(), feature({ id_no: 22678112, legend: 'Probably Extant (resident)', presence: 2 })), /id_no/);
  refuses(file(feature(), feature({ assessment_id: 1, legend: 'Probably Extant (resident)', presence: 2 })), /assessment_id/);
  refuses(file(feature({ id_no: '22678111' })), /id_no/);
  refuses(file(feature({ id_no: 0 })), /id_no/);
});

test('F11d: one non-blank citation', () => {
  refuses(file(feature({ citation: undefined })), /citation/);
  refuses(file(feature({ citation: '  ' })), /citation/);
  refuses(file(feature(), feature({ citation: 'Someone else 2020', legend: 'Probably Extant (resident)', presence: 2 })), /citation/);
});

test('F11e: kept codes only, matching the label', () => {
  refuses(file(feature({ legend: 'Possibly Extant (resident)', presence: 3, origin: null, seasonal: null })), /kept/);
  refuses(file(feature({ presence: 3 })), /kept|legend/);
  refuses(file(feature({ origin: 3 })), /kept|legend/);
  refuses(file(feature({ seasonal: 2 })), /kept|legend/);
  refuses(file(feature({ presence: 2 })), /legend/); // 'Extant (resident)' is presence 1
  refuses(file(feature({ legend: 'Not a label' })), /legend/);
  refuses(file(feature({ legend: 'constructor' })), /legend/);
});

test('F11f: polygon geometry and a date', () => {
  refuses(file(feature({}, { type: 'LineString', coordinates: [[0, 0], [1, 1]] })), /geometry/);
  refuses(file(feature({}, null)), /geometry/);
  refuses(file(feature({ traced_on: '6 Dec 2026' })), /traced_on/);
});

test('K1: the DataZone legend loads with codes 1/1/1 only', () => {
  const [row] = parseTraceFile(file(feature({ legend: BIRDLIFE_RANGE_LEGEND })));
  assert.deepEqual([row.legend, row.presence, row.origin, row.seasonal], [BIRDLIFE_RANGE_LEGEND, 1, 1, 1]);
  refuses(file(feature({ legend: BIRDLIFE_RANGE_LEGEND, presence: 2 })), /codes differ/);
  refuses(file(feature({ legend: BIRDLIFE_RANGE_LEGEND, origin: 2 })), /codes differ/);
  refuses(file(feature({ legend: BIRDLIFE_RANGE_LEGEND, presence: 3 })), /kept/);
});

test('K1: a file never mixes a DataZone map with a Red List one', () => {
  const datazone = feature({ legend: BIRDLIFE_RANGE_LEGEND });
  for (const redList of [feature(), feature({ legend: 'Probably Extant (resident)', presence: 2 })]) {
    refuses(file(datazone, redList), /mixed map kinds/);
    refuses(file(redList, datazone), /mixed map kinds/);
  }
});

test('K1: the source key follows from the legend, and an unknown legend has none', () => {
  assert.equal(rangeKeyOf(BIRDLIFE_RANGE_LEGEND), BIRDLIFE_RANGE_KEY);
  for (const label of Object.keys(VOCABULARY)) assert.equal(rangeKeyOf(label), TRACED_RANGE_KEY, label);
  for (const unknown of ['', 'Not a label', 'constructor', BIRDLIFE_RANGE_LEGEND.toLowerCase()]) assert.equal(rangeKeyOf(unknown), null, unknown);
  // checkLegend reads a Red List sidecar's labels against VOCABULARY, so the DataZone legend must stay out of it.
  assert.ok(!Object.hasOwn(VOCABULARY, BIRDLIFE_RANGE_LEGEND));
});
