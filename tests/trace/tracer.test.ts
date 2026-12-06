// The tracer on synthetic maps (plan 2026-12-05-cc-birds-foundations; S2: the legend stage, failure modes F2/T7).
// Written before the code. Later steps add the classifier (F3) and georeference (F4) here.
//
// F2, the legend stage and the sidecar. Each must refuse with its named reason:
// L1. The swatch count differs from the sidecar's rows (either way).
// L2. A swatch's colour is beyond ΔE 12 of its row's `color` (while one within ΔE 12 passes).
// L3. The hatched flag is wrong, either way.
// L4. A label isn't in the vocabulary.
// L5. No class is kept.
// L6. A kept class is hatched.
// L7. The sidecar is malformed: no citation, an empty legend, a bad hex, scaleBarKm ≤ 0, or an unknown key.
// L8. The file name isn't `distribution-map-T<id>A<assessment>.png`.
// L9. A vocabulary row's codes or kept flag differ from Goal 2's table.
// Also: a generated map passes the template check, and a matching sidecar passes with each swatch read right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTemplate } from '../../scripts/trace/template';
import { TraceRefusal } from '../../scripts/trace/index';
import { checkLegend, parseSidecar, parseMapFileName, readSwatches, VOCABULARY, isKept, type Sidecar } from '../../scripts/trace/legend';
import { deltaE, parseHex } from '../../scripts/trace/color';
import { synthMap, OCHRE, PURPLE, RED, type SynthMap } from './synthetic';

let shared: SynthMap | undefined;
/** The default map (ochre resident, purple possibly extant, hatched red possibly extinct), generated once. */
function map(): SynthMap {
  shared ??= synthMap();
  return shared;
}

function refuses(fn: () => unknown, reason: RegExp, label: string): TraceRefusal {
  let caught: unknown;
  try {
    fn();
  } catch (e) {
    caught = e;
  }
  assert.ok(caught instanceof TraceRefusal, `${label}: expected a TraceRefusal, got ${String(caught)}`);
  assert.match(caught.reason, reason, label);
  return caught;
}

function withLegend(edit: (legend: Sidecar['legend']) => Sidecar['legend']): Sidecar {
  const sc = map().sidecar;
  return { ...sc, legend: edit(sc.legend.map((r) => ({ ...r }))) };
}

test('L0 a generated map passes the template; a matching sidecar passes, each swatch read right', () => {
  const m = map();
  checkTemplate(m.page);
  const swatches = readSwatches(m.page);
  assert.equal(swatches.length, 3);
  for (const [k, hex] of [OCHRE, PURPLE, RED].entries()) {
    assert.ok(deltaE(swatches[k].color, parseHex(hex)) < 2, `swatch ${k}: ${swatches[k].hex} vs ${hex}`);
  }
  assert.deepEqual(swatches.map((s) => s.hatched), [false, false, true]);
  const classes = checkLegend(m.page, parseSidecar(m.sidecar));
  assert.deepEqual(classes.map((c) => [c.label, c.kept, c.hatched]), [
    ['Extant (resident)', true, false],
    ['Possibly Extant (resident)', false, false],
    ['Possibly Extinct', false, true],
  ]);
  assert.deepEqual(classes[0].codes, { presence: 1, origin: 1, seasonal: 1 });
});

test('L1 swatch count ≠ sidecar rows refuses, either way', () => {
  const m = map();
  refuses(() => checkLegend(m.page, withLegend((l) => l.slice(0, 2))), /^legend: swatch count/, 'fewer rows');
  refuses(
    () => checkLegend(m.page, withLegend((l) => [...l, { label: 'Extinct', color: '#000000' }])),
    /^legend: swatch count/,
    'more rows',
  );
});

test('L2 a colour beyond ΔE 12 refuses; one within passes', () => {
  const m = map();
  const near = '#CC8A08';
  const far = '#E0B000';
  assert.ok(deltaE(parseHex(near), parseHex(OCHRE)) <= 12, 'near is within ΔE 12');
  assert.ok(deltaE(parseHex(far), parseHex(OCHRE)) > 12, 'far is beyond ΔE 12');
  checkLegend(m.page, withLegend((l) => { l[0].color = near; return l; }));
  const r = refuses(() => checkLegend(m.page, withLegend((l) => { l[0].color = far; return l; })), /^legend: colour/, 'far');
  assert.equal(r.metrics.row, 1);
  // Swapped rows: each colour is in the legend, but on the wrong row.
  refuses(
    () => checkLegend(m.page, withLegend((l) => { [l[0].color, l[1].color] = [l[1].color, l[0].color]; return l; })),
    /^legend: colour/,
    'swapped',
  );
});

