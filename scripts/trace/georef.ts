// Georeference (plan Goal 2, pipeline step 5; D8, D14): where the map frame sits on the globe. The basemap is Web
// Mercator, north-up, so the fit has three parameters (s, x0, y0) and no rotation. Coasts and borders seen in the
// picture are matched with the reference's (Natural Earth's country boundaries, lon/lat lines): a coarse search from
// the first guess, ICP on its best basins, then the stated acceptance checks. Anything short of them refuses with its
// metrics; the tracer never guesses. Pure; no I/O.
//
// Image features are sub-pixel: a coast is the crack between a land and a water pixel (its midpoint), a border the
// centroid of the mauve line's pixels around it. ICP pairs each reference point with the nearest feature (the
// distance transform's argmin) and minimises the residual along the reference line's normal (point-to-plane), so a
// coast's pixel staircase adds no bias.
import { newMask, erode, distanceTransform, components, removeSmallComponents, type Mask, type Rgb } from './raster';
import { toMercator, fromMercator, mercatorToPixel, pixelToMercator, type Fit } from './mercator';
import { insetBox, insetOf, scaleBarLength } from './template';
import { TraceRefusal, type Metrics } from './refusal';
import type { Classification } from './classify';

export type LonLat = [number, number];

/** Water: B ≥ 200, B − R ≥ 12, B ≥ G (the 12 sits in the measured gap: land ≤ 7, the lightest sea band ≥ 17). */
const WATER_B_MIN = 200;
const WATER_BR_MIN = 12;
/** Land: any other light, unsaturated pixel, or any class pixel (a range that runs to the sea keeps its coast). */
const LAND_V_MIN = 0.6;
const LAND_S_MAX = 0.3;
/** Land, water and border parts under this many pixels are speckle. */
const SPECK = 12;
/** Reference points this deep inside a class mask are skipped: coasts and borders don't show under a fill. */
const SKIP_R = 3;
/** The first guess's centre uncertainty with `--center`, and the search's margin beyond it (px). */
const CENTER_UNCERTAINTY_PX = 100;
/**
 * The world inset is Web Mercator: inset px u = a + b·X, v = c − b·Y (X, Y in Mercator m; u, v from the interior's
 * top-left corner). The red box outlines the range's extent and the frame is centred on it. Derived (S6) by least
 * squares from the box centres and the fitted frame centres of the accepted `--center` fits: Dwarf Cassowary,
 * Klipspringer, Sunda Pangolin (three regions); residuals ≤ 0.15 inset px, ≤ 8 frame px.
 */
export const INSET_MERCATOR = { a: 296.731, b: 1.482469e-5, c: 297.008 } as const;
/** The inset guess's uncertainty, inset px (≈ 67 km): ~7× the largest residual, 2× the box centre's ½ px step. */
const INSET_UNCERTAINTY = 1;
const SEARCH_MARGIN_PX = 50;
/** Coarse search: scale ±25 % in 1 % steps; offsets in 2-coarse-px steps at ¼ resolution; chamfer truncated at 8 px. */
const SCALE_RANGE = 0.25;
const SCALE_STEP = 0.01;
/** Pooling factor (the coarse search shifts pooled cells with `>> 2`). */
const POOL = 4;
const OFFSET_STEP = 2 * POOL;
const TRUNC = 8;
const COARSE_POINTS = 2000;
/**
 * The coarse search's cell cap (scales × offsets², ~12 bytes each plus the ranking): ~5× the largest real map's
 * 422,331 (Ili Pika, 303 px uncertain). An inset guess past it (frames under ~0.09 km/px) refuses; `--center` fixes
 * the uncertainty at 100 px.
 */
