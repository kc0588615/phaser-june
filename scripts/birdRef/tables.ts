// Parsed rows (header first) -> the rows of the four ref tables (plan 2026-12-06-cc-birds-list, D2/D3).
// Columns are found by header name; extra columns are ignored. 'NA' and '' become null. Keys are checked for
// duplicates and nulls. Every throw names the file, the row (the header is row 1) and the column.
// Row objects use the D3 column names, so the loader can pass them to json_populate_recordset as they are.

export type BirdlifeRow = {
  sis_id: number; scientific_name: string; common_name: string | null; family_en: string | null; rl_category: string;
  pe: boolean; pew: boolean; seabird: boolean; migratory_status: string | null;
};
export type AvonetRow = {
  species: string; family: string | null; taxon_order: string | null; mass_g: number | null; mass_source: string | null;
  inference: string | null; traits_inferred: string | null; beak_culmen_mm: number | null; tarsus_mm: number | null;
  tail_mm: number | null; habitat: string | null; habitat_density: number | null; migration: number | null;
  trophic_level: string | null; trophic_niche: string | null; primary_lifestyle: string | null;
  centroid_lat: number | null; centroid_lon: number | null; range_km2: number | null;
};
export type CrosswalkRow = { birdlife_name: string | null; ebird_name: string | null; match_type: string };
export type EbirdRow = {
  version: string; species_code: string; scientific_name: string; common_name: string | null; taxon_order: string | null;
  family_sci_name: string | null; extinct: boolean;
};

const NUMBER = /^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

// One data row's typed cell readers, each failing with file, row and column.
type Cell = {
  fail(col: string, why: string): never;
  text(col: string): string | null;
  key(col: string): string;
  num(col: string): number | null;
  int(col: string, min: number, max: number): number | null;
  member<T>(col: string, values: Record<string, T>): T;
};

function readTable<T>(rows: string[][], file: string, required: string[], read: (c: Cell) => T): T[] {
  const [header = [], ...data] = rows;
  const index = new Map<string, number>();
  for (const col of required) {
    const i = header.indexOf(col);
    if (i < 0) throw new Error(`${file}: required column "${col}" is missing`);
    index.set(col, i);
  }
  return data.map((cells, k) => {
    const fail = (col: string, why: string): never => {
      throw new Error(`${file}: row ${k + 2}, column ${col}: ${why}`);
    };
    const raw = (col: string) => cells[index.get(col)!] ?? '';
    const text = (col: string) => {
      const v = raw(col);
      return v === '' || v === 'NA' ? null : v;
    };
    const num = (col: string) => {
      const v = text(col);
      if (v === null) return null;
      if (!NUMBER.test(v)) fail(col, `"${v}" is not a number`);
      return Number(v);
    };
    return read({
      fail,
      text,
      key: (col) => text(col) ?? fail(col, 'key is empty'),
      num,
      int: (col, min, max) => {
        const v = text(col);
        if (v === null) return null;
        const n = Number(v);
        if (!/^-?\d+$/.test(v) || n < min || n > max) fail(col, `"${v}" is not an integer ${min}–${max}`);
        return n;
      },
      member: (col, values) => {
        const v = raw(col);
        if (!Object.hasOwn(values, v)) fail(col, `"${v}" is not one of ${Object.keys(values).map((x) => JSON.stringify(x)).join(', ')}`);
        return values[v];
      },
    });
  });
}

// Throws on the first row whose key was already seen; `label` names the key's column(s).
function unique<T>(rows: T[], file: string, label: string, key: (r: T) => string): T[] {
  const seen = new Set<string>();
  rows.forEach((r, k) => {
    const v = key(r);
    if (seen.has(v)) throw new Error(`${file}: row ${k + 2}, column ${label}: duplicate key ${v}`);
    seen.add(v);
  });
  return rows;
}

const TRUE_FALSE = { True: true, False: false };
// The RL categories the 2026-12-05 BirdLife file holds (S3's distinct-value pass).
const RL_CATEGORIES = Object.fromEntries(['LC', 'NT', 'VU', 'EN', 'CR', 'EX', 'DD', 'EW'].map((c) => [c, c]));

