// The classifier (plan Goal 2, pipeline steps 2–4; D7, D13): which frame pixels belong to which legend class.
// A class pixel is the class's fill blended over an unknown basemap colour, P = a·S + (1 − a)·B. The basemap palette
// is learned from this map, every fill's opacity α is estimated against it, and a pixel joins a class when it's at
// least 50 % that fill (some a ∈ [α/2, α] unblends it into the palette). Then the unknown-colour check. Pure; no I/O.
//
// The blend maths runs per distinct colour, not per pixel; the area rule (AREA_R), the hidden-patch fill and the
// cleanup and the interior rule (two claims, S6b) are the spatial parts.
import { newMask, dilate, close, open, components, removeSmallComponents, fillSmallHoles, nearestLabel, type Mask, type Rgb } from './raster';
import { rgbToLab, toHex, type Rgb3 } from './color';
import { scaleBarBox, type Box } from './template';
import { TraceRefusal, type Metrics } from './refusal';
import type { IucnCodes, LegendClass } from './legend';

/** Fill-like: saturated and off the water hues. The basemap has almost none (finding 8), so no palette holds one. */
const FILL_S_MIN = 0.3;
const WATER_HUE_MIN = 185;
const WATER_HUE_MAX = 215;
/** Palette bins: 8 levels wide (32 per channel), kept at a count ≥ BIN_MIN, then dilated by one bin. */
const BIN_SHIFT = 3;
const BINS = 32;
const BIN_MIN = 20;
/** α search: the grid, and the window below a candidate edge whose level it must hold half of. */
const ALPHA_MIN = 0.3;
const ALPHA_MAX = 0.95;
const ALPHA_STEP = 0.005;
const EDGE_WINDOW = 0.1;
const PLATEAU = 0.99;
/** The membership search's largest step. */
const MEMBER_STEP = 0.01;
/** Only pixels that could be at least this much fill vote for α. */
const ALPHA_VOTE_MIN = 0.3;
/** A class whose α edge explains fewer pixels than this isn't on the map; a kept one refuses. */
const PEAK_MIN = 100;
/** An unblend may overshoot [0, 255] by this much (8-bit rounding of P, amplified by 1/(1 − a)). */
const UNBLEND_SLACK = 1.5;
/** The membership search moves the unblend by at most this many levels per step. */
const STEP_LEVELS = 3;
/**
 * An unsaturated colour can be a faint fill or the basemap's own line work (mauve borders and coloured text are
 * "faint purple over land"). Such a pixel counts as a fill only inside an area: an opening at this radius drops
 * lines and text. Saturated (fill-like) pixels are decided by colour alone.
 */
const AREA_R = 2;
/** On-top ink (labels, the scale bar): dark and grey, dilated over its halo. */
const INK_L_MAX = 35;
const INK_CHROMA_MAX = 15;
const INK_HALO = 4;
const FRAME_MARGIN = 3;
/** A hidden patch is filled by each class's closing at this radius: wider than any label, so an edge runs on straight. */
const FILL_R = 24;
/** Cleanup: closing bridges on-top border lines; specks and pinholes go. */
const CLOSE_R = 2;
const SPECK = 12;
/** Unknown colours: an opening drops roads and other thin lines; a part this big refuses. */
const OPEN_R = 2;
const UNKNOWN_MIN = 400;

export interface ClassMask {
  label: string;
  codes: IucnCodes;
  kept: boolean;
  hatched: boolean;
  /** The fill's opacity on this map; null when the class isn't on it. */
  alpha: number | null;
  /** The α vote's plateau level: pixels that unblend into the basemap around α. */
  peak: number;
  /** Pixels in the cleaned mask. */
  pixels: number;
  mask: Mask;
}

export interface Classification {
  /** In legend order. */
  classes: ClassMask[];
  /** Observed pixels that are fill-like but in no class: the unknown-colour check's input. */
  unexplained: Mask;
  report: Metrics;
}

// ── Colours ────────────────────────────────────────────────────────────────────────────────────────────────

interface ColourTable {
  /** Distinct colours, 3 bytes each. */
  rgb: Uint8Array;
  /** Pixels per colour. */
  count: Uint32Array;
  /** Colour index per pixel. */
  ofPixel: Int32Array;
  n: number;
}

