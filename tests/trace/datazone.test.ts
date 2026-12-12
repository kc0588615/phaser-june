// The DataZone screenshot reader (scripts/trace/datazone.ts; plan 2026-12-12-cc-birds-listed-ranges, S1) on synthetic
// screenshots. Written before the code. How it could fail:
// S1. Points read with ±1 px noise don't give the known fit within 1 px at the map's corners; a traced edge is over
//     1.5 px off the truth, or the whole outline sits a fraction of a pixel to one side (y flipped, the half-pixel
//     origin, the 182 px browser bar); a residual has the wrong sign; cropFit puts a lon/lat on another pixel.
// S2. Bare forest, park green, scrub, grass or water is kept.
// S3. Extinct pink is kept, or moves a shared edge by more than 1 px.
// S4. Hatched Possibly extant is kept: inside the map, or where 1–4 px stripes run along or into the image's left and
//     bottom edges and corner.
// S4b. Slanted hatching is kept: a stripe up to 4 px wide, measured across the stripe, not along a row (at 45° a 4 px
//     stripe is 5.7 px along a row).
// S5. Fill over a label, border, road, forest, scrub or water has a hole or a notch.
// S6. ±8 noise per channel (JPEG) changes the area by more than 1 %.
// S7. A compact hole or islet is lost, or a speck or pinhole survives.
// S8. Something fill-coloured in the browser bar or a panel becomes range, or fill round a panel's corner leaves mask
//     inside the panel.
// S9. Doesn't refuse: another image size; the swatch missing or recoloured; under 8 points; clustered points; one
//     point over 0.5° off (named); points that fix no scale; no fill; fill past ±180° or ±85°; fill reaching the map
//     edge (each side) or side by side with a panel. Or does refuse: a noised swatch shifted 1 px; a hatch stripe or
//     speck at the edge, or a map that crosses 180°, with the real fill clear of it.
// S10. A bad sidecar passes: an unknown or missing key, a non-finite number, lon/lat out of range, a duplicate point
//     name, an empty citation or one containing "Accessed"; or a file name without a SIS id.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cropFit, fitPoints, parseScreenshotName, parseScreenshotSidecar, residentMask, traceResident, type ControlPoint,
} from '../../scripts/trace/datazone';
import { TraceRefusal } from '../../scripts/trace/index';
import { components, dilate, erode, newMask, type Mask } from '../../scripts/trace/raster';
import type { Fit } from '../../scripts/trace/mercator';
import { blob, pixelRect, project, rng, type LonLat, type Ring } from './synthetic';
import { dzFit, dzPage, HEIGHT, MAP, OSM, PANELS, pxBox, WIDTH, type Box, type DzOptions } from './datazonePage';

const FIT = dzFit();
const box = (...b: Box): Ring => pxBox(FIT, b);
/** A smooth range in the middle of the map, about 520 × 480 px, with a hole. */
const RANGE: Ring[] = [blob([-103, 42], 7, 5, { bay: 1, wobble: 0.04 }), blob([-104, 42], 1.5, 1.1)];

const count = (m: Mask): number => m.data.reduce((sum, v) => sum + v, 0);

/** Mask pixels over `slack` px outside the truth, and truth pixels over `slack` px inside its edge that are missing. */
function faults(mask: Mask, truth: Mask, slack: number): { extra: number; missing: number } {
  const outer = dilate(truth, slack);
  const inner = erode(truth, slack);
  let extra = 0;
  let missing = 0;
  for (let i = 0; i < mask.data.length; i++) {
    if (mask.data[i] && !outer.data[i]) extra++;
    if (!mask.data[i] && inner.data[i]) missing++;
  }
  return { extra, missing };
}

const at = (mask: Mask, x: number, y: number): number => mask.data[y * mask.width + x];

function maskIn(mask: Mask, [x, y, w, h]: Box): number {
  let n = 0;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) n += at(mask, i, j);
  return n;
}

const SPOTS: [number, number][] = [
  [180, 300], [2300, 350], [250, 1300], [1900, 1250], [1200, 260], [1100, 1380], [700, 800], [1700, 700], [2100, 900], [400, 620],
];

