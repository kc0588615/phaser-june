// A synthetic BirdLife DataZone map screenshot for datazone.test.ts (plan 2026-12-12-cc-birds-listed-ranges, S1).
// Generated in code at the real window's size; no image file is written or committed.
//
// Drawn as the page is: an OSM-like basemap with its labels, then the range classes blended over everything at α 0.5,
// then the page's own panels on top, opaque. Geometry goes through a known Web Mercator fit and the generator's own
// Mercator (synthetic.ts). The layout is written out here, not imported, so a wrong constant in the module shows.
import type { Mask, Rgb } from '../../scripts/trace/raster';
import type { Fit } from '../../scripts/trace/mercator';
import { blendPx, coverShape, drawLabel, fillShape, merc, pixelRect, rng, setPx, type Color, type LonLat, type Ring } from './synthetic';

export const WIDTH = 2560;
export const HEIGHT = 1440;
/** x, y, width, height. */
export type Box = [number, number, number, number];
/** The map under the browser bar, left of the scroll bar. */
export const MAP: Box = [0, 182, 2538, 1258];
export const PANELS: Record<string, Box> = {
  legend: [1989, 981, 525, 358],
  minimise: [2361, 206, 153, 36],
  zoom: [2478, 776, 36, 72],
  download: [2264, 1352, 250, 41],
  attribution: [2232, 1411, 306, 29],
};

export const RESIDENT: Color = [51, 160, 44];
export const EXTINCT: Color = [251, 154, 153];
const ALPHA = 0.5;
/** The legend's Resident swatch: its body colour and box as on the page. */
export const SWATCH: { color: Color; box: Box } = { color: [43, 134, 37], box: [2008, 1177, 16, 14] };

/** OSM Carto's basemap colours. */
export const OSM = {
  land: [242, 239, 233] as Color,
  water: [170, 211, 223] as Color,
  forest: [173, 209, 158] as Color,
  scrub: [200, 215, 171] as Color,
  grass: [205, 235, 176] as Color,
  park: [200, 250, 204] as Color,
  border: [141, 97, 139] as Color,
  motorway: [232, 146, 162] as Color,
};

export interface DzOptions {
  center?: LonLat;
  /** Basemap patches and lines (as thin shapes), bottom first. */
  terrain?: { shape: Ring[]; color: Color }[];
  /** Labels under the fill, centred on image px. */
  labels?: { at: [number, number]; chars: number }[];
  resident?: Ring[];
  extinct?: Ring[];
  /** Draws the Extinct class under the Resident one. */
  extinctFirst?: boolean;
  /** Image px of the Possibly extant hatching: the resident colour's stripes. */
  hatch?: (x: number, y: number) => boolean;
  /** Uniform noise per channel, ± this. */
  noise?: number;
  swatch?: { color?: Color; dx?: number; dy?: number };
}

const CENTER: LonLat = [-100, 41];
/** Mercator km per px: a fractional zoom. The map then runs about 25–54° N. */
const KM_PER_PX = 3.0137;

/** Image px ↔ EPSG:3857, the map's centre a fraction of a pixel off the grid. */
export function dzFit(center: LonLat = CENTER): Fit {
  const s = 1 / (KM_PER_PX * 1000);
  const [X, Y] = merc(center);
  return { s, x0: 1269.37 - s * X, y0: 811.21 + s * Y };
}

/** A box in image px as a lon/lat ring. */
export function pxBox(fit: Fit, [x, y, w, h]: Box): Ring {
  return pixelRect(fit, x, y, x + w, y + h);
}

/** Pixels whose centre is inside the shape. The shared helper draws squares: the rows past the image are cut off. */
function truthOf(shape: Ring[], fit: Fit): Mask {
  return { width: WIDTH, height: HEIGHT, data: fillShape(shape, fit, WIDTH).data.slice(0, WIDTH * HEIGHT) };
}

function fillBox(page: Rgb, [x, y, w, h]: Box, color: Color): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setPx(page, i, j, color);
}

/** Blends a shape over the page at `alpha` × each pixel's cover, as the browser anti-aliases it. */
function blendShape(page: Rgb, shape: Ring[], fit: Fit, color: Color, alpha: number): void {
  const cover = coverShape(shape, fit, WIDTH);
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    if (cover[i] > 0) blendPx(page, i % WIDTH, Math.floor(i / WIDTH), color, alpha * Math.min(1, cover[i]));
  }
}

/** What fill over land looks like: painted on the page's furniture, which must never become range. */
const FILL_ON_LAND = OSM.land.map((v, c) => Math.round((v + RESIDENT[c]) / 2)) as Color;

/** The browser's bar and scroll bar and the page's panels, each with a fill-coloured patch in its top left corner. */
function drawFurniture(page: Rgb, swatch: DzOptions['swatch']): void {
  const boxes: Box[] = [[0, 0, WIDTH, MAP[1]], [MAP[2], MAP[1], WIDTH - MAP[2], MAP[3]], ...Object.values(PANELS)];
  for (const box of boxes) {
    fillBox(page, box, [255, 255, 255]);
    const [x, y, w, h] = box;
    fillBox(page, [x, y, Math.min(24, w), Math.min(24, h)], FILL_ON_LAND);
  }
  const { color = SWATCH.color, dx = 0, dy = 0 } = swatch ?? {};
  const [x, y, w, h] = SWATCH.box;
  fillBox(page, [x + dx, y + dy, w, h], color);
}

export interface DzPage {
  page: Rgb;
  fit: Fit;
  /** Image pixels whose centre is inside the resident shape. */
  truth: Mask;
}

export function dzPage(opts: DzOptions = {}): DzPage {
  const fit = dzFit(opts.center);
  const page: Rgb = { width: WIDTH, height: HEIGHT, data: new Uint8Array(WIDTH * HEIGHT * 3) };
  fillBox(page, [0, 0, WIDTH, HEIGHT], OSM.land);
  for (const t of opts.terrain ?? []) blendShape(page, t.shape, fit, t.color, 1);
  (opts.labels ?? []).forEach((l, k) => drawLabel(page, l.at, l.chars, k + 1));
  const classes: [Ring[], Color][] = [[opts.resident ?? [], RESIDENT], [opts.extinct ?? [], EXTINCT]];
  for (const [shape, color] of opts.extinctFirst ? classes.reverse() : classes) blendShape(page, shape, fit, color, ALPHA);
  if (opts.hatch) {
    for (let y = MAP[1]; y < HEIGHT; y++) for (let x = 0; x < MAP[2]; x++) if (opts.hatch(x, y)) blendPx(page, x, y, RESIDENT, ALPHA);
  }
  drawFurniture(page, opts.swatch);
  if (opts.noise) {
    const next = rng(7);
    const span = 2 * opts.noise + 1;
    for (let i = 0; i < page.data.length; i++) {
      page.data[i] = Math.max(0, Math.min(255, page.data[i] + Math.floor(next() * span) - opts.noise));
    }
  }
  return { page, fit, truth: truthOf(opts.resident ?? [], fit) };
}
