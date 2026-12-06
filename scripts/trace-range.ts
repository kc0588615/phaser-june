// The range tracer's CLI (plan Goal 2): an IUCN Red List distribution-map PNG + its sidecar → range polygons.
//   npm run trace -- legend <png>                               print the swatch column (no database)
//   npm run trace -- trace <png> --out <dir> [--center lon,lat] trace it (reads Natural Earth, writes nothing);
//                                                               --center overrides the inset's red box as the first guess
//   npm run trace -- load <geojson> --target phaser_june_dev|phaser_june   replace that id's range_traced rows (D15)
// The sidecar is <png base>.json beside the PNG (plan Goal 2, Sidecar). Outputs go to --out, never the repo:
// <base>.geojson, <base>.overlay.jpg, <base>.report.txt, or <base>.refused.txt (exit 1) when the tracer refuses.
// The pure core is scripts/trace/; this file does the I/O, the reference query and the PostGIS finishing.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type postgres from 'postgres';
import { connect, run } from './connect';
import { firstGuess, referenceWindow, traceMap, TraceRefusal, type LonLat, type Metrics, type TraceResult } from './trace/index';
import { parseMapFileName, parseSidecar, readSwatches, type MapId, type Sidecar } from './trace/legend';
import { checkTemplate, cropFrame, FRAME } from './trace/template';
import { mercatorToPixel, toMercator, type Fit } from './trace/mercator';
import { parseTraceFile } from './trace/traceFile';
import type { Rgb } from './trace/raster';

const USAGE = 'Usage: npm run trace -- legend <png> | trace <png> --out <dir> [--center lon,lat]'
  + ' | load <geojson> --target phaser_june_dev|phaser_june';

async function decodePng(file: string): Promise<Rgb> {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 3) throw new Error(`${file}: expected 3 channels after removing alpha, got ${info.channels}.`);
  return { width: info.width, height: info.height, data: new Uint8Array(data.buffer, data.byteOffset, data.length) };
}

function baseOf(png: string): string {
  return path.basename(png, '.png');
}

async function readSidecar(png: string): Promise<Sidecar> {
  const file = path.join(path.dirname(png), `${baseOf(png)}.json`);
  return parseSidecar(JSON.parse(await readFile(file, 'utf8')));
}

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
  const page = await decodePng(png);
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

interface Finished {
  legend: string;
  geometry: { type: 'MultiPolygon'; coordinates: LonLat[][][] };
  areaKm2: number;
  parts: number;
  points: number;
}

/**
 * Plan Goal 2 step 7: the rings (EPSG:3857, even-odd nesting) → a valid 4326 MultiPolygon, simplified by half a
 * pixel. Refuses unless the result is valid, a MULTIPOLYGON and not empty.
 */
async function finish(tx: postgres.TransactionSql, result: TraceResult): Promise<Finished[]> {
  const tolerance = 0.5 / result.fit.s;
  const finished: Finished[] = [];
  for (const k of result.classes) {
    const lines = JSON.stringify({ type: 'MultiLineString', coordinates: k.rings });
    const [row] = await tx.unsafe<FinishRow[]>(FINISH_SQL, [lines, tolerance]);
    if (!row?.g || !row.valid || row.type !== 'MULTIPOLYGON' || !row.parts) {
      throw new TraceRefusal('postgis: not a valid multipolygon', { legend: k.legend, valid: row?.valid ?? false, type: row?.type ?? 'none', parts: row?.parts ?? 0 });
    }
    finished.push({ legend: k.legend, geometry: JSON.parse(row.g), areaKm2: row.km2 ?? 0, parts: row.parts, points: row.points ?? 0 });
  }
  return finished;
}

function featureCollection(id: MapId, png: string, sidecar: Sidecar, result: TraceResult, finished: Finished[]) {
  const r = result.report;
  return {
    type: 'FeatureCollection',
    features: finished.map((f, i) => {
      const { presence, origin, seasonal } = result.classes[i].codes;
      return {
        type: 'Feature',
        properties: {
          traced: true,
          id_no: id.idNo,
          assessment_id: id.assessmentId,
          redlist_url: id.redlistUrl,
          citation: sidecar.citation,
          legend: f.legend,
          presence,
          origin,
          seasonal,
          map_file: path.basename(png),
          traced_on: new Date().toISOString().slice(0, 10),
          fit: { s: result.fit.s, x0: result.fit.x0, y0: result.fit.y0, inliers: r.inliers, rms_px: r.rmsPx, km_per_px: r.kmPerPx },
        },
        geometry: f.geometry,
      };
    }),
  };
}