/** Control points at image px, each read `noise` px off at most. */
function points(fit: Fit, spots = SPOTS, noise = 0, seed = 1): ControlPoint[] {
  const next = rng(seed);
  const off = () => (2 * next() - 1) * noise;
  return spots.map(([x, y], k) => {
    const [lon, lat] = pixelRect(fit, x, y, x, y)[0];
    return { name: `City ${k + 1}`, lon, lat, x: x + off(), y: y + off() };
  });
}

function refuses(run: () => unknown, reason: RegExp, label = ''): void {
  assert.throws(run, (e) => {
    assert.ok(e instanceof TraceRefusal, `${label}: not a TraceRefusal but ${String(e)}`);
    assert.match(e.message, reason, label);
    return true;
  }, `${label}: didn't refuse`);
}

// ── S1 ────────────────────────────────────────────────────────────────────────

test('S1 points read ±1 px off give the known fit within 1 px at the map corners', () => {
  const [x, y, w, h] = MAP;
  for (let seed = 1; seed <= 8; seed++) {
    const { fit, residuals } = fitPoints(points(FIT, SPOTS, 1, seed));
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
      const [px, py] = project(fit, pixelRect(FIT, cx, cy, cx, cy)[0]);
      assert.ok(Math.hypot(px - cx, py - cy) <= 1, `seed ${seed}, corner ${cx},${cy}: ${px},${py}`);
    }
    assert.deepEqual(residuals.map((r) => r.name), SPOTS.map((_, k) => `City ${k + 1}`));
  }
});

test('S1 a point read too far right and up has a positive dx, dlon and dlat and a negative dy', () => {
  const read = points(FIT);
  read[6] = { ...read[6], x: read[6].x + 3, y: read[6].y - 3 };
  const r = fitPoints(read).residuals[6];
  assert.ok(r.dx > 2 && r.dx < 3 && r.dy < -2 && r.dy > -3, JSON.stringify(r));
  // 3.0137 Mercator km per px is 0.0271° of longitude, and less of latitude at 41° N.
  assert.ok(Math.abs(r.dlon / r.dx - 0.02707) < 1e-4 && r.dlat > 0 && r.dlat < r.dlon, JSON.stringify(r));
});

test('S1 the traced outline sits on the truth', () => {
  const { page, truth } = dzPage({ resident: RANGE });
  const { fit } = fitPoints(points(FIT));
  const traced = traceResident(residentMask(page), fit);
  assert.deepEqual([traced.legend, traced.codes], ['BirdLife DataZone map (resident)', { presence: 1, origin: 1, seasonal: 1 }]);
  // Back to the truth's pixels through the known fit, not the tracer's.
  const rings = traced.rings.map((ring) => ring.map(([X, Y]): LonLat => [FIT.x0 + FIT.s * X, FIT.y0 - FIT.s * Y]));
  const outlines = RANGE.map((ring) => ring.map((p) => project(FIT, p)));
  assert.equal(rings.length, 2, 'an outline and its hole');
  const toOutline = (p: LonLat) => Math.min(...outlines.flatMap((line) => line.map((a, k) => segmentDistance(p, a, line[(k + 1) % line.length]))));
  for (const ring of rings) for (const p of ring) assert.ok(toOutline(p) <= 1.5, `${p}: ${toOutline(p)} px off`);
  const toRings = (p: LonLat) => Math.min(...rings.flatMap((ring) => ring.slice(1).map((b, k) => segmentDistance(p, ring[k], b))));
  for (const line of outlines) for (const p of line) assert.ok(toRings(p) <= 1.5, `${p}: the trace is ${toRings(p)} px away`);
  const [tx, ty] = centroid(truth);
  const [x, y] = ringCentroid(rings);
  assert.ok(Math.abs(x - tx) <= 0.25 && Math.abs(y - ty) <= 0.25, `centroid ${x - tx},${y - ty} px off`);
});

function segmentDistance([x, y]: LonLat, [ax, ay]: LonLat, [bx, by]: LonLat): number {
  const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const t = len2 ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len2)) : 0;
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
}

