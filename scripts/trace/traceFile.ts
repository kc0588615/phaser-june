// The loader's file check (plan Goal 6, Loader; F11): a `trace` GeoJSON → the rows `trace -- load` inserts into
// range_traced. Pure; throws on anything the table mustn't get. The database's CHECKs and trigger stay the final guard.
import { BIRDLIFE_RANGE_KEY, BIRDLIFE_RANGE_LEGEND, TRACED_RANGE_KEY } from '../../src/clueGame/profiles';
import { isKept, VOCABULARY, type IucnCodes, type MapId, type Sidecar } from './legend';

export interface TracedRow {
  idNo: number;
  assessmentId: number;
  citation: string;
  legend: string;
  presence: number;
  origin: number;
  seasonal: number;
  tracedOn: string;
  /** The feature's geometry as GeoJSON text, for ST_GeomFromGeoJSON. */
  geometry: string;
}

/** A DataZone map's one class: native, extant, resident. Its legend isn't in VOCABULARY, which Red List sidecars use. */
export const BIRDLIFE_RANGE_CODES = { presence: 1, origin: 1, seasonal: 1 } as const;

/** The source key a traced row's legend is credited to (not always the map it was traced from: creditRedList); null for a legend of no known map. */
export function rangeKeyOf(legend: string): string | null {
  if (legend === BIRDLIFE_RANGE_LEGEND) return BIRDLIFE_RANGE_KEY;
  return Object.hasOwn(VOCABULARY, legend) ? TRACED_RANGE_KEY : null;
}

const sameCodes = (a: IucnCodes, b: IucnCodes): boolean =>
  a.presence === b.presence && a.origin === b.origin && a.seasonal === b.seasonal;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const isId = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0;

function fail(what: string): never {
  throw new Error(`trace file: ${what}`);
}

function parseFeature(f: unknown, k: number): TracedRow {
  const at = `feature ${k + 1}`;
  if (!isObject(f) || !isObject(f.properties)) fail(`${at} has no properties`);
  const p = f.properties;
  if (p.traced !== true) fail(`${at}: traced must be true`);
  if (!isId(p.id_no)) fail(`${at}: id_no must be a positive integer`);
  if (!isId(p.assessment_id)) fail(`${at}: assessment_id must be a positive integer`);
  if (typeof p.citation !== 'string' || !p.citation.trim()) fail(`${at}: no citation`);
  if (typeof p.legend !== 'string' || rangeKeyOf(p.legend) === null) fail(`${at}: legend of no known map`);
  // Cast for reading only: isKept accepts nothing but the kept integers.
  const codes = { presence: p.presence, origin: p.origin, seasonal: p.seasonal } as { presence: number; origin: number; seasonal: number };
  const label = p.legend === BIRDLIFE_RANGE_LEGEND ? BIRDLIFE_RANGE_CODES : VOCABULARY[p.legend];
  if (!isKept(codes)) fail(`${at}: codes ${codes.presence}/${codes.origin}/${codes.seasonal} aren't kept`);
  if (!sameCodes(label, codes)) fail(`${at}: codes differ from the legend's ('${p.legend}')`);
  if (typeof p.traced_on !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.traced_on)) fail(`${at}: traced_on must be YYYY-MM-DD`);
  const g = f.geometry;
  if (!isObject(g) || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) fail(`${at}: geometry must be a Polygon or MultiPolygon`);
  return {
    idNo: p.id_no, assessmentId: p.assessment_id, citation: p.citation.trim(), legend: p.legend,
    presence: codes.presence, origin: codes.origin, seasonal: codes.seasonal, tracedOn: p.traced_on, geometry: JSON.stringify(g),
  };
}

/** One row per feature, in file order. Every row shares one id_no, assessment, citation and map kind: one map per species. */
export function parseTraceFile(json: unknown): TracedRow[] {
  if (!isObject(json) || json.type !== 'FeatureCollection' || !Array.isArray(json.features)) fail('not a FeatureCollection');
  if (json.features.length === 0) fail('no features');
  const rows = json.features.map(parseFeature);
  const [first] = rows;
  const shared = [['idNo', 'id_no'], ['assessmentId', 'assessment_id'], ['citation', 'citation']] as const;
  for (const [key, name] of shared) {
    if (rows.some((r) => r[key] !== first[key])) fail(`mixed ${name} across features`);
  }
  if (rows.some((r) => rangeKeyOf(r.legend) !== rangeKeyOf(first.legend))) fail('mixed map kinds across features');
  return rows;
}

interface TraceFile {
  type: 'FeatureCollection';
  features: Array<{ properties: Record<string, unknown> }>;
}

/**
 * A DataZone trace credited to its assessment's Red List map instead: the same file with only `citation` and `legend`
 * replaced. Who gets that credit is the owner's call (docs/CONTENT_SOURCES.md#birds). Throws unless `json` is a
 * loadable DataZone trace, `map` is of its bird and assessment, and the map's legend has the trace's class.
 */
export function creditRedList(json: unknown, map: MapId, sidecar: Sidecar): TraceFile {
  const [row] = parseTraceFile(json);
  if (rangeKeyOf(row.legend) !== BIRDLIFE_RANGE_KEY) fail(`not a DataZone trace (legend '${row.legend}')`);
  if (map.idNo !== row.idNo || map.assessmentId !== row.assessmentId) {
    fail(`another map: T${map.idNo}A${map.assessmentId}, the trace is of T${row.idNo}A${row.assessmentId}`);
  }
  // A sidecar's labels aren't checked against the vocabulary before this.
  const legend = sidecar.legend.map((r) => r.label)
    .find((label) => Object.hasOwn(VOCABULARY, label) && sameCodes(VOCABULARY[label], BIRDLIFE_RANGE_CODES));
  if (legend === undefined) fail("the map's legend has no extant, native, resident class");
  const file = json as TraceFile; // parseTraceFile checked it
  return {
    ...file,
    features: file.features.map((f) => ({ ...f, properties: { ...f.properties, citation: sidecar.citation, legend } })),
  };
}