test('L3 a wrong hatched flag refuses, either way', () => {
  const m = map();
  refuses(() => checkLegend(m.page, withLegend((l) => { delete l[2].hatched; return l; })), /^legend: hatched flag/, 'hatched swatch, row says solid');
  refuses(() => checkLegend(m.page, withLegend((l) => { l[1].hatched = true; return l; })), /^legend: hatched flag/, 'solid swatch, row says hatched');
});

test('L4 a label not in the vocabulary refuses', () => {
  const m = map();
  refuses(() => checkLegend(m.page, withLegend((l) => { l[1].label = 'Possibly extant (resident)'; return l; })), /^legend: unknown label/, 'case differs');
  refuses(() => checkLegend(m.page, withLegend((l) => { l[0].label = 'Extant (year-round)'; return l; })), /^legend: unknown label/, 'made up');
});

test('L5 no kept class refuses', () => {
  const m = map();
  refuses(() => checkLegend(m.page, withLegend((l) => { l[0].label = 'Extant (breeding)'; return l; })), /^legend: no kept class/, 'breeding only');
});

test('L6 a kept hatched class refuses', () => {
  // The rule reads the sidecar's rows, before any swatch, so the shared map serves (no second 1 s map).
  const m = map();
  refuses(() => checkLegend(m.page, withLegend((l) => { l[0].hatched = true; return l; })), /^legend: kept class hatched/, 'hatched resident');
  refuses(
    () => checkLegend(m.page, withLegend((l) => { l[2].label = 'Probably Extant (resident)'; return l; })),
    /^legend: kept class hatched/,
    'hatched row relabelled as kept',
  );
});

test('L7 a malformed sidecar refuses', () => {
  const good = map().sidecar;
  parseSidecar(JSON.parse(JSON.stringify(good)));
  const bad: [string, unknown][] = [
    ['no citation', { legend: good.legend, scaleBarKm: 200 }],
    ['blank citation', { ...good, citation: '  ' }],
    ['empty legend', { ...good, legend: [] }],
    ['no legend', { citation: good.citation, scaleBarKm: 200 }],
    ['bad hex', { ...good, legend: [{ label: 'Extant (resident)', color: '#D48D0' }] }],
    ['hex without #', { ...good, legend: [{ label: 'Extant (resident)', color: 'D48D00' }] }],
    ['hatched not boolean', { ...good, legend: [{ label: 'Extant (resident)', color: OCHRE, hatched: 'yes' }] }],
    ['row key typo', { ...good, legend: [{ label: 'Extant (resident)', colour: OCHRE }] }],
    ['scaleBarKm 0', { ...good, scaleBarKm: 0 }],
    ['scaleBarKm negative', { ...good, scaleBarKm: -50 }],
    ['scaleBarKm string', { ...good, scaleBarKm: '200' }],
    ['unknown key', { ...good, scale: 200 }],
    ['not an object', [good]],
  ];
  for (const [label, sc] of bad) refuses(() => parseSidecar(sc), /^sidecar:/, label);
});

test('L8 the file name gives id_no, assessment id and the Red List URL; anything else refuses', () => {
  assert.deepEqual(parseMapFileName('distribution-map-T22678111A264122517.png'), {
    idNo: 22678111,
    assessmentId: 264122517,
    redlistUrl: 'https://www.iucnredlist.org/species/22678111/264122517',
  });
  for (const name of [
    'distribution-map-T22678111.png',
    'distribution-map-T22678111A264122517.jpg',
    'distribution-map-T22678111A264122517 (1).png',
    'distribution-map-TA264122517.png',
    'map.png',
    '/srv/maps/distribution-map-T22678111A264122517.png',
  ]) {
    refuses(() => parseMapFileName(name), /^file name/, name);
  }
});

test('L9 the vocabulary is Goal 2’s table, and the kept rule follows it', () => {
  const table: [string, number | null, number | null, number | null, boolean][] = [
    ['Extant (resident)', 1, 1, 1, true],
    ['Probably Extant (resident)', 2, 1, 1, true],
    ['Extant & Reintroduced (resident)', 1, 2, 1, true],
    ['Possibly Extant (resident)', 3, null, null, false],
    ['Possibly Extinct', 4, null, null, false],
    ['Extinct', 5, null, null, false],
    ['Presence Uncertain', 6, null, null, false],
    ['Extant (breeding)', null, null, 2, false],
    ['Extant (non-breeding)', null, null, 3, false],
    ['Extant (passage)', null, null, 4, false],
    ['Extant & Introduced (resident)', null, 3, null, false],
  ];
  assert.deepEqual(Object.keys(VOCABULARY).sort(), table.map((r) => r[0]).sort());
  for (const [label, presence, origin, seasonal, kept] of table) {
    assert.deepEqual(VOCABULARY[label], { presence, origin, seasonal }, label);
    assert.equal(isKept(VOCABULARY[label]), kept, label);
  }
});
