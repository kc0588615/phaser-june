// Animal profiles (db/content/animals/*.json) are the source of truth for Clue
// Match content. Each holds the animal's IUCN Red List data, a value for every
// shared trait (size, diet, habitats...) and its own clues and fun facts, each
// with a source. This module turns a profile into database rows: shared traits
// become template clues every animal gets, so decoys can share them and the
// answer shows itself slowly. Pure; scripts/content.ts loads the rows.
import type { SpeciesClueCategory } from '@/clueGame/categories';
import { FULL_CITATION_KEYS, renderCitation, type CitationSource, type CitedPage } from '@/clueGame/citations';
import type { ContentRows } from '@/clueGame/pool';
import { countryName, isoAliasTarget, regionOfCountry } from '@/clueGame/regions';
import { signProblems } from '@/clueGame/signs';
import { FAMILY_NAMES, ORDER_NAMES } from '@/clueGame/speciesInfo';
import { COMPLETE_PREFIXES, EXCLUSIVE_PREFIXES, prefixOf, type RealmTag } from '@/clueGame/traits';

export type Size = 'tiny' | 'small' | 'medium' | 'large' | 'huge';
export type Lifespan = 'short' | 'medium' | 'long';
export type Diet = 'plants' | 'meat' | 'insects' | 'mixed';
export type Activity = 'day' | 'night' | 'twilight' | 'any';
export type Birth = 'eggs' | 'live';
export type Young = 'one' | 'few' | 'many';
export type Social = 'alone' | 'pairs' | 'groups';
export type YesNo = 'yes' | 'no';
export type Covering = 'fur' | 'spines' | 'scales' | 'armor' | 'shell' | 'skin' | 'feathers';
export type System = 'terrestrial' | 'freshwater' | 'marine';
export type RedListCode = 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX' | 'DD';
export type NotPresentStatus = 'uncertain' | 'possibly-extinct' | 'extinct';
export type FactCategory = 'key_fact' | 'behavior' | 'diet_prey' | 'diet_flora' | 'life_description' | 'threat';

/** A shared trait's value, an optional detail sentence, and where it comes from (`url` when not the profile's page for that source). */
export interface Sourced<T> { value: T; note?: string; source: string; url?: string }

export interface AnimalProfile {
  id: number;
  commonName: string;
  scientificName: string;
  taxonomy: { class: string; order: string; family: string; genus: string };
  /** The number in redList.url, and the key into the range polygons (range_polygons.id_no). */
  iucnId: number;
  /**
   * trend: leave it out when the assessment doesn't give one. notPresent: countries the same assessment's Country
   * Occurrence list marks extinct, possibly extinct or presence uncertain; they leave the country clue and the regions.
   * alsoPresent: countries on the range map whose share is under `content -- ranges`' area line, kept by the owner's decision.
   */
  redList: { category: RedListCode; year: number; trend?: 'increasing' | 'stable' | 'decreasing' | 'unknown'; url: string; notPresent?: Array<{ code: string; status: NotPresentStatus }>; alsoPresent?: string[] };
  systems: System[];
  /** IUCN habitat classes and kinds, e.g. 'savanna', 'savanna:dry', 'rocky'. */
  habitats: string[];
  /** Metres above sea level, from the Red List. */
  elevation?: [number, number];
  /** Shared traits. Leave one out when no source documents it: missing data never rules a candidate out. */
  traits: {
    size?: Sourced<Size>;
    lifespan?: Sourced<Lifespan>;
    diet?: Sourced<Diet>;
    activity?: Sourced<Activity>;
    birth?: Sourced<Birth>;
    young?: Sourced<Young>;
    social?: Sourced<Social>;
    trees?: Sourced<YesNo>;
    covering?: Sourced<Covering>;
  };
  /** Written by `npm run content -- ranges` from the range maps (realms with at least 10% of the range; countries for the country clue). */
  range?: { realms: string[]; countries: Array<{ code: string; name: string }> };
  /** Clues only this animal has (tags make them deductive). */
  clues: Array<{ category: SpeciesClueCategory; text: string; tags?: string[]; source: string; url?: string }>;
  /** Fun facts. They become field notes after the hand-written clues: on the animal's page, the key_fact ones first; never witness notes (no tags). */
  facts: Array<{ category: FactCategory; text: string; source: string; url?: string }>;
  /** Source key (content_sources.key) -> the page used for this animal. */
  sources: Record<string, string>;
  /** null: checked, no photo of the right species (`photos` skips it). */
  photo?: { url: string; credit: string; license: string; page: string } | null;
}

/** A row of db/content/sources.json. `citeAs` and `license` feed citations (`@/clueGame/citations`); they aren't DB columns. */
export interface ContentSource { id: number; key: string; tier: 1 | 2 | 3 | 4; name: string; url: string; notes: string; citeAs?: string; license?: string }