function colourTable(frame: Rgb): ColourTable {
  const lut = new Int32Array(1 << 24).fill(-1);
  const pixels = frame.width * frame.height;
  const ofPixel = new Int32Array(pixels);
  const rgb: number[] = [];
  const count: number[] = [];
  const d = frame.data;
  for (let i = 0; i < pixels; i++) {
    const key = (d[i * 3] << 16) | (d[i * 3 + 1] << 8) | d[i * 3 + 2];
    let c = lut[key];
    if (c < 0) {
      c = lut[key] = count.length;
      count.push(0);
      rgb.push(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]);
    }
    count[c]++;
    ofPixel[i] = c;
  }
  return { rgb: Uint8Array.from(rgb), count: Uint32Array.from(count), ofPixel, n: count.length };
}

function colourAt(t: ColourTable, c: number): Rgb3 {
  return [t.rgb[c * 3], t.rgb[c * 3 + 1], t.rgb[c * 3 + 2]];
}

/** 1 for each colour where `f` holds. */
function perColourFlags(t: ColourTable, f: (c: number) => boolean): Uint8Array {
  const flags = new Uint8Array(t.n);
  for (let c = 0; c < t.n; c++) flags[c] = f(c) ? 1 : 0;
  return flags;
}

function fillLike([r, g, b]: Rgb3): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0 || (max - min) / max < FILL_S_MIN) return false;
  const c = max - min;
  let hue = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  hue = (hue * 60 + 360) % 360;
  return hue < WATER_HUE_MIN || hue > WATER_HUE_MAX;
}

function onTopInk(p: Rgb3): boolean {
  const [l, a, b] = rgbToLab(p);
  return l < INK_L_MAX && Math.hypot(a, b) < INK_CHROMA_MAX;
}

// ── The blend model ────────────────────────────────────────────────────────────────────────────────────────

/** The gamut bound: the largest a for which (P − a·S)/(1 − a) stays inside [0, 255]³. */
function aMax(p: Rgb3, s: Rgb3): number {
  let a = 1;
  for (let ch = 0; ch < 3; ch++) {
    if (s[ch] > 0) a = Math.min(a, p[ch] / s[ch]);
    if (s[ch] < 255) a = Math.min(a, (255 - p[ch]) / (255 - s[ch]));
  }
  return a;
}

/** The basemap colour under P if P is S at opacity a, clamped; null when out of gamut beyond rounding. */
function unblend(p: Rgb3, s: Rgb3, a: number, out: Rgb3): Rgb3 | null {
  for (let ch = 0; ch < 3; ch++) {
    const v = (p[ch] - a * s[ch]) / (1 - a);
    if (v < -UNBLEND_SLACK || v > 255 + UNBLEND_SLACK) return null;
    out[ch] = Math.min(255, Math.max(0, v));
  }
  return out;
}

/** A set of colour bins with each bin's mean colour, for residuals. */
class Palette {
  readonly has = new Uint8Array(BINS ** 3);
  readonly mean = new Float32Array(BINS ** 3 * 3);
  size = 0;

  static bin(p: Rgb3): number {
    return ((p[0] >> BIN_SHIFT) * BINS + (p[1] >> BIN_SHIFT)) * BINS + (p[2] >> BIN_SHIFT);
  }

  /** Bins of the colours, each weighted by its pixel count `weight`, kept at ≥ BIN_MIN px, dilated by one bin. */
  static learn(t: ColourTable, weight: ArrayLike<number>): Palette {
    const n = new Float64Array(BINS ** 3);
    const sum = new Float64Array(BINS ** 3 * 3);
    for (let c = 0; c < t.n; c++) {
      if (!weight[c]) continue;
      const p = colourAt(t, c);
      const b = Palette.bin(p);
      n[b] += weight[c];
      for (let ch = 0; ch < 3; ch++) sum[b * 3 + ch] += p[ch] * weight[c];
    }
    const pal = new Palette();
    const best = new Float64Array(BINS ** 3);
    for (let b = 0; b < n.length; b++) {
      if (n[b] < BIN_MIN) continue;
      const bx = Math.floor(b / (BINS * BINS));
      const by = Math.floor(b / BINS) % BINS;
      const bz = b % BINS;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const x = bx + dx;
            const y = by + dy;
            const z = bz + dz;
            if (x < 0 || y < 0 || z < 0 || x >= BINS || y >= BINS || z >= BINS) continue;
            const q = (x * BINS + y) * BINS + z;
            // A kept bin keeps its own mean; a dilated one takes its fullest kept neighbour's.
            const weight = q === b ? Infinity : n[b];
            if (weight <= best[q]) continue;
            best[q] = weight;
            pal.has[q] = 1;
            for (let ch = 0; ch < 3; ch++) pal.mean[q * 3 + ch] = sum[b * 3 + ch] / n[b];
          }
        }
      }
    }
    for (const v of pal.has) pal.size += v;
    return pal;
  }

  contains(p: Rgb3): boolean {
    return this.has[Palette.bin(p)] === 1;
  }

  /** Distance to the bin's mean colour; Infinity when the bin isn't in the palette. */
  residual(p: Rgb3): number {
    const b = Palette.bin(p);
    if (!this.has[b]) return Infinity;
    return Math.hypot(p[0] - this.mean[b * 3], p[1] - this.mean[b * 3 + 1], p[2] - this.mean[b * 3 + 2]);
  }
}