const MAX_CELLS = 2_000_000;
/** Support floor, for the coarse search and acceptance: unmasked in-frame points, and their span of the frame. */
const SUPPORT_MIN = 400;
const SPAN_MIN = 0.4;
/** ICP runs on this many basins; two fits are distinct basins when this far apart. */
const BASINS = 5;
const DISTINCT_PX = 20;
const DISTINCT_SCALE = 0.02;
const ICP_TAUS = [8, 4];
const ICP_ITERATIONS = 20;
const ICP_CONVERGED_PX = 0.005;
/**
 * Acceptance (all required). τ_acc = max(2 px, 2 km): Natural Earth 10m and Esri's coast differ by km. The inlier
 * fraction rejects a wrong basin (ICP settles small offsets): on the Cassowary map the right fit scores 0.572, while
 * the same fit moved 8 px scores ≤ 0.30, 15 px ≤ 0.18 and 1 % in scale 0.33. The rest is map data, not misfit:
 * Natural Earth's coast up estuaries Esri draws as land, small islands, Esri's generalised coast.
 */
const TAU_ACC_PX = 2;
const TAU_ACC_KM = 2;
const INLIER_FRACTION_MIN = 0.45;
const RMS_PX = 1.2;
const RMS_KM = 1;
const UNIQUE_MIN = 1.25;
const ASPECT_MAX = 0.01;
const BAR_RATIO_MAX = 0.25;
const LAT_LIMIT = 85;

// ── The first guess ────────────────────────────────────────────────────────────────────────────────────────

export interface Guess {
  /** Where the centre came from: the inset's red box, or `--center`. */
  from: 'inset' | 'center';
  /** The frame centre's lon/lat. */
  center: LonLat;
  /** Scale from the scale bar (px per Mercator metre). */
  s: number;
  /** How far (px) the true centre may be from the guess. */
  uncertaintyPx: number;
  barPx: number;
}

/**
 * Scale from the scale bar, which Esri draws at EPSG:3857 scale: `scaleBarKm` is true at the equator, whatever the
 * frame's latitude (S12a; the Ili Pika at 43.7° N gives 0.982× this, and 1.36× the bar read at its own latitude).
 * Centre from `center` when given, else from the centre of the inset's red box (page) through INSET_MERCATOR. No box
 * refuses.
 */
export function firstGuess(page: Rgb, frame: Rgb, scaleBarKm: number, center: LonLat | undefined): Guess {
  const barPx = scaleBarLength(frame);
  const s = barPx / (scaleBarKm * 1000);
  if (center) return { from: 'center', center, s, uncertaintyPx: CENTER_UNCERTAINTY_PX, barPx };
  const box = insetBox(page);
  if (!box) throw new TraceRefusal('georef: no inset box (pass --center lon,lat)');
  const { a, b, c } = INSET_MERCATOR;
  // Pixel corners: the box's pixels x0..x1 span [x0, x1 + 1).
  const inset = insetOf(page);
  const u = (box.x0 + box.x1 + 1) / 2 - inset.x;
  const v = (box.y0 + box.y1 + 1) / 2 - inset.y;
  const guessed = fromMercator((u - a) / b, (c - v) / b);
  // Frame px per inset px is s / b.
  return { from: 'inset', center: guessed, s, uncertaintyPx: (INSET_UNCERTAINTY * s) / b, barPx };
}

/** Half the reach (Mercator m) from the guessed centre at which a reference point can still land in the frame. */
function reach(frame: Rgb, guess: Guess): number {
  return (frame.width / 2 + guess.uncertaintyPx + SEARCH_MARGIN_PX) / ((1 - SCALE_RANGE) * guess.s);
}

/** The reference window [lonMin, latMin, lonMax, latMax]: the first guess's reach ×2, clamped to ±180°, ±85°. */
export function referenceWindow(frame: Rgb, guess: Guess): [number, number, number, number] {
  const [Xc, Yc] = toMercator(guess.center[0], guess.center[1]);
  const half = 2 * reach(frame, guess);
  const [lon0, lat0] = fromMercator(Xc - half, Yc - half);
  const [lon1, lat1] = fromMercator(Xc + half, Yc + half);
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return [clamp(lon0, 180), clamp(lat0, LAT_LIMIT), clamp(lon1, 180), clamp(lat1, LAT_LIMIT)];
}

// ── Image features ─────────────────────────────────────────────────────────────────────────────────────────

