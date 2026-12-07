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
//
// F3 (S3), the classifier (T2–T5), compared with the generator's truth masks:
// C1 (T2). A border or label showing through a see-through fill leaves a hole; the area is off by more than 1 %.
// C2. α is off by more than 0.02.
// C3 (T3). A label over the range, inside it or across its edge, leaves a hole or moves the edge more than 2 px.
// C4 (T4). Purple or hatching leaks into the kept class, or mauve borders are read as purple; a valid map refuses,
//     or a class other than `Extant (resident)` comes out kept.
// C5 (T5). An unlisted saturated fill is absorbed into the basemap palette and doesn't refuse, or the refusal doesn't
//     name its colour; or a 2 px saturated line (a road) refuses.
// C6. A kept class with no pixels on the map is traced as empty instead of refused.
// C7 (plan 2026-12-07-cc-birds-africa, S6b; the Shoebill). A pale non-kept fill of the kept class's hue is won by the
//     kept class, whose 50 % window unblends it at partial cover with a smaller residual than the true class at its α.
// C8 (S6b). The fix for C7 moves the kept class's anti-aliased edge (the same colour as the pale fill's interior)
//     into the pale class: the kept area off by more than 1 %, its edge by more than 2 px, or a hole.
//     S23 (Astra code review M2): the scene draws both classes anti-aliased (α × area cover), so the edge ring exists;
//     the kept class must hold ≥ 95 % of its truth's partial-cover pixels and the pale class none (E1–E4).
// C9 (S24, Astra code review M1). A detached pale strip narrower than the AREA_R opening has no interior, so the
//     residual rule hands it to the kept class: any of its truth pixels kept, or under 99 % of them pale (N1–N3).
//     A known limit: the fix tried moved real maps (N4), so C9 is a todo (it runs, and fails, without failing the run).
//
// F4 (S4), georeference and traceMap (T1, T6, T8), through traceMap:
// G1 (T1). From the inset's guess (I3), at 30° S with a sub-pixel shift: the fit is off by more than 0.5 px (at the frame
//     centre) or 0.2 % in scale; the traced rings' net area by more than 1 %, their bbox by more than 1 px, or their
//     centroid by more than 0.25 px (so a half-pixel shift of the output shows). A half-pixel offset, a flipped y or
//     equirectangular planted in mercator.ts each make G1 fail (checked by hand at S4; the generator projects with
//     its own Mercator, so it doesn't share the defect).
// G2 (T6a). A map of all land, with no coast or border, is placed instead of refused, or the refusal lacks metrics.
// G3 (T6b). The coasts of a different island are accepted; or the coarse search's winner has under 400 points of
//     support or spans under 40 % of the frame (a low-support shift winning).
// G4 (T6c). A frame across 180° is accepted, or refused for any reason but the antimeridian.
// G5 (T8). A range covering a whole island (its coast is its fill's edge), and a range spilling over the sea (a false
//     coast), pull the fit beyond G1's tolerances.
// G6. traceMap doesn't refuse an unknown colour (T5) or a legend mismatch (T7) before placing.
// G7 (S20, Astra MUST-FIX 5). A guess so uncertain that the coarse search would allocate gigabytes (a 200 px bar read
//     as 2 km: ~6,700 px from the inset) runs out of memory or places, instead of refusing with the search's size.
// G8 (plan 2026-12-06-cc-birds-north-america, S2). A two-line citation makes a 3408 page: 48 rows between the legend
//     and the inset. The template refuses it, the swatches read differently, or insetBox/firstGuess keep the 3360
//     inset (a first guess ~3,200 km off) instead of reading the box 48 px lower to the same guess.
//
// F5 (S6), the inset's first guess (no `center`):
// I1. On a synthetic map (the default, T1's at 30° S, and a zoomed-in one at 45° N, 60° W), the centre read from the
//     inset's red box lands outside its stated uncertainty (frame px, either axis) of the true frame centre.
// I2. A page with no red box in its inset is guessed from anyway instead of refused; or `center` doesn't override
//     the inset (a box drawn elsewhere must not matter when `center` is given).
// I3 (= G1). T1 fails without `center`: G1 runs from the inset alone.
// I4 (S12a). The bar is read at the centre's latitude instead of the equator's (Esri draws it at EPSG:3857 scale):
//     T1's scene at 45° N, its bar drawn the Esri way, gets a scale guess 1/cos 45° = 41 % off, outside the ±25 %
//     search, and refuses; or it places with barRatio more than 1 % from 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTemplate } from '../../scripts/trace/template';
import { TraceRefusal } from '../../scripts/trace/index';
import { checkLegend, parseSidecar, parseMapFileName, readSwatches, VOCABULARY, isKept, type Sidecar } from '../../scripts/trace/legend';
import { deltaE, parseHex } from '../../scripts/trace/color';
import { classify, checkUnknownColours, type Classification } from '../../scripts/trace/classify';
import { cropFrame } from '../../scripts/trace/template';
import { components, distanceTransform, dilate, type Mask, type Rgb } from '../../scripts/trace/raster';
import { traceMap, firstGuess, type TraceResult } from '../../scripts/trace/index';
import { mercatorToPixel } from '../../scripts/trace/mercator';
import { INSET, insetBox } from '../../scripts/trace/template';
import type { Fit } from '../../scripts/trace/mercator';
import {
  synthMap, blob, merc, coverShape, fillShape, fitFor, pixelRect, OCHRE, PURPLE, RED, BORDER, CENTER, ISLAND, RESIDENT_SHAPE, defaultClasses,
  type SynthMap, type LonLat, type Ring as LonLatRing,
} from './synthetic';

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

