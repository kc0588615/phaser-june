// Tracer primitives (plan 2026-12-05-cc-birds-foundations, S1, failure modes F1). Written before the code.
// The ways they could break:
// P1. Mercator forward∘inverse is off by more than 1e-6 m, or the projection isn't Web Mercator (equirectangular y).
// P2. Pixel ↔ 3857 is off by half a pixel (pixel centre vs corner), or y isn't flipped.
// P3. Ring tracing on a square, a square with a hole, or two diagonal pixels gives the wrong ring count, the wrong
//     orientation (exteriors counter-clockwise with y up, holes clockwise), an area other than the pixel count, or a
//     self-touching ring. Random masks: the same, plus non-axis-aligned edges.
// P4. The exact distance transform differs from brute force on small random masks, or its nearest feature isn't at
//     that distance.
// P5. Disc morphology is off by one radius; erosion eats a mask at the image edge; closing doesn't bridge a 1 px cut.
// P6. Components or holes under N px survive, or ones of exactly N px are removed; a background region touching the
//     image edge is filled as a hole.
// P7. The nearest-label fill gives an unobserved pixel another source's label than its nearest one (Euclidean).
// P8. The template accepts a page that isn't 2208×3360, or a frame shifted by 2 px or more; or refuses a good page
//     whose frame holds some pure-white pixels. Then (plan 2026-12-06-cc-birds-north-america, S2: a two-line map
//     citation makes the page 3408 tall and moves the inset 48 px down, nothing else):
//     P8a. A 3408 page as measured (inset 48 px down) refuses `page size`.
//     P8b. A height PAGE doesn't list (3361, 3456) passes, or insetOf returns a box for it.
//     P8c. A 3408 page with its inset where a 3360 page has it passes (it must refuse `inset border`).
//     P8d. 48 rows inserted above the frame pass (it must refuse at the frame's edge).
//     P8e. The border check refuses a good 3360 page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, fromMercator, toMercator, pixelOf, pixelToMercator, mercatorToPixel, type Fit } from '../../scripts/trace/mercator';
import {
  type Mask, type Rgb, newMask, distanceTransform, dilate, erode, close, open, components,
  removeSmallComponents, fillSmallHoles, nearestLabel,
} from '../../scripts/trace/raster';
import { traceRings, signedArea, type Ring } from '../../scripts/trace/vectorize';
import { PAGE, FRAME, INSET, checkTemplate, cropFrame, insetOf } from '../../scripts/trace/template';
import { TraceRefusal } from '../../scripts/trace/refusal';

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function maskFrom(rows: string[]): Mask {
  const m = newMask(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((c, x) => { m.data[y * m.width + x] = c === '#' ? 1 : 0; }));
  return m;
}

function count(m: Mask): number {
  let n = 0;
  for (const v of m.data) n += v;
  return n;
}

function randomMask(w: number, h: number, p: number, next: () => number): Mask {
  const m = newMask(w, h);
  for (let i = 0; i < m.data.length; i++) m.data[i] = next() < p ? 1 : 0;
  return m;
}

// ── P1, P2: Mercator ──────────────────────────────────────────────────────────

test('P1 mercator round trip within 1e-6 m and known Web Mercator values', () => {
  for (let lon = -180; lon <= 180; lon += 7.5) {
    for (let lat = -85; lat <= 85; lat += 2.5) {
      const [X, Y] = toMercator(lon, lat);
      const [lon2, lat2] = fromMercator(X, Y);
      const [X2, Y2] = toMercator(lon2, lat2);
      assert.ok(Math.abs(X2 - X) <= 1e-6 && Math.abs(Y2 - Y) <= 1e-6, `${lon},${lat}`);
    }
  }
  assert.equal(R, 6378137);
  const [X180] = toMercator(180, 0);
  assert.ok(Math.abs(X180 - 20037508.342789244) < 1e-6);
  // y at 60° N: R·ln(tan(75°)). Equirectangular would give R·π/3 = 6679169.4.
  const [, Y60] = toMercator(0, 60);
  assert.ok(Math.abs(Y60 - 8399737.889818357) < 1e-6, String(Y60));
});

