// Shape of GET /api/clue-game/pool: every species with clues, plus their clues and
// facts, built from database rows (or the same rows in db/content/*.json).
import type { SpeciesClueCategory } from '@/clueGame/categories';
import { renderCitation, type CitationSource, type Citation, type CitedPage } from '@/clueGame/citations';

/** A reusable Wikimedia Commons photo; the credit and license must be shown with it. */
export interface SpeciesPhoto { url: string; credit: string; license: string; page: string }

export interface PoolSpecies {
  id: number;
  commonName: string;
  scientificName: string;
  className: string | null;
  taxonOrder: string | null;
  family: string | null;
  genus: string | null;
  /** IUCN Red List category code, e.g. 'EN'. */
  conservationCode: string | null;
  /** The species' latest Red List assessment. */
  redlistUrl?: string | null;
  photo?: SpeciesPhoto | null;
}

export interface PoolClue {
  id: number;
  speciesId: number;
  category: SpeciesClueCategory;
  label: string;
  compareTags: string[];
  revealOrder: number;
  isFiltering: boolean;
  /** Where the clue's fact comes from (content_sources), for a source link. */
  source?: { name: string; url: string | null } | null;
}

export interface PoolFact {
  /** species id x 100 + position in the profile, so it sorts in the profile's order. */
  id?: number;
  speciesId: number;
  category: string;
  text: string;
  sortOrder: number;
  /** Where the fact comes from (content_sources), for a source link. */
  source?: { name: string; url: string | null } | null;
}

export interface CluePool {
  species: PoolSpecies[];
  clues: PoolClue[];
  facts: PoolFact[];
  /** Citation per cited page URL (clue and fact sources), for the Sources list after a round. */
  citations: Record<string, Citation>;
}

export const POOL_URL = '/api/clue-game/pool/';
/** What a screen says when that request fails. */
export const POOL_LOAD_ERROR = 'Could not load the animals. Check the connection and reload.';

/** The animal with this scientific name. */
export const animalNamed = (pool: Pick<CluePool, 'species'>, name: string): PoolSpecies | undefined => pool.species.find(({ scientificName }) => scientificName === name);

/** The citation data joined into the pool: the source registry, the pages' entries, and pages to cite that no clue or fact does. */
export interface CitationData { registry: readonly CitationSource[]; pages: Readonly<Record<string, CitedPage>>; extra?: ReadonlyArray<{ source: string; url: string }> }

/** Content rows as stored (snake_case columns); extra columns are ignored. */
export interface ContentRows {
  species: Array<{
    id: number; common_name: string; scientific_name: string; class: string | null; taxon_order: string | null; family: string | null; genus: string | null;
    conservation_code: string | null; redlist_url?: string | null;
    photo_url?: string | null; photo_credit?: string | null; photo_license?: string | null; photo_page?: string | null;
  }>;
  clues: Array<{ id: number; species_id: number; category: string; label: string; compare_tags: string[] | null; reveal_order: number; is_filtering: boolean; source_key?: string | null; source_name?: string | null; source_url?: string | null }>;
  facts: Array<{ id?: number; species_id: number; category: string; fact_text: string; sort_order: number; source_key?: string | null; source_name?: string | null; source_url?: string | null }>;
}

type SourceColumns = { source_key?: string | null; source_name?: string | null; source_url?: string | null };

