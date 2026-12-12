// A BirdLife DataZone map screenshot → its resident range (plan 2026-12-12-cc-birds-listed-ranges, The tool). Pure; the
// CLI (scripts/trace-range.ts) does the I/O. Separate from the Red List reader (classify.ts, georef.ts), which needs an
// Esri page: here the fit comes from city dots read by hand, and the fill from undoing its known blend.
//
// Every pixel coordinate is the full screenshot's (mercator.ts's frame): sidecar points, fit, mask and rings. Only an
// overlay crops, through cropFit. A refusal means this input can't be used, never that the bird has no range.
import { BIRDLIFE_RANGE_LEGEND } from '../../src/clueGame/profiles';
import type { TracedClass } from './index';
import { fromMercator, mercatorToPixel, pixelToMercator, toMercator, type Fit } from './mercator';
import { close, newMask, open, type Mask, type Rgb } from './raster';
import { TraceRefusal, type Metrics } from './refusal';
import { BIRDLIFE_RANGE_CODES } from './traceFile';
import { traceRings } from './vectorize';

// ── The sidecar and the file name ──────────────────────────────────────────────────────────────────────────

/** A city dot read by hand: where it is, and its pixel on the screenshot. */
export interface ControlPoint {
  name: string;
  lon: number;
  lat: number;
  x: number;
  y: number;
}

export interface ScreenshotSidecar {
  /** The assessment the profile cites; a DataZone map prints none. */
  assessmentId: number;
  citation: string;
  points: ControlPoint[];
}

const FILE_NAME = /^datazone-([1-9]\d*)-[a-z0-9-]+\.(?:png|jpg)$/;

/** The SIS id in a screenshot's base name, `datazone-<SIS>-<name>.(png|jpg)`. */
export function parseScreenshotName(file: string): number {
  const m = FILE_NAME.exec(file);
  if (!m) throw new TraceRefusal('file name: expected datazone-<SIS id>-<name>.png or .jpg', { name: file });
  return Number(m[1]);
}

const badSidecar = (what: string, at: string) => new TraceRefusal(`sidecar: ${what}`, { at });

/** An object with exactly these keys, so a typo can't pass as a missing value. */
function exactKeys(json: unknown, keys: string[], at: string): Record<string, unknown> {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) throw badSidecar('not an object', at);
  const o = json as Record<string, unknown>;
  const wrong = [...keys.filter((k) => !(k in o)), ...Object.keys(o).filter((k) => !keys.includes(k))];
  if (wrong.length) throw badSidecar(`missing or unknown key ${wrong.join(', ')}`, at);
  return o;
}

function finite(v: unknown, [min, max]: readonly [number, number], key: string, at: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw badSidecar(`${key} must be a number from ${min} to ${max}`, at);
  return v;
}

function text(v: unknown, key: string, at: string): string {
  if (typeof v !== 'string' || !v.trim()) throw badSidecar(`no ${key}`, at);
  return v.trim();
}

/** Web Mercator's usable latitudes; the antimeridian. */
const LAT_LIMIT = 85;
const LON_LIMIT = 180;

function parsePoint(json: unknown, k: number): ControlPoint {
  const at = `point ${k + 1}`;
  const p = exactKeys(json, ['name', 'lon', 'lat', 'x', 'y'], at);
  return {
    name: text(p.name, 'name', at),
    lon: finite(p.lon, [-LON_LIMIT, LON_LIMIT], 'lon', at),
    lat: finite(p.lat, [-LAT_LIMIT, LAT_LIMIT], 'lat', at),
    x: finite(p.x, [0, IMAGE.width], 'x', at),
    y: finite(p.y, [0, IMAGE.height], 'y', at),
  };
}

