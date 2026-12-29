// The small map that shows a region question: the regions' shapes and which part of the world to show.
// Coordinates are lon/lat degrees with y flipped, as in worldMap.ts, but x runs past 180 where Russia does.
import shapes from './regionShapes.json';

/** [x1, y1, x2, y2] */
export type Box = readonly [number, number, number, number];
/** `d`: SVG path data. `at`: a point well inside the land, for ✓ and ✗. */
export interface RegionShape { box: Box; at: readonly [number, number]; d: string }
/** The generated file (scripts/clue-world-map.ts). */
export interface RegionShapes { regions: Record<string, RegionShape>; greenland: string }

const { regions, greenland } = shapes as unknown as RegionShapes;

/** Region key -> its shape. Micronesia and Polynesia have none: their islands are too small to draw. */
export const REGION_SHAPES: Readonly<Record<string, RegionShape>> = regions;
/** Plain land: the question says "the USA and Canada", so Greenland is in no region here. */
export const GREENLAND = greenland;
/** The Galápagos are about 2 px wide on the map: a ring here marks them. */
export const GALAPAGOS = [-90.6, 0.4] as const;

/** The largest box that still reads on a phone, in degrees. */
const MOST_WIDE = 125, MOST_HIGH = 105;
/** The view: this much larger than its box, this wide at least, this shape. */
const ROOM = 1.1, LEAST_WIDE = 40, ASPECT = 4 / 3;

const around = (a: Box, b: Box): Box => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];

/** The map of the `shown` region (one with a shape): with it, every region of `answered` (in question order) that still
 *  reads; the others are `left` for captions. `compact`: the smallest panel, where only the shown region fits. */
export function regionsInView(shown: string, answered: readonly string[], compact: boolean): { regions: string[]; left: string[]; box: Box } {
  const view = { regions: [shown], left: [] as string[], box: REGION_SHAPES[shown].box };
  for (const region of answered) {
    if (region === shown) continue;
    const shape = compact ? undefined : REGION_SHAPES[region];
    const box = shape && around(view.box, shape.box);
    if (box && box[2] - box[0] <= MOST_WIDE && box[3] - box[1] <= MOST_HIGH) {
      view.regions.push(region);
      view.box = box;
    } else view.left.push(region);
  }
  return view;
}

/** The 4:3 viewBox [x, y, width, height] that shows `box` with some room around it. `corner`: the parts of the view's
 *  width and height, from its top left, that something covers: the box then goes beside it or under it, whichever shows it larger. */
export function viewOf([x1, y1, x2, y2]: Box, corner: readonly [number, number] = [0, 0]): [number, number, number, number] {
  const views = [[corner[0], 0], [0, corner[1]]].map(([left, top]) => {
    const width = Math.max((x2 - x1) * ROOM / (1 - left), (y2 - y1) * ROOM * ASPECT / (1 - top), LEAST_WIDE);
    const height = width / ASPECT;
    return [(x1 + x2 - width * (1 + left)) / 2, (y1 + y2 - height * (1 + top)) / 2, width, height] as [number, number, number, number];
  });
  return views[0][2] <= views[1][2] ? views[0] : views[1];
}
