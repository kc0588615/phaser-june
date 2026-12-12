// The range tracer's CLI (plan Goal 2): an IUCN Red List distribution-map PNG, or a BirdLife DataZone map screenshot,
// + its sidecar → range polygons.
//   npm run trace -- legend <png>                               print the swatch column (no database)
//   npm run trace -- trace <png> --out <dir> [--center lon,lat] trace it (reads Natural Earth, writes nothing);
//                                                               --center overrides the inset's red box as the first guess
//   npm run trace -- screenshot <png|jpg> --out <dir>           trace a DataZone screenshot by its sidecar's city dots
//                                                               (reads Natural Earth, writes nothing)
//   npm run trace -- load <geojson> --target phaser_june_dev|phaser_june   replace that id's range_traced rows (D15)
//   npm run trace -- measure <geojson> --png <png>               a trace against the id's real iucn polygons (Goal 3;
//                                                               read-only, D6): <base>.measure.txt and .measure.jpg
//                                                               beside the GeoJSON
//   npm run trace -- credit <geojson> --png <png>                a DataZone trace credited to its Red List map (the
//                                                               PNG's name and sidecar; no database):
//                                                               <base>-redlist.geojson beside the GeoJSON
// The sidecar is <image base>.json beside the image (plan Goal 2, Sidecar; a screenshot's: trace/datazone.ts).
// Outputs go to --out, never the repo: <base>.geojson, <base>.overlay.jpg, <base>.report.txt, or <base>.refused.txt
// (exit 1) when the tracer refuses.
// The pure core is scripts/trace/; this file does the I/O, the reference query and the PostGIS finishing.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type postgres from 'postgres';
import { connect, run } from './connect';
import { COUNTRY_SHAPES_CTE } from './countryShapes';
import {
  cropFit, fitPoints, MAP_AREA, parseScreenshotName, parseScreenshotSidecar, residentMask, screenshotReport, traceResident,
  type Box, type ControlPoint,
} from './trace/datazone';
import { firstGuess, referenceWindow, traceMap, TraceRefusal, type LonLat, type Metrics, type TracedClass } from './trace/index';
import { parseMapFileName, parseSidecar, readSwatches } from './trace/legend';
import { checkTemplate, cropFrame, FRAME } from './trace/template';
import { fromMercator, mercatorToPixel, pixelToMercator, toMercator, type Fit } from './trace/mercator';
import { creditRedList, parseTraceFile } from './trace/traceFile';
import type { Rgb } from './trace/raster';

const USAGE = 'Usage: npm run trace -- legend <png> | trace <png> --out <dir> [--center lon,lat]'
  + ' | screenshot <png|jpg> --out <dir> | load <geojson> --target phaser_june_dev|phaser_june | measure <geojson> --png <png>'
  + ' | credit <geojson> --png <png>';

/** The image's pixels, or only a box of them. */
async function decodeImage(file: string, box?: Box): Promise<Rgb> {
  const image = sharp(file).removeAlpha();
  if (box) image.extract({ left: box[0], top: box[1], width: box[2], height: box[3] });
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 3) throw new Error(`${file}: expected 3 channels after removing alpha, got ${info.channels}.`);
  return { width: info.width, height: info.height, data: new Uint8Array(data.buffer, data.byteOffset, data.length) };
}

function baseOf(image: string): string {
  return path.basename(image, path.extname(image));
}

/** The sidecar's JSON, for its mode's parser. */
async function readSidecar(image: string): Promise<unknown> {
  return JSON.parse(await readFile(path.join(path.dirname(image), `${baseOf(image)}.json`), 'utf8'));
}

/** `credit`'s output: the trace's base name plus this. */
const REDLIST_SUFFIX = '-redlist.geojson';

function parseCenter(arg: string | undefined): LonLat | undefined {
  if (arg === undefined) return undefined;
  const parts = arg.split(',').map(Number);
  if (parts.length !== 2 || parts.some((v) => !Number.isFinite(v)) || Math.abs(parts[0]) > 180 || Math.abs(parts[1]) > 85) {
    throw new Error(`--center must be lon,lat (got ${arg}).`);
  }
  return [parts[0], parts[1]];
}

function metricLines(metrics: Metrics): string {
  return Object.entries(metrics).map(([k, v]) => `${k}=${v}`).join('\n');
}

// ── legend ─────────────────────────────────────────────────────────────────────────────────────────────────