export function parseScreenshotSidecar(json: unknown): ScreenshotSidecar {
  const at = 'file';
  const o = exactKeys(json, ['assessmentId', 'citation', 'points'], at);
  const assessmentId = finite(o.assessmentId, [1, Number.MAX_SAFE_INTEGER], 'assessmentId', at);
  if (!Number.isInteger(assessmentId)) throw badSidecar('assessmentId must be an integer', at);
  const citation = text(o.citation, 'citation', at);
  if (/accessed/i.test(citation)) throw badSidecar('the access date goes in citations.json, not in the citation', at);
  if (!Array.isArray(o.points)) throw badSidecar('points must be a list', at);
  const points = o.points.map(parsePoint);
  const twice = points.find((p, k) => points.findIndex((q) => q.name === p.name) !== k);
  if (twice) throw badSidecar('duplicate point', twice.name);
  return { assessmentId, citation, points };
}

// ── The page's layout ──────────────────────────────────────────────────────────────────────────────────────

/** x, y, width, height in image pixels. */
export type Box = readonly [number, number, number, number];

// One browser window, measured on the owner's six screenshots. Another window refuses, and needs its own numbers.
const IMAGE = { width: 2560, height: 1440 };
export const MAP_AREA: Box = [0, 182, 2538, 1258];
/** Legend, MINIMISE, zoom, download and share, attribution: opaque, over the map. */
const PANELS: readonly Box[] = [
  [1989, 981, 525, 358], [2361, 206, 153, 36], [2478, 776, 36, 72], [2264, 1352, 250, 41], [2232, 1411, 306, 29],
];
/** Inside the legend's Resident swatch, 2 px clear of its edge: a JPEG's blur or a 1 px shift can't move the median. */
const SWATCH: { box: Box; color: readonly number[]; max: number } = { box: [2010, 1179, 12, 10], color: [43, 134, 37], max: 12 };

const inBox = ([bx, by, w, h]: Box, x: number, y: number): boolean => x >= bx && y >= by && x < bx + w && y < by + h;
/** Whether the pixel shows the map. */
const onMap = (x: number, y: number): boolean => inBox(MAP_AREA, x, y) && !PANELS.some((panel) => inBox(panel, x, y));

function checkLayout(page: Rgb): void {
  if (page.width !== IMAGE.width || page.height !== IMAGE.height) {
    throw new TraceRefusal('unknown layout: image size', { got: `${page.width}x${page.height}`, expected: `${IMAGE.width}x${IMAGE.height}` });
  }
  const [bx, by, w, h] = SWATCH.box;
  const median = SWATCH.color.map((_, c) => {
    const values: number[] = [];
    for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++) values.push(page.data[(y * page.width + x) * 3 + c]);
    return values.sort((a, b) => a - b)[values.length >> 1];
  });
  if (median.some((v, c) => Math.abs(v - SWATCH.color[c]) > SWATCH.max)) {
    throw new TraceRefusal('unknown layout: no Resident swatch', { got: median.join(','), expected: SWATCH.color.join(',') });
  }
}

// ── The fit ────────────────────────────────────────────────────────────────────────────────────────────────

const POINTS_MIN = 8;
/** The points must span this share of the map area, both ways. */
const SPAN_MIN = 0.5;
/** A point further off than this, in degrees of longitude or latitude, was misread or has the wrong coordinates. */
const RESIDUAL_MAX_DEG = 0.5;

/** The pixel read minus the fitted one, and the same in degrees (dy down, dlat up). */
export interface Residual {
  name: string;
  dx: number;
  dy: number;
  dlon: number;
  dlat: number;
}

const missDeg = (r: Residual): number => Math.max(Math.abs(r.dlon), Math.abs(r.dlat));
const mean = (values: number[]): number => values.reduce((sum, v) => sum + v, 0) / values.length;
const span = (values: number[]): number => Math.max(...values) - Math.min(...values);