const CLASS_TEXT: Record<string, string> = {
  amphibia: "It's an amphibian (class Amphibia).",
  reptilia: "It's a reptile (class Reptilia).",
  mammalia: "It's a mammal (class Mammalia).",
  aves: "It's a bird (class Aves).",
};

const SYSTEM_TEXT: Record<string, string> = {
  terrestrial: 'It lives on land.',
  freshwater: 'It lives in fresh water.',
  'freshwater,terrestrial': 'It lives on land and in fresh water.',
  marine: 'It lives in the sea.',
  'marine,terrestrial': 'It lives on land and in the sea.',
  'freshwater,marine': 'It lives in fresh water and in the sea.',
  'freshwater,marine,terrestrial': 'It lives on land, in fresh water and in the sea.',
};

const HABITAT_TEXT: Record<string, string> = {
  forest: 'It lives in forests.',
  savanna: 'It lives in savanna: grassland with scattered trees.',
  shrubland: 'It lives in shrubland, land covered in bushes.',
  grassland: 'It lives in grassland.',
  wetlands: 'It lives in wetlands: rivers, lakes, marshes or swamps.',
  rocky: 'It lives in rocky places like cliffs, boulder hills or mountain peaks.',
  caves: 'It lives in caves.',
  desert: 'It lives in desert.',
  marine: 'It lives along coasts or in the sea.',
};

const HABITAT_KIND_TEXT: Record<string, string> = {
  'forest:boreal': 'It lives in cold northern (boreal) forest.',
  'forest:subarctic': 'It lives in subarctic forest near the Arctic.',
  'forest:subantarctic': 'It lives in subantarctic forest, the cool rainy forests of the far south.',
  'forest:temperate': 'It lives in temperate forest, with warm summers and cold winters.',
  'forest:tropical_dry': 'It lives in tropical dry forest.',
  'forest:tropical_moist_lowland': 'It lives in tropical lowland rainforest.',
  'forest:mangrove': 'It lives in mangrove forest on tropical coasts.',
  'forest:tropical_swamp': 'It lives in tropical swamp forest.',
  'forest:tropical_moist_montane': 'It lives in tropical mountain rainforest (cloud forest).',
  'savanna:dry': 'It lives in dry savanna.',
  'savanna:moist': 'It lives in moist savanna.',
  'shrubland:boreal': 'It lives in cold northern shrubland.',
  'shrubland:temperate': 'It lives in temperate shrubland.',
  'shrubland:tropical_dry': 'It lives in tropical dry shrubland (thorn bush).',
  'shrubland:tropical_moist': 'It lives in tropical moist shrubland.',
  'shrubland:tropical_high_altitude': 'It lives in high mountain shrubland in the tropics.',
  'shrubland:mediterranean': 'It lives in Mediterranean-type shrubland, with dry summers and wet winters.',
  'grassland:tundra': 'It lives on the tundra, the treeless land of the far north.',
  'grassland:subarctic': 'It lives in subarctic grassland.',
  'grassland:temperate': 'It lives in temperate grassland, like prairie or steppe.',
  'grassland:tropical_dry': 'It lives in tropical dry grassland.',
  'grassland:tropical_seasonally_wet': 'It lives in tropical grassland that floods in the wet season.',
  'grassland:tropical_high_altitude': 'It lives in high mountain grassland in the tropics.',
  'wetlands:permanent_rivers': 'It lives in or by rivers and streams that flow all year.',
  'wetlands:seasonal_rivers': 'It lives by streams that only flow in the wet season.',
  'wetlands:shrub_wetlands': 'It lives in bushy wetlands.',
  'wetlands:bogs_marshes': 'It lives in bogs, marshes, swamps or fens.',
  'wetlands:permanent_lakes': 'It lives in lakes that hold water all year.',
  'wetlands:seasonal_lakes': 'It lives in lakes that fill up in the wet season.',
  'wetlands:permanent_marshes': 'It lives in small marshes and pools that hold water all year.',
  'wetlands:seasonal_marshes': 'It lives in pools that only fill in the wet season.',
  'wetlands:springs': 'It lives by freshwater springs or oases.',
  'wetlands:alpine': 'It lives in wetlands high in the mountains.',
  'wetlands:inland_deltas': 'It lives in big river deltas far from the sea.',
  'wetlands:karst': 'It lives in underground streams and caves in limestone.',
  'desert:hot': 'It lives in hot desert.',
  'desert:temperate': 'It lives in temperate desert.',
  'desert:cold': 'It lives in cold desert.',
  'marine:intertidal': 'It lives on the shore between high and low tide.',
  'marine:coastal': 'It lives on sandy or rocky coasts.',
  'marine:estuaries': 'It lives in estuaries, where rivers meet the sea.',
  'marine:mangroves': 'It lives among mangrove roots at the coast.',
};

