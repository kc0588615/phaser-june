// Builds small zips and xlsx workbooks in code for the xlsx reader's tests (no fixture files).
import { crc32, deflateRawSync } from 'node:zlib';

export type ZipEntry = {
  name: string;
  data: string | Buffer;
  method?: number; // default 8 (deflate); 0 stores
  flags?: number; // general-purpose flags, e.g. 1 = encrypted
  crc?: number; // overrides the real CRC
  compressed?: Buffer; // overrides the compressed bytes
  zip64Sizes?: boolean; // writes 0xFFFFFFFF sizes, as zip64 does
};

export type ZipOptions = { noEocd?: boolean; zip64Eocd?: boolean; zip64Locator?: boolean };

export function makeZip(entries: ZipEntry[], opts: ZipOptions = {}): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const e of entries) {
    const raw = Buffer.from(e.data);
    const method = e.method ?? 8;
    const body = e.compressed ?? (method === 8 ? deflateRawSync(raw) : raw);
    const crc = (e.crc ?? crc32(raw)) >>> 0;
    const name = Buffer.from(e.name, 'utf8');
    const flags = (e.flags ?? 0) | 0x800; // UTF-8 names
    const csize = e.zip64Sizes ? 0xffffffff : body.length;
    const usize = e.zip64Sizes ? 0xffffffff : raw.length;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(csize, 18);
    local.writeUInt32LE(usize, 22);
    local.writeUInt16LE(name.length, 26);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(flags, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(csize, 20);
    central.writeUInt32LE(usize, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);

    locals.push(local, name, body);
    centrals.push(central, name);
    offset += 30 + name.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(opts.zip64Eocd ? 0xffff : entries.length, 8);
  eocd.writeUInt16LE(opts.zip64Eocd ? 0xffff : entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(opts.zip64Eocd ? 0xffffffff : offset, 16);
  const parts = [...locals, cd];
  if (opts.zip64Locator) {
    const locator = Buffer.alloc(20);
    locator.writeUInt32LE(0x07064b50, 0);
    parts.push(locator);
  }
  if (!opts.noEocd) parts.push(eocd);
  return Buffer.concat(parts);
}

const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export type Sheet = { name: string; file: string; rows: string };

// A workbook whose sheets appear in the given order; `file` is the worksheet's path under xl/ (e.g. worksheets/sheet3.xml).
export function workbookEntries(sheets: Sheet[], strings: string[] | null, extra: ZipEntry[] = []): ZipEntry[] {
  const sheetTags = sheets.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 5}" r:id="rId${i + 1}"/>`).join('');
  const rels = sheets
    .map((s, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="${s.file}"/>`)
    .concat(strings ? [`<Relationship Id="rId99" Type="${REL}/sharedStrings" Target="sharedStrings.xml"/>`] : [])
    .join('');
  const entries: ZipEntry[] = [
    { name: '[Content_Types].xml', data: '<?xml version="1.0"?><Types/>' },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0"?><workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${sheetTags}</sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: `<?xml version="1.0"?><Relationships xmlns="${REL}/package">${rels}</Relationships>` },
    ...sheets.map((s) => ({ name: `xl/${s.file}`, data: worksheet(s.rows) })),
  ];
  if (strings) entries.push({ name: 'xl/sharedStrings.xml', data: sharedStrings(strings) });
  return [...entries, ...extra];
}

export const worksheet = (rows: string) =>
  `<?xml version="1.0"?><worksheet xmlns="${MAIN}"><sheetData>${rows}</sheetData></worksheet>`;

// Each item is the inner XML of one <si>: a plain `<t>…</t>` or rich `<r>…</r>` runs.
export const sharedStrings = (items: string[]) =>
  `<?xml version="1.0"?><sst xmlns="${MAIN}" count="${items.length}" uniqueCount="${items.length}">${items.map((x) => `<si>${x}</si>`).join('')}</sst>`;
