// An animal's page as data (plan 2026-12-30-cc-animal-page, items 1 to 3): its links, rows, map credit and
// field notes, for the round-end card and the Field Journal. What a running round keeps back (spoilers.ts) is
// left out here, sources too, so a component can't show it by mistake. Every word is the record's or a label
// table's. Pure.
import { GEM_CATEGORIES, gemCategoryOf } from '@/clueGame/categories';
import type { Citation } from '@/clueGame/citations';
import { rangeCredit, type CluePool, type PoolClue, type PoolSpecies } from '@/clueGame/pool';
import { REALM_LABEL, countryNamesIn, traitDetail } from '@/clueGame/profiles';
import { FAMILY_TREE_RANKS, prefixOf, traitLabel, type Animal, type FieldNote, type Source } from '@/clueGame/questionMatch';
import { isKept, type KeptBack } from '@/clueGame/spoilers';
import { isRealmTag, neverAsked } from '@/clueGame/traits';

/** e.g. "Over 10 young", with the record's own sentence: "A female lays 9 to 38 round eggs." */
export interface PagePart { text: string; detail: string | null; source: Source | null }
/** `tag`: the one its count is kept under. `latin`: the group's or realm's own name, beside its plain one. */
export interface PageRow { key: string; label: string; parts: PagePart[]; tag?: string; latin?: string }
export interface AnimalPageData {
  links: { label: string; url: string }[];
  classification: PageRow[];
  places: PageRow[];
  body: PageRow[];
  /** null: kept back. `credit`: the range's own, where it has one. */
  map: { credit: Citation | null } | null;
  /** null: kept back. Each note once: the first three, then the rest in their groups. */
  notes: { total: number; first: FieldNote[]; groups: { label: string; notes: FieldNote[] }[] } | null;
  /** This animal is on a running round's board: say that the rest comes back when the round ends. */
  keptBack: boolean;
}

const RANK_LABEL: Record<typeof FAMILY_TREE_RANKS[number], string> = { class: 'Class', order: 'Order', family: 'Family' };
/** Each row of "Body and life" and the traits it shows. */
const BODY_ROWS: ReadonlyArray<{ key: string; label: string; traits: readonly string[] }> = [
  { key: 'covering', label: 'Covering', traits: ['covering'] },
  { key: 'size', label: 'Size', traits: ['size'] },
  { key: 'diet', label: 'Eats', traits: ['diet'] },
  { key: 'activity', label: 'Active', traits: ['activity', 'social'] },
  { key: 'young', label: 'Young', traits: ['birth', 'young'] },
  { key: 'lifespan', label: 'Lifespan', traits: ['lifespan'] },
];
/** The last group of notes: a category no group holds, from a newer content build in an older tab (the content check refuses it). */
const OTHER_NOTES = 'Other notes';
const FIRST_NOTES = 3;

/** "the land tortoises" -> "Land tortoises". */
const asLabel = (plain: string) => plain.replace(/^the /, '').replace(/^./, first => first.toUpperCase());
const bare = (text: string): PagePart => ({ text, detail: null, source: null });
const withParts = (rows: PageRow[]) => rows.filter(row => row.parts.length > 0);

/**
 * The species' own Animal Diversity Web page among the pages its record cites, under its current genus or an
 * older one: the epithet must match ("temminckii" and "temmincki" are one). A genus or family page has no
 * epithet, so it never does.
 */
function diversityWebPage(urls: ReadonlyArray<string | null | undefined>, scientificName: string): string | null {
  const plainEnd = (epithet: string | undefined) => epithet?.replace(/ii$/, 'i');
  const epithet = plainEnd(scientificName.split(' ')[1]);
  return urls.find(url => {
    const cited = /^https:\/\/animaldiversity\.org\/accounts\/[A-Z][a-z]+_([a-z-]+)\/$/.exec(url ?? '')?.[1];
    return cited !== undefined && plainEnd(cited) === epithet;
  }) ?? null;
}

function linksOf(pool: CluePool, species: PoolSpecies): AnimalPageData['links'] {
  const cited = [...pool.clues, ...pool.facts].filter(row => row.speciesId === species.id).map(row => row.source?.url);
  return [
    { label: 'IUCN Red List', url: species.redlistUrl ?? null },
    { label: 'Animal Diversity Web', url: diversityWebPage(cited, species.scientificName) },
  ].flatMap(({ label, url }) => (url ? [{ label, url }] : []));
}