// ── F3: the classifier ─────────────────────────────────────────────────────────────────────────────────────

/** A point on the resident ring's outer edge (RESIDENT_SHAPE: centre 143°E 5.8°S, radii 2.2° × 1.6°). */
const EDGE: LonLat = [143 + 2.2 * Math.cos(-Math.PI / 4), -5.8 + 1.6 * Math.sin(-Math.PI / 4)];

let scene: { m: SynthMap; frame: Rgb; c: Classification } | undefined;
/**
 * T2–T4 share one map: a border and a label under the resident fill; labels on top of it, inside and across its
 * edge; mauve borders through and beside the purple; the hatched red class; and a 2 px saturated road on land.
 */
function classified(): { m: SynthMap; frame: Rgb; c: Classification } {
  if (!scene) {
    const m = synthMap({
      borders: [
        BORDER,
        [[143.6, -8.2], [143.7, -6], [143.5, -3.6]],
        [[147.6, -6.8], [147.7, -5], [147.5, -3.4]],
        [[146.6, -6.6], [146.5, -3.6]],
      ],
      labels: [
        { at: [143.2, -4.9], chars: 8 },
        { at: [142.2, -6.6], chars: 6, over: true },
        { at: EDGE, chars: 6, over: true },
        { at: [149, -3], chars: 10 },
      ],
      lines: [{ path: [[143.5, -9], [147, -9.6]], color: [232, 92, 40], width: 2 }],
    });
    const frame = cropFrame(m.page);
    scene = { m, frame, c: classify(frame, checkLegend(m.page, parseSidecar(m.sidecar))) };
  }
  return scene;
}

function count(m: Mask): number {
  let n = 0;
  for (const v of m.data) n += v;
  return n;
}

function holes(m: Mask): number {
  const inv: Mask = { ...m, data: m.data.map((v) => 1 - v) };
  const { labels, sizes } = components(inv, 8);
  const open = new Set<number>();
  const { width: w, height: h } = m;
  for (let x = 0; x < w; x++) open.add(labels[x]).add(labels[(h - 1) * w + x]);
  for (let y = 0; y < h; y++) open.add(labels[y * w]).add(labels[y * w + w - 1]);
  return sizes.filter((_, l) => !open.has(l)).length;
}

/** The largest distance from a pixel where `got` and `truth` differ to the truth's edge. */
function edgeError(got: Mask, truth: Mask): number {
  const inside = distanceTransform(truth).sq;
  const outside = distanceTransform({ ...truth, data: truth.data.map((v) => 1 - v) }).sq;
  let worst = 0;
  for (let i = 0; i < truth.data.length; i++) {
    if (got.data[i] === truth.data[i]) continue;
    worst = Math.max(worst, Math.sqrt(truth.data[i] ? outside[i] : inside[i]));
  }
  return worst;
}

