// The legend stage (plan Goal 2, Sidecar and pipeline step 1; D13): the sidecar the agent writes by looking at the
// PNG, the map's file name, the swatch column, and the IUCN label vocabulary with the kept rule. Pure; no I/O.
import type { Rgb } from './raster';
import { PAGE, SWATCH } from './template';
import { TraceRefusal } from './refusal';
import { deltaE, isHex, parseHex, toHex, type Rgb3 } from './color';

export interface LegendRow {
  label: string;
  /** The swatch's body colour, #RRGGBB. */
  color: string;
  hatched?: boolean;
}

export interface Sidecar {
  legend: LegendRow[];
  citation: string;
  scaleBarKm: number;
}

/** IUCN codes of a legend class; null where the label doesn't fix one. */
export interface IucnCodes {
  presence: number | null;
  origin: number | null;
  seasonal: number | null;
}

/** Each label exactly as the maps print it. A label not here refuses: add it with its codes first. */
export const VOCABULARY: Readonly<Record<string, IucnCodes>> = {
  'Extant (resident)': { presence: 1, origin: 1, seasonal: 1 },
  'Probably Extant (resident)': { presence: 2, origin: 1, seasonal: 1 },
  'Extant & Reintroduced (resident)': { presence: 1, origin: 2, seasonal: 1 },
  'Possibly Extant (resident)': { presence: 3, origin: null, seasonal: null },
  'Possibly Extinct': { presence: 4, origin: null, seasonal: null },
  Extinct: { presence: 5, origin: null, seasonal: null },
  'Presence Uncertain': { presence: 6, origin: null, seasonal: null },
  'Extant (breeding)': { presence: null, origin: null, seasonal: 2 },
  'Extant (non-breeding)': { presence: null, origin: null, seasonal: 3 },
  'Extant (passage)': { presence: null, origin: null, seasonal: 4 },
  'Extant & Introduced (resident)': { presence: null, origin: 3, seasonal: null },
};

/** Resident and native: presence 1–2, origin 1–2, seasonal 1 (the views' presence 1–2). */
export function isKept({ presence, origin, seasonal }: IucnCodes): boolean {
  return (presence === 1 || presence === 2) && (origin === 1 || origin === 2) && seasonal === 1;
}

// ── Sidecar ────────────────────────────────────────────────────────────────────────────────────────────────

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function unknownKeys(o: Record<string, unknown>, allowed: string[]): string[] {
  return Object.keys(o).filter((k) => !allowed.includes(k));
}

/** Validates a parsed sidecar. Unknown keys refuse too, so a typo can't silently drop a flag. */
export function parseSidecar(json: unknown): Sidecar {
  const bad = (what: string, metrics = {}) => new TraceRefusal(`sidecar: ${what}`, metrics);
  if (!isObject(json)) throw bad('not an object');
  const extra = unknownKeys(json, ['legend', 'citation', 'scaleBarKm']);
  if (extra.length) throw bad('unknown key', { keys: extra.join(',') });
  const { legend, citation, scaleBarKm } = json;
  if (typeof citation !== 'string' || !citation.trim()) throw bad('no citation');
  if (typeof scaleBarKm !== 'number' || !Number.isFinite(scaleBarKm) || scaleBarKm <= 0) throw bad('scaleBarKm must be a number > 0');
  if (!Array.isArray(legend) || legend.length === 0) throw bad('empty legend');
  const rows = legend.map((row, k): LegendRow => {
    if (!isObject(row)) throw bad('legend row not an object', { row: k + 1 });
    const rowExtra = unknownKeys(row, ['label', 'color', 'hatched']);
    if (rowExtra.length) throw bad('unknown legend key', { row: k + 1, keys: rowExtra.join(',') });
    const { label, color, hatched } = row;
    if (typeof label !== 'string' || !label.trim()) throw bad('legend row without a label', { row: k + 1 });
    if (!isHex(color)) throw bad('legend colour must be #RRGGBB', { row: k + 1 });
    if (hatched !== undefined && typeof hatched !== 'boolean') throw bad('hatched must be true or false', { row: k + 1 });
    return hatched ? { label, color, hatched } : { label, color };
  });
  return { legend: rows, citation: citation.trim(), scaleBarKm };
}

// ── File name ──────────────────────────────────────────────────────────────────────────────────────────────

export interface MapId {
  idNo: number;
  assessmentId: number;
  redlistUrl: string;
}

const FILE_NAME = /^distribution-map-T(\d+)A(\d+)\.png$/;

/** The Red List download's own name (a base name, not a path) gives the ids; the sidecar doesn't repeat them. */
export function parseMapFileName(name: string): MapId {
  const m = FILE_NAME.exec(name);
  if (!m) throw new TraceRefusal('file name: expected distribution-map-T<id>A<assessment>.png', { name });
  const idNo = Number(m[1]);
  const assessmentId = Number(m[2]);
  return { idNo, assessmentId, redlistUrl: `https://www.iucnredlist.org/species/${idNo}/${assessmentId}` };
}

// ── Swatches ───────────────────────────────────────────────────────────────────────────────────────────────

