// Crack-boundary ring tracing: the pixel-edge boundary of a mask, as closed rings on pixel corners (integer
// coordinates, y down). The boundary is the mask's 50 % coverage line, exact to the pixel. Pure; no I/O.
//
// Orientation: with y up (as on the map, after the fit's flip), exteriors run counter-clockwise and holes clockwise,
// so signedArea() sums to the pixel count. Mask pixels join 4-connected (raster.ts): at a saddle corner the trace
// turns toward its own pixel, and any ring that still meets itself at a corner is split there, so every ring is
// simple and rings touch only at corners (valid OGC polygons once ST_BuildArea nests them).
import type { Mask } from './raster';

export type Point = [number, number];
/** Closed (first point = last point). */
export type Ring = Point[];

// Directions on screen: east, south, west, north. A left turn on screen is d + 3.
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

export function traceRings(mask: Mask): Ring[] {
  const { width: w, height: h, data } = mask;
  const vw = w + 1;
  const outgoing = new Uint8Array(vw * (h + 1));
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : data[y * w + x]);
  // Each boundary edge runs with its pixel on the visual left.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!data[y * w + x]) continue;
      if (!at(x, y - 1)) outgoing[y * vw + x + 1] |= 1 << 2; // top: (x+1,y) → west
      if (!at(x, y + 1)) outgoing[(y + 1) * vw + x] |= 1 << 0; // bottom: (x,y+1) → east
      if (!at(x - 1, y)) outgoing[y * vw + x] |= 1 << 1; // left: (x,y) → south
      if (!at(x + 1, y)) outgoing[(y + 1) * vw + x + 1] |= 1 << 3; // right: (x+1,y+1) → north
    }
  }
  const used = new Uint8Array(outgoing.length);
  const rings: Ring[] = [];
  for (let start = 0; start < outgoing.length; start++) {
    for (let d0 = 0; d0 < 4; d0++) {
      if (!(outgoing[start] & (1 << d0)) || used[start] & (1 << d0)) continue;
      const path: number[] = [];
      let v = start;
      let d = d0;
      while (!(used[v] & (1 << d))) {
        used[v] |= 1 << d;
        path.push(v);
        v += DX[d] + DY[d] * vw;
        const bits = outgoing[v];
        // Two ways out only at a saddle corner: turn left, toward this ring's own pixel.
        d = bits & (bits - 1) ? (d + 3) % 4 : 31 - Math.clz32(bits);
        if (!(bits & (1 << d))) throw new Error(`traceRings: broken boundary at vertex ${v}`);
      }
      for (const loop of splitAtRepeats(path)) rings.push(toRing(loop, vw));
    }
  }
  return rings;
}

/** Splits a closed vertex path that meets itself into simple loops. */
function splitAtRepeats(path: number[]): number[][] {
  const loops: number[][] = [];
  const stack: number[] = [];
  const pos = new Map<number, number>();
  for (const v of [...path, path[0]]) {
    const p = pos.get(v);
    if (p === undefined) {
      pos.set(v, stack.length);
      stack.push(v);
      continue;
    }
    const loop = stack.slice(p);
    for (const u of loop.slice(1)) pos.delete(u);
    stack.length = p + 1;
    loops.push(loop);
  }
  return loops;
}

/** Vertex ids → closed ring of corners, collinear points dropped. */
function toRing(loop: number[], vw: number): Ring {
  const pts: Point[] = loop.map(v => [v % vw, Math.floor(v / vw)]);
  const n = pts.length;
  const ring: Ring = [];
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i + n - 1) % n];
    const [x, y] = pts[i];
    const [nx, ny] = pts[(i + 1) % n];
    const straight = (px === x && x === nx) || (py === y && y === ny);
    if (!straight) ring.push([x, y]);
  }
  ring.push([ring[0][0], ring[0][1]]);
  return ring;
}

/** Signed area with y up: exteriors positive, holes negative. */
export function signedArea(ring: Ring): number {
  let twice = 0;
  for (let i = 0; i < ring.length - 1; i++) twice += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return -twice / 2;
}