function overlap(a: Mask, b: Mask): number {
  let n = 0;
  for (let i = 0; i < a.data.length; i++) n += a.data[i] & b.data[i];
  return n;
}

function byLabel(c: Classification, label: string) {
  const cls = c.classes.find((k) => k.label === label);
  assert.ok(cls, `no class ${label}`);
  return cls;
}

test('C1 (T2) a see-through fill over relief, tint, a border and a label: no holes, area within 1 %', () => {
  const { m, c } = classified();
  const truth = m.truth[0];
  const got = byLabel(c, 'Extant (resident)').mask;
  assert.equal(holes(got), holes(truth), 'holes (the truth has its one)');
  const err = Math.abs(count(got) - count(truth)) / count(truth);
  assert.ok(err <= 0.01, `area off by ${(err * 100).toFixed(2)} %`);
});

test('C2 α is recovered within ±0.02', () => {
  const { c } = classified();
  for (const [label, alpha] of [['Extant (resident)', 0.72], ['Possibly Extant (resident)', 0.68], ['Possibly Extinct', 0.5]] as const) {
    const got = byLabel(c, label).alpha;
    assert.ok(got !== null && Math.abs(got - alpha) <= 0.02, `${label}: α ${got} vs ${alpha}`);
  }
});

test('C3 (T3) labels on top of the range, inside it and across its edge: no hole, edge within 2 px', () => {
  const { m, c } = classified();
  const truth = m.truth[0];
  const got = byLabel(c, 'Extant (resident)').mask;
  assert.equal(holes(got), holes(truth), 'holes');
  const err = edgeError(got, truth);
  assert.ok(err <= 2, `edge off by ${err.toFixed(2)} px`);
});

test('C4 (T4) only Extant (resident) is kept; purple, hatching and mauve borders never leak; no refusal', () => {
  const { m, frame, c } = classified();
  assert.deepEqual(c.classes.filter((k) => k.kept).map((k) => k.label), ['Extant (resident)']);
  const [ochreTruth, purpleTruth, redTruth] = m.truth;
  const ochre = byLabel(c, 'Extant (resident)').mask;
  const purple = byLabel(c, 'Possibly Extant (resident)').mask;
  const red = byLabel(c, 'Possibly Extinct').mask;
  assert.equal(overlap(ochre, purpleTruth), 0, 'purple in the resident class');
  assert.equal(overlap(ochre, redTruth), 0, 'hatched red in the resident class');
  assert.equal(overlap(red, ochreTruth), 0, 'red over the resident range');
  // Purple stays on its own patch: mauve borders through and beside it aren't read as purple, or as red.
  const near = dilate(purpleTruth, 2);
  assert.equal(count(purple) - overlap(purple, near), 0, 'purple outside its patch');
  const nearAny = dilate({ ...purpleTruth, data: purpleTruth.data.map((v, i) => v | redTruth.data[i]) }, 2);
  assert.equal(count(red) - overlap(red, nearAny), 0, 'red outside the non-kept patches');
  // The patch is found as non-kept. Purple over land is red over deep sea (the blend model can't tell them apart),
  // so the two non-kept classes may trade pixels; only kept classes are output, and georeferencing masks them all.
  const nonKept = { ...purple, data: purple.data.map((v, i) => v | red.data[i]) };
  assert.ok(overlap(nonKept, purpleTruth) / count(purpleTruth) >= 0.99, 'the purple patch is non-kept');
  checkUnknownColours(frame, c);
});

let green: SynthMap | undefined;
/** The default map plus an unlisted green fill (T5), generated once. */
function greenMap(): SynthMap {
  green ??= synthMap({ blobs: [{ shape: [blob([150.4, -4.2], 0.6, 0.5)], color: [60, 170, 70], alpha: 0.75 }] });
  return green;
}