interface Features {
  /** 1 where a feature is. */
  mask: Mask;
  /** Each feature's sub-pixel position (frame px). */
  tx: Float32Array;
  ty: Float32Array;
  count: number;
  /** Class masks eroded by SKIP_R: reference points here are skipped. */
  skip: Mask;
}

function isWater(r: number, g: number, b: number): boolean {
  return b >= WATER_B_MIN && b - r >= WATER_BR_MIN && b >= g;
}

function isLightGrey(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max >= LAND_V_MIN * 255 && max - min < LAND_S_MAX * max;
}

/** Mauve border lines: R − G ≥ 8, B − G ≥ 8, |R − B| ≤ 20, 150 ≤ G ≤ 225. */
function isBorder(r: number, g: number, b: number): boolean {
  return r - g >= 8 && b - g >= 8 && Math.abs(r - b) <= 20 && g >= 150 && g <= 225;
}

function dropSpeck8(mask: Mask): Mask {
  const { labels, sizes } = components(mask, 8);
  const out = newMask(mask.width, mask.height);
  for (let i = 0; i < labels.length; i++) out.data[i] = labels[i] >= 0 && sizes[labels[i]] >= SPECK ? 1 : 0;
  return out;
}

function imageFeatures(frame: Rgb, c: Classification): Features {
  const { width: w, height: h, data } = frame;
  const n = w * h;
  const cls = newMask(w, h);
  for (const k of c.classes) for (let i = 0; i < n; i++) cls.data[i] |= k.mask.data[i];
  let land = newMask(w, h);
  let water = newMask(w, h);
  let border = newMask(w, h);
  for (let i = 0; i < n; i++) {
    if (cls.data[i]) {
      land.data[i] = 1;
      continue;
    }
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    if (isWater(r, g, b)) water.data[i] = 1;
    else if (isLightGrey(r, g, b)) land.data[i] = 1;
    if (isBorder(r, g, b)) border.data[i] = 1;
  }
  land = removeSmallComponents(land, SPECK);
  water = removeSmallComponents(water, SPECK);
  border = dropSpeck8(border);

  const mask = newMask(w, h);
  const tx = new Float32Array(n);
  const ty = new Float32Array(n);
  let count = 0;
  // Coasts: a land pixel beside water; its feature is the mean of its land–water crack midpoints.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!land.data[i]) continue;
      let sx = 0;
      let sy = 0;
      let k = 0;
      if (x + 1 < w && water.data[i + 1]) { sx += x + 1; sy += y + 0.5; k++; }
      if (x > 0 && water.data[i - 1]) { sx += x; sy += y + 0.5; k++; }
      if (y + 1 < h && water.data[i + w]) { sx += x + 0.5; sy += y + 1; k++; }
      if (y > 0 && water.data[i - w]) { sx += x + 0.5; sy += y; k++; }
      if (!k) continue;
      mask.data[i] = 1;
      tx[i] = sx / k;
      ty[i] = sy / k;
      count++;
    }
  }
  // Borders: the centroid of the line's pixels in the 3×3 around each (the line's centre, across its width).
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!border.data[i] || mask.data[i]) continue;
      let sx = 0;
      let sy = 0;
      let k = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || !border.data[ny * w + nx]) continue;
          sx += nx + 0.5;
          sy += ny + 0.5;
          k++;
        }
      }
      mask.data[i] = 1;
      tx[i] = sx / k;
      ty[i] = sy / k;
      count++;
    }
  }
  return { mask, tx, ty, count, skip: erode(cls, SKIP_R) };
}

// ── Reference points ───────────────────────────────────────────────────────────────────────────────────────

/** Points along the reference lines in Mercator metres, with each line's unit normal in frame pixels (y down). */
interface Points {
  X: Float64Array;
  Y: Float64Array;
  NX: Float64Array;
  NY: Float64Array;
  n: number;
}