const COVERING_TEXT: Record<Covering, string> = {
  fur: 'Its body is covered in fur.',
  spines: 'Its body is covered in spines.',
  scales: 'Its body is covered in overlapping scales.',
  armor: 'Its body is protected by bands of bony armor.',
  shell: 'It has a shell.',
  skin: 'Its skin is bare, with no scales, fur or feathers.',
  feathers: 'Its body is covered in feathers.',
};

const SIZE_TEXT: Record<Size, string> = {
  tiny: 'It is tiny: under 100 g, lighter than an apple.',
  small: 'It is small: from 100 g up to 2 kg.',
  medium: 'It is medium-sized: over 2 kg, up to 30 kg.',
  large: 'It is large: over 30 kg, up to 300 kg.',
  huge: 'It is huge: over 300 kg.',
};

const DIET_TEXT: Record<Diet, string> = {
  plants: 'It eats only plants.',
  meat: 'It eats only other animals (not mostly insects or other small invertebrates).',
  insects: 'It mostly eats insects and other small invertebrates, like worms, snails or crayfish.',
  mixed: 'It eats both plants and animals (not mostly insects or other small invertebrates).',
};

const ACTIVITY_TEXT: Record<Activity, string> = {
  day: 'It is mainly active during the day.',
  night: 'It is mainly active at night.',
  twilight: 'It is mainly active at dawn and dusk.',
  any: 'It can be active by day or by night.',
};

const SOCIAL_TEXT: Record<Social, string> = {
  alone: 'It lives alone for most of its life.',
  pairs: 'It lives in pairs or small families.',
  groups: 'It lives in groups.',
};

const TREES_TEXT: Record<YesNo, string> = {
  yes: 'It lives in trees.',
  no: "It doesn't live in trees.",
};

const BIRTH_TEXT: Record<Birth, string> = {
  eggs: 'It lays eggs.',
  live: 'It gives birth to live young.',
};

const YOUNG_TEXT: Record<Young, string> = {
  one: 'It has just one or two young at a time.',
  few: 'It has a few young at a time (3 to 10).',
  many: 'It has lots of young at once (more than 10).',
};

const LIFESPAN_TEXT: Record<Lifespan, string> = {
  short: 'It lives less than 5 years.',
  medium: 'It can live 5 to 20 years.',
  long: 'It can live more than 20 years.',
};

const RED_LIST_TEXT: Record<RedListCode, string> = {
  LC: 'Least Concern', NT: 'Near Threatened', VU: 'Vulnerable', EN: 'Endangered', CR: 'Critically Endangered',
  EW: 'Extinct in the Wild', EX: 'Extinct', DD: 'Data Deficient',
};

const TREND_TEXT = {
  decreasing: 'Its numbers are going down.',
  stable: 'Its numbers are holding steady.',
  increasing: 'Its numbers are going up.',
  unknown: 'Nobody knows yet whether its numbers are rising or falling.',
} as const;

const REALM_TEXT: Record<string, string> = {
  'realm:nearctic': 'It lives in North America (the Nearctic realm).',
  'realm:neotropical': 'It lives in Central or South America (the Neotropical realm).',
  'realm:palearctic': 'It lives in Europe, North Africa or northern Asia (the Palearctic realm).',
  'realm:afrotropical': 'It lives in Africa south of the Sahara (the Afrotropical realm).',
  'realm:indomalayan': 'It lives in South or Southeast Asia (the Indomalayan realm).',
  'realm:australasian': 'It lives in Australia or New Guinea (the Australasian realm).',
  'realm:oceanian': 'It lives on the Pacific islands (the Oceanian realm).',
  'realm:antarctic': 'It lives in Antarctica (the Antarctic realm).',
};

/** A realm as a label: where it is in plain words, and its own name. */
export const REALM_LABEL: Record<RealmTag, { plain: string; realm: string }> = {
  'realm:nearctic': { plain: 'North America', realm: 'Nearctic' },
  'realm:neotropical': { plain: 'Central and South America', realm: 'Neotropical' },
  'realm:palearctic': { plain: 'Europe, North Africa, northern Asia', realm: 'Palearctic' },
  'realm:afrotropical': { plain: 'Africa south of the Sahara', realm: 'Afrotropical' },
  'realm:indomalayan': { plain: 'South and Southeast Asia', realm: 'Indomalayan' },
  'realm:australasian': { plain: 'Australia and New Guinea', realm: 'Australasian' },
  'realm:oceanian': { plain: 'Pacific islands', realm: 'Oceanian' },
  'realm:antarctic': { plain: 'Antarctica', realm: 'Antarctic' },
};