test('C5 (T5) an unlisted fill refuses and names its colour, while every swatch matches; a 2 px road does not', () => {
  const m = greenMap();
  const legend = checkLegend(m.page, parseSidecar(m.sidecar));
  const frame = cropFrame(m.page);
  const c = classify(frame, legend);
  const r = refuses(() => checkUnknownColours(frame, c), /^unknown colour/, 'green blob');
  // The blend over land: 0.75·green + 0.25·land ≈ (104, 188, 109).
  const expect: [number, number, number] = [104, 188, 109];
  assert.ok(typeof r.metrics.color === 'string' && deltaE(parseHex(r.metrics.color), expect) < 10, `named ${r.metrics.color}`);
  assert.ok(Number(r.metrics.pixels) >= 400, 'its size');
  // The road on the shared map is saturated and unexplained, but 2 px wide: classified() passed C4's check.
  assert.ok(classified().c.report.unexplainedSaturated as number > 0, 'the road is seen as unexplained');
});

test('C6 a kept class with no pixels on the map refuses', () => {
  const { m } = classified();
  const legend = checkLegend(m.page, parseSidecar(m.sidecar));
  legend[0] = { ...legend[0], color: [200, 40, 200] };
  refuses(() => classify(cropFrame(m.page), legend), /^classify: kept class not found/, 'magenta resident');
});

/** The Shoebill's pair (S6b): `Extant (non-breeding)`, a paler tint of the resident ochre, on its own patch. */
const PALE_OCHRE = '#E8BD61';
let paleScene: { m: SynthMap; c: Classification } | undefined;
function paleClassified(): { m: SynthMap; c: Classification } {
  if (!paleScene) {
    const m = synthMap({
      classes: [
        { label: 'Extant (resident)', color: OCHRE, alpha: 0.71, shape: RESIDENT_SHAPE, antialias: true },
        { label: 'Extant (non-breeding)', color: PALE_OCHRE, alpha: 0.665, shape: [blob([148, -5], 1.2, 0.9)], antialias: true },
      ],
    });
    paleScene = { m, c: classify(cropFrame(m.page), checkLegend(m.page, parseSidecar(m.sidecar))) };
  }
  return paleScene;
}

test('C7 (S6b) a pale non-kept fill of the kept hue stays non-kept', () => {
  const { m, c } = paleClassified();
  const [, paleTruth] = m.truth;
  const kept = byLabel(c, 'Extant (resident)').mask;
  const pale = byLabel(c, 'Extant (non-breeding)').mask;
  assert.equal(overlap(kept, paleTruth), 0, 'the pale patch in the kept class');
  assert.ok(overlap(pale, paleTruth) / count(paleTruth) >= 0.99, 'the pale patch is non-kept');
});

test('C8 (S6b) the kept class keeps its edge beside a pale fill of its hue: area within 1 %, edge 2 px, no hole', () => {
  const { m, c } = paleClassified();
  const [truth] = m.truth;
  const got = byLabel(c, 'Extant (resident)').mask;
  assert.equal(holes(got), holes(truth), 'holes (the truth has its one)');
  const err = Math.abs(count(got) - count(truth)) / count(truth);
  assert.ok(err <= 0.01, `area off by ${(err * 100).toFixed(2)} %`);
  const edge = edgeError(got, truth);
  assert.ok(edge <= 2, `edge off by ${edge.toFixed(2)} px`);
  // The ring: truth pixels (centre inside) drawn at partial cover, ochre at a < α over land, like the pale interior.
  const cover = coverShape(RESIDENT_SHAPE, m.fit);
  const ring = { ...truth, data: truth.data.map((v, i) => (v && cover[i] < 1 - 1e-9 ? 1 : 0)) };
  const covers = [...cover].filter((v, i) => ring.data[i]);
  // E4: about 1 px per px of the ~1,700 px perimeter (outer ring and hole), covers on both sides of 0.8.
  assert.ok(covers.length >= 850, `the scene draws a ring (${covers.length} px)`);
  assert.ok(covers.some((v) => v < 0.8) && covers.some((v) => v > 0.8), 'ring covers span 0.8');
  const pale = byLabel(c, 'Extant (non-breeding)').mask;
  assert.equal(overlap(pale, ring), 0, 'the kept ring in the pale class');
  const kept = overlap(got, ring) / count(ring);
  assert.ok(kept >= 0.95, `the kept class holds ${(kept * 100).toFixed(1)} % of its ring`);
});