/** Densifies the lines to `spacing` metres, keeping the points `keep` accepts. */
function densify(reference: LonLat[][], spacing: number, keep: (X: number, Y: number) => boolean): Points {
  const X: number[] = [];
  const Y: number[] = [];
  const NX: number[] = [];
  const NY: number[] = [];
  for (const line of reference) {
    const pts = line.map(([lon, lat]) => toMercator(lon, Math.max(-LAT_LIMIT, Math.min(LAT_LIMIT, lat))));
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay] = pts[k];
      const [bx, by] = pts[k + 1];
      const len = Math.hypot(bx - ax, by - ay);
      if (!len) continue;
      // Tangent in pixels is (dX, −dY); its normal (dY, dX).
      const nx = (by - ay) / len;
      const ny = (bx - ax) / len;
      const steps = Math.max(1, Math.ceil(len / spacing));
      for (let j = 0; j < steps; j++) {
        const px = ax + ((bx - ax) * j) / steps;
        const py = ay + ((by - ay) * j) / steps;
        if (!keep(px, py)) continue;
        X.push(px);
        Y.push(py);
        NX.push(nx);
        NY.push(ny);
      }
    }
  }
  return { X: Float64Array.from(X), Y: Float64Array.from(Y), NX: Float64Array.from(NX), NY: Float64Array.from(NY), n: X.length };
}

function sample(p: Points, max: number): { points: Points; density: number } {
  const step = Math.max(1, Math.ceil(p.n / max));
  const idx: number[] = [];
  for (let i = 0; i < p.n; i += step) idx.push(i);
  const pick = (a: Float64Array) => Float64Array.from(idx, (i) => a[i]);
  return { points: { X: pick(p.X), Y: pick(p.Y), NX: pick(p.NX), NY: pick(p.NY), n: idx.length }, density: step };
}

// ── Fits ───────────────────────────────────────────────────────────────────────────────────────────────────

interface Scored {
  fit: Fit;
  score: number;
  support: number;
  spanX: number;
  spanY: number;
}

/** The frame centre's displacement between two fits (px), and the scales' relative difference. */
function fitDistance(a: Fit, b: Fit, mid: number): { px: number; scale: number } {
  const X = (mid - a.x0) / a.s;
  const Y = (a.y0 - mid) / a.s;
  return { px: Math.hypot(b.x0 + b.s * X - mid, b.y0 - b.s * Y - mid), scale: Math.abs(b.s / a.s - 1) };
}

function distinct(a: Fit, b: Fit, mid: number): boolean {
  const d = fitDistance(a, b, mid);
  return d.px >= DISTINCT_PX || d.scale >= DISTINCT_SCALE;
}

/** Solves the square system A·θ = b (Gaussian elimination, partial pivoting); null when singular. */
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  const scale = Math.max(...A.map((row, i) => Math.abs(row[i])), 1e-300);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) <= 1e-12 * scale) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col];
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let v = M[r][n];
    for (let k = r + 1; k < n; k++) v -= M[r][k] * x[k];
    x[r] = v / M[r][r];
  }
  return x;
}

/**
 * The distance transform of the features, in px, and its argmin; plus the coarse search's ¼-resolution cost: the
 * min-pooled distance, truncated, or −1 where the cell's centre pixel is skipped (inside a class mask).
 */
interface Field {
  dist: Float32Array;
  nearest: Int32Array;
  pooled: Float32Array;
  pw: number;
}

function field(f: Features): Field {
  const { width: w, height: h } = f.mask;
  const { sq, nearest } = distanceTransform(f.mask);
  const dist = new Float32Array(sq.length);
  for (let i = 0; i < sq.length; i++) dist[i] = Math.sqrt(sq[i]);
  const pw = Math.ceil(w / POOL);
  const ph = Math.ceil(h / POOL);
  const pooled = new Float32Array(pw * ph).fill(TRUNC);
  for (let y = 0; y < h; y++) {
    const row = ((y / POOL) | 0) * pw;
    for (let x = 0; x < w; x++) {
      const j = row + ((x / POOL) | 0);
      const d = dist[y * w + x];
      if (d < pooled[j]) pooled[j] = d;
    }
  }
  const half = POOL >> 1;
  for (let cy = 0; cy < ph; cy++) {
    for (let cx = 0; cx < pw; cx++) {
      const x = Math.min(w - 1, cx * POOL + half);
      const y = Math.min(h - 1, cy * POOL + half);
      if (f.skip.data[y * w + x]) pooled[cy * pw + cx] = -1;
    }
  }
  return { dist, nearest, pooled, pw };
}