/** The mean of the mask's pixel centres. */
function centroid(mask: Mask): LonLat {
  let sx = 0;
  let sy = 0;
  mask.data.forEach((v, i) => {
    if (!v) return;
    sx += (i % mask.width) + 0.5;
    sy += Math.floor(i / mask.width) + 0.5;
  });
  return [sx / count(mask), sy / count(mask)];
}

/** The rings' area centroid, holes taken off by their orientation. */
function ringCentroid(rings: LonLat[][]): LonLat {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (const ring of rings) {
    for (let k = 0; k + 1 < ring.length; k++) {
      const [[ax, ay], [bx, by]] = [ring[k], ring[k + 1]];
      const cross = ax * by - bx * ay;
      area += cross / 2;
      cx += ((ax + bx) * cross) / 6;
      cy += ((ay + by) * cross) / 6;
    }
  }
  return [cx / area, cy / area];
}

test('S1 cropFit puts a lon/lat on its own pixel of the crop', () => {
  for (const [x, y] of [[0, 182], [100, 250]]) {
    const [px, py] = project(FIT, [-100, 41]);
    const [cx, cy] = project(cropFit(FIT, x, y), [-100, 41]);
    assert.ok(Math.abs(cx - (px - x)) < 1e-9 && Math.abs(cy - (py - y)) < 1e-9, `${cx},${cy}`);
  }
});

// ── S2, S3 ────────────────────────────────────────────────────────────────────

test('S2 a bare basemap is not range', () => {
  const terrain = [OSM.forest, OSM.park, OSM.scrub, OSM.grass, OSM.water].map((color, k) => ({ shape: [box(150 + 350 * k, 250, 300, 250)], color }));
  for (const noise of [0, 8]) {
    const { page, truth } = dzPage({ terrain, resident: [box(800, 800, 300, 200)], noise });
    const mask = residentMask(page);
    assert.equal(maskIn(mask, [100, 200, 1800, 400]), 0, `noise ${noise}`);
    assert.deepEqual(faults(mask, truth, 1), { extra: 0, missing: 0 }, `noise ${noise}`);
  }
});

test('S3 Extinct pink is not range and does not move a shared edge', () => {
  for (const extinctFirst of [false, true]) {
    const { page } = dzPage({ resident: [box(800, 500, 300.4, 300)], extinct: [box(1100.4, 500, 300, 300), box(300, 900, 200, 200)], extinctFirst });
    const mask = residentMask(page);
    assert.equal(maskIn(mask, [1102, 400, 400, 500]) + maskIn(mask, [290, 890, 220, 220]), 0, 'pink kept');
    for (let y = 510; y < 790; y++) {
      let x = 1105;
      while (x > 800 && !at(mask, x - 1, y)) x--;
      assert.ok(Math.abs(x - 1100.4) <= 1, `row ${y}: the shared edge is at ${x}`);
    }
  }
});

// ── S4 ────────────────────────────────────────────────────────────────────────

test('S4 hatching is not range, inside the map or at the image edges', () => {
  const resident = [box(900, 500, 300, 300)];
  const patterns: [string, (x: number, y: number, w: number) => boolean][] = [
    ['along the left edge', (x, _, w) => x % 11 < w],
    ['along the bottom edge', (_, y, w) => (HEIGHT - 1 - y) % 11 < w],
    // 14 px apart across a row is about 10 px between stripes.
    ['diagonal', (x, y, w) => (x - y + HEIGHT) % 14 < w],
    ['the other diagonal', (x, y, w) => (x + y) % 14 < w],
  ];
  // Stripes 1–4 px wide, each in its own patches: inside the map, on the left edge and on the bottom edge; the widest in the corner too.
  const patches = [1, 2, 3, 4].flatMap((w): [number, Box][] => [
    [w, [1400, 300 + 120 * w, 100, 100]], [w, [0, 300 + 120 * w, 100, 100]], [w, [300 + 120 * w, HEIGHT - 100, 100, 100]],
  ]);
  patches.push([4, [0, HEIGHT - 100, 100, 100]]);
  for (const [label, stripe] of patterns) {
    const hatch = (x: number, y: number) => patches.some(([w, [a, b, c, d]]) => x >= a && y >= b && x < a + c && y < b + d && stripe(x, y, w));
    const { page, truth } = dzPage({ resident, hatch });
    assert.deepEqual(faults(residentMask(page), truth, 1), { extra: 0, missing: 0 }, label);
  }
});