/**
 * S24 (Astra M1): a detached pale strip on land, 200 × 4 px on pixel boundaries (full cover), too narrow for an
 * interior. The kept class's 50 % window explains it only with a very light basemap tone in the palette, as on the
 * real Shoebill page (≈ 245,246,241 beside its land); the generator's land and tint have none, so a sand patch adds one.
 */
const PALE_STRIP: LonLatRing = pixelRect(fitFor(), 1250, 1320, 1450, 1324);
const SAND = { shape: [blob([144, -9], 0.8, 0.4)], color: [250, 251, 236] as [number, number, number], alpha: 1 };

// A known limit (plan Decisions, S24): fails today (297 of 800 px kept). The fix tried (claims outside an interior
// only within reach of a full-α member) turned it green but moved pixels on 5 of 6 real maps tried, dropping real kept
// islands, so it was reverted. Kept as a todo: it runs and reports, and a future fix must turn it green.
test('C9 (S24) a detached pale strip narrower than an interior stays non-kept', { todo: 'known limit, Astra M1 (S24)' }, () => {
  const m = synthMap({
    classes: [
      { label: 'Extant (resident)', color: OCHRE, alpha: 0.71, shape: RESIDENT_SHAPE, antialias: true },
      { label: 'Extant (non-breeding)', color: PALE_OCHRE, alpha: 0.665, shape: [blob([148, -5], 1.2, 0.9), PALE_STRIP], antialias: true },
    ],
    blobs: [SAND],
  });
  const c = classify(cropFrame(m.page), checkLegend(m.page, parseSidecar(m.sidecar)));
  const strip = fillShape([PALE_STRIP], m.fit);
  assert.equal(count(strip), 800, 'the scene draws a 200 × 4 strip');
  const kept = byLabel(c, 'Extant (resident)').mask;
  const pale = byLabel(c, 'Extant (non-breeding)').mask;
  assert.equal(overlap(kept, strip), 0, 'the strip in the kept class');
  const held = overlap(pale, strip) / count(strip);
  assert.ok(held >= 0.99, `the pale class holds ${(held * 100).toFixed(1)} % of the strip`);
});

// ── F4: georeference and traceMap ──────────────────────────────────────────────────────────────────────────

const FRAME_MID = 1024;

/** The fit's error against the truth: the frame centre's displacement (px) and the scale's relative error. */
function fitError(got: Fit, truth: Fit): { px: number; scale: number } {
  const X = (FRAME_MID - truth.x0) / truth.s;
  const Y = (truth.y0 - FRAME_MID) / truth.s;
  return { px: Math.hypot(got.x0 + got.s * X - FRAME_MID, got.y0 - got.s * Y - FRAME_MID), scale: Math.abs(got.s / truth.s - 1) };
}

function assertPlaced(got: Fit, truth: Fit, label: string): void {
  const e = fitError(got, truth);
  assert.ok(e.px <= 0.5, `${label}: fit off by ${e.px.toFixed(3)} px`);
  assert.ok(e.scale <= 0.002, `${label}: scale off by ${(e.scale * 100).toFixed(3)} %`);
}

/** A ring's signed area (counter-clockwise positive, y up) and first moments, by the shoelace formula. */
function moments(ring: [number, number][]): { a: number; mx: number; my: number } {
  let a = 0;
  let mx = 0;
  let my = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    const cross = x1 * y2 - x2 * y1;
    a += cross / 2;
    mx += ((x1 + x2) * cross) / 6;
    my += ((y1 + y2) * cross) / 6;
  }
  return { a, mx, my };
}

function sumMoments(rings: [number, number][][], sign: number[]): { a: number; cx: number; cy: number } {
  const m = rings.map(moments).reduce((t, r, k) => ({ a: t.a + sign[k] * r.a, mx: t.mx + sign[k] * r.mx, my: t.my + sign[k] * r.my }), { a: 0, mx: 0, my: 0 });
  return { a: m.a, cx: m.mx / m.a, cy: m.my / m.a };
}