/** The confirmed extant range: the range maps' countries without redList.notPresent, in the same order, then redList.alsoPresent. */
export function presentCountries(profile: Pick<AnimalProfile, 'range' | 'redList'>): Array<{ code: string; name: string }> {
  const gone = new Set((profile.redList?.notPresent ?? []).map(entry => entry.code));
  const mapped = profile.range?.countries ?? [];
  const added = (profile.redList?.alsoPresent ?? []).filter(code => !mapped.some(country => country.code === code));
  return [...mapped, ...added.map(code => ({ code, name: countryName(code) ?? code }))].filter(country => !gone.has(country.code));
}

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
/** A template sentence, then the profile's detail sentence. */
const withNote = (text: string, note?: string) => (note ? `${text} ${note}` : text);
/** Every shared trait's template sentences, by value. */
const TRAIT_TEXT: Record<keyof AnimalProfile['traits'], Record<string, string>> = {
  size: SIZE_TEXT, lifespan: LIFESPAN_TEXT, diet: DIET_TEXT, activity: ACTIVITY_TEXT, birth: BIRTH_TEXT, young: YOUNG_TEXT,
  social: SOCIAL_TEXT, covering: COVERING_TEXT, trees: TREES_TEXT,
};
const isTrait = (prefix: string): prefix is keyof AnimalProfile['traits'] => prefix in TRAIT_TEXT;
/** `withNote` undone: the profile's own detail sentence in a trait clue; null when it has none. A text that doesn't start with its tag's template comes back whole. */
export function traitDetail(tag: string, text: string): string | null {
  const prefix = prefixOf(tag) ?? '';
  const template = isTrait(prefix) ? TRAIT_TEXT[prefix][tag.slice(prefix.length + 1)] : undefined;
  if (template === undefined || !text.startsWith(template)) return text;
  return text.slice(template.length).trim() || null;
}
const countryClue = (names: string) => `It lives in ${names}.`;
/** `countryClue` undone: the countries a country clue names ("Kenya and Dem. Rep. Congo": only the last full stop goes). Any other text comes back whole. */
export const countryNamesIn = (text: string): string => /^It lives in (.+)\.$/.exec(text)?.[1] ?? text;
const listNames = (names: string[]) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

type ClueDraft = { category: SpeciesClueCategory; text: string; tags: string[]; source: string; url?: string };

/** Source key of a range traced from the Red List map (scripts/trace-range.ts). A profile credits its trace by setting
 * `sources[TRACED_RANGE_KEY]` to its Red List page + `#geographic-range`; its range clues then cite that page. */
export const TRACED_RANGE_KEY = 'iucn_range_traced';
/** Source key of a range credited to a BirdLife DataZone map, the same way, to the bird's factsheet + `#range-map`. A key
 * names the map a range is credited to, not always the one it was traced from: 115–117 were traced from DataZone
 * screenshots and are credited to their Red List maps (owner, 2026-12-12). No profile uses this key now. */
export const BIRDLIFE_RANGE_KEY = 'birdlife_range';
/** `range_traced.legend` of a range traced from a BirdLife DataZone screenshot (scripts/trace/datazone.ts). */
export const BIRDLIFE_RANGE_LEGEND = 'BirdLife DataZone map (resident)';
/** The page a Red List trace credits: the assessment page's range section, a citations.json key of its own. */
const tracedRangePage = (profile: Pick<AnimalProfile, 'redList'>) => `${profile.redList.url}#geographic-range`;
/** A bird's DataZone factsheet slug is its common name, then its scientific name. The fragment keeps the map's citation
 * apart from the factsheet's own, which its `birdlife` facts cite. */
const isDataZoneRangePage = (url: string, scientificName: string) => {
  const slug = /^https:\/\/datazone\.birdlife\.org\/species\/factsheet\/([a-z0-9-]+)#range-map$/.exec(url)?.[1];
  return slug !== undefined && slug.endsWith(`-${scientificName.toLowerCase().replaceAll(' ', '-')}`);
};

/** The source key of the traced range a profile credits; null when its range is IUCN's own polygons. */
export function rangeCreditKey(profile: Pick<AnimalProfile, 'sources'>): string | null {
  return [TRACED_RANGE_KEY, BIRDLIFE_RANGE_KEY].find(key => profile.sources?.[key]) ?? null;
}

