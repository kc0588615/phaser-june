// Synthetic IUCN distribution maps for the tracer's tests (plan 2026-12-05-cc-birds-foundations, S2). Generated in
// code at the real template size; no image file is written or committed.
//
// A map is drawn as the real ones are (plan finding 8): an Esri-like basemap (land with relief shading and a
// vegetation tint, sea in four depth bands, mauve borders, labels under the fill), then the legend classes blended
// over it at their own opacity (a hatched class gets stripes), then anything on top (roads, labels over the fill).
// Geometry is in lon/lat and drawn through a known Web Mercator fit, so tests can compare a trace with the truth.
// The generator projects with its own Mercator, not the tracer's (mercator.ts), so a defect there shows in T1.
import { newMask, distanceTransform, dilate, type Mask, type Rgb } from '../../scripts/trace/raster';
import type { Fit } from '../../scripts/trace/mercator';
import { PAGE, FRAME, SWATCH, SCALE_BAR, INSET } from '../../scripts/trace/template';
import type { Sidecar, LegendRow } from '../../scripts/trace/legend';
import { INSET_MERCATOR } from '../../scripts/trace/georef';

export type LonLat = [number, number];
/** A ring in lon/lat; closed implicitly. A shape is a list of rings, filled even-odd. */
export type Ring = LonLat[];
export type Color = [number, number, number];

/** Basemap colours as measured on the five PNGs (finding 8 and the Cassowary's histogram). */
export const COLORS = {
  land: [236, 240, 226] as Color,
  tint: [222, 238, 204] as Color,
  /** Shallow to deep; each band starts at the distance (px) from land beside it. */
  sea: [
    { from: 0, color: [224, 244, 252] as Color },
    { from: 12, color: [204, 238, 252] as Color },
    { from: 40, color: [184, 228, 252] as Color },
    { from: 100, color: [164, 214, 246] as Color },
  ],
  border: [214, 200, 214] as Color,
  ink: [51, 51, 51] as Color,
  halo: [252, 252, 250] as Color,
  hatchStripe: [158, 139, 137] as Color,
  insetBorder: [100, 100, 100] as Color,
  insetFill: [212, 218, 220] as Color,
  insetBox: [230, 40, 40] as Color,
};

export interface SynthClass {
  label: string;
  /** The swatch (body) colour, as the sidecar gives it. */
  color: string;
  /** Opacity of the fill on the map. */
  alpha: number;
  hatched?: boolean;
  /** Draw the edge at partial cover (α × the pixel's area inside), as the page renderer does; the truth stays by centre. */
  antialias?: boolean;
  shape: Ring[];
}

/** An unlisted see-through fill (T5). */
export interface SynthBlob {
  shape: Ring[];
  color: Color;
  alpha: number;
}

/** An opaque line drawn on top, such as a road. */
export interface SynthLine {
  path: LonLat[];
  color: Color;
  width: number;
}

/** Dark text with a white halo, centred on `at`; `over` draws it on top of the fills, otherwise under them. */
export interface SynthLabel {
  at: LonLat;
  chars: number;
  over?: boolean;
}

export interface SynthOptions {
  /** Frame centre, lon/lat. */
  center?: LonLat;
  /** Mercator km per pixel. */
  kmPerPx?: number;
  /** Sub-pixel shift of the fit, px. */
  offset?: [number, number];
  land?: Ring[];
  borders?: LonLat[][];
  classes?: SynthClass[];
  labels?: SynthLabel[];
  blobs?: SynthBlob[];
  lines?: SynthLine[];
  scaleBarKm?: number;
  citation?: string;
}

export interface SynthMap {
  page: Rgb;
  fileName: string;
  sidecar: Sidecar;
  /** Frame pixels (x 0–2048 from the frame's top left). */
  fit: Fit;
  /** Coasts and borders as lon/lat lines, as `ST_Boundary` of Natural Earth's countries gives them. */
  reference: LonLat[][];
  /** Per class, in `classes` order: frame pixels whose centre is inside the class's shape. */
  truth: Mask[];
}

// ── The default scene: an island with a bay, split by a border into two countries ────────────────────────────

export const CENTER: LonLat = [145, -6];