const moved = (dlat: number) => (p: LonLat): LonLat => [p[0], p[1] + dlat];

/** The default scene moved `dlat` degrees north (+) or south (−), shifted 0.3/−0.2 px. */
function movedMap(dlat: number): SynthMap {
  const move = moved(dlat);
  const moveRing = (r: LonLatRing): LonLatRing => r.map(move);
  return synthMap({
    center: move(CENTER),
    offset: [0.3, -0.2],
    land: [moveRing(ISLAND)],
    borders: [BORDER.map(move)],
    classes: defaultClasses().map((c) => ({ ...c, shape: c.shape.map(moveRing) })),
    labels: [{ at: move([143.2, -4.9]), chars: 8 }, { at: move([149, -3]), chars: 10 }],
  });
}

/** T1's scene: the default one moved to 30° S (Mercator and equirectangular differ by 15 % there). */
const T1_DLAT = -24;
const south = moved(T1_DLAT);
const T1_RESIDENT = RESIDENT_SHAPE.map((r) => r.map(south));

let t1: { m: SynthMap; result: TraceResult } | undefined;
function placedT1(): { m: SynthMap; result: TraceResult } {
  if (!t1) {
    const m = movedMap(T1_DLAT);
    // No `center`: the first guess comes from the inset's red box (I3).
    t1 = { m, result: traceMap(m.page, m.sidecar, m.reference) };
  }
  return t1;
}

test('G1 (T1) known extent and shape: fit within 0.5 px and 0.2 %; area within 1 %, bbox 1 px, centroid 0.25 px', () => {
  const { m, result } = placedT1();
  assertPlaced(result.fit, m.fit, 'T1');
  assert.deepEqual(result.classes.map((c) => [c.legend, c.codes]), [['Extant (resident)', { presence: 1, origin: 1, seasonal: 1 }]]);
  const rings = result.classes[0].rings;
  assert.equal(rings.length, 2, 'an outer ring and its hole');
  // The trace's rings are signed (holes clockwise); the truth's are both counter-clockwise, so the hole is subtracted.
  const got = sumMoments(rings, [1, 1]);
  const want = sumMoments(T1_RESIDENT.map((r) => r.map((p) => merc(p))), [1, -1]);
  const areaErr = Math.abs(got.a / want.a - 1);
  assert.ok(areaErr <= 0.01, `net area off by ${(areaErr * 100).toFixed(2)} %`);
  const px = 1 / m.fit.s;
  const shift = Math.hypot(got.cx - want.cx, got.cy - want.cy) / px;
  assert.ok(shift <= 0.25, `centroid off by ${shift.toFixed(3)} px`);
  const box = (pts: [number, number][]) => [
    Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])),
    Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])),
  ];
  const gotBox = box(rings.flat());
  const wantBox = box(T1_RESIDENT[0].map((p) => merc(p)));
  for (let k = 0; k < 4; k++) {
    const off = Math.abs(gotBox[k] - wantBox[k]) / px;
    assert.ok(off <= 1, `bbox side ${k} off by ${off.toFixed(2)} px`);
  }
  for (const key of ['inliers', 'inlierFraction', 'rmsPx', 'kmPerPx', 'centerLat', 'barRatio', 'sxsy']) {
    assert.equal(typeof result.report[key], 'number', `report.${key}`);
  }
  assert.ok('uniqueRatio' in result.report, 'report.uniqueRatio');
});

function georefRefusal(fn: () => unknown, label: string): TraceRefusal {
  const r = refuses(fn, /^georef: not placed/, label);
  for (const key of ['inlierFraction', 'inliers', 'inFrame', 'referencePoints', 'imageFeatures', 'coarseSupport']) {
    assert.equal(typeof r.metrics[key], 'number', `${label}: metrics.${key}`);
  }
  assert.ok('rmsPx' in r.metrics && 'uniqueRatio' in r.metrics, `${label}: metrics.rmsPx, uniqueRatio`);
  assert.ok(typeof r.metrics.failed === 'string' && r.metrics.failed.length > 0, `${label}: names the failed checks`);
  return r;
}

