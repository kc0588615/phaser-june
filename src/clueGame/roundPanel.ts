// The picture panel above the evidence grid: what it may know, what it shows after a move, and which picture a question
// or a sign has. No type or function here has a place for the mystery, or for an answer the grid doesn't show yet: the
// panel can't give away what it is never told, and a picture is the same for every animal that has the sign.
import { type ChargeCategory, categoryOf, prefixOf } from '@/clueGame/questionMatch';
import { REGION_SHAPES } from '@/clueGame/regionMap';
import { signCategory } from '@/clueGame/signs';

/** The camera's answer, null until the last of its gems has landed. */
export type Answer = 'yes' | 'no' | null;
/** The round as the grid shows it now. */
export interface PanelKnown {
  /** In column order; `have` is the count shown, which trails the rules while gems fly. */
  questions: ReadonlyArray<{ tag: string; have: number; answer: Answer }>;
  /** Collected witness notes, oldest first (one per sign). */
  notes: ReadonlyArray<{ sign: string; also: readonly string[]; fits: number }>;
  /** Ruled out and still on the board. */
  ruledOut: readonly number[];
  /** Off the board. */
  gone: readonly number[];
}
export type PanelFocus = { kind: 'start' } | { kind: 'question'; tag: string } | { kind: 'note'; sign: string } | { kind: 'animal'; id: number };

/** What the panel knows while there is no round: from here a reloaded round is all news. */
export const NOTHING: PanelKnown = { questions: [], notes: [], ruledOut: [], gone: [] };

/**
 * What to show once a move is done, first match wins: a new answer (the left one of two); a new note (the last); an
 * animal newly out, ruled out or gone (the lowest card number); the question whose count grew most (the left one of a
 * tie). Without news, the same `focus` object.
 */
export function focusAfter(before: PanelKnown, now: PanelKnown, focus: PanelFocus): PanelFocus {
  const earlier = new Map(before.questions.map(question => [question.tag, question]));
  const answered = now.questions.find(({ tag, answer }) => answer !== null && !earlier.get(tag)?.answer);
  if (answered) return { kind: 'question', tag: answered.tag };

  const told = new Set(before.notes.map(note => note.sign));
  const note = now.notes.findLast(({ sign }) => !told.has(sign));
  if (note) return { kind: 'note', sign: note.sign };

  const wasOut = new Set([...before.ruledOut, ...before.gone]);
  const newlyOut = [...now.ruledOut, ...now.gone].filter(id => !wasOut.has(id));
  if (newlyOut.length > 0) return { kind: 'animal', id: Math.min(...newlyOut) }; // cards are numbered in id order

  let most = 0, grown: string | null = null;
  for (const { tag, have } of now.questions) {
    const more = have - (earlier.get(tag)?.have ?? 0);
    if (more > most) [most, grown] = [more, tag];
  }
  return grown === null ? focus : { kind: 'question', tag: grown };
}

// ---- Which picture ----