/**
 * The smallest residual over a ∈ [lo, hi] of P unblended from S into the palette; Infinity if none lands in it.
 * The step keeps the unblend within STEP_LEVELS levels per step, so a nearly opaque fill isn't stepped over.
 */
function bestUnblend(p: Rgb3, s: Rgb3, lo: number, hi: number, pal: Palette, out: Rgb3): number {
  const top = Math.min(hi, aMax(p, s) + 0.02);
  if (top < lo) return Infinity;
  const d = Math.max(Math.abs(p[0] - s[0]), Math.abs(p[1] - s[1]), Math.abs(p[2] - s[2]), 1);
  let best = Infinity;
  for (let a = lo; ; ) {
    const u = unblend(p, s, a, out);
    if (u) best = Math.min(best, pal.residual(u));
    if (a >= top) break;
    a = Math.min(top, a + Math.min(MEMBER_STEP, Math.max(1e-4, (STEP_LEVELS * (1 - a) ** 2) / d)));
  }
  return best;
}

/**
 * Pipeline step 2: α_k and its plateau's pixel count. `votes` is each colour's voting pixels: those that could be
 * ≥ ALPHA_VOTE_MIN fill, in areas (see `inAreas`). V(α) counts the votes that unblend into Π₀ at α.
 *
 * A fill's pixels stop unblending into the basemap just above their true α (the unblend overshoots past it), so V
 * falls there; below it, V also gathers faint line work (borders, coloured text: "faint purple over land"), which can
 * put V's maximum at α = 0.30 on a map whose class is small (the Klipspringer's purple), so the argmax won't do.
 * The edge is the highest α where V is still ≥ half its level (its maximum over the EDGE_WINDOW below); α_k is the
 * top of the plateau under it, the highest α there with V ≥ PLATEAU × level. Measured against α taken directly from
 * pixel pairs across the fill's edge: within 0.02 on the real maps, and on the synthetic ones.
 */
function estimateAlpha(t: ColourTable, s: Rgb3, pal0: Palette, votes: Uint32Array): { alpha: number; peak: number } {
  const voters: number[] = [];
  for (let c = 0; c < t.n; c++) if (votes[c]) voters.push(c);
  const out: Rgb3 = [0, 0, 0];
  const steps = Math.round((ALPHA_MAX - ALPHA_MIN) / ALPHA_STEP);
  const v = new Float64Array(steps + 1);
  for (let i = 0; i <= steps; i++) {
    const a = ALPHA_MIN + i * ALPHA_STEP;
    for (const c of voters) {
      const u = unblend(colourAt(t, c), s, a, out);
      if (u && pal0.contains(u)) v[i] += votes[c];
    }
  }
  const window = Math.round(EDGE_WINDOW / ALPHA_STEP);
  const alphaAt = (i: number) => Math.round((ALPHA_MIN + i * ALPHA_STEP) * 1000) / 1000;
  for (let edge = steps; edge >= 0; edge--) {
    let level = 0;
    for (let j = Math.max(0, edge - window); j <= edge; j++) level = Math.max(level, v[j]);
    if (v[edge] < PEAK_MIN || v[edge] < level / 2) continue;
    // The edge is where V falls; α is the top of the plateau below it.
    for (let i = edge; i >= edge - window; i--) if (v[i] >= PLATEAU * level) return { alpha: alphaAt(i), peak: level };
  }
  return { alpha: ALPHA_MIN, peak: Math.max(...v) };
}

// ── Masks ──────────────────────────────────────────────────────────────────────────────────────────────────