/** Each reference point that lands in the frame, outside the skip mask, under a fit: its pixel and pixel index. */
function eachVisible(fit: Fit, p: Points, f: Features, each: (j: number, x: number, y: number, i: number) => void): void {
  const { width: w, height: h } = f.mask;
  for (let j = 0; j < p.n; j++) {
    const [x, y] = mercatorToPixel(fit, p.X[j], p.Y[j]);
    if (!(x >= 0 && y >= 0 && x < w && y < h)) continue;
    const i = Math.floor(y) * w + Math.floor(x);
    if (!f.skip.data[i]) each(j, x, y, i);
  }
}

/** A bounding box that grows point by point; its span as a share of the frame. */
function spanTracker(w: number, h: number) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  return {
    add(x: number, y: number) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    },
    x: () => (maxX >= minX ? (maxX - minX) / w : 0),
    y: () => (maxY >= minY ? (maxY - minY) / h : 0),
  };
}

/** The span (share of the frame, both ways) of the visible points under a fit. */
function spanOf(fit: Fit, p: Points, f: Features): { x: number; y: number } {
  const span = spanTracker(f.mask.width, f.mask.height);
  eachVisible(fit, p, f, (_, x, y) => span.add(x, y));
  return { x: span.x(), y: span.y() };
}

/** The visible points under a fit: the mean truncated chamfer distance, the support and its span. */
function scoreFit(fit: Fit, p: Points, f: Features, fd: Field): Scored {
  let n = 0;
  let sum = 0;
  eachVisible(fit, p, f, (_, _x, _y, i) => {
    n++;
    sum += Math.min(fd.dist[i], TRUNC);
  });
  const span = spanOf(fit, p, f);
  return { fit, score: n ? sum / n : TRUNC, support: n, spanX: span.x, spanY: span.y };
}

function supported(c: { support: number; spanX: number; spanY: number }): boolean {
  return c.support >= SUPPORT_MIN && c.spanX >= SPAN_MIN && c.spanY >= SPAN_MIN;
}

/**
 * The coarse search: scale ±25 % of the guess, offsets ± (uncertainty + margin), scored on ≤ 2,000 points against the
 * min-pooled distance field (where the skip mask is read at ¼ resolution too). Candidates are ranked by score; the
 * support floor is checked in that order, so only supported candidates make basins. Returns the best of each distinct
 * basin, best first.
 */