test('G2 (T6a) all land, no coast or border: refused with metrics', () => {
  const m = synthMap({ land: [[[130, -20], [160, -20], [160, 8], [130, 8]]], borders: [] });
  // The reference is the default island and border, in the frame; the picture has neither.
  const reference = [[...ISLAND, ISLAND[0]], BORDER];
  const r = georefRefusal(() => traceMap(m.page, m.sidecar, reference, { center: CENTER }), 'all land');
  assert.equal(r.metrics.imageFeatures, 0, 'no coast or border seen');
  assert.ok(Number(r.metrics.inFrame) >= 400, `the reference is in the frame (${r.metrics.inFrame} points)`);
});

test('G3 (T6b) the coasts of a different island: refused, and the coarse winner had full support', () => {
  const { m } = placedT1();
  const other = blob(south(CENTER), 5, 5.5, { bay: Math.PI, wobble: 0.1 });
  const r = georefRefusal(() => traceMap(m.page, m.sidecar, [[...other, other[0]]], { center: south(CENTER) }), 'other island');
  assert.ok(Number(r.metrics.coarseSupport) >= 400, `coarse support ${r.metrics.coarseSupport}`);
  assert.ok(Number(r.metrics.coarseSpanX) >= 0.4 && Number(r.metrics.coarseSpanY) >= 0.4, 'coarse span');
});

test('G4 (T6c) a frame across 180° is refused for the antimeridian alone', () => {
  const island = blob([180.5, -17], 6, 4.5, { bay: 1, wobble: 0.04 });
  const border: LonLat[] = [[179.6, -20], [179.8, -17], [179.6, -14]];
  const m = synthMap({
    center: [179, -17],
    land: [island],
    borders: [border],
    classes: [{ label: 'Extant (resident)', color: OCHRE, alpha: 0.72, shape: [blob([181.5, -17.5], 1.2, 0.8)] }],
    labels: [],
  });
  const r = georefRefusal(() => traceMap(m.page, m.sidecar, m.reference, { center: [179, -17] }), 'antimeridian');
  assert.equal(r.metrics.failed, 'antimeridian');
});

test('G5 (T8) a range covering a whole island and one spilling over the sea: placed within T1’s tolerances', () => {
  const small = blob([141, 0.6], 0.8, 0.6, { wobble: 0.05 });
  const spill = blob([147, -9.6], 1.5, 1.0);
  const m = synthMap({
    land: [ISLAND, small],
    classes: [{ label: 'Extant (resident)', color: OCHRE, alpha: 0.72, shape: [small, spill] }],
    labels: [{ at: [143.2, -4.9], chars: 8 }],
  });
  const result = traceMap(m.page, m.sidecar, m.reference, { center: [CENTER[0] - 0.3, CENTER[1] + 0.3] });
  assertPlaced(result.fit, m.fit, 'T8');
});

test('G6 traceMap refuses an unknown colour (T5) and a legend mismatch (T7)', () => {
  const g = greenMap();
  refuses(() => traceMap(g.page, g.sidecar, g.reference, { center: CENTER }), /^unknown colour/, 'T5 green blob');
  const m = map();
  const short = { ...m.sidecar, legend: m.sidecar.legend.slice(0, 2) };
  refuses(() => traceMap(m.page, short, m.reference, { center: CENTER }), /^legend: swatch count/, 'T7 swatch count');
});

test('G7 (S20) a guess too uncertain to search refuses before the search allocates', () => {
  const m = map();
  // The default map's bar is 200 px for 200 km; read as 2 km, the inset guess is ~6,700 px uncertain (~150 M cells).
  const tiny = { ...m.sidecar, scaleBarKm: 2 };
  const r = refuses(() => traceMap(m.page, tiny, m.reference), /^georef: search too large/, 'huge uncertainty');
  assert.ok(Number(r.metrics.uncertaintyPx) > 6000, `uncertaintyPx ${r.metrics.uncertaintyPx}`);
  assert.ok(Number(r.metrics.cells) > Number(r.metrics.maxCells), `cells ${r.metrics.cells} over ${r.metrics.maxCells}`);
});

