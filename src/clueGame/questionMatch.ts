// The questions the animal board (animalBoard.ts) asks, from plan 041's Question Match: the five question
// categories and the trait prefixes each asks about, each question's full, short and column text, the Animal
// type the content builds (questionMatchContent.ts), the book that looks animals up, poolFor and likeness.
// Pure: no DOM, no Phaser.
import { isInGroup, isRoundGroup, type Origin } from '@/clueGame/origin';
import type { ContinentKey } from '@/clueGame/regions';
import { REGIONS } from '@/clueGame/regions';

export const CHARGE_CATEGORIES = ['body', 'habits', 'habitat', 'range', 'life'] as const;
export type ChargeCategory = typeof CHARGE_CATEGORIES[number];
/** What a gem color gives: charges of a category, or field notes. */
export type GemKind = ChargeCategory | 'notes';

export const CATEGORY_LABELS: Record<GemKind, string> = {
  body: 'Body', habits: 'Habits', habitat: 'Habitat', range: 'Range', life: 'Life cycle', notes: 'Field notes',
};

/** Which category asks about each trait prefix. */
export const PREFIX_CATEGORY: Record<string, ChargeCategory> = {
  size: 'body', covering: 'body',
  diet: 'habits', activity: 'habits', social: 'habits', trees: 'habits',
  system: 'habitat', habitat: 'habitat',
  region: 'range',
  birth: 'life', young: 'life', lifespan: 'life',
};

export const FAMILY_TREE_RANKS = ['class', 'order', 'family'] as const;
export type FamilyTreeRank = typeof FAMILY_TREE_RANKS[number];

export interface Source { name: string; url: string | null }
/** `text`: the whole note (for the reveal card); `category`: the record's own word (categories.ts groups them); `tags`: the hand-written clue's tags. */
export interface FieldNote { text: string; category: string; source: Source; tags?: readonly string[] }
/** A sign: one open tag of an animal's clues (digging_claws), as a phrase, under the question category it bears on (plan 055). */
export interface Sign { tag: string; text: string; category: ChargeCategory }
export interface RankName { latin: string; plain: string | null }
/** A group's name on its own: its plain one ("the land tortoises" -> "Land tortoises"), else the Latin one. */
export const rankLabel = ({ latin, plain }: RankName): string => plain?.replace(/^the /, '').replace(/^./, first => first.toUpperCase()) ?? latin;

/** The classes the game has, by their Latin name in lower case, as in an animal's `class:` tag; in the order the averages list them. */
export const CLASS_NAMES = { mammalia: 'mammals', aves: 'birds', amphibia: 'amphibians', reptilia: 'reptiles' } as const;
export type AnimalClass = keyof typeof CLASS_NAMES;
export const isAnimalClass = (value: unknown): value is AnimalClass => typeof value === 'string' && Object.hasOwn(CLASS_NAMES, value);

export interface Animal {
  id: number;
  name: string;
  scientificName: string;
  photo: string | null;
  continents: ContinentKey[];
  /** Trait tags by prefix (size: ['size:large'], region: ['region:east-africa', ...]). No prefix = no record. */
  traits: Record<string, string[]>;
  familyTree: Record<FamilyTreeRank, RankName> & { genus: string; species: string };
  /** Hand-written clues then facts, in profile order, whole: the reveal card's Field notes. */
  notes: FieldNote[];
  /** Its signs, in tag order; every one shows on its field guide, in its category's section, never hidden (plan 055). */
  signs: Sign[];
  /** Every tag on its clues, trait tags and open ones like digging_claws (plan 044: what its field guide records). */
  tags: readonly string[];
}