/** An ellipse-like ring; `bay` cuts a notch at that angle (radians, counter-clockwise from east). */
export function blob(center: LonLat, rx: number, ry: number, opts: { bay?: number; wobble?: number; n?: number } = {}): Ring {
  const n = opts.n ?? 360;
  const ring: Ring = [];
  for (let k = 0; k < n; k++) {
    const t = (2 * Math.PI * k) / n;
    let r = 1 + (opts.wobble ?? 0) * Math.sin(5 * t);
    if (opts.bay !== undefined) {
      const d = Math.atan2(Math.sin(t - opts.bay), Math.cos(t - opts.bay));
      r -= 0.35 * Math.exp(-((d / 0.18) ** 2));
    }
    ring.push([center[0] + rx * r * Math.cos(t), center[1] + ry * r * Math.sin(t)]);
  }
  return ring;
}

export const ISLAND: Ring = blob(CENTER, 7, 4, { bay: Math.PI / 2, wobble: 0.04 });

function insideRing(ring: Ring, [x, y]: LonLat): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The two countries' shared border: a wiggly north–south line near 146° E, kept to the island's land. */
function islandBorder(): LonLat[] {
  const path: LonLat[] = [];
  for (let lat = -11; lat <= -1; lat += 0.02) {
    const p: LonLat = [146 + 0.3 * Math.sin(lat * 1.3), lat];
    if (insideRing(ISLAND, p)) path.push(p);
  }
  return path;
}

export const BORDER: LonLat[] = islandBorder();

/** The legend of a Klipspringer-like map plus an Echidna-like hatched class. */
export const OCHRE = '#D48D00';
export const PURPLE = '#8A4566';
export const RED = '#A61919';

export const RESIDENT_SHAPE: Ring[] = [blob([143, -5.8], 2.2, 1.6), blob([143, -5.8], 0.6, 0.45)];

export function defaultClasses(): SynthClass[] {
  return [
    { label: 'Extant (resident)', color: OCHRE, alpha: 0.72, shape: RESIDENT_SHAPE },
    { label: 'Possibly Extant (resident)', color: PURPLE, alpha: 0.68, shape: [blob([148, -5], 1.2, 0.9)] },
    { label: 'Possibly Extinct', color: RED, alpha: 0.5, hatched: true, shape: [blob([149.5, -8], 1, 0.7)] },
  ];
}

export const DEFAULT_LABELS: SynthLabel[] = [
  { at: [143.2, -4.9], chars: 8 },
  { at: [144.15, -7.0], chars: 6, over: true },
  { at: [149, -3], chars: 10 },
];

// ── The generator's own Web Mercator (EPSG:3857, R = 6378137), independent of scripts/trace/mercator.ts ─────

const R = 6378137;
const RAD = Math.PI / 180;

export function merc([lon, lat]: LonLat): [number, number] {
  return [R * lon * RAD, R * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2))];
}

export function unmerc([X, Y]: [number, number]): LonLat {
  return [X / R / RAD, (2 * Math.atan(Math.exp(Y / R)) - Math.PI / 2) / RAD];
}

// ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────

const F = FRAME.size;

export function project(fit: Fit, p: LonLat): [number, number] {
  const [X, Y] = merc(p);
  return [fit.x0 + fit.s * X, fit.y0 - fit.s * Y];
}

function unproject(fit: Fit, x: number, y: number): LonLat {
  return unmerc([(x - fit.x0) / fit.s, (fit.y0 - y) / fit.s]);
}

/** The rings' edges in frame pixels, horizontal ones dropped. */
function shapeEdges(shape: Ring[], fit: Fit): number[][] {
  const edges: number[][] = [];
  for (const ring of shape) {
    const pts = ring.map((p) => project(fit, p));
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (a[1] !== b[1]) edges.push([a[0], a[1], b[0], b[1]]);
    }
  }
  return edges;
}

/** Where the scanline at `yc` crosses the edges, sorted: even-odd spans between pairs. */
function crossings(edges: number[][], yc: number, xs: number[]): number[] {
  xs.length = 0;
  for (const [x1, y1, x2, y2] of edges) {
    if (yc >= Math.min(y1, y2) && yc < Math.max(y1, y2)) xs.push(x1 + ((yc - y1) * (x2 - x1)) / (y2 - y1));
  }
  return xs.sort((p, q) => p - q);
}

/** Pixel centres inside the rings (even-odd), by scanline. */
export function fillShape(shape: Ring[], fit: Fit, size: number = F): Mask {
  const mask = newMask(size, size);
  const edges = shapeEdges(shape, fit);
  const xs: number[] = [];
  for (let j = 0; j < size; j++) {
    crossings(edges, j + 0.5, xs);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const from = Math.max(0, Math.ceil(xs[k] - 0.5));
      const to = Math.min(size - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
      for (let i = from; i <= to; i++) mask.data[j * size + i] = 1;
    }
  }
  return mask;
}