async function legend(png: string): Promise<void> {
  const id = parseMapFileName(path.basename(png));
  const page = await decodeImage(png);
  checkTemplate(page);
  console.log(`id_no=${id.idNo} assessment_id=${id.assessmentId} ${id.redlistUrl}`);
  readSwatches(page).forEach((s, k) => console.log(`row ${k + 1}: ${s.hex}${s.hatched ? ' hatched' : ''}`));
}

// ── trace ──────────────────────────────────────────────────────────────────────────────────────────────────

const REFERENCE_SQL = `
  SELECT ST_AsGeoJSON(ST_Boundary(geom), 6) AS g FROM natural_earth.countries
  WHERE geom && ST_MakeEnvelope($1, $2, $3, $4, 4326)`;

/** Natural Earth country boundaries (coasts and borders) in the window, as lon/lat lines. Read-only. */
async function fetchReference(tx: postgres.TransactionSql, [lon0, lat0, lon1, lat1]: number[]): Promise<LonLat[][]> {
  const rows = await tx.unsafe<{ g: string }[]>(REFERENCE_SQL, [lon0, lat0, lon1, lat1]);
  const lines: LonLat[][] = [];
  for (const { g } of rows) {
    const geom = JSON.parse(g) as { type: string; coordinates: LonLat[] | LonLat[][] };
    if (geom.type === 'LineString') lines.push(geom.coordinates as LonLat[]);
    else if (geom.type === 'MultiLineString') lines.push(...(geom.coordinates as LonLat[][]));
    else throw new Error(`natural_earth.countries boundary: unexpected ${geom.type}.`);
  }
  return lines;
}

// $1 = the rings as a MultiLineString (EPSG:3857; ST_BuildArea nests them even-odd), $2 = half a pixel in metres.
const FINISH_SQL = `
  WITH a AS (SELECT ST_MakeValid(ST_BuildArea(ST_SetSRID(ST_GeomFromGeoJSON($1::text), 3857))) g),
  s AS (SELECT ST_MakeValid(ST_SimplifyPreserveTopology(g, $2::float8)) g FROM a),
  o AS (SELECT ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Transform(g, 4326)), 3)) g FROM s)
  SELECT ST_AsGeoJSON(g, 6) AS g, ST_IsValid(g) AS valid, GeometryType(g) AS type, ST_NumGeometries(g) AS parts,
         ST_NPoints(g) AS points, round(ST_Area(g::geography) / 1e6)::float8 AS km2 FROM o`;

interface FinishRow {
  g: string | null;
  valid: boolean | null;
  type: string | null;
  parts: number | null;
  points: number | null;
  km2: number | null;
}

interface Finished extends Pick<TracedClass, 'legend' | 'codes'> {
  geometry: { type: 'MultiPolygon'; coordinates: LonLat[][][] };
  areaKm2: number;
  parts: number;
  points: number;
}

/**
 * Plan Goal 2 step 7: the rings (EPSG:3857, even-odd nesting) → a valid 4326 MultiPolygon, simplified by half a
 * pixel. Refuses unless the result is valid, a MULTIPOLYGON and not empty.
 */
async function finish(tx: postgres.TransactionSql, fit: Fit, classes: TracedClass[]): Promise<Finished[]> {
  const tolerance = 0.5 / fit.s;
  const finished: Finished[] = [];
  for (const k of classes) {
    const lines = JSON.stringify({ type: 'MultiLineString', coordinates: k.rings });
    const [row] = await tx.unsafe<FinishRow[]>(FINISH_SQL, [lines, tolerance]);
    if (!row?.g || !row.valid || row.type !== 'MULTIPOLYGON' || !row.parts) {
      throw new TraceRefusal('postgis: not a valid multipolygon', { legend: k.legend, valid: row?.valid ?? false, type: row?.type ?? 'none', parts: row?.parts ?? 0 });
    }
    finished.push({ legend: k.legend, codes: k.codes, geometry: JSON.parse(row.g), areaKm2: row.km2 ?? 0, parts: row.parts, points: row.points ?? 0 });
  }
  return finished;
}

/** What every feature of a trace file says about its map. */
interface MapSource {
  idNo: number;
  assessmentId: number;
  /** The assessment page, when the map's own name gives it (a Red List map's). */
  redlistUrl?: string;
  citation: string;
  mapFile: string;
  fit: Fit & Metrics;
}