function coarseSearch(frame: Rgb, guess: Guess, all: Points, f: Features, fd: Field): Scored[] {
  const { points: p, density } = sample(all, COARSE_POINTS);
  const { width: w, height: h } = frame;
  const [Xg, Yg] = toMercator(guess.center[0], guess.center[1]);
  const reachPx = Math.ceil((guess.uncertaintyPx + SEARCH_MARGIN_PX) / OFFSET_STEP) * OFFSET_STEP;
  const offsets: number[] = [];
  for (let d = -reachPx; d <= reachPx; d += OFFSET_STEP) offsets.push(d);
  const steps = Math.round(SCALE_RANGE / SCALE_STEP);
  const scales: number[] = [];
  for (let k = -steps; k <= steps; k++) scales.push(guess.s * (1 + k * SCALE_STEP));
  const no = offsets.length;
  const total = scales.length * no * no;
  // Refuse before allocating: a tiny-range map's inset guess can ask for gigabytes.
  if (total > MAX_CELLS) {
    throw new TraceRefusal('georef: search too large (pass --center lon,lat)', {
      uncertaintyPx: Number(guess.uncertaintyPx.toFixed(1)),
      cells: total,
      maxCells: MAX_CELLS,
    });
  }
  const score = new Float64Array(total).fill(Infinity);
  const count = new Int32Array(total);

  // Offsets are whole multiples of POOL (4, so `>> 2`), so a point's pixel and its cell shift exactly with them.
  const bx = new Int32Array(p.n);
  const by = new Int32Array(p.n);
  const cell = new Int32Array(p.n);
  const at = (s: number, dx: number, dy: number): Fit => ({ s, x0: w / 2 + dx - s * Xg, y0: h / 2 + dy + s * Yg });
  scales.forEach((s, k) => {
    const fit = at(s, 0, 0);
    const span = spanTracker(w, h);
    for (let j = 0; j < p.n; j++) {
      const [x, y] = mercatorToPixel(fit, p.X[j], p.Y[j]);
      bx[j] = Math.floor(x);
      by[j] = Math.floor(y);
      cell[j] = (by[j] >> 2) * fd.pw + (bx[j] >> 2);
      span.add(x, y);
    }
    // All the points together span too little at this scale: no offset can meet the support floor.
    if (span.x() < SPAN_MIN || span.y() < SPAN_MIN) return;
    for (let iy = 0; iy < no; iy++) {
      const dy = offsets[iy];
      for (let ix = 0; ix < no; ix++) {
        const dx = offsets[ix];
        const shift = (dy >> 2) * fd.pw + (dx >> 2);
        let n = 0;
        let sum = 0;
        for (let j = 0; j < p.n; j++) {
          const x = bx[j] + dx;
          const y = by[j] + dy;
          if (x < 0 || y < 0 || x >= w || y >= h) continue;
          const cost = fd.pooled[cell[j] + shift];
          if (cost < 0) continue;
          n++;
          sum += cost;
        }
        const c = (k * no + iy) * no + ix;
        count[c] = n;
        if (n) score[c] = sum / n;
      }
    }
  });

  const order = Array.from({ length: total }, (_, c) => c).filter((c) => count[c] * density >= SUPPORT_MIN);
  order.sort((a, b) => score[a] - score[b]);
  const basins: Scored[] = [];
  for (const c of order) {
    const fit = at(scales[Math.floor(c / (no * no))], offsets[c % no], offsets[Math.floor(c / no) % no]);
    if (!basins.every((b) => distinct(b.fit, fit, w / 2))) continue;
    const span = spanOf(fit, p, f);
    const cand = { fit, score: score[c], support: count[c] * density, spanX: span.x, spanY: span.y };
    if (!supported(cand)) continue;
    basins.push(cand);
    if (basins.length === BASINS) break;
  }
  return basins;
}

// ── ICP ────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Pairs within τ under a fit: each visible point whose nearest feature is within τ px, with its residual along the
 * reference line's normal, r = n·(feature − point).
 */
function pairs(fit: Fit, p: Points, f: Features, fd: Field, tau: number, each: (j: number, nx: number, ny: number, r: number, x: number, y: number) => void): number {
  let n = 0;
  eachVisible(fit, p, f, (j, x, y, i) => {
    const q = fd.nearest[i];
    if (q < 0 || fd.dist[i] > tau) return;
    const nx = p.NX[j];
    const ny = p.NY[j];
    each(j, nx, ny, nx * (f.tx[q] - x) + ny * (f.ty[q] - y), x, y);
    n++;
  });
  return n;
}

/** Centred coordinates for a well-conditioned solve: A = s0·(X − Xm), B = s0·(Y − Ym), in px. */
interface Frame0 {
  s0: number;
  Xm: number;
  Ym: number;
}

/**
 * Least squares over the pairs for an update to the fit (Gauss–Newton, point-to-plane). With `free` the x and y
 * scales are separate (the 4-parameter diagnostic). The update is linear in the fit: a point moves by
 * (δu + δk·A, δv − δk·B), with δs = s0·δk.
 */
