// The tracer's entry point: an IUCN Red List distribution-map PNG (decoded) → range rings per kept legend class.
// `traceMap` runs legend → classify → unknown colours → georeference → vectorise, and throws TraceRefusal rather
// than guess. Pure; the CLI (scripts/trace-range.ts) does the I/O, fetches the reference and does the PostGIS
// finishing.
import { checkTemplate, cropFrame } from './template';
import { checkLegend, type IucnCodes, type Sidecar } from './legend';
import { classify, checkUnknownColours } from './classify';
import { firstGuess, georeference, type LonLat } from './georef';
import { pixelToMercator, type Fit } from './mercator';
import { traceRings, type Ring } from './vectorize';
import type { Rgb } from './raster';
import type { Metrics } from './refusal';

export { TraceRefusal, type Metrics } from './refusal';
export type { Sidecar, LegendRow, LegendClass, IucnCodes } from './legend';
export { firstGuess, referenceWindow, type Guess, type LonLat } from './georef';

/** One kept legend class, traced: rings in EPSG:3857 metres (even-odd nesting; ST_BuildArea assembles them). */
export interface TracedClass {
  legend: string;
  codes: IucnCodes;
  rings: Ring[];
}

export interface TraceResult {
  classes: TracedClass[];
  /** Frame pixels ↔ EPSG:3857. */
  fit: Fit;
  report: Metrics;
}

export interface TraceOptions {
  /** The frame centre's lon/lat, overriding the inset's red box as the first guess (the CLI's `--center`). */
  center?: LonLat;
}

/**
 * Traces a distribution-map page against the reference (Natural Earth country boundaries as lon/lat lines, covering
 * at least `referenceWindow` of the first guess).
 */
export function traceMap(page: Rgb, sidecar: Sidecar, reference: LonLat[][], opts: TraceOptions = {}): TraceResult {
  checkTemplate(page);
  const legend = checkLegend(page, sidecar);
  const frame = cropFrame(page);
  const c = classify(frame, legend);
  checkUnknownColours(frame, c);
  const guess = firstGuess(page, frame, sidecar.scaleBarKm, opts.center);
  const { fit, report } = georeference(frame, c, reference, guess);
  const classes = c.classes
    .filter((k) => k.kept)
    .map((k) => ({
      legend: k.label,
      codes: k.codes,
      rings: traceRings(k.mask).map((ring) => ring.map(([x, y]) => pixelToMercator(fit, x, y))),
    }));
  const perClass: Metrics = {};
  c.classes.forEach((k, i) => {
    perClass[`alpha${i + 1}`] = k.alpha ?? 'absent';
    perClass[`pixels${i + 1}`] = k.pixels;
  });
  return { classes, fit, report: { ...c.report, ...perClass, ...report } };
}