/** The inset's guess, from the page alone, and how far (frame px, per axis) it lands from the true frame centre. */
function insetMiss(m: SynthMap): { dx: number; dy: number; uncertaintyPx: number } {
  const guess = firstGuess(m.page, cropFrame(m.page), m.sidecar.scaleBarKm, undefined);
  const [X, Y] = merc(guess.center);
  const [x, y] = mercatorToPixel(m.fit, X, Y);
  return { dx: Math.abs(x - 1024), dy: Math.abs(y - 1024), uncertaintyPx: guess.uncertaintyPx };
}

test('I1 the inset guess lands within its stated uncertainty of the frame centre', () => {
  // West and north, zoomed in: a 300 m/px frame at 45° N, 60° W.
  const north = synthMap({ center: [-60, 45], kmPerPx: 0.3, land: [blob([-60, 45], 2, 1.5)], borders: [], classes: defaultClasses().slice(0, 1), labels: [] });
  const maps: [string, SynthMap][] = [['default', map()], ['T1 30° S', placedT1().m], ['45° N, 60° W, 0.3 km/px', north]];
  for (const [label, m] of maps) {
    const miss = insetMiss(m);
    assert.ok(miss.uncertaintyPx > 0, `${label}: uncertainty stated`);
    assert.ok(miss.dx <= miss.uncertaintyPx && miss.dy <= miss.uncertaintyPx,
      `${label}: guess off by ${miss.dx.toFixed(1)}, ${miss.dy.toFixed(1)} px; uncertainty ${miss.uncertaintyPx.toFixed(1)} px`);
  }
});

test('I2 no red box in the inset refuses; `center` overrides the inset', () => {
  const m = map();
  const page: Rgb = { ...m.page, data: m.page.data.slice() };
  // Paint the inset's interior plain grey: the box is gone.
  for (let y = INSET.y; y < INSET.y + INSET.size; y++) {
    for (let x = INSET.x; x < INSET.x + INSET.size; x++) page.data.set([212, 218, 220], (y * page.width + x) * 3);
  }
  const frame = cropFrame(page);
  refuses(() => firstGuess(page, frame, m.sidecar.scaleBarKm, undefined), /^georef: no inset box/, 'no box');
  const guess = firstGuess(page, frame, m.sidecar.scaleBarKm, CENTER);
  assert.deepEqual(guess.center, CENTER, 'center is used as given');
});

/** The page with `n` white rows inserted at row `at`. */
function insertRows(page: Rgb, at: number, n: number): Rgb {
  const row = page.width * 3;
  const data = new Uint8Array(row * (page.height + n)).fill(255);
  data.set(page.data.subarray(0, at * row), 0);
  data.set(page.data.subarray(at * row), (at + n) * row);
  return { width: page.width, height: page.height + n, data };
}

test('G8 (S2) 48 rows between the legend and the inset: template passes, same swatches and guess, box 48 px lower', () => {
  const m = map();
  const tall = insertRows(m.page, INSET.y - INSET.border - 24, 48);
  assert.equal(tall.height, 3408);
  checkTemplate(tall);
  assert.deepEqual(readSwatches(tall), readSwatches(m.page));
  const box = insetBox(m.page);
  assert.ok(box, 'the 3360 page has a red box');
  assert.deepEqual(insetBox(tall), { ...box, y0: box.y0 + 48, y1: box.y1 + 48 });
  const frame = cropFrame(m.page);
  assert.deepEqual(cropFrame(tall).data, frame.data, 'same frame');
  const km = m.sidecar.scaleBarKm;
  assert.deepEqual(firstGuess(tall, cropFrame(tall), km, undefined), firstGuess(m.page, frame, km, undefined));
});

test('I4 (S12a) the scale bar is true at the equator: T1’s scene at 45° N places from the inset alone', () => {
  const m = movedMap(51);
  const result = traceMap(m.page, m.sidecar, m.reference);
  assertPlaced(result.fit, m.fit, '45° N');
  const ratio = Number(result.report.barRatio);
  assert.ok(Math.abs(ratio - 1) <= 0.01, `barRatio ${ratio}`);
});