/** The template clues every animal gets, then its own, in broad-to-narrow order within each category. */
export function profileClues(profile: AnimalProfile): ClueDraft[] {
  const { taxonomy: tax, traits } = profile;
  const drafts: ClueDraft[] = [];
  const add = (category: SpeciesClueCategory, text: string, tags: string[], source: string, url?: string) => drafts.push({ category, text, tags, source, url });

  // Family tree: one rank per clue, broadest first.
  const cls = tax.class.toLowerCase();
  add('taxonomy', CLASS_TEXT[cls] ?? `Its class is ${titleCase(cls)}.`, [`class:${cls}`], 'iucn');
  const orderName = ORDER_NAMES[tax.order.toUpperCase()];
  add('taxonomy', orderName ? `It belongs to the ${orderName.toLowerCase()} (order ${titleCase(tax.order)}).` : `Its order is ${titleCase(tax.order)}.`, [`order:${tax.order.toLowerCase()}`], 'iucn');
  const familyName = FAMILY_NAMES[tax.family.toUpperCase()];
  add('taxonomy', `Its family is ${titleCase(tax.family)}${familyName ? `, ${familyName}` : ''}.`, [`family:${tax.family.toLowerCase()}`], 'iucn');
  add('taxonomy', `Its genus is ${titleCase(tax.genus)}, the first word of its scientific name.`, [`genus:${tax.genus.toLowerCase()}`], 'iucn');

  // Habitat: land or water first, then IUCN habitat classes, then their kinds.
  const systems = [...profile.systems].sort();
  add('habitat', SYSTEM_TEXT[systems.join(',')] ?? `It lives in these systems: ${systems.join(', ')}.`, systems.map(system => `system:${system}`), 'iucn');
  for (const habitat of profile.habitats.filter(h => !h.includes(':'))) add('habitat', HABITAT_TEXT[habitat] ?? `It lives in ${habitat}.`, [`habitat:${habitat}`], 'iucn');
  for (const kind of profile.habitats.filter(h => h.includes(':'))) add('habitat', HABITAT_KIND_TEXT[kind] ?? `It lives in ${kind.replace(':', ' (').replace(/_/g, ' ')}).`, [kind], 'iucn');
  if (profile.elevation) {
    const [low, high] = profile.elevation.map(metres => metres.toLocaleString('en-US'));
    add('habitat', low === high ? `It is found at about ${low} m above sea level.` : `It is found from ${low} to ${high} m above sea level.`, [], 'iucn');
  }

  // Range, from the range maps: realms one by one, then every country at once.
  const rangeSource = rangeCreditKey(profile) ?? 'iucn_range';
  for (const realm of profile.range?.realms ?? []) add('geography', REALM_TEXT[realm] ?? `It lives in the ${realm.slice(6)} realm.`, [realm], rangeSource);
  const countries = presentCountries(profile);
  if (countries.length > 0) {
    const names = countries.map(country => country.name);
    const shown = names.length > 6 ? `${names.slice(0, 5).join(', ')} and ${names.length - 5} more countries` : listNames(names);
    add('geography', countryClue(shown), countries.map(country => `country:${country.code.toLowerCase()}`), rangeSource);
  }

  const trait = <T extends string>(category: SpeciesClueCategory, name: string, value: Sourced<T> | undefined, text: Record<T, string>) => {
    if (value) add(category, withNote(text[value.value], value.note), [`${name}:${value.value}`], value.source, value.url);
  };
  trait('morphology', 'covering', traits.covering, COVERING_TEXT);
  trait('morphology', 'size', traits.size, SIZE_TEXT);
  trait('diet', 'diet', traits.diet, DIET_TEXT);
  trait('behavior', 'activity', traits.activity, ACTIVITY_TEXT);
  trait('behavior', 'social', traits.social, SOCIAL_TEXT);
  trait('behavior', 'trees', traits.trees, TREES_TEXT);
  trait('reproduction', 'birth', traits.birth, BIRTH_TEXT);
  trait('reproduction', 'young', traits.young, YOUNG_TEXT);
  trait('reproduction', 'lifespan', traits.lifespan, LIFESPAN_TEXT);

  add('conservation', `IUCN Red List (${profile.redList.year}): ${RED_LIST_TEXT[profile.redList.category]}.`, [], 'iucn');
  if (profile.redList.trend && profile.redList.category !== 'EX') add('conservation', TREND_TEXT[profile.redList.trend], [], 'iucn');

  for (const clue of profile.clues) add(clue.category, clue.text, clue.tags ?? [], clue.source, clue.url);
  return drafts;
}

/**
 * Whether a clue row is one the profile author wrote (it becomes a field note) rather than one profileClues
 * generates from shared traits. Generated clues carry a trait tag (size:, realm:, habitat:, class: ...), except
 * the elevation line and the two Red List lines.
 */
export function isHandWrittenClue({ category, text, tags }: { category: string; text: string; tags: readonly string[] }): boolean {
  if (tags.some(tag => { const prefix = prefixOf(tag); return prefix !== null && (EXCLUSIVE_PREFIXES.has(prefix) || COMPLETE_PREFIXES.has(prefix)); })) return false;
  if (/^It is found (at about|from) [\d,]+( to [\d,]+)? m above sea level\.$/.test(text)) return false;
  if (category === 'conservation' && (text.startsWith('IUCN Red List (') || (Object.values(TREND_TEXT) as string[]).includes(text))) return false;
  return true;
}