/** Runs `fn` on the mask's bounding box padded by `pad`, and pastes the result back (morphology at a fraction of the cost). */
function inBox(mask: Mask, pad: number, fn: (m: Mask) => Mask): Mask {
  const { width: w, height: h } = mask;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask.data[y * w + x]) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  if (x1 < 0) return mask;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad);
  y1 = Math.min(h - 1, y1 + pad);
  const cw = x1 - x0 + 1;
  const crop = newMask(cw, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) crop.data.set(mask.data.subarray(y * w + x0, y * w + x1 + 1), (y - y0) * cw);
  const done = fn(crop);
  const out = newMask(w, h);
  for (let y = y0; y <= y1; y++) out.data.set(done.data.subarray((y - y0) * cw, (y - y0 + 1) * cw), y * w + x0);
  return out;
}

function count(m: Mask): number {
  let n = 0;
  for (const v of m.data) n += v;
  return n;
}

function fillBox(m: Mask, b: Box): void {
  for (let y = Math.max(0, b.y0); y <= Math.min(m.height - 1, b.y1); y++) {
    for (let x = Math.max(0, b.x0); x <= Math.min(m.width - 1, b.x1); x++) m.data[y * m.width + x] = 1;
  }
}

/** Hidden patches: on-top ink dilated over its halo, and the scale bar with its label. */
function hiddenPatches(frame: Rgb, t: ColourTable, ink: Uint8Array): Mask {
  const m = newMask(frame.width, frame.height);
  for (let i = 0; i < m.data.length; i++) m.data[i] = ink[t.ofPixel[i]];
  const out = dilate(m, INK_HALO);
  fillBox(out, scaleBarBox(frame));
  return out;
}

function frameMargin(width: number, height: number): Mask {
  const m = newMask(width, height);
  const w = width - 1;
  const h = height - 1;
  const e = FRAME_MARGIN - 1;
  for (const b of [{ x0: 0, y0: 0, x1: w, y1: e }, { x0: 0, y0: h - e, x1: w, y1: h }, { x0: 0, y0: 0, x1: e, y1: h }, { x0: w - e, y0: 0, x1: w, y1: h }]) {
    fillBox(m, b);
  }
  return m;
}

/**
 * Labels for unobserved pixels (-1). Each hidden patch is filled where exactly one class's closing (radius FILL_R,
 * over the observed pixels around it) covers it, so a range edge under a label continues on its course; everything
 * still open (two claims or none, and the frame margin) takes its nearest decided pixel's label.
 */
function fillHidden(labels: Int32Array, patches: Mask): Int32Array {
  const { width: w, height: h } = patches;
  const { labels: part, sizes } = components(patches, 8);
  const box = sizes.map(() => ({ x0: w, y0: h, x1: -1, y1: -1 }));
  for (let i = 0; i < part.length; i++) {
    const b = box[part[i]];
    if (!b) continue;
    const x = i % w;
    const y = (i - x) / w;
    b.x0 = Math.min(b.x0, x);
    b.x1 = Math.max(b.x1, x);
    b.y0 = Math.min(b.y0, y);
    b.y1 = Math.max(b.y1, y);
  }
  const out = Int32Array.from(labels);
  box.forEach((b, p) => {
    const x0 = Math.max(0, b.x0 - FILL_R);
    const y0 = Math.max(0, b.y0 - FILL_R);
    const cw = Math.min(w - 1, b.x1 + FILL_R) - x0 + 1;
    const ch = Math.min(h - 1, b.y1 + FILL_R) - y0 + 1;
    const present = new Set<number>();
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) present.add(labels[(y0 + y) * w + x0 + x]);
    present.delete(-1);
    const claims = new Int32Array(cw * ch).fill(-1);
    for (const k of present) {
      const observed = newMask(cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) observed.data[y * cw + x] = labels[(y0 + y) * w + x0 + x] === k ? 1 : 0;
      const closed = close(observed, FILL_R);
      for (let j = 0; j < claims.length; j++) {
        if (!closed.data[j]) continue;
        claims[j] = claims[j] === -1 ? k : -2;
      }
    }
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = (y0 + y) * w + x0 + x;
        if (part[i] === p && labels[i] < 0 && claims[y * cw + x] >= 0) out[i] = claims[y * cw + x];
      }
    }
  });
  return nearestLabel(out, w, h);
}

/**
 * Pixels whose colour is flagged, where a colour that isn't fill-like counts only inside an area (AREA_R opening).
 * Returns the mask and the per-colour pixel count within it.
 */