/**
 * Each pixel's area inside the rings (0–1), as an anti-aliasing renderer covers it: exact across x, `sub` scanlines
 * per pixel row (S23: the page's partial-cover edge ring, which `fillShape`'s hard edge never draws).
 */
export function coverShape(shape: Ring[], fit: Fit, size: number = F, sub = 4): Float64Array {
  const cover = new Float64Array(size * size);
  const edges = shapeEdges(shape, fit);
  const xs: number[] = [];
  for (let j = 0; j < size; j++) {
    for (let s = 0; s < sub; s++) {
      crossings(edges, j + (s + 0.5) / sub, xs);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const a = Math.max(0, xs[k]);
        const b = Math.min(size, xs[k + 1]);
        for (let i = Math.floor(a); i < b; i++) cover[j * size + i] += (Math.min(b, i + 1) - Math.max(a, i)) / sub;
      }
    }
  }
  return cover;
}

/** Pixel centres within width/2 of the path. */
function strokePath(path: LonLat[], fit: Fit, width: number): Mask {
  const mask = newMask(F, F);
  const pts = path.map((p) => project(fit, p));
  const h = width / 2;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, ay] = pts[k];
    const [bx, by] = pts[k + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    for (let j = Math.max(0, Math.floor(Math.min(ay, by) - h)); j <= Math.min(F - 1, Math.ceil(Math.max(ay, by) + h)); j++) {
      for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - h)); i <= Math.min(F - 1, Math.ceil(Math.max(ax, bx) + h)); i++) {
        const t = Math.max(0, Math.min(1, ((i + 0.5 - ax) * dx + (j + 0.5 - ay) * dy) / len2));
        const ex = i + 0.5 - (ax + t * dx);
        const ey = j + 0.5 - (ay + t * dy);
        if (ex * ex + ey * ey <= h * h) mask.data[j * F + i] = 1;
      }
    }
  }
  return mask;
}

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Glyph-like ink in a box: per character a 4×7 grid of 2 px cells, with a vertical stem; 2 px between characters. */
function labelInk(chars: number, seed: number): Mask {
  const next = rng(seed);
  const m = newMask(chars * 10, 14);
  for (let c = 0; c < chars; c++) {
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        if (gx !== 0 && next() > 0.4) continue;
        for (let py = 0; py < 2; py++) for (let px = 0; px < 2; px++) m.data[(gy * 2 + py) * m.width + c * 10 + gx * 2 + px] = 1;
      }
    }
  }
  return m;
}

export type Canvas = { width: number; height: number; data: Uint8Array };

export function setPx(c: Canvas, x: number, y: number, [r, g, b]: Color): void {
  const i = (y * c.width + x) * 3;
  c.data[i] = r;
  c.data[i + 1] = g;
  c.data[i + 2] = b;
}

export function blendPx(c: Canvas, x: number, y: number, [r, g, b]: Color, a: number): void {
  const i = (y * c.width + x) * 3;
  c.data[i] = Math.round(a * r + (1 - a) * c.data[i]);
  c.data[i + 1] = Math.round(a * g + (1 - a) * c.data[i + 1]);
  c.data[i + 2] = Math.round(a * b + (1 - a) * c.data[i + 2]);
}

function paintMask(c: Canvas, m: Mask, color: Color, alpha = 1): void {
  for (let y = 0; y < m.height; y++) {
    for (let x = 0; x < m.width; x++) {
      if (m.data[y * m.width + x]) blendPx(c, x, y, color, alpha);
    }
  }
}

/** Ink (with a 2 px halo painted first) at a point, in frame pixels. */
export function drawLabel(c: Canvas, at: [number, number], chars: number, seed: number): void {
  const ink = labelInk(chars, seed);
  const pad = 3;
  const box = newMask(ink.width + 2 * pad, ink.height + 2 * pad);
  for (let y = 0; y < ink.height; y++) for (let x = 0; x < ink.width; x++) box.data[(y + pad) * box.width + x + pad] = ink.data[y * ink.width + x];
  const halo = dilate(box, 2);
  const left = Math.round(at[0] - box.width / 2);
  const top = Math.round(at[1] - box.height / 2);
  for (const [m, color] of [[halo, COLORS.halo], [box, COLORS.ink]] as const) {
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        const fx = left + x;
        const fy = top + y;
        if (m.data[y * m.width + x] && fx >= 0 && fy >= 0 && fx < c.width && fy < c.height) setPx(c, fx, fy, color);
      }
    }
  }
}