/** Least squares for one scale and an offset (north-up Web Mercator). Refuses points that can't place the map. */
export function fitPoints(points: ControlPoint[]): { fit: Fit; residuals: Residual[] } {
  if (points.length < POINTS_MIN) throw new TraceRefusal('too few control points', { points: points.length, min: POINTS_MIN });
  const share = { x: span(points.map((p) => p.x)) / MAP_AREA[2], y: span(points.map((p) => p.y)) / MAP_AREA[3] };
  if (share.x < SPAN_MIN || share.y < SPAN_MIN) {
    throw new TraceRefusal('control points span too little of the map', { x: share.x.toFixed(2), y: share.y.toFixed(2), min: SPAN_MIN });
  }
  const q = points.map((p) => {
    const [X, Y] = toMercator(p.lon, p.lat);
    return { x: p.x, y: p.y, X, Y };
  });
  const [mx, my, mX, mY] = (['x', 'y', 'X', 'Y'] as const).map((k) => mean(q.map((p) => p[k])));
  const s = q.reduce((sum, p) => sum + (p.X - mX) * (p.x - mx) - (p.Y - mY) * (p.y - my), 0)
    / q.reduce((sum, p) => sum + (p.X - mX) ** 2 + (p.Y - mY) ** 2, 0);
  const fit: Fit = { s, x0: mx - s * mX, y0: my + s * mY };
  const residuals = points.map(({ name, lon, lat, x, y }, k): Residual => {
    const [fx, fy] = mercatorToPixel(fit, q[k].X, q[k].Y);
    const [readLon, readLat] = fromMercator(...pixelToMercator(fit, x, y));
    return { name, dx: x - fx, dy: y - fy, dlon: readLon - lon, dlat: readLat - lat };
  });
  const worst = residuals.reduce((a, b) => (missDeg(b) > missDeg(a) ? b : a));
  // Negated, so points that fix no scale (NaN) refuse too.
  if (!(missDeg(worst) <= RESIDUAL_MAX_DEG)) {
    throw new TraceRefusal('control point off the fit', {
      point: worst.name, dlon: worst.dlon.toFixed(3), dlat: worst.dlat.toFixed(3), dx: worst.dx.toFixed(1), dy: worst.dy.toFixed(1), maxDeg: RESIDUAL_MAX_DEG,
    });
  }
  return { fit, residuals };
}

const round = (v: number, digits: number): number => Number(v.toFixed(digits));

/**
 * The run's numbers for its report: each point's miss, so a one-sided offset shows, and how far the fill runs past
 * the points' box (px), where the fit is extrapolated. Information; fitPoints and residentMask do the refusing.
 */
export function screenshotReport(mask: Mask, points: ControlPoint[], fit: Fit, residuals: Residual[]): Metrics {
  const [bx, by, w, h] = MAP_AREA;
  const [, centreLat] = fromMercator(...pixelToMercator(fit, bx + w / 2, by + h / 2));
  const miss = residuals.map((r) => Math.hypot(r.dx, r.dy));
  const fill = { x0: mask.width, y0: mask.height, x1: 0, y1: 0 };
  let pixels = 0;
  mask.data.forEach((v, i) => {
    if (!v) return;
    const x = i % mask.width;
    const y = Math.floor(i / mask.width);
    pixels++;
    fill.x0 = Math.min(fill.x0, x);
    fill.y0 = Math.min(fill.y0, y);
    fill.x1 = Math.max(fill.x1, x + 1);
    fill.y1 = Math.max(fill.y1, y + 1);
  });
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const past = { W: Math.min(...xs) - fill.x0, E: fill.x1 - Math.max(...xs), N: Math.min(...ys) - fill.y0, S: fill.y1 - Math.max(...ys) };
  const report: Metrics = {
    s: fit.s,
    x0: fit.x0,
    y0: fit.y0,
    // Ground km at the map's centre, as georef.ts's.
    kmPerPx: round(Math.cos((centreLat * Math.PI) / 180) / (fit.s * 1000), 4),
    points: points.length,
    rmsPx: round(Math.sqrt(mean(miss.map((d) => d * d))), 3),
    maxPx: round(Math.max(...miss), 3),
    maxDeg: round(Math.max(...residuals.map(missDeg)), 4),
  };
  residuals.forEach((r, k) => {
    report[`point${k + 1}`] = `${r.name} ${points[k].x},${points[k].y} dx ${r.dx.toFixed(2)} dy ${r.dy.toFixed(2)} px, dlon ${r.dlon.toFixed(3)} dlat ${r.dlat.toFixed(3)} deg`;
  });
  report.fillPixels = pixels;
  report.fillPastPointsPx = Object.entries(past).map(([side, px]) => `${side} ${Math.max(0, Math.round(px))}`).join(', ');
  return report;
}