export function birdlifeRows(rows: string[][], file: string): BirdlifeRow[] {
  const out = readTable(rows, file,
    ['SIS ID', 'Scientific name', 'Common name', 'Family', 'RL Category', 'PE', 'PEW', 'Seabird', 'Migratory status'],
    (c) => ({
      sis_id: c.int('SIS ID', 1, Number.MAX_SAFE_INTEGER) ?? c.fail('SIS ID', 'key is empty'),
      scientific_name: c.key('Scientific name'),
      common_name: c.text('Common name'),
      family_en: c.text('Family'),
      rl_category: c.member('RL Category', RL_CATEGORIES),
      pe: c.member('PE', TRUE_FALSE),
      pew: c.member('PEW', TRUE_FALSE),
      seabird: c.member('Seabird', TRUE_FALSE),
      migratory_status: c.text('Migratory status'),
    }));
  unique(out, file, 'SIS ID', (r) => String(r.sis_id));
  return unique(out, file, 'Scientific name', (r) => r.scientific_name);
}

export function avonetRows(rows: string[][], file: string): AvonetRow[] {
  const out = readTable(rows, file,
    ['Species1', 'Family1', 'Order1', 'Mass', 'Mass.Source', 'Inference', 'Traits.inferred', 'Beak.Length_Culmen', 'Tarsus.Length',
      'Tail.Length', 'Habitat', 'Habitat.Density', 'Migration', 'Trophic.Level', 'Trophic.Niche', 'Primary.Lifestyle',
      'Centroid.Latitude', 'Centroid.Longitude', 'Range.Size'],
    (c) => ({
      species: c.key('Species1'),
      family: c.text('Family1'),
      taxon_order: c.text('Order1'),
      mass_g: c.num('Mass'),
      mass_source: c.text('Mass.Source'),
      inference: c.text('Inference'),
      traits_inferred: c.text('Traits.inferred'),
      beak_culmen_mm: c.num('Beak.Length_Culmen'),
      tarsus_mm: c.num('Tarsus.Length'),
      tail_mm: c.num('Tail.Length'),
      habitat: c.text('Habitat'),
      habitat_density: c.int('Habitat.Density', 1, 3),
      migration: c.int('Migration', 1, 3),
      trophic_level: c.text('Trophic.Level'),
      trophic_niche: c.text('Trophic.Niche'),
      primary_lifestyle: c.text('Primary.Lifestyle'),
      centroid_lat: c.num('Centroid.Latitude'),
      centroid_lon: c.num('Centroid.Longitude'),
      range_km2: c.num('Range.Size'),
    }));
  return unique(out, file, 'Species1', (r) => r.species);
}

export function crosswalkRows(rows: string[][], file: string): CrosswalkRow[] {
  const out = readTable(rows, file, ['Species1', 'Species2', 'Match.type'], (c) => {
    const birdlife_name = c.text('Species1');
    const ebird_name = c.text('Species2');
    if (birdlife_name === null && ebird_name === null) c.fail('Species1, Species2', 'both names are empty');
    return { birdlife_name, ebird_name, match_type: c.key('Match.type') };
  });
  // Nulls count as equal, as the table's UNIQUE NULLS NOT DISTINCT does.
  return unique(out, file, 'Species1 + Species2', (r) => JSON.stringify([r.birdlife_name, r.ebird_name]));
}

export function ebirdRows(rows: string[][], version: string, file: string): EbirdRow[] {
  const out = readTable(rows, file,
    ['SPECIES_CODE', 'SCIENTIFIC_NAME', 'COMMON_NAME', 'CATEGORY', 'ORDER', 'FAMILY_SCI_NAME', 'EXTINCT'],
    (c) => {
      c.member('CATEGORY', { species: true });
      return {
        version,
        species_code: c.key('SPECIES_CODE'),
        scientific_name: c.key('SCIENTIFIC_NAME'),
        common_name: c.text('COMMON_NAME'),
        taxon_order: c.text('ORDER'), // ORDER is the Latin order; TAXON_ORDER is only a sort number
        family_sci_name: c.text('FAMILY_SCI_NAME'),
        extinct: c.member('EXTINCT', { true: true, '': false }),
      };
    });
  unique(out, file, 'SPECIES_CODE', (r) => r.species_code);
  return unique(out, file, 'SCIENTIFIC_NAME', (r) => r.scientific_name);
}