function inAreas(t: ColourTable, flagged: Uint8Array, fill: Uint8Array, w: number, h: number): { mask: Mask; perColour: Uint32Array } {
  const mask = newMask(w, h);
  const faint = newMask(w, h);
  for (let i = 0; i < mask.data.length; i++) {
    const c = t.ofPixel[i];
    if (!flagged[c]) continue;
    if (fill[c]) mask.data[i] = 1;
    else faint.data[i] = 1;
  }
  const areas = inBox(faint, AREA_R + 2, (m) => open(m, AREA_R));
  const perColour = new Uint32Array(t.n);
  for (let i = 0; i < mask.data.length; i++) {
    mask.data[i] |= areas.data[i];
    if (mask.data[i]) perColour[t.ofPixel[i]]++;
  }
  return { mask, perColour };
}

/**
 * Each class's interior: member pixels that unblend into the palette at the class's own α (full cover), in an area
 * (AREA_R opening). The 50 % window lets a darker fill explain a paler fill of its hue as partial cover (the Shoebill's
 * resident ochre at a ≈ 0.43 over its `Extant (non-breeding)` patch, S6b), but a fill's inside is at its full α; only
 * its anti-aliased edge is partial. That edge is a 1–2 px ring the opening drops, so it keeps the residual rule.
 */
function interiors(
  t: ColourTable, legend: LegendClass[], fits: { alpha: number | null }[], res: Float32Array[], member: Mask[],
  pal: Palette, w: number, h: number,
): Mask[] {
  const out: Rgb3 = [0, 0, 0];
  return legend.map((cls, k) => {
    const a = fits[k].alpha;
    const m = newMask(w, h);
    if (a === null) return m;
    const full = perColourFlags(t, (c) => res[k][c] < Infinity && bestUnblend(colourAt(t, c), cls.color, a, a, pal, out) < Infinity);
    for (let i = 0; i < m.data.length; i++) m.data[i] = member[k].data[i] & full[t.ofPixel[i]];
    return inBox(m, AREA_R + 2, (x) => open(x, AREA_R));
  });
}

// ── The classifier ─────────────────────────────────────────────────────────────────────────────────────────