const QUESTION_TEXT: Record<string, string> = {
  'size:tiny': 'Is it tiny (under 100 g)?', 'size:small': 'Is it small (100 g to 2 kg)?', 'size:medium': 'Is it medium-sized (over 2 kg, up to 30 kg)?',
  'size:large': 'Is it large (over 30 kg, up to 300 kg)?', 'size:huge': 'Is it huge (over 300 kg)?',
  'covering:fur': 'Is it covered in fur?', 'covering:spines': 'Is it covered in spines?', 'covering:scales': 'Is it covered in overlapping scales?',
  'covering:armor': 'Does it have bands of bony armor?', 'covering:shell': 'Does it have a shell?', 'covering:skin': 'Does it have bare skin (no fur or scales)?',
  'covering:feathers': 'Is it covered in feathers?',
  'diet:plants': 'Is it a plant-eater (only plants)?', 'diet:meat': 'Is it a meat-eater (only other animals, and not mostly bugs or other small animals without backbones)?',
  'diet:insects': 'Does it mostly eat bugs and other small animals without backbones, like worms, snails or crayfish?',
  'diet:mixed': 'Does it eat both plants and animals (and not mostly bugs or other small animals without backbones)?',
  'activity:day': 'Is it mainly active in the day?', 'activity:night': 'Is it mainly active at night?',
  'activity:twilight': 'Is it mainly active at dawn and dusk?', 'activity:any': 'Is it active both day and night?',
  'social:alone': 'Does it live alone?', 'social:pairs': 'Does it live in pairs or small families?', 'social:groups': 'Does it live in groups?',
  'trees:yes': 'Does it live in trees?',
  'birth:eggs': 'Does it lay eggs?', 'birth:live': 'Does it give birth to live young?',
  'young:one': 'Does it have just 1 or 2 young at a time?', 'young:few': 'Does it have 3 to 10 young at a time?', 'young:many': 'Does it have more than 10 young at once?',
  'lifespan:short': 'Does it live less than 5 years?', 'lifespan:medium': 'Did the oldest one known live 5 to 20 years?', 'lifespan:long': 'Can it live more than 20 years?',
  'system:terrestrial': 'Does it live on land?', 'system:freshwater': 'Does it live in fresh water?', 'system:marine': 'Does it live in the sea?',
  'habitat:forest': 'Does it live in forests?', 'habitat:savanna': 'Does it live in savanna (grassland with scattered trees)?',
  'habitat:shrubland': 'Does it live in shrubland (land covered in bushes)?', 'habitat:grassland': 'Does it live in grassland?',
  'habitat:wetlands': 'Does it live in wetlands (rivers, lakes, marshes)?', 'habitat:rocky': 'Does it live in rocky places?',
  'habitat:caves': 'Does it live in caves?', 'habitat:desert': 'Does it live in desert?', 'habitat:marine': 'Does it live along coasts or in the sea?',
};

/** Every fixed (non-region) tag a question asks. */
export const FIXED_QUESTION_TAGS: readonly string[] = Object.keys(QUESTION_TEXT);

/** Short versions: what the board calls each clue gem (screen readers). */
const SHORT_TEXT: Record<string, string> = {
  'size:tiny': 'Tiny (under 100 g)?', 'size:small': 'Small (100 g to 2 kg)?', 'size:medium': 'Medium (over 2, up to 30 kg)?',
  'size:large': 'Large (over 30, up to 300 kg)?', 'size:huge': 'Huge (over 300 kg)?',
  'covering:fur': 'Covered in fur?', 'covering:spines': 'Covered in spines?', 'covering:scales': 'Covered in scales?',
  'covering:armor': 'Bands of bony armor?', 'covering:shell': 'Has a shell?', 'covering:skin': 'Bare skin?',
  'covering:feathers': 'Covered in feathers?',
  'diet:plants': 'Eats only plants?', 'diet:meat': 'Only other animals (not mostly bugs or small invertebrates)?',
  'diet:insects': 'Mostly bugs and small invertebrates?', 'diet:mixed': 'Plants and animals (not mostly bugs or small invertebrates)?',
  'activity:day': 'Mainly out by day?', 'activity:night': 'Mainly out at night?', 'activity:twilight': 'Mainly out at dawn and dusk?', 'activity:any': 'Out day and night?',
  'social:alone': 'Lives alone?', 'social:pairs': 'Lives in pairs?', 'social:groups': 'Lives in groups?',
  'trees:yes': 'Lives in trees?',
  'birth:eggs': 'Lays eggs?', 'birth:live': 'Gives birth to live young?',
  'young:one': '1 or 2 young at a time?', 'young:few': '3 to 10 young at a time?', 'young:many': 'Over 10 young at once?',
  'lifespan:short': 'Lives under 5 years?', 'lifespan:medium': 'Oldest known lived 5 to 20 years?', 'lifespan:long': 'Lives over 20 years?',
  'system:terrestrial': 'Lives on land?', 'system:freshwater': 'Lives in fresh water?', 'system:marine': 'Lives in the sea?',
  'habitat:forest': 'Lives in forests?', 'habitat:savanna': 'Lives in savanna?', 'habitat:shrubland': 'Lives in shrubland?',
  'habitat:grassland': 'Lives in grassland?', 'habitat:wetlands': 'Lives in wetlands?', 'habitat:rocky': 'Lives in rocky places?',
  'habitat:caves': 'Lives in caves?', 'habitat:desert': 'Lives in desert?', 'habitat:marine': 'Lives by coasts or sea?',
};