/** The same fit in the pixels of a crop whose top left corner is (x, y). */
export function cropFit(fit: Fit, x: number, y: number): Fit {
  return { s: fit.s, x0: fit.x0 - x, y0: fit.y0 - y };
}

// ── The fill ───────────────────────────────────────────────────────────────────────────────────────────────

// The resident fill is this colour at α 0.5, drawn over the basemap and its labels. So 2P − S gives back the basemap
// colour under fill, and an impossible one off it: forest, park green, water and Extinct pink all fail.
const FILL: readonly number[] = [51, 160, 44];
const UNDER_SLACK = 8;
const GREEN_MIN = 30;

function isFill(r: number, g: number, b: number): boolean {
  const legal = (p: number, s: number) => 2 * p - s >= -UNDER_SLACK && 2 * p - s <= 255 + UNDER_SLACK;
  return g - r >= GREEN_MIN && g - b >= GREEN_MIN && legal(r, FILL[0]) && legal(g, FILL[1]) && legal(b, FILL[2]);
}

/** Closes gaps a pale road leaves. */
const CLOSE_R = 2;
/**
 * Opens away Possibly extant hatching: stripes up to 4 px across, at any slant (a radius of 2 keeps diagonal ones).
 * What's left holds this disc (21 px, a 5 px square without its corners), so there are no specks to drop.
 */
const OPEN_R = 2.5;
/** raster.ts's erode takes outside the image as mask, so a stripe at the image's edge would survive: work inside a zero border. */
const PAD = CLOSE_R + 1;

/** The resident fill, cleaned. Refuses an unknown page, no fill, and fill that may go on under a panel or past the map. */
export function residentMask(page: Rgb): Mask {
  checkLayout(page);
  const { width, height, data } = page;
  const raw = newMask(width + 2 * PAD, height + 2 * PAD);
  const padded = (x: number, y: number) => (y + PAD) * raw.width + x + PAD;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      if (isFill(data[i], data[i + 1], data[i + 2]) && onMap(x, y)) raw.data[padded(x, y)] = 1;
    }
  }
  const clean = open(close(raw, CLOSE_R), OPEN_R);
  // onMap again: closing can reach into a panel's corner.
  const mask = newMask(width, height);
  const touching: string[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!clean.data[padded(x, y)] || !onMap(x, y)) continue;
      mask.data[y * width + x] = 1;
      if (!onMap(x - 1, y) || !onMap(x + 1, y) || !onMap(x, y - 1) || !onMap(x, y + 1)) touching.push(`${x},${y}`);
    }
  }
  if (!mask.data.includes(1)) throw new TraceRefusal('no fill on the map');
  if (touching.length) throw new TraceRefusal('fill touches the map edge or a panel', { pixels: touching.length, first: touching[0] });
  return mask;
}

/** The mask's rings in EPSG:3857, as the one class a DataZone map gives. Refuses past the antimeridian, which PostGIS would wrap. */
export function traceResident(mask: Mask, fit: Fit): TracedClass {
  const rings = traceRings(mask).map((ring) => ring.map(([x, y]) => pixelToMercator(fit, x, y)));
  for (const [X, Y] of rings.flat()) {
    const [lon, lat] = fromMercator(X, Y);
    if (Math.abs(lon) > LON_LIMIT || Math.abs(lat) > LAT_LIMIT) {
      throw new TraceRefusal('fill past ±180° or ±85°', { lon: lon.toFixed(2), lat: lat.toFixed(2) });
    }
  }
  return { legend: BIRDLIFE_RANGE_LEGEND, codes: BIRDLIFE_RANGE_CODES, rings };
}