test('P2 pixel ↔ 3857: corners on integers, centres on halves, y flipped', () => {
  const fit: Fit = { s: 1 / 1000, x0: 100, y0: 200 };
  assert.deepEqual(mercatorToPixel(fit, 0, 0), [100, 200]);
  assert.deepEqual(mercatorToPixel(fit, 1000, 1000), [101, 199]);
  // A point just north-east of the origin lies in pixel (100, 199), not (100, 200).
  assert.deepEqual(pixelOf(fit, 1, 1), [100, 199]);
  assert.deepEqual(pixelOf(fit, -1, -1), [99, 200]);
  // The centre of pixel (100, 199) is (100.5, 199.5) → 500 m east, 500 m north.
  const [X, Y] = pixelToMercator(fit, 100.5, 199.5);
  assert.ok(Math.abs(X - 500) < 1e-9 && Math.abs(Y - 500) < 1e-9, `${X},${Y}`);
  const [x, y] = mercatorToPixel(fit, ...pixelToMercator(fit, 1234.25, 567.75));
  assert.ok(Math.abs(x - 1234.25) < 1e-9 && Math.abs(y - 567.75) < 1e-9);
});

// ── P3: ring tracing ──────────────────────────────────────────────────────────

function assertSimpleRings(rings: Ring[], label: string): void {
  for (const ring of rings) {
    assert.ok(ring.length >= 5, `${label}: ring too short`);
    assert.deepEqual(ring[0], ring[ring.length - 1], `${label}: ring not closed`);
    const seen = new Set<string>();
    for (let i = 0; i < ring.length - 1; i++) {
      const key = ring[i].join(',');
      assert.ok(!seen.has(key), `${label}: ring touches itself at ${key}`);
      seen.add(key);
      const [ax, ay] = ring[i];
      const [bx, by] = ring[i + 1];
      assert.ok((ax === bx) !== (ay === by), `${label}: edge not axis-aligned`);
    }
  }
}

function netArea(rings: Ring[]): number {
  return rings.reduce((sum, ring) => sum + signedArea(ring), 0);
}

test('P3 ring tracing: a square', () => {
  const rings = traceRings(maskFrom(['.....', '.###.', '.###.', '.###.', '.....']));
  assertSimpleRings(rings, 'square');
  assert.equal(rings.length, 1);
  assert.equal(signedArea(rings[0]), 9);
  assert.equal(rings[0].length, 5, 'collinear points kept');
});

test('P3 ring tracing: a square with a hole', () => {
  const rings = traceRings(maskFrom(['#####', '#####', '##.##', '#####', '#####']));
  assertSimpleRings(rings, 'holed square');
  assert.equal(rings.length, 2);
  const areas = rings.map(signedArea).sort((a, b) => a - b);
  assert.deepEqual(areas, [-1, 25]);
});

test('P3 ring tracing: two diagonal pixels are two rings', () => {
  const rings = traceRings(maskFrom(['#.', '.#']));
  assertSimpleRings(rings, 'diagonal');
  assert.equal(rings.length, 2);
  assert.deepEqual(rings.map(signedArea), [1, 1]);
});

test('P3 ring tracing: a pocket open at one corner gives simple rings', () => {
  const rings = traceRings(maskFrom(['###.', '#.#.', '##..', '....']));
  assertSimpleRings(rings, 'pocket');
  assert.equal(netArea(rings), 7);
});

test('P3 ring tracing: random masks give simple rings whose net area is the pixel count', () => {
  const next = rng(11);
  for (let k = 0; k < 40; k++) {
    const m = randomMask(3 + Math.floor(next() * 20), 3 + Math.floor(next() * 20), 0.2 + next() * 0.6, next);
    const rings = traceRings(m);
    assertSimpleRings(rings, `random ${k}`);
    assert.equal(netArea(rings), count(m), `random ${k}`);
  }
});

// ── P4: distance transform ────────────────────────────────────────────────────

test('P4 exact distance transform equals brute force', () => {
  const next = rng(4);
  for (let k = 0; k < 30; k++) {
    const m = randomMask(1 + Math.floor(next() * 17), 1 + Math.floor(next() * 13), next() * 0.3, next);
    const { sq, nearest } = distanceTransform(m);
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        let best = Infinity;
        for (let j = 0; j < m.height; j++) {
          for (let i = 0; i < m.width; i++) {
            if (m.data[j * m.width + i]) best = Math.min(best, (x - i) ** 2 + (y - j) ** 2);
          }
        }
        const p = y * m.width + x;
        assert.equal(sq[p], best, `mask ${k} (${x},${y})`);
        if (best === Infinity) {
          assert.equal(nearest[p], -1);
        } else {
          const q = nearest[p];
          assert.equal(m.data[q], 1);
          assert.equal((x - (q % m.width)) ** 2 + (y - Math.floor(q / m.width)) ** 2, best);
        }
      }
    }
  }
});

// ── P5: morphology ────────────────────────────────────────────────────────────