function update(fit: Fit, p: Points, f: Features, fd: Field, tau: number, c: Frame0, free: boolean): number[] | null {
  const m = free ? 4 : 3;
  const N = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  const rhs = new Array<number>(m).fill(0);
  const n = pairs(fit, p, f, fd, tau, (j, nx, ny, r) => {
    const A = nx * c.s0 * (p.X[j] - c.Xm);
    const B = -ny * c.s0 * (p.Y[j] - c.Ym);
    const a = free ? [A, B, nx, ny] : [A + B, nx, ny];
    for (let i = 0; i < m; i++) {
      rhs[i] += a[i] * r;
      for (let q = 0; q < m; q++) N[i][q] += a[i] * a[q];
    }
  });
  return n < m ? null : solve(N, rhs);
}

/** One ICP step: the fit moved by the least-squares update. */
function icpStep(fit: Fit, p: Points, f: Features, fd: Field, tau: number, c: Frame0): Fit | null {
  const d = update(fit, p, f, fd, tau, c, false);
  if (!d) return null;
  const ds = c.s0 * d[0];
  const s = fit.s + ds;
  return s > 0 ? { s, x0: fit.x0 + d[1] - ds * c.Xm, y0: fit.y0 + d[2] + ds * c.Ym } : null;
}

function tauAcc(fit: Fit, mid: number): number {
  return Math.max(TAU_ACC_PX, TAU_ACC_KM / kmPerPx(fit, mid));
}

function centerLonLat(fit: Fit, mid: number): LonLat {
  const [X, Y] = pixelToMercator(fit, mid, mid);
  return fromMercator(X, Y);
}

/** Ground km per pixel at the frame centre. */
function kmPerPx(fit: Fit, mid: number): number {
  return Math.cos((centerLonLat(fit, mid)[1] * Math.PI) / 180) / (fit.s * 1000);
}

function refine(start: Fit, p: Points, f: Features, fd: Field, c: Frame0, mid: number): Fit | null {
  let fit = start;
  for (const stage of [...ICP_TAUS, 0]) {
    const tau = stage || tauAcc(fit, mid);
    for (let it = 0; it < ICP_ITERATIONS; it++) {
      const next = icpStep(fit, p, f, fd, tau, c);
      if (!next) return null;
      const d = fitDistance(fit, next, mid);
      fit = next;
      if (d.px + d.scale * mid < ICP_CONVERGED_PX) break;
    }
  }
  return fit;
}

/** The 4-parameter diagnostic (sx, sy free) on the acceptance pairs: sx/sy. */
function aspect(fit: Fit, p: Points, f: Features, fd: Field, tau: number, c: Frame0): number {
  const d = update(fit, p, f, fd, tau, c, true);
  return d ? (fit.s + c.s0 * d[0]) / (fit.s + c.s0 * d[1]) : NaN;
}

/** Inliers within τ_acc under a fit: count, share of the visible points, normal-residual RMS, span. */
function inliers(fit: Fit, p: Points, f: Features, fd: Field, tau: number) {
  let total = 0;
  eachVisible(fit, p, f, () => total++);
  let sq = 0;
  const span = spanTracker(f.mask.width, f.mask.height);
  const n = pairs(fit, p, f, fd, tau, (_j, _nx, _ny, r, x, y) => {
    sq += r * r;
    span.add(x, y);
  });
  return { total, n, fraction: total ? n / total : 0, rms: n ? Math.sqrt(sq / n) : Infinity, spanX: span.x(), spanY: span.y() };
}

// ── Georeference ───────────────────────────────────────────────────────────────────────────────────────────

/** A metric rounded for the report; 'none' when there's nothing to measure (no inliers, no solve). */
const round = (v: number, d = 3): number | string => (Number.isFinite(v) ? Number(v.toFixed(d)) : 'none');

