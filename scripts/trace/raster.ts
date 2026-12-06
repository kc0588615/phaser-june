// Raster primitives for the tracer: binary masks, the exact Euclidean distance transform, disc morphology,
// components and holes, and the multi-source BFS. Pure; no I/O.
//
// Connectivity is fixed tracer-wide: a mask's pixels join 4-connected, background joins 8-connected. That's the
// pair the ring tracer (vectorize.ts) draws, so diagonal pixels are separate parts and a pocket open at a corner
// isn't a hole.

/** RGB, 3 bytes per pixel, row-major. */
export interface Rgb {
  width: number;
  height: number;
  data: Uint8Array;
}

/** 0/1 per pixel, row-major. */
export interface Mask {
  width: number;
  height: number;
  data: Uint8Array;
}

export function newMask(width: number, height: number): Mask {
  return { width, height, data: new Uint8Array(width * height) };
}

/** 1D squared distance transform (Felzenszwalb & Huttenlocher) over finite samples, with the argmin. */
function dt1d(f: Float64Array, n: number, out: Float64Array, arg: Int32Array, v: Int32Array, z: Float64Array): void {
  let k = -1;
  for (let q = 0; q < n; q++) {
    if (f[q] === Infinity) continue;
    if (k < 0) {
      k = 0;
      v[0] = q;
      z[0] = -Infinity;
      z[1] = Infinity;
      continue;
    }
    // z[0] is -Infinity, so k never drops below 0.
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  if (k < 0) {
    out.fill(Infinity, 0, n);
    arg.fill(-1, 0, n);
    return;
  }
  let j = 0;
  for (let q = 0; q < n; q++) {
    while (z[j + 1] < q) j++;
    const d = q - v[j];
    out[q] = d * d + f[v[j]];
    arg[q] = v[j];
  }
}

/**
 * Exact squared Euclidean distance from every pixel to the nearest feature pixel (value 1), and that pixel's
 * index. Infinity and -1 where the mask has no feature.
 */
export function distanceTransform(features: Mask): { sq: Float64Array; nearest: Int32Array } {
  const { width: w, height: h, data } = features;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const out = new Float64Array(n);
  const arg = new Int32Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const colSq = new Float64Array(w * h);
  const colArg = new Int32Array(w * h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = data[y * w + x] ? 0 : Infinity;
    dt1d(f, h, out, arg, v, z);
    for (let y = 0; y < h; y++) {
      colSq[y * w + x] = out[y];
      colArg[y * w + x] = arg[y];
    }
  }
  const sq = new Float64Array(w * h);
  const nearest = new Int32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) f[x] = colSq[row + x];
    dt1d(f, w, out, arg, v, z);
    for (let x = 0; x < w; x++) {
      sq[row + x] = out[x];
      nearest[row + x] = arg[x] < 0 ? -1 : colArg[row + arg[x]] * w + arg[x];
    }
  }
  return { sq, nearest };
}

function invert(mask: Mask): Mask {
  const out = newMask(mask.width, mask.height);
  for (let i = 0; i < mask.data.length; i++) out.data[i] = mask.data[i] ? 0 : 1;
  return out;
}

/** Dilation by the disc dx² + dy² ≤ r². */
export function dilate(mask: Mask, r: number): Mask {
  const { sq } = distanceTransform(mask);
  const out = newMask(mask.width, mask.height);
  const r2 = r * r;
  for (let i = 0; i < sq.length; i++) out.data[i] = sq[i] <= r2 ? 1 : 0;
  return out;
}

/** Erosion by the disc dx² + dy² ≤ r². Outside the image counts as mask, so a range running to the edge keeps it. */
export function erode(mask: Mask, r: number): Mask {
  const { sq } = distanceTransform(invert(mask));
  const out = newMask(mask.width, mask.height);
  const r2 = r * r;
  for (let i = 0; i < sq.length; i++) out.data[i] = mask.data[i] && sq[i] > r2 ? 1 : 0;
  return out;
}

export function close(mask: Mask, r: number): Mask {
  return erode(dilate(mask, r), r);
}

export function open(mask: Mask, r: number): Mask {
  return dilate(erode(mask, r), r);
}

/** Connected components of the mask (4-connected): label per pixel (-1 off the mask) and size per label. */
export function components(mask: Mask, connectivity: 4 | 8 = 4): { labels: Int32Array; sizes: number[] } {
  const { width: w, height: h, data } = mask;
  const labels = new Int32Array(w * h).fill(-1);
  const sizes: number[] = [];
  const stack = new Int32Array(w * h);
  for (let start = 0; start < data.length; start++) {
    if (!data[start] || labels[start] >= 0) continue;
    const label = sizes.length;
    let top = 0;
    let size = 0;
    stack[top++] = start;
    labels[start] = label;
    while (top > 0) {
      const p = stack[--top];
      size++;
      const x = p % w;
      const y = (p - x) / w;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if ((dx === 0 && dy === 0) || (connectivity === 4 && dx !== 0 && dy !== 0)) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const q = ny * w + nx;
          if (data[q] && labels[q] < 0) {
            labels[q] = label;
            stack[top++] = q;
          }
        }
      }
    }
    sizes.push(size);
  }
  return { labels, sizes };
}

/** Drops mask components (4-connected) under `minSize` pixels. */
export function removeSmallComponents(mask: Mask, minSize: number): Mask {
  const { labels, sizes } = components(mask, 4);
  const out = newMask(mask.width, mask.height);
  for (let i = 0; i < labels.length; i++) out.data[i] = labels[i] >= 0 && sizes[labels[i]] >= minSize ? 1 : 0;
  return out;
}

/** Fills holes under `minSize` pixels: background components (8-connected) that don't touch the image edge. */
export function fillSmallHoles(mask: Mask, minSize: number): Mask {
  const { width: w, height: h } = mask;
  const { labels, sizes } = components(invert(mask), 8);
  const open = new Set<number>();
  for (let x = 0; x < w; x++) {
    open.add(labels[x]);
    open.add(labels[(h - 1) * w + x]);
  }
  for (let y = 0; y < h; y++) {
    open.add(labels[y * w]);
    open.add(labels[y * w + w - 1]);
  }
  const out = newMask(w, h);
  for (let i = 0; i < labels.length; i++) {
    const l = labels[i];
    out.data[i] = mask.data[i] || (!open.has(l) && sizes[l] < minSize) ? 1 : 0;
  }
  return out;
}

/**
 * Multi-source BFS (4-neighbour steps): every pixel labelled -1 (unobserved) takes the label of its nearest
 * observed pixel (label ≥ 0). Throws if nothing is observed.
 */
export function nearestLabel(labels: Int32Array, width: number, height: number): Int32Array {
  const out = Int32Array.from(labels);
  const queue = new Int32Array(labels.length);
  let head = 0;
  let tail = 0;
  for (let i = 0; i < labels.length; i++) if (labels[i] >= 0) queue[tail++] = i;
  if (tail === 0 && labels.length > 0) throw new Error('nearestLabel: no observed pixel');
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const label = out[p];
    for (let k = 0; k < 4; k++) {
      let q: number;
      if (k === 0) q = x > 0 ? p - 1 : -1;
      else if (k === 1) q = x < width - 1 ? p + 1 : -1;
      else if (k === 2) q = p - width;
      else q = p + width < width * height ? p + width : -1;
      if (q >= 0 && out[q] < 0) {
        out[q] = label;
        queue[tail++] = q;
      }
    }
  }
  return out;
}