test('P5 disc dilation and erosion have the exact radius', () => {
  const point = newMask(15, 15);
  point.data[7 * 15 + 7] = 1;
  const discs: Record<number, number> = { 1: 5, 2: 13, 3: 29, 4: 49 };
  for (const [r, n] of Object.entries(discs)) {
    const d = dilate(point, Number(r));
    assert.equal(count(d), n, `r=${r}`);
    for (let y = 0; y < 15; y++) {
      for (let x = 0; x < 15; x++) {
        assert.equal(d.data[y * 15 + x], (x - 7) ** 2 + (y - 7) ** 2 <= Number(r) ** 2 ? 1 : 0);
      }
    }
    assert.deepEqual(erode(d, Number(r)).data, point.data, `erode r=${r}`);
  }
});

test('P5 dilation and erosion match brute force on random masks, at every radius up to 5', () => {
  const next = rng(7);
  const w = 23;
  const h = 17;
  for (let trial = 0; trial < 6; trial++) {
    const m = newMask(w, h);
    for (let i = 0; i < m.data.length; i++) m.data[i] = next() < 0.3 + trial * 0.1 ? 1 : 0;
    for (let r = 1; r <= 5; r++) {
      const d = dilate(m, r);
      const e = erode(m, r);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let any = 0;
          let all = 1;
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r * r) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; // outside counts as mask for erosion
              any |= m.data[ny * w + nx];
              all &= m.data[ny * w + nx];
            }
          }
          assert.equal(d.data[y * w + x], any, `dilate r=${r} (${x},${y})`);
          assert.equal(e.data[y * w + x], all, `erode r=${r} (${x},${y})`);
        }
      }
    }
  }
});

test('P5 erosion and closing keep a mask that runs to the image edge', () => {
  const m = maskFrom(['####....', '####....', '####....', '####....']);
  assert.deepEqual(erode(m, 2).data, maskFrom(['##......', '##......', '##......', '##......']).data);
  assert.deepEqual(close(m, 2).data, m.data);
});

test('P5 closing bridges a 1 px cut; opening drops a 3 px line', () => {
  const rows = Array.from({ length: 12 }, () => '#####.#####');
  const closed = close(maskFrom(rows), 2);
  assert.equal(count(closed), 12 * 11);
  const line = newMask(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 13; x < 16; x++) line.data[y * 30 + x] = 1;
  for (let y = 2; y < 11; y++) for (let x = 2; x < 11; x++) line.data[y * 30 + x] = 1;
  const opened = open(line, 2);
  assert.equal(opened.data[15 * 30 + 14], 0, 'line survived');
  assert.equal(opened.data[6 * 30 + 6], 1, 'block lost');
});

// ── P6: components and holes ─────────────────────────────────────────────────

test('P6 components under N are removed, components of N kept (4-connected)', () => {
  const m = maskFrom(['##..#', '#...#', '....#', '.#...', '#....']);
  // Components: 3 px (top-left L), 3 px (right column), 1 px and 1 px (diagonal pair, 4-connectivity).
  const { sizes } = components(m);
  assert.deepEqual([...sizes].sort(), [1, 1, 3, 3]);
  assert.equal(count(removeSmallComponents(m, 3)), 6);
  assert.equal(count(removeSmallComponents(m, 4)), 0);
  assert.equal(count(removeSmallComponents(m, 1)), 8);
});

test('P6 holes under N are filled, holes of N kept, edge-touching background never filled', () => {
  const m = maskFrom([
    '#########.',
    '#.#..#####',
    '#.#..#####',
    '######....',
  ]);
  // Holes: 2 px (column at x=1) and 4 px (2×2 block); the right-hand background touches the edge.
  assert.equal(count(fillSmallHoles(m, 3)), count(m) + 2);
  assert.equal(count(fillSmallHoles(m, 5)), count(m) + 6);
  assert.equal(count(fillSmallHoles(m, 4)), count(m) + 2);
  // A pocket that meets the outside only at a corner is open (8-connected background), so it isn't a hole.
  const pocket = maskFrom(['###.', '#.#.', '##..', '....']);
  assert.deepEqual(fillSmallHoles(pocket, 100).data, pocket.data);
});

// ── P7: nearest-label fill ─────────────────────────────────────────────────────