/** Pipeline step 5: the fit of the frame (frame px) to Web Mercator, or a refusal naming every failed check. */
export function georeference(frame: Rgb, c: Classification, reference: LonLat[][], guess: Guess): { fit: Fit; report: Metrics } {
  const mid = frame.width / 2;
  const f = imageFeatures(frame, c);
  const fd = field(f);
  const [Xg, Yg] = toMercator(guess.center[0], guess.center[1]);
  const r = reach(frame, guess);
  const all = densify(reference, 1 / guess.s, (X, Y) => Math.abs(X - Xg) <= r && Math.abs(Y - Yg) <= r);
  const c0: Frame0 = { s0: guess.s, Xm: Xg, Ym: Yg };

  const basins = coarseSearch(frame, guess, all, f, fd);
  const refined = basins
    .map((b) => refine(b.fit, all, f, fd, c0, mid))
    .filter((fit): fit is Fit => fit !== null)
    .map((fit) => scoreFit(fit, all, f, fd))
    .filter(supported)
    .sort((a, b) => a.score - b.score);
  const best = refined[0]?.fit ?? basins[0]?.fit ?? { s: guess.s, x0: mid - guess.s * Xg, y0: mid + guess.s * Yg };
  const rival = refined.slice(1).find((b) => distinct(refined[0].fit, b.fit, mid));

  const tau = tauAcc(best, mid);
  const km = kmPerPx(best, mid);
  const inl = inliers(best, all, f, fd, tau);
  const sxsy = aspect(best, all, f, fd, tau, c0);
  const uniqueRatio = !refined.length ? 0 : rival ? rival.score / Math.max(refined[0].score, 1e-9) : Infinity;
  const barRatio = best.s / guess.s;
  const [Xa, Ya] = pixelToMercator(best, 0, 0);
  const [Xb, Yb] = pixelToMercator(best, frame.width, frame.height);
  const [lonW, latN] = fromMercator(Xa, Ya);
  const [lonE, latS] = fromMercator(Xb, Yb);

  const checks: [string, boolean][] = [
    ['fit', refined.length > 0],
    ['inlierFraction', inl.fraction >= INLIER_FRACTION_MIN],
    ['rms', inl.rms <= Math.max(RMS_PX, RMS_KM / km)],
    ['inliers', inl.n >= SUPPORT_MIN],
    ['span', inl.spanX >= SPAN_MIN && inl.spanY >= SPAN_MIN],
    ['unique', uniqueRatio >= UNIQUE_MIN],
    ['aspect', Math.abs(sxsy - 1) <= ASPECT_MAX],
    ['bar', Math.abs(barRatio - 1) <= BAR_RATIO_MAX],
    ['antimeridian', lonW >= -180 && lonE <= 180],
    ['pole', latN <= LAT_LIMIT && latS >= -LAT_LIMIT],
  ];
  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  const coarse = basins[0];
  const report: Metrics = {
    guess: guess.from,
    guessLon: round(guess.center[0], 4),
    guessLat: round(guess.center[1], 4),
    uncertaintyPx: round(guess.uncertaintyPx, 1),
    referencePoints: all.n,
    imageFeatures: f.count,
    coarseScore: round(coarse?.score ?? TRUNC),
    coarseSupport: coarse?.support ?? 0,
    coarseSpanX: round(coarse?.spanX ?? 0),
    coarseSpanY: round(coarse?.spanY ?? 0),
    basins: refined.length,
    s: best.s,
    x0: round(best.x0, 4),
    y0: round(best.y0, 4),
    inliers: inl.n,
    inFrame: inl.total,
    inlierFraction: round(inl.fraction),
    rmsPx: round(inl.rms),
    tauAccPx: round(tau),
    spanX: round(inl.spanX),
    spanY: round(inl.spanY),
    uniqueRatio: rival || !refined.length ? round(uniqueRatio) : 'no rival',
    sxsy: round(sxsy, 5),
    barRatio: round(barRatio, 4),
    barPx: guess.barPx,
    kmPerPx: round(km, 4),
    centerLon: round(centerLonLat(best, mid)[0], 4),
    centerLat: round(centerLonLat(best, mid)[1], 4),
    frameW: round(lonW, 4),
    frameE: round(lonE, 4),
    frameN: round(latN, 4),
    frameS: round(latS, 4),
  };
  if (failed.length) throw new TraceRefusal('georef: not placed', { failed: failed.join(','), ...report });
  return { fit: best, report };
}
