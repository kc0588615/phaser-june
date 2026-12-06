// The IUCN Red List distribution-map PNG's fixed layout, measured on five maps (plan finding 8).
// Anything else is refused as "unknown layout": the tracer never guesses where the map is on the page.
// A citation that wraps to two lines makes the page 48 px taller and moves only the world inset down by as much
// (plan 2026-12-06-cc-birds-north-america, F1: three of its eight maps); everything above the citation stays put.
import type { Rgb } from './raster';
import { TraceRefusal } from './refusal';

/** The page's width and its measured heights: the first with a one-line citation, the second with two. */
export const PAGE = { width: 2208, heights: [3360, 3408] } as const;
/** The map frame: x 80–2127, y 208–2255. */
export const FRAME = { x: 80, y: 208, size: 2048 } as const;
/** Legend swatches: x 84–126; the first row is y 2447–2477, each further row 56 px lower. */
export const SWATCH = { x0: 84, x1: 126, y0: 2447, y1: 2477, pitch: 56 } as const;
/** The scale bar's left end, in the frame's lower left: its 4 px bar starts at x 202, y 2130; end ticks span y 2115–2150. */
export const SCALE_BAR = { x: 202, y: 2130, thickness: 4, tickTop: 2115, tickBottom: 2150 } as const;
/** The scale bar's label ("200 km") above the bar: measured on all five maps, y 2056–2085, x to 340 at most. */
export const SCALE_TEXT = { top: 2056, bottom: 2085, right: 340 } as const;
/** On a 3360 page, the world inset's grey interior, x 1528–2119, y 2678–3269, inside a 4 px dark border. It holds the red box. */
export const INSET = { x: 1528, y: 2678, size: 592, border: 4 } as const;

// The page outside the frame is pure white; the frame's own edge rows and columns are mostly not (the basemap).
// A shifted frame puts white on an inside edge or basemap on an outside one.
const OUTSIDE_WHITE_MIN = 0.99;
const INSIDE_WHITE_MAX = 0.5;
/** The inset's border is (80, 80, 80) on every measured map and its interior about 220: dark is any channel's max under this. */
const INSET_BORDER_DARK_MAX = 120;
/** The share of the inset's top border rows that must be dark (measured 1.00 on all 14 maps, 0.00 48 rows off). */
const INSET_BORDER_DARK_MIN = 0.5;

function whiteShare(page: Rgb, x: number, y: number, dx: number, dy: number, n: number): number {
  let white = 0;
  for (let k = 0; k < n; k++) {
    const i = ((y + k * dy) * page.width + (x + k * dx)) * 3;
    if (page.data[i] === 255 && page.data[i + 1] === 255 && page.data[i + 2] === 255) white++;
  }
  return white / n;
}

const knownHeight = (height: number) => (PAGE.heights as readonly number[]).includes(height);

/** The world inset on a page of this height: INSET moved down with the page. A height PAGE doesn't list refuses. */
export function insetOf(page: { height: number }): { x: number; y: number; size: number; border: number } {
  if (!knownHeight(page.height)) throw new TraceRefusal('unknown layout: page size', { height: page.height });
  return { ...INSET, y: INSET.y + page.height - PAGE.heights[0] };
}

function darkShare(page: Rgb, x: number, y: number, n: number): number {
  let dark = 0;
  for (let k = 0; k < n; k++) {
    const i = (y * page.width + x + k) * 3;
    if (Math.max(page.data[i], page.data[i + 1], page.data[i + 2]) < INSET_BORDER_DARK_MAX) dark++;
  }
  return dark / n;
}

