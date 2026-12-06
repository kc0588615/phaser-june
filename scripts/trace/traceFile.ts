// The loader's file check (plan Goal 6, Loader; F11): a `trace` GeoJSON → the rows `trace -- load` inserts into
// range_traced. Pure; throws on anything the table mustn't get. The database's CHECKs and trigger stay the final guard.
import { isKept, VOCABULARY } from './legend';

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
  if (typeof p.legend !== 'string' || !Object.hasOwn(VOCABULARY, p.legend)) fail(`${at}: legend not in the vocabulary`);
  // Cast for reading only: isKept accepts nothing but the kept integers.
  const codes = { presence: p.presence, origin: p.origin, seasonal: p.seasonal } as { presence: number; origin: number; seasonal: number };
  const label = VOCABULARY[p.legend];
  if (!isKept(codes)) fail(`${at}: codes ${codes.presence}/${codes.origin}/${codes.seasonal} aren't kept`);
  if (label.presence !== codes.presence || label.origin !== codes.origin || label.seasonal !== codes.seasonal) {
    fail(`${at}: codes differ from the legend's ('${p.legend}')`);
  }
  if (typeof p.traced_on !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.traced_on)) fail(`${at}: traced_on must be YYYY-MM-DD`);
  const g = f.geometry;
  if (!isObject(g) || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) fail(`${at}: geometry must be a Polygon or MultiPolygon`);
  return {
    idNo: p.id_no, assessmentId: p.assessment_id, citation: p.citation.trim(), legend: p.legend,
    presence: codes.presence, origin: codes.origin, seasonal: codes.seasonal, tracedOn: p.traced_on, geometry: JSON.stringify(g),
  };
}

/** One row per feature, in file order. Every row shares one id_no, assessment and citation: one map per species. */
export function parseTraceFile(json: unknown): TracedRow[] {
  if (!isObject(json) || json.type !== 'FeatureCollection' || !Array.isArray(json.features)) fail('not a FeatureCollection');
  if (json.features.length === 0) fail('no features');
  const rows = json.features.map(parseFeature);
  const [first] = rows;
  const shared = [['idNo', 'id_no'], ['assessmentId', 'assessment_id'], ['citation', 'citation']] as const;
  for (const [key, name] of shared) {
    if (rows.some((r) => r[key] !== first[key])) fail(`mixed ${name} across features`);
  }
  return rows;
}