function featureCollection(map: MapSource, finished: Finished[]) {
  return {
    type: 'FeatureCollection',
    features: finished.map((f) => ({
      type: 'Feature',
      properties: {
        traced: true,
        id_no: map.idNo,
        assessment_id: map.assessmentId,
        redlist_url: map.redlistUrl,
        citation: map.citation,
        legend: f.legend,
        presence: f.codes.presence,
        origin: f.codes.origin,
        seasonal: f.codes.seasonal,
        map_file: map.mapFile,
        traced_on: new Date().toISOString().slice(0, 10),
        fit: map.fit,
      },
      geometry: f.geometry,
    })),
  };
}

/** SVG path data for lon/lat lines through the fit, in the image's pixels; lines wholly off it are dropped. */
function pathData({ width, height }: Rgb, fit: Fit, lines: LonLat[][]): string {
  const out: string[] = [];
  for (const line of lines) {
    const pts = line.map(([lon, lat]) => mercatorToPixel(fit, ...toMercator(lon, lat)));
    if (!pts.some(([x, y]) => x >= -10 && y >= -10 && x <= width + 10 && y <= height + 10)) continue;
    out.push(`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`);
  }
  return out.join('');
}

interface OverlayLayer {
  lines: LonLat[][];
  color: string;
  width: number;
}

/** The image with lon/lat lines drawn over it through its fit, first layer at the bottom. */
async function writeOverlay(file: string, image: Rgb, fit: Fit, layers: OverlayLayer[]): Promise<void> {
  const { width, height } = image;
  const paths = layers.map((l) => `<path d="${pathData(image, fit, l.lines)}" fill="none" stroke="${l.color}" stroke-width="${l.width}"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${paths.join('')}</svg>`;
  await sharp(Buffer.from(image.data), { raw: { width, height, channels: 3 } })
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 85 })
    .toFile(file);
}

/** Every ring of a GeoJSON Polygon or MultiPolygon. */
function ringsOf(g: { type: string; coordinates: unknown }): LonLat[][] {
  return g.type === 'Polygon' ? g.coordinates as LonLat[][] : (g.coordinates as LonLat[][][]).flat();
}

function runStats(started: number): { elapsedS: number; maxRssMb: number } {
  return { elapsedS: Number(((Date.now() - started) / 1000).toFixed(1)), maxRssMb: Math.round(process.resourceUsage().maxRSS / 1024) };
}

/** Read-only: a mode's reference, trace and finishing run in one transaction that can't write. */
async function readOnly<T>(work: (tx: postgres.TransactionSql) => Promise<T>): Promise<T> {
  const sql = connect();
  try {
    return await sql.begin('read only', work) as T;
  } finally {
    await sql.end();
  }
}

/** One map, traced: what its output files are made of. */
interface Traced {
  source: MapSource;
  finished: Finished[];
  report: Metrics;
  /** The map without its page, with the fit in its own pixels. */
  overlay: { image: Rgb; fit: Fit };
  reference: LonLat[][];
  /** Lines drawn over the reference and the trace. */
  marks: LonLat[][];
}