export function checkTemplate(page: Rgb): void {
  if (page.width !== PAGE.width || !knownHeight(page.height) || page.data.length !== page.width * page.height * 3) {
    throw new TraceRefusal('unknown layout: page size', { width: page.width, height: page.height });
  }
  const { x, y, size } = FRAME;
  const last = size - 1;
  const edges = [
    { edge: 'left', inside: whiteShare(page, x, y, 0, 1, size), outside: whiteShare(page, x - 1, y, 0, 1, size) },
    { edge: 'right', inside: whiteShare(page, x + last, y, 0, 1, size), outside: whiteShare(page, x + size, y, 0, 1, size) },
    { edge: 'top', inside: whiteShare(page, x, y, 1, 0, size), outside: whiteShare(page, x, y - 1, 1, 0, size) },
    { edge: 'bottom', inside: whiteShare(page, x, y + last, 1, 0, size), outside: whiteShare(page, x, y + size, 1, 0, size) },
  ];
  for (const e of edges) {
    if (e.inside > INSIDE_WHITE_MAX || e.outside < OUTSIDE_WHITE_MIN) {
      throw new TraceRefusal(`unknown layout: frame ${e.edge} edge`, {
        insideWhite: e.inside.toFixed(3),
        outsideWhite: e.outside.toFixed(3),
      });
    }
  }
  // The inset's top border rows, where this height puts them: a page tall for another reason refuses here.
  const inset = insetOf(page);
  for (let y = inset.y - inset.border; y < inset.y; y++) {
    const dark = darkShare(page, inset.x, y, inset.size);
    if (dark < INSET_BORDER_DARK_MIN) throw new TraceRefusal('unknown layout: inset border', { y, dark: dark.toFixed(3) });
  }
}

export function cropFrame(page: Rgb): Rgb {
  const { x, y, size } = FRAME;
  const data = new Uint8Array(size * size * 3);
  for (let row = 0; row < size; row++) {
    const from = ((y + row) * page.width + x) * 3;
    data.set(page.data.subarray(from, from + size * 3), row * size * 3);
  }
  return { width: size, height: size, data };
}

/** A box in frame pixels, inclusive. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Dark enough to be the scale bar's black (3, 3, 4 on every map). */
const BAR_DARK_MAX = 60;

/** The scale bar's length in frame pixels: its dark run from its fixed left end along its middle row. None refuses. */
export function scaleBarLength(frame: Rgb): number {
  const y = SCALE_BAR.y + 1 - FRAME.y;
  const dark = (x: number) => {
    const i = (y * frame.width + x) * 3;
    return Math.max(frame.data[i], frame.data[i + 1], frame.data[i + 2]) < BAR_DARK_MAX;
  };
  const x0 = SCALE_BAR.x - FRAME.x;
  if (!dark(x0)) throw new TraceRefusal('unknown layout: no scale bar');
  let x = x0;
  while (x + 1 < frame.width && dark(x + 1)) x++;
  return x - x0 + 1;
}

/** The scale bar and its label in frame pixels, with a 6 px margin. */
export function scaleBarBox(frame: Rgb): Box {
  const x0 = SCALE_BAR.x - FRAME.x;
  const m = 6;
  return {
    x0: x0 - m,
    y0: SCALE_TEXT.top - FRAME.y - m,
    x1: Math.max(x0 + scaleBarLength(frame) - 1, SCALE_TEXT.right - FRAME.x) + m,
    y1: SCALE_BAR.tickBottom - FRAME.y + m,
  };
}

/** The inset's red box (R > 200, G < 100, B < 100; it outlines the range's extent): its bounds in page px, or null. */
export function insetBox(page: Rgb): Box | null {
  const { x, y, size } = insetOf(page);
  let box: Box | null = null;
  for (let yy = y; yy < y + size; yy++) {
    for (let xx = x; xx < x + size; xx++) {
      const i = (yy * page.width + xx) * 3;
      if (page.data[i] <= 200 || page.data[i + 1] >= 100 || page.data[i + 2] >= 100) continue;
      if (!box) box = { x0: xx, y0: yy, x1: xx, y1: yy };
      else {
        box.x0 = Math.min(box.x0, xx);
        box.x1 = Math.max(box.x1, xx);
        box.y0 = Math.min(box.y0, yy);
        box.y1 = Math.max(box.y1, yy);
      }
    }
  }
  return box;
}