test('S4b stripes up to 4 px across are not range at any slant', () => {
  const resident = [box(900, 500, 300, 300)];
  const GAP = 10;
  // Each width in its own patches: inside the map, on the left edge and on the bottom edge.
  const patches = [2, 3, 3.5, 4].flatMap((w, k): [number, Box][] => [
    [w, [1400, 420 + 120 * k, 100, 100]], [w, [0, 420 + 120 * k, 100, 100]], [w, [420 + 120 * k, HEIGHT - 100, 100, 100]],
  ]);
  const kept: string[] = [];
  for (const angle of [0, 15, 30, 45, 60, 90, 135]) {
    const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    const stripe = (x: number, y: number, w: number) => {
      const period = w + GAP;
      return (((x * cos + y * sin) % period) + period) % period < w;
    };
    const hatch = (x: number, y: number) => patches.some(([w, [a, b, c, d]]) => x >= a && y >= b && x < a + c && y < b + d && stripe(x, y, w));
    const { page, truth } = dzPage({ resident, hatch });
    const mask = residentMask(page);
    for (const [w, [x, y, c, d]] of patches) {
      const n = maskIn(mask, [x, y, c, d]);
      if (n) kept.push(`${angle}°, ${w} px at ${x},${y}: ${n}`);
    }
    assert.equal(faults(mask, truth, 1).missing, 0, `${angle}°: the resident box lost pixels`);
  }
  assert.deepEqual(kept, []);
});

// ── S5, S6, S7 ────────────────────────────────────────────────────────────────

/** A thin slanted line across px, `w` px wide. */
const line = ([ax, ay]: LonLat, [bx, by]: LonLat, w: number): Ring =>
  ([[ax, ay], [bx, by], [bx, by + w], [ax, ay + w]] as LonLat[]).map(([x, y]) => pixelRect(FIT, x, y, x, y)[0]);

/** The range over every kind of basemap, some of it across the range's edge. */
const BUSY: DzOptions = {
  resident: RANGE,
  terrain: [
    { shape: [box(900, 600, 200, 300)], color: OSM.forest },
    { shape: [box(1200, 500, 200, 250)], color: OSM.water },
    { shape: [box(1150, 850, 250, 300)], color: OSM.scrub },
    { shape: [line([800, 640], [1600, 700], 2)], color: OSM.border },
    { shape: [line([800, 900], [1600, 780], 3)], color: OSM.motorway },
  ],
  labels: [{ at: [1300, 640], chars: 9 }, { at: [1050, 800], chars: 7 }, { at: [940, 740], chars: 8 }, { at: [1180, 960], chars: 10 }],
};

test('S5 the basemap under the fill leaves no hole or notch', () => {
  const { page, truth } = dzPage(BUSY);
  const mask = residentMask(page);
  assert.deepEqual(faults(mask, truth, 2), { extra: 0, missing: 0 });
  assert.equal(components(mask).sizes.length, 1, 'parts');
  const background = newMask(WIDTH, HEIGHT);
  mask.data.forEach((v, i) => { background.data[i] = v ? 0 : 1; });
  assert.equal(components(background, 8).sizes.length, 2, 'the outside and the real hole');
});

test('S6 JPEG-like noise changes the area by at most 1 %', () => {
  const clean = count(residentMask(dzPage(BUSY).page));
  const { page, truth } = dzPage({ ...BUSY, noise: 8 });
  const noisy = residentMask(page);
  assert.ok(Math.abs(count(noisy) / clean - 1) <= 0.01, `${clean} → ${count(noisy)}`);
  assert.ok(Math.abs(clean / count(truth) - 1) <= 0.01, `truth ${count(truth)}, clean ${clean}`);
  assert.deepEqual(faults(noisy, truth, 2), { extra: 0, missing: 0 });
});