export const prefixOf = (tag: string): string => tag.slice(0, tag.indexOf(':'));

/** The question category of an asked tag, so its tile, its mark and its section of the field guide agree. Throws on a tag no question asks. */
export function categoryOf(tag: string): ChargeCategory {
  const category = PREFIX_CATEGORY[prefixOf(tag)];
  if (!category) throw new Error(`no question category for "${tag}"`);
  return category;
}

export function questionText(tag: string): string {
  if (tag.startsWith('region:')) return `Does it live in ${REGIONS[tag.slice(7)]?.name ?? tag.slice(7)}?`;
  return QUESTION_TEXT[tag] ?? tag;
}

export function shortQuestionText(tag: string): string {
  if (tag.startsWith('region:')) return `Lives in ${REGIONS[tag.slice(7)]?.name ?? tag.slice(7)}?`;
  return SHORT_TEXT[tag] ?? questionText(tag);
}

// A short question over each column of the evidence grid (plan 044, cc-ux-polish): two lines of the 54 px column at most (64 px at lg), category mark included; the E2E checks every label. Soft hyphens (\u00ad) let the long words break.
export const COLUMN_LABEL: Record<string, string> = {
  'size:tiny': '<100 g?', 'size:small': '0.1–2 kg?', 'size:medium': '>2–30 kg?', 'size:large': '>30–300 kg?', 'size:huge': '>300 kg?',
  'covering:fur': 'Has fur?', 'covering:spines': 'Has spines?', 'covering:scales': 'Has scales?', 'covering:armor': 'Bony armor?',
  'covering:shell': 'Has a shell?', 'covering:skin': 'Bare skin?', 'covering:feathers': 'Has feathers?',
  'diet:plants': 'Only plants?', 'diet:meat': 'Only meat?', 'diet:insects': 'Mostly bugs?', 'diet:mixed': 'Plants & animals?',
  'activity:day': 'Mainly by day?', 'activity:night': 'Mainly at night?', 'activity:twilight': 'Dawn & dusk?', 'activity:any': 'Day & night?',
  'social:alone': 'Lives alone?', 'social:pairs': 'Lives in pairs?', 'social:groups': 'Lives in groups?', 'trees:yes': 'Lives in trees?',
  'birth:eggs': 'Lays eggs?', 'birth:live': 'Gives birth?',
  'young:one': '1–2 young?', 'young:few': '3–10 young?', 'young:many': 'Over 10 young?',
  'lifespan:short': 'Under 5 years?', 'lifespan:medium': '5–20 years?', 'lifespan:long': 'Over 20 years?',
  'system:terrestrial': 'On land?', 'system:freshwater': 'In fresh water?', 'system:marine': 'In the sea?',
  'habitat:forest': 'In forests?', 'habitat:savanna': 'In savanna?', 'habitat:shrubland': 'Shrub\u00adland?', 'habitat:grassland': 'In grass\u00adland?',
  'habitat:wetlands': 'In wetlands?', 'habitat:rocky': 'Rocky places?', 'habitat:caves': 'In caves?', 'habitat:desert': 'In desert?',
  'habitat:marine': 'Coasts & sea?',
  'region:east-africa': 'East Africa?', 'region:central-africa': 'Central Africa?', 'region:north-africa': 'North Africa?',
  'region:southern-africa': 'South\u00adern Africa?', 'region:west-africa': 'West Africa?', 'region:central-asia': 'Central Asia?',
  'region:east-asia': 'East Asia?', 'region:southeast-asia': 'South\u00adeast Asia?', 'region:south-asia': 'South Asia?', 'region:west-asia': 'Middle East?',
  'region:eastern-europe': 'East Europe?', 'region:northern-europe': 'North Europe?', 'region:southern-europe': 'South Europe?',
  'region:western-europe': 'West Europe?', 'region:caribbean': 'Carib\u00adbean?', 'region:central-america': 'Central America?',
  'region:usa-canada': 'USA & Canada?', 'region:south-america': 'South America?', 'region:australia-nz': 'Aus\u00adtralia/NZ?',
  'region:melanesia': 'New Guinea?', 'region:micronesia': 'Micro\u00adnesia?', 'region:polynesia': 'Poly\u00adnesia?',
};