/** Runs one map's trace and writes its outputs to `out`: the GeoJSON, overlay and report, or the refusal. */
async function writeTrace(image: string, out: string, work: () => Promise<Traced>): Promise<void> {
  const started = Date.now();
  const base = baseOf(image);
  await mkdir(out, { recursive: true });
  // A run's outputs replace the last run's: a refused retry must not leave an earlier, loadable .geojson, nor a new
  // trace its old one's `credit` copy.
  await Promise.all(['.geojson', '.overlay.jpg', '.report.txt', '.refused.txt', REDLIST_SUFFIX]
    .map((suffix) => rm(path.join(out, `${base}${suffix}`), { force: true })));
  try {
    const { source, finished, report: metrics, overlay, reference, marks } = await work();
    await writeFile(path.join(out, `${base}.geojson`), `${JSON.stringify(featureCollection(source, finished))}\n`);
    // Natural Earth in 1 px yellow (the fit check), the trace's outline in 2 px magenta, a screenshot's points in cyan.
    await writeOverlay(path.join(out, `${base}.overlay.jpg`), overlay.image, overlay.fit, [
      { lines: reference, color: '#FFFF00', width: 1 },
      { lines: finished.flatMap((f) => ringsOf(f.geometry)), color: '#FF00FF', width: 2 },
      { lines: marks, color: '#00FFFF', width: 2 },
    ]);
    const areas: Metrics = {};
    finished.forEach((f, i) => {
      areas[`class${i + 1}`] = f.legend;
      areas[`areaKm2_${i + 1}`] = f.areaKm2;
      areas[`polygons${i + 1}`] = f.parts;
      areas[`points${i + 1}`] = f.points;
    });
    const report = { map: path.basename(image), ...metrics, ...areas, ...runStats(started) };
    await writeFile(path.join(out, `${base}.report.txt`), `${metricLines(report)}\n`);
    console.log(`traced ${base}: ${finished.map((f) => `${f.legend} ${f.areaKm2} km² in ${f.parts} part(s)`).join('; ')} (${report.elapsedS} s, ${report.maxRssMb} MB)`);
  } catch (error) {
    if (!(error instanceof TraceRefusal)) throw error;
    const stats: Metrics = { map: path.basename(image), ...runStats(started) };
    await writeFile(path.join(out, `${base}.refused.txt`), `reason=${error.reason}\n${metricLines({ ...error.metrics, ...stats })}\n`);
    throw error;
  }
}

async function trace(png: string, center: LonLat | undefined): Promise<Traced> {
  const id = parseMapFileName(path.basename(png));
  const sidecar = parseSidecar(await readSidecar(png));
  const page = await decodeImage(png);
  return readOnly(async (tx) => {
    checkTemplate(page);
    const frame = cropFrame(page);
    const window = referenceWindow(frame, firstGuess(page, frame, sidecar.scaleBarKm, center));
    const reference = await fetchReference(tx, window);
    const { fit, classes, report } = traceMap(page, sidecar, reference, { center });
    return {
      source: {
        ...id, citation: sidecar.citation, mapFile: path.basename(png),
        fit: { s: fit.s, x0: fit.x0, y0: fit.y0, inliers: report.inliers, rms_px: report.rmsPx, km_per_px: report.kmPerPx },
      },
      finished: await finish(tx, fit, classes), report, overlay: { image: frame, fit }, reference, marks: [],
    };
  });
}

// ── screenshot ─────────────────────────────────────────────────────────────────────────────────────────────

/** A cross where the fit puts each city: it must sit on the basemap's dot. */
function crosses(points: ControlPoint[], fit: Fit): LonLat[][] {
  const arm = 8 / fit.s;
  return points.flatMap(({ lon, lat }) => {
    const [X, Y] = toMercator(lon, lat);
    return [[fromMercator(X - arm, Y), fromMercator(X + arm, Y)], [fromMercator(X, Y - arm), fromMercator(X, Y + arm)]];
  });
}

async function screenshot(file: string): Promise<Traced> {
  const idNo = parseScreenshotName(path.basename(file));
  const { assessmentId, citation, points } = parseScreenshotSidecar(await readSidecar(file));
  const { fit, residuals } = fitPoints(points);
  const mask = residentMask(await decodeImage(file));
  const resident = traceResident(mask, fit);
  const report = screenshotReport(mask, points, fit, residuals);
  // The map area only: the browser bar shows the owner's tabs.
  const overlay = { image: await decodeImage(file, MAP_AREA), fit: cropFit(fit, MAP_AREA[0], MAP_AREA[1]) };
  const { width, height } = overlay.image;
  const window = [...fromMercator(...pixelToMercator(overlay.fit, 0, height)), ...fromMercator(...pixelToMercator(overlay.fit, width, 0))];
  return readOnly(async (tx) => ({
    source: {
      idNo, assessmentId, citation, mapFile: path.basename(file),
      fit: { ...fit, points: points.length, rms_px: report.rmsPx, km_per_px: report.kmPerPx },
    },
    finished: await finish(tx, fit, [resident]),
    report, overlay, reference: await fetchReference(tx, window), marks: crosses(points, fit),
  }));
}

// ── credit ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Writes the trace with its Red List map's credit beside it; the trace itself stays as it is. */
async function credit(file: string, png: string): Promise<void> {
  const json: unknown = JSON.parse(await readFile(file, 'utf8'));
  const credited = creditRedList(json, parseMapFileName(path.basename(png)), parseSidecar(await readSidecar(png)));
  const out = path.join(path.dirname(file), `${path.basename(file, '.geojson')}${REDLIST_SUFFIX}`);
  await writeFile(out, `${JSON.stringify(credited)}\n`);
  const [{ idNo, legend, citation }] = parseTraceFile(credited);
  console.log(`credited id_no=${idNo}: ${legend}, "${citation}"\n  ${out}`);
}