const NOT_PRESENT_STATUSES: readonly string[] = ['uncertain', 'possibly-extinct', 'extinct'] satisfies NotPresentStatus[];
const CLUE_CATEGORIES = ['habitat', 'morphology', 'diet', 'behavior', 'reproduction', 'taxonomy', 'key_fact', 'geography', 'conservation'];
const FACT_CATEGORIES = ['key_fact', 'behavior', 'diet_prey', 'diet_flora', 'life_description', 'threat'];

/** The page a profile's item cites: its own `url`, else the profile's page for that source. Rows key citations on it. */
export function pageUrl(profile: Pick<AnimalProfile, 'sources'>, key: string, url?: string): string | null {
  return url ?? profile.sources?.[key] ?? null;
}

/** What's missing or wrong in a profile; empty when it can be built. */
export function checkProfile(profile: AnimalProfile, sources: readonly Pick<ContentSource, 'key'>[]): string[] {
  const problems: string[] = [];
  const known = new Set(sources.map(source => source.key));
  const cite = (where: string, key: string | undefined, url?: string) => {
    if (!key || !known.has(key)) problems.push(`${where}: unknown source "${key}"`);
    else if (key !== 'iucn_range' && !pageUrl(profile, key, url)) problems.push(`${where}: no ${key} page in "sources"`);
  };
  if (!profile.commonName || !profile.scientificName || !Number.isInteger(profile.id) || !Number.isInteger(profile.iucnId)) problems.push('id, names and iucnId are required');
  for (const rank of ['class', 'order', 'family', 'genus'] as const) if (!profile.taxonomy?.[rank]) problems.push(`taxonomy.${rank} is missing`);
  if (!RED_LIST_TEXT[profile.redList?.category] || !profile.redList?.year || !profile.redList?.url) problems.push('redList needs category, year and url');
  // Compared as text: 09017 isn't 9017. A missing link or number is already reported above.
  const linked = profile.redList?.url?.match(/^https:\/\/www\.iucnredlist\.org\/species\/(\d+)\/\d+$/)?.[1];
  if (profile.redList?.url && Number.isInteger(profile.iucnId) && linked !== String(profile.iucnId)) problems.push(`iucnId ${profile.iucnId} isn't the number in redList.url ${profile.redList.url} (https://www.iucnredlist.org/species/<iucnId>/<assessment id>)`);
  if (profile.redList?.trend && !TREND_TEXT[profile.redList.trend]) problems.push(`unknown trend "${profile.redList.trend}"`);
  const tracedPage = profile.sources?.[TRACED_RANGE_KEY];
  if (tracedPage !== undefined && profile.redList?.url && tracedPage !== tracedRangePage(profile)) problems.push(`sources.${TRACED_RANGE_KEY} must be ${tracedRangePage(profile)} (the Red List page's range section)`);
  const dataZonePage = profile.sources?.[BIRDLIFE_RANGE_KEY];
  if (dataZonePage !== undefined && !isDataZoneRangePage(dataZonePage, profile.scientificName ?? '')) problems.push(`sources.${BIRDLIFE_RANGE_KEY} must be https://datazone.birdlife.org/species/factsheet/<common name>-<scientific name>#range-map, for ${profile.scientificName}`);
  if (tracedPage !== undefined && dataZonePage !== undefined) problems.push(`sources credits both ${TRACED_RANGE_KEY} and ${BIRDLIFE_RANGE_KEY}; an animal has one range map`);
  // Codes needn't be in range.countries: `content -- ranges` keeps a country only while 2+ animals share it, unless the animal shares none.
  const seen = new Set<string>();
  for (const [i, { code, status }] of (profile.redList?.notPresent ?? []).entries()) {
    // An ISO alias resolves in regions.ts but never matches range.countries (Natural Earth codes), so it would drop nothing.
    const alias = isoAliasTarget(code);
    if (alias) problems.push(`redList.notPresent[${i}]: "${code}" is an ISO alias; use Natural Earth code "${alias}"`);
    else if (!/^[A-Z]{3}$/.test(code) || regionOfCountry(code) === null) problems.push(`redList.notPresent[${i}]: "${code}" is not a known 3-letter uppercase country code`);
    if (!NOT_PRESENT_STATUSES.includes(status)) problems.push(`redList.notPresent[${i}]: status must be one of ${NOT_PRESENT_STATUSES.join(', ')}`);
    if (seen.has(code)) problems.push(`redList.notPresent[${i}]: "${code}" is listed twice`);
    seen.add(code);
  }
  for (const code of profile.redList?.alsoPresent ?? []) {
    if (isoAliasTarget(code) || !/^[A-Z]{3}$/.test(code) || countryName(code) === null) problems.push(`redList.alsoPresent: "${code}" is not a Natural Earth 3-letter country code`);
    if (seen.has(code)) problems.push(`redList.alsoPresent: "${code}" is listed twice, or is in notPresent too`);
    seen.add(code);
  }
  if ((profile.range?.countries.length ?? 0) > 0 && presentCountries(profile).length === 0) problems.push('redList.notPresent removes every country in range.countries');
  if (!profile.systems?.length || profile.systems.some(system => !['terrestrial', 'freshwater', 'marine'].includes(system))) problems.push('systems must list terrestrial, freshwater or marine');
  for (const habitat of profile.habitats ?? []) {
    if (!HABITAT_TEXT[habitat] && !HABITAT_KIND_TEXT[habitat]) problems.push(`unknown habitat "${habitat}"`);
    const cls = habitat.split(':')[0];
    if (habitat.includes(':') && !profile.habitats.includes(cls)) problems.push(`habitat "${habitat}" needs its class "${cls}" too`);
  }
  if (!profile.habitats?.length) problems.push('habitats are missing');
  for (const [name, texts] of Object.entries(TRAIT_TEXT) as Array<[keyof AnimalProfile['traits'], Record<string, string>]>) {
    const values = Object.keys(texts);
    const trait = profile.traits?.[name];
    if (!trait) continue;
    if (!values.includes(trait.value)) problems.push(`traits.${name} must be one of ${values.join(', ')}`);
    else cite(`traits.${name}`, trait.source, trait.url);
  }
  for (const [i, clue] of (profile.clues ?? []).entries()) {
    if (!CLUE_CATEGORIES.includes(clue.category) || !clue.text?.trim()) problems.push(`clues[${i}] needs a category and text`);
    const reserved = (clue.tags ?? []).filter(tag => { const prefix = prefixOf(tag); return prefix && (EXCLUSIVE_PREFIXES.has(prefix) || COMPLETE_PREFIXES.has(prefix)); });
    if (reserved.length) problems.push(`clues[${i}] uses generated tags ${reserved.join(', ')}; set the trait instead`);
    if ((clue.tags ?? []).some(tag => tag !== tag.toLowerCase().trim())) problems.push(`clues[${i}] tags must be lowercase`);
    cite(`clues[${i}]`, clue.source, clue.url);
  }
  for (const [i, fact] of (profile.facts ?? []).entries()) {
    if (!FACT_CATEGORIES.includes(fact.category) || !fact.text?.trim()) problems.push(`facts[${i}] needs a category and text`);
    cite(`facts[${i}]`, fact.source, fact.url);
  }
  if ((profile.facts ?? []).filter(fact => fact.category === 'key_fact').length === 0) problems.push('add at least one key_fact for the reveal card');
  // Signs last: profileClues needs a well-formed profile (plan 055 T3).
  if (problems.length === 0) problems.push(...signProblems(profile.clues, new Set(profileClues(profile).flatMap(clue => clue.tags))));
  return problems;
}