function relief(x: number, y: number): number {
  return 5 * Math.sin(x / 41 + 1.3 * Math.sin(y / 97)) * Math.cos(y / 53) + 2 * Math.sin((x + 2 * y) / 19);
}

function tinted(x: number, y: number): boolean {
  return Math.sin(x / 150) * Math.cos(y / 120) + 0.5 * Math.sin((x - y) / 210) > 0.6;
}

function hexColor(hex: string): Color {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawBasemap(c: Canvas, land: Mask): void {
  const { sq } = distanceTransform(land);
  for (let y = 0; y < F; y++) {
    for (let x = 0; x < F; x++) {
      const i = y * F + x;
      if (land.data[i]) {
        const base = tinted(x, y) ? COLORS.tint : COLORS.land;
        const d = relief(x, y);
        setPx(c, x, y, base.map((v) => Math.max(0, Math.min(255, Math.round(v + d)))) as Color);
      } else {
        const dist = Math.sqrt(sq[i]);
        let color = COLORS.sea[0].color;
        for (const band of COLORS.sea) if (dist >= band.from) color = band.color;
        setPx(c, x, y, color);
      }
    }
  }
}

function drawClass(c: Canvas, cls: SynthClass, truth: Mask, fit: Fit): void {
  const body = hexColor(cls.color);
  if (cls.antialias) {
    if (cls.hatched) throw new Error(`${cls.label}: an anti-aliased class can't be hatched`);
    const cover = coverShape(cls.shape, fit);
    for (let i = 0; i < cover.length; i++) if (cover[i] > 0) blendPx(c, i % F, Math.floor(i / F), body, cls.alpha * Math.min(1, cover[i]));
    return;
  }
  for (let y = 0; y < F; y++) {
    for (let x = 0; x < F; x++) {
      if (!truth.data[y * F + x]) continue;
      if (cls.hatched && (((x - y) % 49) + 49) % 49 < 9) setPx(c, x, y, COLORS.hatchStripe);
      else blendPx(c, x, y, body, cls.alpha);
    }
  }
}

// ── Page furniture: swatches, scale bar, inset ─────────────────────────────────────────────────────────────

function drawSwatch(page: Canvas, row: number, color: Color, hatched: boolean): void {
  const top = SWATCH.y0 + row * SWATCH.pitch;
  const bottom = SWATCH.y1 + row * SWATCH.pitch;
  const white: Color = [255, 255, 255];
  for (let y = top; y <= bottom; y++) {
    for (let x = SWATCH.x0; x <= SWATCH.x1; x++) {
      setPx(page, x, y, color);
      if (y === top || y === bottom || x === SWATCH.x0 || x === SWATCH.x1) blendPx(page, x, y, white, 0.5);
      else if (hatched && (((x - y) % 17) + 17) % 17 < 3) blendPx(page, x, y, white, 0.45);
    }
  }
}

function drawScaleBar(page: Canvas, lengthPx: number): void {
  const black: Color = [3, 3, 4];
  const { x, y, thickness, tickTop, tickBottom } = SCALE_BAR;
  const right = x + lengthPx - 1;
  for (let yy = y; yy < y + thickness; yy++) for (let xx = x; xx <= right; xx++) setPx(page, xx, yy, black);
  for (let yy = tickTop; yy <= tickBottom; yy++) {
    for (let k = 0; k < 4; k++) {
      setPx(page, x + k, yy, black);
      setPx(page, right - k, yy, black);
    }
  }
}

/** A lon/lat's page px in the world inset, through the tracer's derived inset constants (georef INSET_MERCATOR). */
function insetPx(p: LonLat): [number, number] {
  const [X, Y] = merc(p);
  const { a, b, c } = INSET_MERCATOR;
  return [INSET.x + a + b * X, INSET.y + c - b * Y];
}

/**
 * The inset: grey, in its dark border, with a 3 px red box around the frame's middle half (as on the real maps, where
 * the box outlines the range and the frame is centred on it), clipped to the interior.
 */
function drawInset(page: Canvas, fit: Fit): void {
  const { x, y, size, border } = INSET;
  for (let yy = y - border; yy < y + size + border; yy++) {
    for (let xx = x - border; xx < x + size + border; xx++) {
      const inside = xx >= x && xx < x + size && yy >= y && yy < y + size;
      setPx(page, xx, yy, inside ? COLORS.insetFill : COLORS.insetBorder);
    }
  }
  const [ax, ay] = insetPx(unproject(fit, F / 4, F / 4)).map(Math.floor);
  const [bx, by] = insetPx(unproject(fit, (3 * F) / 4, (3 * F) / 4)).map((v) => Math.ceil(v) - 1);
  for (let yy = Math.max(ay, y); yy <= Math.min(by, y + size - 1); yy++) {
    for (let xx = Math.max(ax, x); xx <= Math.min(bx, x + size - 1); xx++) {
      if (yy - ay < 3 || by - yy < 3 || xx - ax < 3 || bx - xx < 3) setPx(page, xx, yy, COLORS.insetBox);
    }
  }
}

// ── The map ────────────────────────────────────────────────────────────────────────────────────────────────

export const FILE_NAME = 'distribution-map-T22678111A264122517.png';

/** The frame's fit for these options (centre, scale, offset), as `synthMap` draws it. */
export function fitFor(opts: Pick<SynthOptions, 'center' | 'kmPerPx' | 'offset'> = {}): Fit {
  const s = 1 / ((opts.kmPerPx ?? 1) * 1000);
  const [Xc, Yc] = merc(opts.center ?? CENTER);
  const [ox, oy] = opts.offset ?? [0, 0];
  return { s, x0: F / 2 - s * Xc + ox, y0: F / 2 + s * Yc + oy };
}

/** A frame-pixel rectangle (edges on pixel boundaries, so no partial cover) as a lon/lat ring under `fit`. */
export function pixelRect(fit: Fit, x0: number, y0: number, x1: number, y1: number): Ring {
  return [unproject(fit, x0, y0), unproject(fit, x1, y0), unproject(fit, x1, y1), unproject(fit, x0, y1)];
}

export function synthMap(opts: SynthOptions = {}): SynthMap {
  const fit = fitFor(opts);
  const { s } = fit;

  const landShape = opts.land ?? [ISLAND];
  const borders = opts.borders ?? [BORDER];
  const classes = opts.classes ?? defaultClasses();
  const labels = opts.labels ?? DEFAULT_LABELS;
  const scaleBarKm = opts.scaleBarKm ?? 200;

  const frame: Canvas = { width: F, height: F, data: new Uint8Array(F * F * 3) };
  drawBasemap(frame, fillShape(landShape, fit));
  for (const path of borders) paintMask(frame, strokePath(path, fit, 2), COLORS.border);
  labels.forEach((l, k) => { if (!l.over) drawLabel(frame, project(fit, l.at), l.chars, k + 1); });
  const truth = classes.map((cls) => fillShape(cls.shape, fit));
  classes.forEach((cls, k) => drawClass(frame, cls, truth[k], fit));
  for (const b of opts.blobs ?? []) paintMask(frame, fillShape(b.shape, fit), b.color, b.alpha);
  for (const line of opts.lines ?? []) paintMask(frame, strokePath(line.path, fit, line.width), line.color);
  labels.forEach((l, k) => { if (l.over) drawLabel(frame, project(fit, l.at), l.chars, k + 1); });

  const H = PAGE.heights[0];
  const page: Canvas = { width: PAGE.width, height: H, data: new Uint8Array(PAGE.width * H * 3).fill(255) };
  for (let y = 0; y < F; y++) page.data.set(frame.data.subarray(y * F * 3, (y + 1) * F * 3), ((FRAME.y + y) * PAGE.width + FRAME.x) * 3);
  classes.forEach((cls, k) => drawSwatch(page, k, hexColor(cls.color), cls.hatched ?? false));
  // Esri's bar is EPSG:3857 scale: `scaleBarKm` true at the equator, whatever the frame's latitude (S12a).
  drawScaleBar(page, Math.round(scaleBarKm * 1000 * s));
  drawInset(page, fit);

  const legend: LegendRow[] = classes.map((cls) => (cls.hatched ? { label: cls.label, color: cls.color, hatched: true } : { label: cls.label, color: cls.color }));
  const sidecar: Sidecar = {
    legend,
    citation: opts.citation ?? 'BirdLife International and Handbook of the Birds of the World 2013',
    scaleBarKm,
  };
  const reference = [...landShape.map((ring) => [...ring, ring[0]]), ...borders];
  return { page, fileName: FILE_NAME, sidecar, fit, reference, truth };
}