// ── load ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The role that owns range_traced on each target (proposal 06's role guard). */
const LOAD_ROLES: Readonly<Record<string, string>> = { phaser_june_dev: 'critter_dev', phaser_june: 'postgres' };

const INSERT_SQL = `
  INSERT INTO range_traced (id_no, presence, origin, seasonal, legend, assessment_id, citation, traced_on, wkb_geometry)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON($9::text), 4326)))
  RETURNING legend, round(ST_Area(wkb_geometry::geography) / 1e6)::float8 AS km2, ST_NPoints(wkb_geometry) AS points`;

/**
 * Plan Goal 6, Loader (D15): checks the file in TS, then in one transaction asserts the database and role, replaces
 * the id's rows and reports each. The table's CHECKs and the one-table trigger are the final guard.
 */
async function load(file: string, target: string): Promise<void> {
  const role = LOAD_ROLES[target];
  if (!role) throw new Error(`--target must be phaser_june_dev or phaser_june (got ${target}).`);
  const rows = parseTraceFile(JSON.parse(await readFile(file, 'utf8')));
  const { idNo } = rows[0];
  const sql = connect();
  try {
    const report = await sql.begin(async (tx) => {
      const [who] = await tx.unsafe<{ db: string; role: string }[]>('SELECT current_database() AS db, current_user AS role');
      if (who.db !== target || who.role !== role) {
        throw new Error(`Refused: --target ${target} needs database ${target} as ${role}; connected to ${who.db} as ${who.role}. Nothing was written.`);
      }
      // The one-table trigger's lock, taken before the DELETE: otherwise two loads of a new id both delete 0 rows
      // and both insert. Same key, so the trigger's own lock is reentrant; the second load's DELETE then sees the first's rows.
      await tx.unsafe('SELECT pg_advisory_xact_lock($1::bigint)', [idNo]);
      const deleted = await tx.unsafe('DELETE FROM range_traced WHERE id_no = $1', [idNo]);
      const inserted: { legend: string; km2: number; points: number }[] = [];
      for (const r of rows) {
        const [row] = await tx.unsafe<typeof inserted>(INSERT_SQL, [
          r.idNo, r.presence, r.origin, r.seasonal, r.legend, r.assessmentId, r.citation, r.tracedOn, r.geometry,
        ]);
        inserted.push(row);
      }
      return { db: who.db, role: who.role, deleted: deleted.count, inserted };
    });
    console.log(`loaded id_no=${idNo} into ${report.db} as ${report.role}: replaced ${report.deleted} row(s) with ${report.inserted.length}`);
    for (const r of report.inserted) console.log(`  ${r.legend}: ${r.km2} km², ${r.points} points`);
  } finally {
    await sql.end();
  }
}

// ── measure ────────────────────────────────────────────────────────────────────────────────────────────────