/**
 * Citation problems in a profile's clue and fact pages (db/content/citations.json). Errors: a page with no
 * entry, a full-citation source (`FULL_CITATION_KEYS`) missing a field, or bad data. Warnings: any other source
 * missing a field, which shows the `{name}. Accessed {accessed}.` fallback. A trait shows its source on the animal's
 * page, but its page isn't checked: without an entry it shows the source's name and a link. So a trait on a
 * full-citation source is an error unless a clue, fact or traced range in the profile on the same source and page
 * renders its citation. iucn_range isn't checked and never shows a trait. A traced range's page
 * (`sources[rangeCreditKey(profile)]`) is. Unknown sources and missing pages are checkProfile's.
 */
export function checkCitations(profile: AnimalProfile, registry: readonly CitationSource[], pages: Readonly<Record<string, CitedPage>>): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const shown = new Set<string>(); // `source|url` of items whose citation renders
  const byKey = new Map(registry.map(source => [source.key, source]));
  const rangeKey = rangeCreditKey(profile);
  const items: Array<readonly [string, { source: string; url?: string }]> = [
    ...(profile.clues ?? []).map((clue, i) => [`clues[${i}]`, clue] as const),
    ...(profile.facts ?? []).map((fact, i) => [`facts[${i}]`, fact] as const),
    ...(rangeKey ? [[`sources.${rangeKey}`, { source: rangeKey }] as const] : []),
  ];
  for (const [where, { source: key, url: override }] of items) {
    const source = byKey.get(key);
    const url = pageUrl(profile, key, override);
    if (!source || !url || key === 'iucn_range') continue;
    try {
      const { citation, missing } = renderCitation(source, url, pages[url]);
      if (!pages[url]) errors.push(`${where}: no citations.json entry for ${url}`);
      else if (!citation) errors.push(`${where}: no full ${key} citation for ${url} (missing ${missing.join(', ')})`);
      else if (missing.length) warnings.push(`${where}: ${key} page ${url} has no ${missing.join(', ')} line yet; shows the fallback`);
      if (citation) shown.add(`${key}|${url}`);
    } catch (error) {
      errors.push(`${where}: ${(error as Error).message}`);
    }
  }
  for (const [name, trait] of Object.entries(profile.traits ?? {})) {
    if (!trait || !FULL_CITATION_KEYS.includes(trait.source)) continue;
    const url = pageUrl(profile, trait.source, trait.url);
    if (url && !shown.has(`${trait.source}|${url}`)) errors.push(`traits.${name}: no clue or fact cites ${trait.source} page ${url}, so its citation isn't checked`);
  }
  return { errors, warnings };
}

