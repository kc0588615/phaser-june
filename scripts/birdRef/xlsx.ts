// Minimal xlsx sheet reader for AVONET's workbook (plan 2026-12-06-cc-birds-list, D2), on Node built-ins only.
// Reads only what that file holds: a plain zip (deflate entries, no zip64, no encryption), a sheet found by name through
// xl/workbook.xml and its rels, shared strings, and number cells. Anything else throws, naming the entry or cell.
// Only the entries the sheet needs are inflated (the workbook's 91 MB raw-data sheet is never touched).
import { crc32, inflateRawSync } from 'node:zlib';

type ZipEntry = { name: string; flags: number; method: number; crc: number; csize: number; usize: number; offset: number };

const EOCD = 0x06054b50;
const ZIP64_LOCATOR = 0x07064b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;

function centralDirectory(zip: Buffer): Map<string, ZipEntry> {
  let eocd = -1;
  for (let p = zip.length - 22; p >= Math.max(0, zip.length - 22 - 0xffff); p--) {
    if (zip.readUInt32LE(p) === EOCD) {
      eocd = p;
      break;
    }
  }
  if (eocd < 0) throw new Error('xlsx: no end of central directory record (not a zip)');
  const count = zip.readUInt16LE(eocd + 10);
  const cdOffset = zip.readUInt32LE(eocd + 16);
  if (
    zip.readUInt16LE(eocd + 8) === 0xffff || count === 0xffff ||
    zip.readUInt32LE(eocd + 12) === 0xffffffff || cdOffset === 0xffffffff ||
    (eocd >= 20 && zip.readUInt32LE(eocd - 20) === ZIP64_LOCATOR)
  ) {
    throw new Error('xlsx: zip64 archives are not supported');
  }
  const entries = new Map<string, ZipEntry>();
  let p = cdOffset;
  for (let n = 0; n < count; n++) {
    if (p + 46 > zip.length || zip.readUInt32LE(p) !== CENTRAL) throw new Error(`xlsx: bad central directory entry ${n}`);
    const nameLen = zip.readUInt16LE(p + 28);
    const e: ZipEntry = {
      name: zip.toString('utf8', p + 46, p + 46 + nameLen),
      flags: zip.readUInt16LE(p + 8),
      method: zip.readUInt16LE(p + 10),
      crc: zip.readUInt32LE(p + 16),
      csize: zip.readUInt32LE(p + 20),
      usize: zip.readUInt32LE(p + 24),
      offset: zip.readUInt32LE(p + 42),
    };
    if (e.csize === 0xffffffff || e.usize === 0xffffffff || e.offset === 0xffffffff) {
      throw new Error(`xlsx: zip64 entry ${e.name} is not supported`);
    }
    if (e.flags & 1) throw new Error(`xlsx: encrypted entry ${e.name} is not supported`);
    if (e.method !== 8) throw new Error(`xlsx: compression method ${e.method} in entry ${e.name} is not supported`);
    entries.set(e.name, e);
    p += 46 + nameLen + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
  }
  return entries;
}

function inflate(zip: Buffer, entries: Map<string, ZipEntry>, name: string): string {
  const e = entries.get(name);
  if (!e) throw new Error(`xlsx: entry ${name} is missing`);
  if (zip.readUInt32LE(e.offset) !== LOCAL) throw new Error(`xlsx: bad local header for entry ${name}`);
  const start = e.offset + 30 + zip.readUInt16LE(e.offset + 26) + zip.readUInt16LE(e.offset + 28);
  let data: Buffer;
  try {
    data = inflateRawSync(zip.subarray(start, start + e.csize));
  } catch (err) {
    throw new Error(`xlsx: entry ${name} does not inflate: ${(err as Error).message}`);
  }
  if (data.length !== e.usize || crc32(data) >>> 0 !== e.crc) throw new Error(`xlsx: CRC or size mismatch in entry ${name}`);
  return data.toString('utf8');
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

// One pass, so "&amp;lt;" becomes "&lt;", never "<".
function decode(s: string): string {
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|\w+);/g, (m, ref: string) => {
    if (ref[0] === '#') return String.fromCodePoint(ref[1] === 'x' ? parseInt(ref.slice(2), 16) : Number(ref.slice(1)));
    if (ref in ENTITIES) return ENTITIES[ref];
    throw new Error(`xlsx: unknown XML entity ${m}`);
  });
}

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, k, v] of tag.matchAll(/([\w:]+)="([^"]*)"/g)) out[k] = decode(v);
  return out;
}

// Resolves a rels Target (relative to xl/, or absolute from the package root).
const target = (t: string) => (t.startsWith('/') ? t.slice(1) : `xl/${t}`);

function sharedStrings(xml: string): string[] {
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(([, si]) =>
    [...si.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(([, t]) => decode(t)).join(''),
  );
}

// "AK" -> 36
function columnIndex(letters: string): number {
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export function readSheet(file: Buffer, sheet: string): string[][] {
  const entries = centralDirectory(file);
  const sheetTag = [...inflate(file, entries, 'xl/workbook.xml').matchAll(/<sheet\s[^>]*>/g)]
    .map(([tag]) => attrs(tag))
    .find((a) => a.name === sheet);
  if (!sheetTag) throw new Error(`xlsx: no sheet named "${sheet}"`);
  const rels = [...inflate(file, entries, 'xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s[^>]*>/g)].map(([tag]) => attrs(tag));
  const rel = rels.find((r) => r.Id === sheetTag['r:id']);
  if (!rel) throw new Error(`xlsx: sheet "${sheet}" has no relationship ${sheetTag['r:id']}`);
  const sstRel = rels.find((r) => r.Type?.endsWith('/sharedStrings'));
  const strings = sstRel ? sharedStrings(inflate(file, entries, target(sstRel.Target))) : [];
  const sheetName = target(rel.Target);
  const xml = inflate(file, entries, sheetName);

  const rows: string[][] = [];
  let width = 0;
  for (const [, rowAttrs, body] of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const r = Number(attrs(rowAttrs).r);
    if (!Number.isInteger(r) || r < 1) throw new Error(`xlsx: ${sheet}: a row has no valid r attribute`);
    if (rows[r - 1]) throw new Error(`xlsx: ${sheet}: row ${r} appears twice`);
    const cells: string[] = [];
    for (const [, cellAttrs, inner = ''] of (body ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const a = attrs(cellAttrs);
      const ref = /^([A-Z]{1,3})([0-9]+)$/.exec(a.r ?? '');
      if (!ref || Number(ref[2]) !== r) throw new Error(`xlsx: ${sheet}: cell ${a.r ?? '(no r)'} is not in row ${r}`);
      const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
      let value: string;
      if (a.t === 's') {
        const i = Number(v);
        if (!Number.isInteger(i) || i < 0 || i >= strings.length) throw new Error(`xlsx: ${sheet}: cell ${a.r}: no shared string ${v}`);
        value = strings[i];
      } else if (a.t === undefined || a.t === 'n') {
        const n = v === undefined ? NaN : Number(v);
        if (v !== undefined && (v.trim() === '' || !Number.isFinite(n))) throw new Error(`xlsx: ${sheet}: cell ${a.r}: "${v}" is not a number`);
        value = v === undefined ? '' : String(n);
      } else {
        throw new Error(`xlsx: ${sheet}: cell ${a.r}: cell type t="${a.t}" is not supported`);
      }
      cells[columnIndex(ref[1])] = value;
    }
    rows[r - 1] = cells;
    width = Math.max(width, cells.length);
  }
  return Array.from(rows, (cells = []) => Array.from({ length: width }, (_, i) => cells[i] ?? ''));
}