// Goal 3, D6, D16. $1 = the trace's geometries (a JSON array, never a table), $2 = id_no, $3–$6 = the frame's
// envelope in EPSG:3857, $7 = half a pixel in metres. Truth is the doc's kept rule (presence 1–2, else everything),
// countries are RANGES_SQL's own shapes and overlap line, without the two-animal HAVING.
const MEASURE_SQL = `
WITH ${COUNTRY_SHAPES_CTE}, trace AS (
  SELECT ST_Union(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(e::text), 4326))) AS g FROM json_array_elements($1::text::json) e
), r AS (SELECT wkb_geometry AS geom, presence FROM iucn WHERE id_no = $2::bigint),
truth AS (
  SELECT ST_Union(ST_MakeValid(geom)) AS g FROM r
  WHERE presence IN (1, 2) OR NOT EXISTS (SELECT 1 FROM r WHERE presence IN (1, 2))
), frame AS (SELECT ST_Transform(ST_MakeEnvelope($3, $4, $5, $6, 3857), 4326) AS g),
sides AS (
  SELECT t.g AS trace, k.g AS truth, f.g AS frame,
         ST_Area(t.g::geography) AS trace_m2, ST_Area(k.g::geography) AS truth_m2,
         ST_Area(ST_Intersection(t.g, k.g)::geography) AS both_m2,
         ST_Area(ST_Difference(k.g, f.g)::geography) AS truth_off_frame_m2
  FROM trace t, truth k, frame f WHERE k.g IS NOT NULL
), countries AS (
  SELECT c.adm0_a3 AS code, c.name,
         ST_Area(ST_Intersection(c.geom, s.truth)::geography) / 1e6 AS real_km2,
         ST_Area(ST_Intersection(c.geom, s.trace)::geography) / 1e6 AS trace_km2,
         LEAST(0.05 * s.truth_m2, 5e9) / 1e6 AS real_line, LEAST(0.05 * s.trace_m2, 5e9) / 1e6 AS trace_line
  FROM country_shapes c, sides s
  WHERE ST_Intersects(c.geom, s.truth) OR ST_Intersects(c.geom, s.trace)
)
SELECT s.truth_m2 / 1e6 AS real_km2, s.trace_m2 / 1e6 AS trace_km2, s.both_m2 / 1e6 AS both_km2,
       s.truth_off_frame_m2 / 1e6 AS real_off_frame_km2,
       ST_AsGeoJSON(ST_Multi(ST_CollectionExtract(ST_Transform(ST_MakeValid(ST_SimplifyPreserveTopology(
         ST_Transform(ST_Intersection(s.truth, s.frame), 3857), $7::float8)), 4326), 3)), 6) AS truth_view,
       (SELECT coalesce(json_agg(c ORDER BY greatest(c.real_km2, c.trace_km2) DESC), '[]'::json) FROM countries c) AS countries
FROM sides s`;

interface CountryOverlap {
  code: string;
  name: string;
  real_km2: number;
  trace_km2: number;
  real_line: number;
  trace_line: number;
}

interface MeasureRow {
  real_km2: number;
  trace_km2: number;
  both_km2: number;
  real_off_frame_km2: number;
  truth_view: string;
  countries: CountryOverlap[];
}

/** The fit a trace file was made with (every feature carries the same one). */
function fitOf(json: { features: Array<{ properties: { fit?: Partial<Fit>; map_file?: unknown } }> }): { fit: Fit; mapFile: string } {
  const { fit, map_file: mapFile } = json.features[0].properties;
  if (!fit || ![fit.s, fit.x0, fit.y0].every(Number.isFinite) || typeof mapFile !== 'string') {
    throw new Error('trace file: no fit or map_file in its first feature.');
  }
  return { fit: { s: fit.s!, x0: fit.x0!, y0: fit.y0! }, mapFile };
}

const km = (v: number): string => String(Math.round(v));

/**
 * Plan Goal 3: a trace against its id's real iucn polygons. Reads only (D6: the trace is a query parameter in a
 * READ ONLY transaction, so it can't reach any table) and writes <base>.measure.txt and <base>.measure.jpg (trace
 * magenta, truth cyan) beside the GeoJSON. A false or missed country is borderline when its larger overlap is
 * under twice the line of the side that keeps it; the map passes at IoU ≥ 0.90 with every such country borderline.
 */