test('S7 a real hole and islet stay, a speck and a pinhole go', () => {
  // On whole px, so no edge is lost to anti-aliasing.
  const resident = [box(800, 500, 300, 300), box(900, 600, 6, 6), box(1000, 600, 3, 3), box(1200, 500, 6, 6), box(1250, 500, 3, 3)];
  const mask = residentMask(dzPage({ resident }).page);
  assert.ok(maskIn(mask, [1198, 498, 10, 10]) >= 20, 'a 6 px islet was lost');
  assert.ok(maskIn(mask, [900, 600, 6, 6]) <= 16, 'a 6 px hole was filled');
  assert.equal(maskIn(mask, [1248, 498, 8, 8]), 0, 'a 3 px speck survives');
  assert.equal(maskIn(mask, [998, 598, 8, 8]), 64, 'a 3 px pinhole survives');
});

// ── S8, S9 ────────────────────────────────────────────────────────────────────

test('S8 nothing on the browser bar, the scroll bar or a panel becomes range', () => {
  const { page, truth } = dzPage({ resident: RANGE });
  assert.deepEqual(faults(residentMask(page), truth, 1), { extra: 0, missing: 0 });
  const [px, py] = PANELS.legend;
  // Fill round the legend's top left corner, 2 px clear of both sides.
  const around = dzPage({ resident: [box(px - 80, py - 80, 160, 78), box(px - 80, py - 2, 78, 82)] });
  const mask = residentMask(around.page);
  assert.equal(maskIn(mask, PANELS.legend), 0);
  assert.ok(count(mask) > 10000);
});

test('S9 refuses a page it does not know', () => {
  const { page } = dzPage({ resident: RANGE });
  refuses(() => residentMask({ width: WIDTH, height: HEIGHT - 1, data: page.data.slice(0, WIDTH * (HEIGHT - 1) * 3) }), /image size/);
  refuses(() => residentMask(dzPage({ resident: RANGE, swatch: { color: [255, 255, 255] } }).page), /swatch/, 'missing');
  refuses(() => residentMask(dzPage({ resident: RANGE, swatch: { color: [43, 147, 37] } }).page), /swatch/, 'recoloured');
  refuses(() => residentMask(dzPage().page), /no fill/);
});

test('S9 takes a JPEG-noised swatch shifted 1 px', () => {
  for (const [dx, dy] of [[1, -1], [-1, 1]]) {
    assert.ok(count(residentMask(dzPage({ resident: RANGE, noise: 8, swatch: { dx, dy } }).page)) > 0, `${dx},${dy}`);
  }
});

test('S9 refuses points that cannot place the map', () => {
  refuses(() => fitPoints(points(FIT, SPOTS.slice(0, 7))), /control points/);
  refuses(() => fitPoints(points(FIT, SPOTS.map(([x, y]) => [300 + x / 3, y]))), /span/, 'narrow');
  refuses(() => fitPoints(points(FIT, SPOTS.map(([x, y]) => [x, 600 + y / 4]))), /span/, 'low');
  const read = points(FIT);
  read[3] = { ...read[3], name: 'Wrong Springs', lon: read[3].lon + 1 };
  refuses(() => fitPoints(read), /Wrong Springs/, 'one point off');
  refuses(() => fitPoints(points(FIT).map((p) => ({ ...p, lon: -100, lat: 41 }))), /City/, 'one place for every point');
});

test('S9 refuses fill that reaches the map edge or a panel', () => {
  const [x, y, w, h] = MAP;
  const sides: [string, Box][] = [
    ['left', [x, 600, 60, 100]], ['right', [x + w - 60, 400, 60, 100]], ['top', [600, y, 100, 60]], ['bottom', [600, y + h - 60, 100, 60]],
  ];
  for (const [name, [px, py]] of Object.entries(PANELS)) sides.push([name, [px - 60, py - 10, 60, 30]]);
  for (const [label, b] of sides) refuses(() => residentMask(dzPage({ resident: [...RANGE, box(...b)] }).page), /touches/, label);
  const speck: Box[] = [[0, 700, 4, 4], [700, HEIGHT - 3, 3, 3], [0, HEIGHT - 4, 4, 4]];
  const { page, truth } = dzPage({ resident: RANGE, hatch: (i, j) => speck.some(([a, b, c, d]) => i >= a && j >= b && i < a + c && j < b + d) });
  assert.deepEqual(faults(residentMask(page), truth, 1), { extra: 0, missing: 0 }, 'specks at the edge');
});