export interface Swatch {
  color: Rgb3;
  hex: string;
  hatched: boolean;
}

/** Read inside the swatch's anti-aliased edge. */
const INSET_PX = 3;
/** A row is a swatch when this share of its interior isn't near-white, and empty at or under EMPTY_MAX. */
const FILLED_MIN = 0.9;
const EMPTY_MAX = 0.01;
const NEAR_WHITE = 245;
/** The body is the modal colour, averaged with the pixels within BODY_DE of it. */
const BODY_DE = 6;
/** Hatched: at least HATCH_SHARE of the interior is more than HATCH_DE from the body (stripes). */
const HATCH_DE = 15;
const HATCH_SHARE = 0.08;

function swatchPixels(page: Rgb, row: number): Rgb3[] {
  const top = SWATCH.y0 + row * SWATCH.pitch + INSET_PX;
  const bottom = SWATCH.y1 + row * SWATCH.pitch - INSET_PX;
  const pixels: Rgb3[] = [];
  for (let y = top; y <= bottom; y++) {
    for (let x = SWATCH.x0 + INSET_PX; x <= SWATCH.x1 - INSET_PX; x++) {
      const i = (y * page.width + x) * 3;
      pixels.push([page.data[i], page.data[i + 1], page.data[i + 2]]);
    }
  }
  return pixels;
}

function readSwatch(pixels: Rgb3[]): Swatch {
  const counts = new Map<number, number>();
  let mode = 0;
  for (const [r, g, b] of pixels) {
    const key = (r << 16) | (g << 8) | b;
    const n = (counts.get(key) ?? 0) + 1;
    counts.set(key, n);
    if (n > (counts.get(mode) ?? 0)) mode = key;
  }
  const modal: Rgb3 = [(mode >> 16) & 255, (mode >> 8) & 255, mode & 255];
  const sum = [0, 0, 0];
  let n = 0;
  for (const p of pixels) {
    if (deltaE(p, modal) > BODY_DE) continue;
    sum[0] += p[0];
    sum[1] += p[1];
    sum[2] += p[2];
    n++;
  }
  const color = sum.map((v) => Math.round(v / n)) as Rgb3;
  const off = pixels.filter((p) => deltaE(p, color) > HATCH_DE).length;
  return { color, hex: toHex(color), hatched: off / pixels.length >= HATCH_SHARE };
}

/** The legend's swatch column, top down, to the first empty row. A partly filled row refuses as an unknown layout. */
export function readSwatches(page: Rgb): Swatch[] {
  const swatches: Swatch[] = [];
  for (let row = 0; SWATCH.y1 + row * SWATCH.pitch < PAGE.height; row++) {
    const pixels = swatchPixels(page, row);
    const filled = pixels.filter((p) => Math.min(...p) < NEAR_WHITE).length / pixels.length;
    if (filled <= EMPTY_MAX) return swatches;
    if (filled < FILLED_MIN) throw new TraceRefusal('unknown layout: swatch row', { row: row + 1, filled: filled.toFixed(3) });
    swatches.push(readSwatch(pixels));
  }
  return swatches;
}

// ── The legend check ───────────────────────────────────────────────────────────────────────────────────────

export interface LegendClass {
  label: string;
  /** The swatch's measured body colour: S_k in the classifier's blend model. */
  color: Rgb3;
  hatched: boolean;
  codes: IucnCodes;
  kept: boolean;
}

/** Each swatch's body colour must be within this ΔE (CIE76) of its row's `color`. */
export const SWATCH_DE_MAX = 12;

/** Pipeline step 1: checks the sidecar's rows against the vocabulary and the page's swatches, row by row. */
export function checkLegend(page: Rgb, sidecar: Sidecar): LegendClass[] {
  const rows = sidecar.legend.map((row, k) => {
    const codes = VOCABULARY[row.label];
    if (!codes) throw new TraceRefusal('legend: unknown label', { row: k + 1, label: row.label });
    return { row, codes, kept: isKept(codes) };
  });
  if (!rows.some((r) => r.kept)) throw new TraceRefusal('legend: no kept class', { rows: rows.length });
  const hatchedKept = rows.find((r) => r.kept && r.row.hatched);
  if (hatchedKept) throw new TraceRefusal('legend: kept class hatched', { label: hatchedKept.row.label });

  const swatches = readSwatches(page);
  if (swatches.length !== rows.length) throw new TraceRefusal('legend: swatch count', { swatches: swatches.length, sidecar: rows.length });
  return rows.map(({ row, codes, kept }, k) => {
    const swatch = swatches[k];
    const de = deltaE(swatch.color, parseHex(row.color));
    if (de > SWATCH_DE_MAX) {
      throw new TraceRefusal('legend: colour', { row: k + 1, label: row.label, swatch: swatch.hex, sidecar: row.color, deltaE: de.toFixed(1) });
    }
    const hatched = row.hatched ?? false;
    if (swatch.hatched !== hatched) {
      throw new TraceRefusal('legend: hatched flag', { row: k + 1, label: row.label, swatch: swatch.hatched, sidecar: hatched });
    }
    return { label: row.label, color: swatch.color, hatched, codes, kept };
  });
}