/** Pipeline steps 2–3 on the map frame. Refuses a kept class that isn't on the map. */
export function classify(frame: Rgb, legend: LegendClass[]): Classification {
  const t = colourTable(frame);
  const fill = new Uint8Array(t.n);
  const ink = new Uint8Array(t.n);
  for (let c = 0; c < t.n; c++) {
    const p = colourAt(t, c);
    fill[c] = fillLike(p) ? 1 : 0;
    ink[c] = onTopInk(p) ? 1 : 0;
  }

  const { width: w, height: h } = frame;
  const out: Rgb3 = [0, 0, 0];

  // Step 2: Π₀ from every colour that isn't fill-like, then each class's α against it.
  const pal0 = Palette.learn(t, Uint32Array.from(t.count, (n, c) => (fill[c] ? 0 : n)));
  const fits = legend.map((cls) => {
    const votes = inAreas(t, perColourFlags(t, (c) => aMax(colourAt(t, c), cls.color) >= ALPHA_VOTE_MIN), fill, w, h).perColour;
    const { alpha, peak } = estimateAlpha(t, cls.color, pal0, votes);
    if (peak >= PEAK_MIN) return { alpha, peak };
    if (cls.kept) throw new TraceRefusal('classify: kept class not found', { label: cls.label, peak, alpha });
    return { alpha: null, peak };
  });
  const residuals = (pal: Palette) =>
    legend.map((cls, k) => {
      const r = new Float32Array(t.n).fill(Infinity);
      const a = fits[k].alpha;
      if (a !== null) for (let c = 0; c < t.n; c++) r[c] = bestUnblend(colourAt(t, c), cls.color, a / 2, a, pal, out);
      return r;
    });

  // Π: pixels that aren't fill-like and aren't, in an area, ≥ 50 % of a class over a Π₀ colour.
  const notBasemap = newMask(w, h);
  for (const r0 of residuals(pal0)) {
    const { mask } = inAreas(t, perColourFlags(t, (c) => r0[c] < Infinity), fill, w, h);
    for (let i = 0; i < mask.data.length; i++) notBasemap.data[i] |= mask.data[i];
  }
  const basemapWeight = new Uint32Array(t.n);
  for (let i = 0; i < notBasemap.data.length; i++) {
    const c = t.ofPixel[i];
    if (!fill[c] && !notBasemap.data[i]) basemapWeight[c]++;
  }
  const pal = Palette.learn(t, basemapWeight);

  // Step 3: membership by the 50 % rule (unsaturated pixels in areas only). Two claims: a class whose fill's interior
  // the pixel is wins; then the smaller residual.
  const NONE = legend.length;
  const res = residuals(pal);
  const member = res.map((r) => inAreas(t, perColourFlags(t, (c) => r[c] < Infinity), fill, w, h).mask);
  const interior = interiors(t, legend, fits, res, member, pal, w, h);
  const pixelClass = new Int32Array(w * h).fill(NONE);
  const unexplainedPx = newMask(w, h);
  for (let i = 0; i < pixelClass.length; i++) {
    const c = t.ofPixel[i];
    let inAnInterior = false;
    for (let k = 0; k < legend.length; k++) if (interior[k].data[i]) inAnInterior = true;
    let best = Infinity;
    for (let k = 0; k < legend.length; k++) {
      if (inAnInterior && !interior[k].data[i]) continue;
      if (member[k].data[i] && res[k][c] < best) {
        best = res[k][c];
        pixelClass[i] = k;
      }
    }
    if (best === Infinity && fill[c] && !pal.contains(colourAt(t, c))) unexplainedPx.data[i] = 1;
  }

  // Unobserved pixels (hidden patches and the frame margin) are filled from what's around them.
  const patches = hiddenPatches(frame, t, ink);
  const margin = frameMargin(frame.width, frame.height);
  const hidden = newMask(frame.width, frame.height);
  for (let i = 0; i < hidden.data.length; i++) hidden.data[i] = patches.data[i] | margin.data[i];
  const labels = new Int32Array(t.ofPixel.length);
  for (let i = 0; i < labels.length; i++) labels[i] = hidden.data[i] ? -1 : pixelClass[i];
  const filled = fillHidden(labels, patches);

  const classes = legend.map((cls, k): ClassMask => {
    const raw = newMask(frame.width, frame.height);
    for (let i = 0; i < filled.length; i++) raw.data[i] = filled[i] === k ? 1 : 0;
    const mask = inBox(raw, CLOSE_R + 2, (m) => fillSmallHoles(removeSmallComponents(close(m, CLOSE_R), SPECK), SPECK));
    return {
      label: cls.label,
      codes: cls.codes,
      kept: cls.kept,
      hatched: cls.hatched,
      alpha: fits[k].alpha,
      peak: fits[k].peak,
      pixels: count(mask),
      mask,
    };
  });

  const unexplained = newMask(w, h);
  for (let i = 0; i < labels.length; i++) unexplained.data[i] = unexplainedPx.data[i] && !hidden.data[i] ? 1 : 0;

  return {
    classes,
    unexplained,
    report: {
      colours: t.n,
      palette0Bins: pal0.size,
      paletteBins: pal.size,
      unobserved: count(hidden),
      unexplainedSaturated: count(unexplained),
    },
  };
}

/**
 * Pipeline step 4 (D7): a fill-like part of the map that no class explains, still ≥ UNKNOWN_MIN px after an opening
 * that drops thin lines, refuses, naming the largest such part's mean colour and centre (frame px).
 */
export function checkUnknownColours(frame: Rgb, c: Classification): void {
  const opened = inBox(c.unexplained, OPEN_R + 2, (m) => open(m, OPEN_R));
  const { labels, sizes } = components(opened, 4);
  const big = sizes.map((size, label) => ({ size, label })).filter((p) => p.size >= UNKNOWN_MIN);
  if (!big.length) return;
  const worst = big.reduce((a, b) => (b.size > a.size ? b : a));
  const sum = [0, 0, 0, 0, 0];
  for (let i = 0; i < labels.length; i++) {
    if (labels[i] !== worst.label) continue;
    for (let ch = 0; ch < 3; ch++) sum[ch] += frame.data[i * 3 + ch];
    sum[3] += i % frame.width;
    sum[4] += Math.floor(i / frame.width);
  }
  const n = worst.size;
  throw new TraceRefusal('unknown colour', {
    color: toHex([sum[0] / n, sum[1] / n, sum[2] / n]),
    x: Math.round(sum[3] / n),
    y: Math.round(sum[4] / n),
    pixels: n,
    parts: big.length,
  });
}