/** One id's credit in range_traced: its Red List page, the map's citation, verbatim from the sidecar, and the source key
 * of the map it is credited to (its legend's, scripts/trace/traceFile.ts `rangeKeyOf`; null when the legend is unknown). */
export interface TracedRangeRow { idNo: number; redlistUrl: string; citation: string; creditKey: string | null }

/**
 * Where profiles and range_traced disagree on a traced range's credit; empty when every credit is true.
 * Only ids with a profile are checked: a traced id with none is staged (traced, profile not written yet).
 */
export function tracedRangeProblems(profiles: readonly AnimalProfile[], traced: readonly TracedRangeRow[], pages: Readonly<Record<string, CitedPage>>): string[] {
  const problems: string[] = [];
  const byId = new Map<number, TracedRangeRow[]>();
  for (const row of traced) byId.set(row.idNo, [...(byId.get(row.idNo) ?? []), row]);
  for (const profile of profiles) {
    const rows = byId.get(profile.iucnId) ?? [];
    const key = rangeCreditKey(profile);
    const where = `${profile.commonName} (id_no ${profile.iucnId})`;
    if (rows.some(row => row.creditKey === null)) { problems.push(`${where}: range_traced has a legend of no known map kind`); continue; }
    if (!key) {
      if (rows.length) problems.push(`${where}: has range_traced rows but its profile doesn't credit them (set sources.${rows[0].creditKey})`);
      continue;
    }
    if (!rows.length) { problems.push(`${where}: credits a traced range but has no range_traced rows`); continue; }
    if (new Set(rows.map(row => JSON.stringify([row.creditKey, row.redlistUrl, row.citation]))).size > 1) { problems.push(`${where}: range_traced has more than one credit (map kind, redlist_url, citation)`); continue; }
    const [{ creditKey, redlistUrl, citation }] = rows;
    const page = profile.sources[key];
    if (creditKey !== key) problems.push(`${where}: credits ${key} but its range_traced rows are ${creditKey}`);
    if (redlistUrl !== profile.redList.url) problems.push(`${where}: range_traced redlist_url ${redlistUrl} isn't redList.url ${profile.redList.url}`);
    if (pages[page]?.cite !== citation) problems.push(`${where}: citations.json cite for ${page} isn't range_traced's citation ${JSON.stringify(citation)}`);
  }
  return problems;
}

/** Database rows for every profile, with stable ids (species id x 100 + position). */
export function contentRowsFromProfiles(profiles: readonly AnimalProfile[]) {
  const species = profiles.map(profile => ({
    id: profile.id,
    iucn_id: profile.iucnId,
    scientific_name: profile.scientificName,
    common_name: profile.commonName,
    class: profile.taxonomy.class.toUpperCase(),
    taxon_order: profile.taxonomy.order.toUpperCase(),
    family: profile.taxonomy.family.toUpperCase(),
    genus: titleCase(profile.taxonomy.genus),
    conservation_code: profile.redList.category,
    redlist_url: profile.redList.url,
    photo_url: profile.photo?.url ?? null,
    photo_credit: profile.photo?.credit ?? null,
    photo_license: profile.photo?.license ?? null,
    photo_page: profile.photo?.page ?? null,
  }));
  const clues = profiles.flatMap(profile => {
    const order = new Map<string, number>();
    return profileClues(profile).map((draft, index) => {
      const revealOrder = (order.get(draft.category) ?? 0) + 1;
      order.set(draft.category, revealOrder);
      return {
        id: profile.id * 100 + index + 1, species_id: profile.id, category: draft.category, label: draft.text,
        compare_tags: draft.tags, reveal_order: revealOrder, is_filtering: draft.tags.length > 0,
        source_key: draft.source, source_url: pageUrl(profile, draft.source, draft.url),
      };
    });
  });
  const facts = profiles.flatMap(profile => {
    const order = new Map<string, number>();
    return profile.facts.map((fact, index) => {
      const sortOrder = (order.get(fact.category) ?? 0) + 1;
      order.set(fact.category, sortOrder);
      return {
        id: profile.id * 100 + index + 1, species_id: profile.id, category: fact.category, fact_text: fact.text,
        sort_order: sortOrder, source_key: fact.source, source_url: pageUrl(profile, fact.source, fact.url),
      };
    });
  });
  return { species, clues, facts } satisfies ContentRows;
}