test('S9 refuses fill past 180° or 85°, not a map that only shows them', () => {
  const east: LonLat = [172, 41];
  const north: LonLat = [-100, 85];
  const inside = (center: LonLat) => {
    const { page, fit } = dzPage({ center, resident: [pxBox(dzFit(center), [900, 900, 200, 200])] });
    return traceResident(residentMask(page), fit);
  };
  assert.equal(inside(east).rings.length, 1);
  assert.equal(inside(north).rings.length, 1);
  for (const [center, shape] of [[east, [[178, 45], [182, 45], [182, 40], [178, 40]]], [north, [[-105, 86], [-100, 86], [-100, 84], [-105, 84]]]] as [LonLat, Ring][]) {
    const { page, fit } = dzPage({ center, resident: [shape] });
    refuses(() => traceResident(residentMask(page), fit), /fill past/, `${center}`);
  }
});

// ── S10 ───────────────────────────────────────────────────────────────────────

const POINTS = points(FIT).map((p, k) => ({ ...p, name: `P${k}` }));
const SIDECAR = { assessmentId: 246077557, citation: 'BirdLife International (2026) Species factsheet: Ardeotis kori', points: POINTS };

test('S10 a good sidecar and file name parse', () => {
  assert.deepEqual(parseScreenshotSidecar(JSON.parse(JSON.stringify(SIDECAR))), SIDECAR);
  assert.equal(parseScreenshotName('datazone-22691928-kori-bustard-close.png'), 22691928);
  assert.equal(parseScreenshotName('datazone-22679503-sage-grouse-close.jpg'), 22679503);
});

test('S10 a bad sidecar or file name refuses', () => {
  const withPoint = (change: Record<string, unknown>) => ({ ...SIDECAR, points: [{ ...POINTS[0], ...change }, ...POINTS.slice(1)] });
  const without = (o: object, key: string) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));
  const bad: [string, unknown][] = [
    ['not an object', [SIDECAR]],
    ['null', null],
    ['unknown key', { ...SIDECAR, legend: [] }],
    ['unknown point key', withPoint({ note: 'x' })],
    ...Object.keys(SIDECAR).map((k): [string, unknown] => [`no ${k}`, without(SIDECAR, k)]),
    ...Object.keys(POINTS[0]).map((k): [string, unknown] => [`no point ${k}`, { ...SIDECAR, points: [without(POINTS[0], k), ...POINTS.slice(1)] }]),
    ...['lon', 'lat', 'x', 'y'].flatMap((k): [string, unknown][] => [[`${k} NaN`, withPoint({ [k]: NaN })], [`${k} text`, withPoint({ [k]: '12' })]]),
    ['lon 181', withPoint({ lon: 181 })],
    ['lat 86', withPoint({ lat: 86 })],
    ['unnamed point', withPoint({ name: ' ' })],
    ['duplicate name', withPoint({ name: 'P1' })],
    ['points not a list', { ...SIDECAR, points: {} }],
    ['assessment 0', { ...SIDECAR, assessmentId: 0 }],
    ['assessment 1.5', { ...SIDECAR, assessmentId: 1.5 }],
    ['empty citation', { ...SIDECAR, citation: ' ' }],
    ['dated citation', { ...SIDECAR, citation: `${SIDECAR.citation}. Accessed 12 Dec 2026` }],
  ];
  for (const [label, json] of bad) refuses(() => parseScreenshotSidecar(json), /sidecar/, label);
  for (const name of ['datazone-kori-bustard.png', 'datazone-0-kori.png', 'datazone-22691928-kori.gif', 'distribution-map-T22691928A246077557.png', 'x/datazone-22691928-kori.png']) {
    refuses(() => parseScreenshotName(name), /file name/, name);
  }
});
