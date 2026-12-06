// The tracer's entry point: an IUCN Red List distribution-map PNG (decoded) → range rings per kept legend class.
// `traceMap` (S4) runs legend → classify → unknown colours → georeference → vectorise, and throws TraceRefusal
// rather than guess. Pure; the CLI (scripts/trace-range.ts) does the I/O and the PostGIS finishing.
import type { Fit } from './mercator';
import type { Metrics } from './refusal';
import type { IucnCodes } from './legend';
import type { Ring } from './vectorize';

export { TraceRefusal, type Metrics } from './refusal';
export type { Sidecar, LegendRow, LegendClass, IucnCodes } from './legend';

/** One kept legend class, traced: rings in EPSG:3857 metres (even-odd nesting; ST_BuildArea assembles them). */
export interface TracedClass {
  legend: string;
  codes: IucnCodes;
  rings: Ring[];
}

export interface TraceResult {
  classes: TracedClass[];
  fit: Fit;
  report: Metrics;
}