/** The first three (key facts, then the record's own order), then the rest by group, in the groups' order. */
function notesOf(notes: readonly FieldNote[]): NonNullable<AnimalPageData['notes']> {
  const isKey = (note: FieldNote) => note.category === 'key_fact';
  const ordered = [...notes.filter(isKey), ...notes.filter(note => !isKey(note))];
  const first = ordered.slice(0, FIRST_NOTES);
  const rest = notes.filter(note => !first.includes(note));
  const groups = [...GEM_CATEGORIES, undefined]
    .map(group => ({ label: group?.label ?? OTHER_NOTES, notes: rest.filter(note => gemCategoryOf(note.category) === group) }))
    .filter(group => group.notes.length > 0);
  return { total: notes.length, first, groups };
}

export function animalPage(pool: CluePool, species: PoolSpecies, animal: Animal, kept: KeptBack | null): AnimalPageData {
  const onBoard = kept?.onBoard.has(animal.id) ?? false;
  const shows = (kind: string) => !isKept(kept, animal.id, kind);
  const own = pool.clues.filter(clue => clue.speciesId === animal.id);

  /** A trait's part: its label, sentence and source; only the label while its round runs. */
  const traitPart = (trait: string): PagePart[] => {
    const tagIn = (clue: PoolClue) => clue.compareTags.find(tag => prefixOf(tag) === trait);
    const clue = own.find(row => tagIn(row) !== undefined);
    if (!clue || !shows(trait)) return [];
    const tag = tagIn(clue)!;
    const detail = traitDetail(tag, clue.label);
    const source = clue.source ?? null;
    // "Not in trees" has no label: its sentence stands alone.
    if (neverAsked(tag)) return onBoard ? [] : [{ text: detail ?? clue.label, detail: null, source }];
    return [onBoard ? bare(traitLabel(tag)) : { text: traitLabel(tag), detail, source }];
  };
  const labelsOf = (kind: string) => (shows(kind) ? (animal.traits[kind] ?? []).map(tag => bare(traitLabel(tag))) : []);

  const classification = FAMILY_TREE_RANKS.filter(shows).map((rank): PageRow => {
    const { latin, plain } = animal.familyTree[rank];
    const tag = animal.tags.find(held => prefixOf(held) === rank);
    return { key: rank, label: RANK_LABEL[rank], parts: latin ? [bare(plain ? asLabel(plain) : latin)] : [], ...(plain ? { latin } : {}), ...(tag ? { tag } : {}) };
  });
  const { genus } = animal.familyTree;
  const realms = shows('realm') ? animal.tags.filter(isRealmTag) : [];
  const countries = shows('country') ? own.find(clue => clue.compareTags.some(tag => prefixOf(tag) === 'country')) : undefined;

  return {
    links: onBoard ? [] : linksOf(pool, species),
    classification: withParts([...classification, { key: 'genus', label: 'Genus', parts: genus ? [bare(genus)] : [] }]),
    places: withParts([
      ...realms.map((tag): PageRow => ({ key: tag, label: 'Region', parts: [bare(REALM_LABEL[tag].plain)], tag, latin: REALM_LABEL[tag].realm })),
      { key: 'countries', label: 'Countries', parts: countries ? [bare(countryNamesIn(countries.label))] : [] },
      { key: 'habitat', label: 'Habitat', parts: [...labelsOf('system'), ...labelsOf('habitat'), ...traitPart('trees')] },
    ]),
    body: withParts(BODY_ROWS.map(({ key, label, traits }) => ({ key, label, parts: traits.flatMap(traitPart) }))),
    map: onBoard ? null : { credit: rangeCredit(pool, animal.id) },
    notes: onBoard ? null : notesOf(animal.notes),
    keptBack: onBoard,
  };
}

/** Every fact's source in the page's reading order: the rows, the first notes, then the groups. */
export const pageSources = ({ classification, places, body, notes }: AnimalPageData): Array<Source | null> => [
  ...[...classification, ...places, ...body].flatMap(row => row.parts.map(part => part.source)),
  ...(notes ? [...notes.first, ...notes.groups.flatMap(group => group.notes)].map(note => note.source) : []),
];