/** The pool: every species that has clues, with its clues and facts in reveal order, and their pages' citations. */
export function poolFromRows({ species, clues, facts }: ContentRows, { registry, pages, extra = [] }: CitationData): CluePool {
  const playable = new Set(clues.map(clue => clue.species_id));
  const byOrder = <T>(key: (row: T) => [number, string, number]) => (a: T, b: T) => {
    const [x, y] = [key(a), key(b)];
    return x[0] - y[0] || x[1].localeCompare(y[1]) || x[2] - y[2];
  };
  const byKey = new Map(registry.map(source => [source.key, source]));
  // DB rows carry the registry's name (joined); rows built from profiles carry only the key.
  const sourceOf = (row: SourceColumns) => {
    const name = row.source_name ?? (row.source_key ? byKey.get(row.source_key)?.name : undefined);
    return name ? { name, url: row.source_url ?? null } : null;
  };
  // One citation per distinct clue, fact or extra page that renders one: a full-citation source only when
  // complete, any other with its fallback. A page without one shows as name + link.
  const citations: Record<string, Citation> = {};
  for (const { source_key: key, source_url: url } of [...clues, ...facts, ...extra.map(({ source, url }) => ({ source_key: source, source_url: url }))] as SourceColumns[]) {
    const source = key ? byKey.get(key) : undefined;
    if (!source || !url || url in citations) continue;
    const { citation } = renderCitation(source, url, pages[url]);
    if (citation) citations[url] = citation;
  }
  return {
    species: species.filter(row => playable.has(row.id)).sort((a, b) => a.id - b.id).map(row => ({
      id: row.id, commonName: row.common_name, scientificName: row.scientific_name, className: row.class,
      taxonOrder: row.taxon_order, family: row.family, genus: row.genus, conservationCode: row.conservation_code,
      redlistUrl: row.redlist_url ?? null,
      photo: row.photo_url ? { url: row.photo_url, credit: row.photo_credit ?? '', license: row.photo_license ?? '', page: row.photo_page ?? row.photo_url } : null,
    })),
    clues: [...clues].sort(byOrder(row => [row.species_id, row.category, row.reveal_order])).map(row => ({
      id: row.id, speciesId: row.species_id, category: row.category as SpeciesClueCategory, label: row.label,
      compareTags: row.compare_tags ?? [], revealOrder: row.reveal_order, isFiltering: row.is_filtering,
      source: sourceOf(row),
    })),
    facts: facts.filter(row => playable.has(row.species_id)).sort(byOrder(row => [row.species_id, row.category, row.sort_order]))
      .map(row => ({
        ...(row.id !== undefined ? { id: row.id } : {}), speciesId: row.species_id, category: row.category, text: row.fact_text, sortOrder: row.sort_order,
        source: sourceOf(row),
      })),
    citations,
  };
}

/** Species that can be a mystery: they have at least one clue. */
export function playableSpeciesIds(pool: Pick<CluePool, 'clues'>): number[] {
  return [...new Set(pool.clues.map(clue => clue.speciesId))].sort((a, b) => a - b);
}

/** Text that stands in for "nothing here" ("None", "N/A"); never shown to players. */
export function isPlaceholderText(text: string): boolean {
  return /^(none|n\/a|unknown|-)?\.?$/i.test(text.trim());
}

/** An animal's key facts (facts first, then key-fact clues), without repeats; a repeated line keeps its first source. */
export function keyFacts(pool: Pick<CluePool, 'facts' | 'clues'>, speciesId: number): Array<{ text: string; source: NonNullable<PoolFact['source']> | null }> {
  const lines = [
    ...pool.facts.filter(fact => fact.speciesId === speciesId && fact.category === 'key_fact').map(fact => ({ text: fact.text, source: fact.source ?? null })),
    ...pool.clues.filter(clue => clue.speciesId === speciesId && clue.category === 'key_fact').map(clue => ({ text: clue.label, source: clue.source ?? null })),
  ];
  return lines.filter((line, i) => lines.findIndex(other => other.text === line.text) === i);
}

/** Tag prefixes of the generated range clues (profileClues: realms, then countries). */
const RANGE_TAG_PREFIXES = ['realm:', 'country:'];

/**
 * The citation of the page an animal's range clues cite, or null. Only a traced range's page has one
 * (sources.json `iucn_range_traced`, `birdlife_range`); the IUCN range maps cite no page, so the 78 get null.
 */
export function rangeCredit(pool: Pick<CluePool, 'clues' | 'citations'>, speciesId: number): Citation | null {
  const clue = pool.clues.find(row => row.speciesId === speciesId && row.compareTags.some(tag => RANGE_TAG_PREFIXES.some(prefix => tag.startsWith(prefix))));
  const url = clue?.source?.url;
  return (url && pool.citations[url]) || null;
}
