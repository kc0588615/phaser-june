// The IUCN Red List distribution-map PNG's fixed layout, measured on five maps (plan finding 8).
// Anything else is refused as "unknown layout": the tracer never guesses where the map is on the page.
import type { Rgb } from './raster';
import { TraceRefusal } from './refusal';

export const PAGE = { width: 2208, height: 3360 } as const;
/** The map frame: x 80–2127, y 208–2255. */
export const FRAME = { x: 80, y: 208, size: 2048 } as const;
/** Legend swatches: x 84–126; the first row is y 2447–2477, each further row 56 px lower. */
export const SWATCH = { x0: 84, x1: 126, y0: 2447, y1: 2477, pitch: 56 } as const;
/** The scale bar's left end, in the frame's lower left: its 4 px bar starts at x 202, y 2130; end ticks span y 2115–2150. */
export const SCALE_BAR = { x: 202, y: 2130, thickness: 4, tickTop: 2115, tickBottom: 2150 } as const;
/** The world inset's grey interior, x 1528–2119, y 2678–3269, inside a 4 px dark border. It holds the red box. */
export const INSET = { x: 1528, y: 2678, size: 592, border: 4 } as const;

// The page outside the frame is pure white; the frame's own edge rows and columns are mostly not (the basemap).
// A shifted frame puts white on an inside edge or basemap on an outside one.
const OUTSIDE_WHITE_MIN = 0.99;
const INSIDE_WHITE_MAX = 0.5;

function whiteShare(page: Rgb, x: number, y: number, dx: number, dy: number, n: number): number {
  let white = 0;
  for (let k = 0; k < n; k++) {
    const i = ((y + k * dy) * page.width + (x + k * dx)) * 3;
    if (page.data[i] === 255 && page.data[i + 1] === 255 && page.data[i + 2] === 255) white++;
  }
  return white / n;
}

export function checkTemplate(page: Rgb): void {
  if (page.width !== PAGE.width || page.height !== PAGE.height || page.data.length !== page.width * page.height * 3) {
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
