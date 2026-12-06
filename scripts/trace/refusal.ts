// A tracer refusal: the map can't be traced without guessing. Carries the named reason and the metrics behind it.
export type Metrics = Record<string, number | string | boolean>;

export class TraceRefusal extends Error {
  constructor(readonly reason: string, readonly metrics: Metrics = {}) {
    const detail = Object.entries(metrics).map(([k, v]) => `${k}=${v}`).join(' ');
    super(detail ? `${reason} (${detail})` : reason);
    this.name = 'TraceRefusal';
  }
}