async function measure(file: string, png: string): Promise<void> {
  const json = JSON.parse(await readFile(file, 'utf8'));
  const rows = parseTraceFile(json);
  const { fit, mapFile } = fitOf(json);
  if (path.basename(png) !== mapFile) throw new Error(`--png must be the traced map ${mapFile} (got ${path.basename(png)}).`);
  const page = await decodeImage(png);
  checkTemplate(page);
  const frame = cropFrame(page);
  const [X0, Y1] = pixelToMercator(fit, 0, 0);
  const [X1, Y0] = pixelToMercator(fit, FRAME.size, FRAME.size);
  const geometries = rows.map((r) => JSON.parse(r.geometry) as { type: string; coordinates: unknown });
  const sql = connect();
  const m = await sql.begin('read only', async (tx) => {
    await tx.unsafe('SET LOCAL statement_timeout = 0');
    const [row] = await tx.unsafe<MeasureRow[]>(MEASURE_SQL, [JSON.stringify(geometries), rows[0].idNo, X0, Y0, X1, Y1, 0.5 / fit.s]);
    return row;
  }).finally(() => sql.end());
  if (!m) throw new Error(`measure: iucn has no polygons for id_no ${rows[0].idNo}.`);
  const iou = m.both_km2 / (m.real_km2 + m.trace_km2 - m.both_km2);
  const lines: string[] = [];
  const kept = (c: CountryOverlap) => ({ real: c.real_km2 >= c.real_line, trace: c.trace_km2 >= c.trace_line });
  const wrong: string[] = [];
  let allBorderline = true;
  // The verdict reads every country; the ≥ 1 km² cutoff only trims the printed table (a small range's line is under 1 km²).
  const table: string[] = [];
  for (const c of m.countries) {
    const k = kept(c);
    const status = k.real && k.trace ? 'both' : k.trace ? 'FALSE' : k.real ? 'MISSED' : '-';
    let note = '';
    if (status === 'FALSE' || status === 'MISSED') {
      const line = status === 'FALSE' ? c.trace_line : c.real_line;
      const borderline = Math.max(c.real_km2, c.trace_km2) < 2 * line;
      note = borderline ? ' borderline' : ' NOT borderline';
      allBorderline &&= borderline;
      wrong.push(`${status.toLowerCase()} ${c.code}${note}`);
    }
    if (Math.max(c.real_km2, c.trace_km2) >= 1) {
      table.push(`${status.padEnd(6)} ${c.code} ${c.name}: real ${km(c.real_km2)} km² (line ${km(c.real_line)}), trace ${km(c.trace_km2)} km² (line ${km(c.trace_line)})${note}`);
    }
  }
  const countries = (side: 'real' | 'trace') => m.countries.filter((c) => kept(c)[side]).map((c) => c.code).sort();
  const pass = iou >= 0.9 && allBorderline;
  lines.push(
    `map=${mapFile}`, `id_no=${rows[0].idNo}`, `classes=${rows.map((r) => r.legend).join('; ')}`,
    `real_km2=${km(m.real_km2)}`, `trace_km2=${km(m.trace_km2)}`, `both_km2=${km(m.both_km2)}`,
    `real_off_frame_km2=${km(m.real_off_frame_km2)}`,
    `iou=${iou.toFixed(3)}`, `precision=${(m.both_km2 / m.trace_km2).toFixed(3)}`, `recall=${(m.both_km2 / m.real_km2).toFixed(3)}`,
    `countries_real=${countries('real').join(',')}`, `countries_trace=${countries('trace').join(',')}`,
    `wrong=${wrong.join('; ') || 'none'}`, `verdict=${pass ? 'pass' : 'fail'}`, '', 'countries (either side ≥ 1 km²):', ...table,
  );
  const base = path.join(path.dirname(file), path.basename(file, '.geojson'));
  await writeFile(`${base}.measure.txt`, `${lines.join('\n')}\n`);
  await writeOverlay(`${base}.measure.jpg`, frame, fit, [
    { lines: ringsOf(JSON.parse(m.truth_view)), color: '#00FFFF', width: 2 },
    { lines: geometries.flatMap(ringsOf), color: '#FF00FF', width: 2 },
  ]);
  console.log(lines.slice(0, 14).join('\n'));
}

// ── main ───────────────────────────────────────────────────────────────────────────────────────────────────

function option(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (value === undefined || value.startsWith('--')) throw new Error(`${name} needs a value. ${USAGE}`);
  return value;
}

run(async () => {
  const [mode, input, ...rest] = process.argv.slice(2);
  if (mode === 'measure' || mode === 'credit') {
    const png = option(rest, '--png');
    if (!input?.endsWith('.geojson') || !png) throw new Error(USAGE);
    return mode === 'measure' ? measure(input, png) : credit(input, png);
  }
  if (mode === 'load') {
    const target = option(rest, '--target');
    if (!input?.endsWith('.geojson') || !target) throw new Error(USAGE);
    return load(input, target);
  }
  const image = /\.(png|jpg)$/.exec(input ?? '')?.[1];
  if (!input || !image || (mode !== 'screenshot' && image !== 'png')) throw new Error(USAGE);
  if (mode === 'legend') return legend(input);
  if (mode === 'trace' || mode === 'screenshot') {
    const out = option(rest, '--out');
    if (!out) throw new Error(USAGE);
    if (mode === 'screenshot') return writeTrace(input, out, () => screenshot(input));
    const center = parseCenter(option(rest, '--center'));
    return writeTrace(input, out, () => trace(input, center));
  }
  throw new Error(USAGE);
});