/** A column's label. Throws on a tag without one (every asked tag has one; the E2E checks it). */
export function columnLabel(tag: string): string {
  const label = COLUMN_LABEL[tag];
  if (!label) throw new Error(`no column label for "${tag}"`);
  return label;
}

/** Labels that read better without their column's words under a category's name (by Gemini: don't reword by hand). */
const TRAIT_LABEL: Record<string, string> = {
  'system:terrestrial': 'Land', 'system:freshwater': 'Fresh water', 'system:marine': 'Sea', 'habitat:forest': 'Forests', 'habitat:savanna': 'Savanna',
  'habitat:grassland': 'Grassland', 'habitat:wetlands': 'Wetlands', 'habitat:caves': 'Caves', 'habitat:desert': 'Desert',
};

/** What the label says of an animal it is true of. Throws like columnLabel. */
export const traitLabel = (tag: string): string => TRAIT_LABEL[tag] ?? columnLabel(tag).replace(/\?$/, '');

// ---- Looking animals up ----

export interface Book {
  byId: Map<number, Animal>;
  /** prefix -> tags, per animal. */
  traits: Map<number, Map<string, Set<string>>>;
}

export function makeBook(animals: readonly Animal[]): Book {
  return {
    byId: new Map(animals.map(animal => [animal.id, animal])),
    traits: new Map(animals.map(animal => [animal.id, new Map(Object.entries(animal.traits).map(([prefix, tags]) => [prefix, new Set(tags)]))])),
  };
}

/** Whether an origin may deal this animal. */
export function isFrom(animal: Animal, origin: Origin): boolean {
  if (origin === null) return true;
  if (isRoundGroup(origin)) return isInGroup(origin, { class: animal.familyTree.class.latin, order: animal.familyTree.order.latin });
  return animal.continents.includes(origin);
}

/** The animals an origin may deal. */
export const poolFor = (animals: readonly Animal[], origin: Origin): number[] => animals.filter(animal => isFrom(animal, origin)).map(({ id }) => id);

/** How alike two animals' records are: +1 for each kind of trait they share, -1 for each they differ on (no record: 0). */
export function likeness(book: Book, a: number, b: number): number {
  const theirs = book.traits.get(b)!;
  let score = 0;
  for (const [prefix, tags] of book.traits.get(a)!) {
    const other = theirs.get(prefix);
    if (PREFIX_CATEGORY[prefix] && other) score += [...tags].some(tag => other.has(tag)) ? 1 : -1;
  }
  return score;
}