/** The weight questions' five bands, lightest first. */
export const SIZE_BANDS = ['tiny', 'small', 'medium', 'large', 'huge'] as const;
export type SizeBand = typeof SIZE_BANDS[number];
/** The signs with a drawing of their own. Another one: add it here, and typecheck asks for its drawing. */
export const DRAWN_SIGNS = [
  'camouflage', 'flat_body', 'star_pattern', 'flat_shell', 'giant_tortoise', 'yellow_legs', 'spots', 'strong_bite', 'underwater_breathing', 'webbed_feet',
  'toothless', 'long_tongue', 'feather_crest',
  'town_dweller', 'high_mountains', 'snowy_winters', 'one_island',
  'scent_marks', 'loud_calls', 'fruit_eater', 'never_climbs', 'climber', 'leaf_eater', 'burrower', 'swimmer', 'poor_eyesight', 'seed_spreader', 'digging_claws', 'dung_piles',
  'eggs_on_land',
] as const;
export type DrawnSign = typeof DRAWN_SIGNS[number];
/** The places drawn as a scene, which fills the card. Add one here, and typecheck asks for its drawing. */
export const DRAWN_SCENES = ['system:terrestrial', 'system:freshwater', 'system:marine', 'habitat:marine', 'habitat:caves'] as const;
export type DrawnScene = typeof DRAWN_SCENES[number];
/** The question tags with a drawing of their own, in a card's round. Add one here, and typecheck asks for its drawing. */
export const DRAWN_TAGS = [
  'covering:fur', 'covering:feathers', 'covering:shell', 'covering:skin', 'covering:armor', 'covering:scales', 'covering:spines',
  'diet:plants', 'diet:insects', 'diet:meat', 'diet:mixed', 'activity:day', 'activity:night', 'activity:twilight', 'activity:any', 'social:alone', 'social:pairs', 'social:groups', 'trees:yes',
  'young:one', 'young:few', 'young:many', 'birth:eggs', 'birth:live', 'lifespan:medium', 'lifespan:long',
] as const;
export type DrawnTag = typeof DRAWN_TAGS[number];
/** The places drawn as a pattern, which fills the card. */
export type Ground = 'grassland' | 'savanna' | 'forest' | 'shrubland' | 'desert' | 'wetlands' | 'rocky';

/** `mark`: no true picture, so its category's mark (its word stands beside every picture). */
export type Picture = { kind: 'map'; region: string } | { kind: 'weight'; band: SizeBand } | { kind: 'ground'; ground: Ground }
  | { kind: 'scene'; scene: DrawnScene } | { kind: 'tag'; tag: DrawnTag } | { kind: 'sign'; sign: DrawnSign } | { kind: 'mark'; category: ChargeCategory };
export type NotePicture = Extract<Picture, { kind: 'sign' | 'mark' }>;
export type QuestionPicture = Exclude<Picture, { kind: 'sign' }>;

const GROUNDS: Readonly<Record<string, Ground>> = {
  'habitat:grassland': 'grassland', 'habitat:savanna': 'savanna', 'habitat:forest': 'forest',
  'habitat:shrubland': 'shrubland', 'habitat:desert': 'desert', 'habitat:wetlands': 'wetlands', 'habitat:rocky': 'rocky',
};

/** A question's picture. Throws on a tag no question asks. */
export function pictureOfQuestion(tag: string): QuestionPicture {
  const category = categoryOf(tag), prefix = prefixOf(tag), value = tag.slice(prefix.length + 1);
  if (prefix === 'region' && REGION_SHAPES[value]) return { kind: 'map', region: value };
  const band = prefix === 'size' && SIZE_BANDS.find(name => name === value);
  if (band) return { kind: 'weight', band };
  const ground = GROUNDS[tag];
  if (ground) return { kind: 'ground', ground };
  const scene = DRAWN_SCENES.find(name => name === tag);
  if (scene) return { kind: 'scene', scene };
  const drawn = DRAWN_TAGS.find(name => name === tag);
  return drawn ? { kind: 'tag', tag: drawn } : { kind: 'mark', category };
}

/** A witness note's picture. Throws on a tag missing from SIGNS. */
export function pictureOfSign(sign: string): NotePicture {
  const drawn = DRAWN_SIGNS.find(name => name === sign);
  return drawn ? { kind: 'sign', sign: drawn } : { kind: 'mark', category: signCategory(sign) };
}

// ---- Its words ----

/** The panel's own words. Questions, signs and animals bring theirs: `traitLabel`, `signPhrase`, the name. */
export const PANEL_TEXT = {
  start: "Who's on camera?",
  fits: (fits: number, count: number) => `${fits} of ${count} animals`,
  ruledOut: 'Ruled out',
  gone: 'Left the board',
  /** Spoken after a question's word, as its picture's state: "West Africa: no". */
  state: { open: 'not answered yet', yes: 'yes', no: 'no' },
} as const;