/** SVG path data for lon/lat lines through the fit, in frame pixels; lines wholly off the frame are dropped. */
function pathData(fit: Fit, lines: LonLat[][]): string {
  const size = FRAME.size;
  const out: string[] = [];
  for (const line of lines) {
    const pts = line.map(([lon, lat]) => mercatorToPixel(fit, ...toMercator(lon, lat)));
    if (!pts.some(([x, y]) => x >= -10 && y >= -10 && x <= size + 10 && y <= size + 10)) continue;
    out.push(`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`);
  }
  return out.join('');
}

/** The frame with Natural Earth (1 px yellow: the fit check) and the trace's outline (2 px magenta). */
async function writeOverlay(file: string, frame: Rgb, fit: Fit, reference: LonLat[][], finished: Finished[]): Promise<void> {
  const size = FRAME.size;
  const outline = finished.flatMap((f) => f.geometry.coordinates.flat());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">`
    + `<path d="${pathData(fit, reference)}" fill="none" stroke="#FFFF00" stroke-width="1"/>`
    + `<path d="${pathData(fit, outline)}" fill="none" stroke="#FF00FF" stroke-width="2"/></svg>`;
  await sharp(Buffer.from(frame.data), { raw: { width: size, height: size, channels: 3 } })
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 85 })
    .toFile(file);
}

function runStats(started: number): { elapsedS: number; maxRssMb: number } {
  return { elapsedS: Number(((Date.now() - started) / 1000).toFixed(1)), maxRssMb: Math.round(process.resourceUsage().maxRSS / 1024) };
}

async function trace(png: string, out: string, center: LonLat | undefined): Promise<void> {
  const started = Date.now();
  const base = baseOf(png);
  await mkdir(out, { recursive: true });
  const sql = connect();
  try {
    const id = parseMapFileName(path.basename(png));
    const sidecar = await readSidecar(png);
    const page = await decodePng(png);
    // Read-only: the reference, the trace and the finishing in one transaction that can't write.
    const done = await sql.begin('read only', async (tx) => {
      checkTemplate(page);
      const frame = cropFrame(page);
      const window = referenceWindow(frame, firstGuess(page, frame, sidecar.scaleBarKm, center));
      const reference = await fetchReference(tx, window);
      const result = traceMap(page, sidecar, reference, { center });
      return { frame, reference, result, finished: await finish(tx, result) };
    });
    const { frame, reference, result, finished } = done;
    await writeFile(path.join(out, `${base}.geojson`), `${JSON.stringify(featureCollection(id, png, sidecar, result, finished))}\n`);
    await writeOverlay(path.join(out, `${base}.overlay.jpg`), frame, result.fit, reference, finished);
    const areas: Metrics = {};
    finished.forEach((f, i) => {
      areas[`class${i + 1}`] = f.legend;
      areas[`areaKm2_${i + 1}`] = f.areaKm2;
      areas[`polygons${i + 1}`] = f.parts;
      areas[`points${i + 1}`] = f.points;
    });
    const report = { map: path.basename(png), ...result.report, ...areas, ...runStats(started) };
    await writeFile(path.join(out, `${base}.report.txt`), `${metricLines(report)}\n`);
    console.log(`traced ${base}: ${finished.map((f) => `${f.legend} ${f.areaKm2} km² in ${f.parts} part(s)`).join('; ')} (${report.elapsedS} s, ${report.maxRssMb} MB)`);
  } catch (error) {
    if (!(error instanceof TraceRefusal)) throw error;
    const stats: Metrics = { map: path.basename(png), ...runStats(started) };
    await writeFile(path.join(out, `${base}.refused.txt`), `reason=${error.reason}\n${metricLines({ ...error.metrics, ...stats })}\n`);
    throw error;
  } finally {
    await sql.end();
  }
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
  if (mode === 'load') {
    const target = option(rest, '--target');
    if (!input?.endsWith('.geojson') || !target) throw new Error(USAGE);
    return load(input, target);
  }
  if (!input || !input.endsWith('.png')) throw new Error(USAGE);
  if (mode === 'legend') return legend(input);
  if (mode === 'trace') {
    const out = option(rest, '--out');
    if (!out) throw new Error(USAGE);
    return trace(input, out, parseCenter(option(rest, '--center')));
  }
  throw new Error(USAGE);
});