test('P7 nearestLabel gives each unobserved pixel its nearest source', () => {
  // Cases chosen without ties.
  const w = 11;
  const h = 3;
  const labels = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) {
    labels[y * w + 0] = 1;
    labels[y * w + 10] = 2;
  }
  labels[1 * w + 5] = 0;
  const out = nearestLabel(labels, w, h);
  assert.deepEqual([...out.slice(w, 2 * w)], [1, 1, 1, 0, 0, 0, 0, 0, 2, 2, 2]);
  assert.equal(out[0 * w + 1], 1);
  assert.equal(out[2 * w + 9], 2);
  assert.equal(out[0 * w + 5], 0);
  assert.ok(out.every(v => v >= 0));
  assert.throws(() => nearestLabel(new Int32Array(4).fill(-1), 2, 2), /no observed pixel/);
  // Diagonal: (3,3) is 3 from (0,3) but 2.83 from (5,5); 4-neighbour steps (3 vs 4) would pick the wrong one.
  const diag = new Int32Array(49).fill(-1);
  diag[3 * 7 + 0] = 1;
  diag[5 * 7 + 5] = 2;
  assert.equal(nearestLabel(diag, 7, 7)[3 * 7 + 3], 2);
});

// ── P8: template ──────────────────────────────────────────────────────────────

const BASE_HEIGHT = PAGE.heights[0];

/**
 * A page with the frame (basemap blue, some pure white) and the inset's 4 px dark border. The inset sits where the
 * measured layout puts it for the page's height (48 px lower on a 3408 page) unless `insetY` places its interior.
 */
function page(opts: { width?: number; height?: number; dx?: number; dy?: number; whiteShare?: number; insetY?: number } = {}): Rgb {
  const width = opts.width ?? PAGE.width;
  const height = opts.height ?? BASE_HEIGHT;
  const data = new Uint8Array(width * height * 3).fill(255);
  const x0 = FRAME.x + (opts.dx ?? 0);
  const y0 = FRAME.y + (opts.dy ?? 0);
  for (let y = y0; y < y0 + FRAME.size; y++) {
    for (let x = x0; x < x0 + FRAME.size; x++) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      // Pure-white stretches inside the frame (snow, label halos) must not fail the check.
      const white = (x + y) % 100 < (opts.whiteShare ?? 0) * 100;
      const i = (y * width + x) * 3;
      if (!white) { data[i] = 184; data[i + 1] = 230; data[i + 2] = 254; }
    }
  }
  const iy = opts.insetY ?? INSET.y + height - BASE_HEIGHT;
  const { x: ix, size, border } = INSET;
  for (let y = iy - border; y < iy + size + border; y++) {
    for (let x = ix - border; x < ix + size + border; x++) {
      if (y >= height || (x >= ix && x < ix + size && y >= iy && y < iy + size)) continue;
      data.set([80, 80, 80], (y * width + x) * 3);
    }
  }
  return { width, height, data };
}

function refusesLayout(p: Rgb, label: string, reason = /unknown layout/): void {
  assert.throws(() => checkTemplate(p), (e: unknown) => e instanceof TraceRefusal && reason.test(e.message), label);
}

test('P8 template: accepts the measured layout, refuses another size or a shifted frame', () => {
  checkTemplate(page());
  checkTemplate(page({ whiteShare: 0.3 }));
  const frame = cropFrame(page());
  assert.equal(frame.width, FRAME.size);
  assert.equal(frame.height, FRAME.size);
  assert.deepEqual([...frame.data.slice(0, 3)], [184, 230, 254]);
  refusesLayout(page({ width: PAGE.width - 1 }), 'narrow page');
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 3]]) refusesLayout(page({ dx, dy }), `shift ${dx},${dy}`);
});

test('P8a, P8e template: both measured heights pass, the 3408 one with its inset 48 px down', () => {
  for (const height of [3360, 3408]) {
    checkTemplate(page({ height }));
    checkTemplate(page({ height, whiteShare: 0.3 }));
  }
  assert.deepEqual(insetOf({ height: 3360 }), INSET);
  assert.deepEqual(insetOf({ height: 3408 }), { ...INSET, y: INSET.y + 48 });
});

test('P8b template: a height PAGE doesn\'t list refuses as a page size, and insetOf has no box for it', () => {
  for (const height of [3361, 3456, 3352]) {
    refusesLayout(page({ height }), `height ${height}`, /unknown layout: page size/);
    assert.throws(() => insetOf({ height }), (e: unknown) => e instanceof TraceRefusal && /unknown layout: page size/.test(e.message), `insetOf ${height}`);
  }
});

test('P8c template: an inset where the other height has it refuses as `inset border`', () => {
  refusesLayout(page({ height: 3408, insetY: INSET.y }), '3408, inset at 3360', /unknown layout: inset border/);
  refusesLayout(page({ height: 3360, insetY: INSET.y + 48 }), '3360, inset at 3408', /unknown layout: inset border/);
});

test('P8d template: 48 rows above the frame instead of above the inset refuse at the frame', () => {
  refusesLayout(page({ height: 3408, dy: 48 }), '48 rows above the frame', /unknown layout: frame/);
});
