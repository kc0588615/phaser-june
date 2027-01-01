// Plan 044 rules: the animal board. Five suspects sit pinned on the board; four clue
// orders, filled by collecting their gems, answer yes/no questions about the
// mystery; witness gems show standard sentences for its signs; the player marks suspects
// "ruled out", and a marked suspect is released when a gem next to it is cleared.
// Plan 045: the suspects' own answers start hidden; a move's clear of a clue's color
// next to an unmarked tile shows that animal's answer to it (scouting). Rules 047-1
// (`toyScout`): a line or blast gem in that clear also shows its own color to every tile it reaches.
// Plan 047 (behind `wander`): marked suspects step toward the edge each move by how
// they travel and leave off it; the round is decided once the whole move settles.
// Release every look-alike and the last one is found; release the mystery and it
// escapes. Plan 053: the player may name the mystery once a round, any time (even out
// of moves): right is a find (one star), wrong loses the round. Plan 054: a right name also scores the player's pencil marks (a bonus, once an animal is ruled out).
// A set of suspects has many equally good decks of questions (`bestDecks`); which one a round asks is drawn in dealer.ts,
// or written by a chapter. Pure: no DOM, no Phaser, no randomness except the rng passed in. The game
// (useAnimalSession.ts) and the balance bot (scripts/balance-044.ts) both play it.
import type { Cell, ExplodePhase, Special } from '@/game/BoardModel';
import type { GemType } from '@/game/constants';
import {
  FAMILY_TREE_RANKS, PREFIX_CATEGORY, isFrom, likeness, prefixOf, questionText, shortQuestionText,
  type Animal, type Book, type ChargeCategory, type FieldNote,
} from '@/clueGame/questionMatch';
import { clueFace } from '@/clueGame/clueFaces';
import type { Origin } from '@/clueGame/origin';
import { neverAsked } from '@/clueGame/traits';
import { SIGNS, heldSigns, witnessSentence, type SignTable } from '@/clueGame/signs';
import { REGIONS, type ContinentKey } from '@/clueGame/regions';

// A new rule flag the board needs travels ANIMAL_RULES -> useAnimalSession (`clue-board-setup`, typed in EventBus)
// -> ClueBoardScene -> BoardModel; the bot (scripts/balance-044.ts) sets its own. Bumping `version` drops saved games.
export interface AnimalRules {
  /** Names the rule set; a game saved in the tab under another version isn't resumed (useAnimalSession). */
  version: string;
  suspects: number;
  clues: number;
  moves: number;
  /** Gems of its picture a clue order needs before its answer shows. */
  orderSize: number;
  /** Chance a new gem is a witness gem. */
  witnessChance: number;
  /** Witness gems a new board's free cells hold at least. */
  startWitness: number;
  /** Moves left at the find for ★★ and for ★★★. */
  starMoves: [two: number, three: number];
  hearts: number;
  trailRounds: number;
  /** Plan 045: suspects' answers start hidden; a move's own clear (not a cascade) of a clue's color next to an unmarked tile shows that animal's answer. */
  scout: boolean;
  /** Plan 047: after each move, marked suspects step one cell (`headings`) and leave off the edge; found is decided at the move's end. */
  wander: boolean;
  /** Plan 047: a release by a run of the player's own swap leaves a line toy on the freed cell, after the move settles. */
  wanderToy: boolean;
  /** Rules 047-1: a line or blast gem going off in the move's own clear scouts its own color on every unmarked tile its clear reaches. */
  toyScout: boolean;
  /** Rules 053-1: a move whose own clear has runs of two colors (both swapped gems matched) adds this many gems to each clue order it hit. 0: off. */
  doubleBonus: number;
  points: { star: number; moveLeft: number; streakStep: number; streakMax: number };
}

/**
 * Tuned by the balance bot (plans 044, 045 and 047; toy scouting 047-1 adds 1-3 points; the double 053-1 adds 0.6-0.8 moves left at the find): with scouting, wandering and reward toys, orders of 20 gems and
 * 30 moves (careful finds 91-95%, one who knows every trait on sight 100%, one who knows none 87-92%, one who reasons
 * but moves at random 78-84%). Star lines from careful's moves left at the find (045-0's; plan 047 may raise them).
 * 055-2 (per-sign witness notes, 10 wired edges, startWitness 1; vs 055-1, 200 rounds/place, seed 44, world/africa/asia): careful +0.4-0.9 moves
 * left at the find (0-6 pts ★★★, +0.2-0.3 notes/round); startWitness 1 alone (vs 0) +0.5-0.9; starMoves kept (careful 20th pct 16/16/14, shift ≤ 2).
 */
export const ANIMAL_RULES: AnimalRules = {
  version: '055-2', suspects: 5, clues: 4, moves: 30, orderSize: 20, witnessChance: 0.03, startWitness: 1, starMoves: [8, 14], hearts: 3, trailRounds: 5, scout: true, wander: true, wanderToy: true, toyScout: true, doubleBonus: 2,
  points: { star: 50, moveLeft: 10, streakStep: 10, streakMax: 100 },
};

/** The board's gems: one per clue order (the 043 shapes), the pebble that asks nothing, and the rare witness gem. */
export const CLUE_GEMS: readonly GemType[] = ['orange', 'yellow', 'green', 'blue'];
export const PEBBLE_GEM: GemType = 'black';
export const WITNESS_GEM: GemType = 'purple';
export const BOARD_GEMS: readonly GemType[] = [...CLUE_GEMS, PEBBLE_GEM];

const QUESTION_PREFIXES = Object.keys(PREFIX_CATEGORY);

function animal(book: Book, id: number): Animal {
  const found = book.byId.get(id);
  if (!found) throw new Error(`No animal ${id}`);
  return found;
}

// ---- Suspects and clues ----

/** A yes/no question every suspect in a set has a record for, with each suspect's answer (in the set's order). */
export interface Clue { tag: string; question: string; short: string; row: boolean[] }

/** A question as a clue for these suspects; null when one of them has no record for it, which is never a no. */
function clueFor(book: Book, suspects: readonly number[], tag: string): Clue | null {
  const records = suspects.map(id => book.traits.get(id)?.get(prefixOf(tag)));
  if (records.some(record => !record)) return null;
  return { tag, question: questionText(tag), short: shortQuestionText(tag), row: records.map(record => record!.has(tag)) };
}

/**
 * Every question a set can be asked, grouped by how it splits the set (a question and its opposite share a group): every
 * suspect has a record for the trait and the answers aren't all alike; Range stays inside the place, as in the 041
 * game. Questions in prefix order, then by code units, so the order never follows the browser's language (a seed's draw
 * goes by it); groups in the order of their first question.
 */
export function questionGroups(book: Book, set: readonly number[], place: ContinentKey | null): Clue[][] {
  const tags = new Set<string>();
  for (const id of set) for (const [prefix, values] of book.traits.get(id)!) if (PREFIX_CATEGORY[prefix]) for (const tag of values) tags.add(tag);
  const ordered = [...tags]
    .filter(tag => !neverAsked(tag))
    .filter(tag => !(prefixOf(tag) === 'region' && place && REGIONS[tag.slice(7)]?.continent !== place))
    .sort((a, b) => QUESTION_PREFIXES.indexOf(prefixOf(a)) - QUESTION_PREFIXES.indexOf(prefixOf(b)) || (a < b ? -1 : a > b ? 1 : 0));
  const groups = new Map<string, Clue[]>();
  for (const tag of ordered) {
    const clue = clueFor(book, set, tag);
    if (!clue) continue;
    const { row } = clue;
    if (row.every(answer => answer === row[0])) continue;
    const split = row.map(answer => (answer === row[0] ? 0 : 1)).join('');
    const group = groups.get(split);
    if (group) group.push(clue);
    else groups.set(split, [clue]);
  }
  return [...groups.values()];
}

/** The questions a set can be asked: one per way of splitting the set (each group's first; see questionGroups). */
export function fullTable(book: Book, set: readonly number[], place: ContinentKey | null): Clue[] {
  return questionGroups(book, set, place).map(group => group[0]);
}

/** Whether these clues give every suspect a different row of answers. */
export function tellsApart(clues: ReadonlyArray<Pick<Clue, 'row'>>, suspects: number): boolean {
  return new Set(Array.from({ length: suspects }, (_unused, i) => clues.map(clue => (clue.row[i] ? 1 : 0)).join(''))).size === suspects;
}

function* combinations<T>(items: readonly T[], size: number, start = 0, picked: T[] = []): Generator<T[]> {
  if (picked.length === size) { yield [...picked]; return; }
  for (let i = start; i <= items.length - (size - picked.length); i++) yield* combinations(items, size, i + 1, [...picked, items[i]]);
}

/** Every way to take one item from each list, in order. */
function* cartesianProduct<T>(lists: readonly (readonly T[])[], picked: T[] = []): Generator<T[]> {
  if (picked.length === lists.length) { yield [...picked]; return; }
  for (const item of lists[picked.length]) yield* cartesianProduct(lists, [...picked, item]);
}

/** One bit per question category, so a deck's categories count without a Set. */
const CATEGORY_BIT = Object.fromEntries([...new Set(Object.values(PREFIX_CATEGORY))].map((category, i) => [category, 1 << i]));

function bitCount(mask: number): number {
  let count = 0;
  for (let rest = mask; rest; rest &= rest - 1) count++;
  return count;
}

/** How good a deck is (see rankedDecks). */
interface DeckRank { excessRegions: number; score: number; regions: number }

/** Negative when `a` ranks above `b`: fewer Range questions past the first, then a higher score, then fewer Range questions. */
function compareRanks(a: DeckRank, b: DeckRank): number {
  return a.excessRegions - b.excessRegions || b.score - a.score || a.regions - b.regions;
}

/**
 * The clue decks of a set: `count` questions that tell every suspect apart, from the set alone (its sorted ids), so they
 * never depend on which suspect is the mystery. Each question from a different split (questionGroups), so the splits
 * decide which decks tell the set apart, and any question of a split may stand in for it. A deck ranks by at most one
 * Range question (more only when no deck with one tells the set apart), then a mix of a strong clue (splits 2 against
 * 3) and a weak one (1 against 4) plus the most categories, then fewer Range questions. No two clues show the same
 * picture on the board (clueFace), or their gems couldn't be told apart. Yields, in a fixed order, each deck that ranks
 * as well as the best before it, or better (`isBetter`; the first one is): none when the set has no deck.
 */
function* rankedDecks(book: Book, set: readonly number[], place: ContinentKey | null, count: number): Generator<{ deck: Clue[]; isBetter: boolean }> {
  const sorted = [...set].sort((a, b) => a - b);
  const groups = questionGroups(book, sorted, place);
  // What ranking needs from each question and split, worked out once. A split's questions share its row, so its minor
  // side (the fewer suspects) is its first question's.
  const splits = groups.map(group => {
    const clues = group.map(clue => {
      const category = PREFIX_CATEGORY[prefixOf(clue.tag)];
      return { clue, isRange: category === 'range', categoryBit: CATEGORY_BIT[category], face: clueFace(clue.tag) };
    });
    const yes = group[0].row.filter(Boolean).length;
    return {
      clues, allRange: clues.every(entry => entry.isRange), categoryMask: clues.reduce((mask, entry) => mask | entry.categoryBit, 0),
      minor: Math.min(yes, sorted.length - yes),
    };
  });
  let best: DeckRank | null = null;
  for (const picked of combinations(splits, count)) {
    const splitMix = (picked.some(split => split.minor >= 2) ? 4 : 0) + (picked.some(split => split.minor === 1) ? 4 : 0);
    // Cut-off: the best rank any deck from these splits could reach. An all-Range split adds a Range question; the
    // categories can't outnumber the clues or the splits' own categories. Skip the splits when even that loses.
    const minRegions = picked.filter(split => split.allRange).length;
    const bound = {
      excessRegions: Math.max(0, minRegions - 1), regions: minRegions,
      score: splitMix + Math.min(count, bitCount(picked.reduce((mask, split) => mask | split.categoryMask, 0))),
    };
    if (best && compareRanks(bound, best) > 0) continue;
    if (!tellsApart(picked.map(split => split.clues[0].clue), sorted.length)) continue;
    for (const deck of cartesianProduct(picked.map(split => split.clues))) {
      if (new Set(deck.map(entry => entry.face)).size < count) continue;
      const regions = deck.filter(entry => entry.isRange).length;
      const rank = { excessRegions: Math.max(0, regions - 1), score: splitMix + bitCount(deck.reduce((mask, entry) => mask | entry.categoryBit, 0)), regions };
      const order = best ? compareRanks(rank, best) : -1;
      if (order > 0) continue;
      if (order < 0) best = rank;
      yield { deck: deck.map(entry => entry.clue), isBetter: order < 0 };
    }
  }
}

/** Every deck a set's round may ask, all equally good (rankedDecks), in an order that no order of the ids changes; empty when there is none. */
export function bestDecks(book: Book, set: readonly number[], place: ContinentKey | null, count: number): Clue[][] {
  let decks: Clue[][] = [];
  for (const { deck, isBetter } of rankedDecks(book, set, place, count)) {
    if (isBetter) decks = [];
    decks.push(deck);
  }
  return decks;
}

/**
 * A round's suspects (sorted ids): the seed animal and its closest look-alikes from the pool (relatives first, then the
 * most shared traits). A look-alike that no full yes/no question could tell from the others is skipped for the next
 * one (the two long-beaked echidnas, two poison frogs). Null when the seed can't make a set with a clue deck.
 * `withoutRegions`: the questions that tell a look-alike from the others may not be Range ones, so the round needn't ask
 * any. That looks at every question, not at `fullTable`: its one question a split is often the Range one.
 */
export function pickSuspectSet(book: Book, pool: readonly number[], seedId: number, rules: AnimalRules, place: ContinentKey | null, withoutRegions = false): number[] | null {
  const cluesOn = (ids: readonly number[]) => (withoutRegions
    ? questionGroups(book, ids, place).flat().filter(({ tag }) => prefixOf(tag) !== 'region')
    : fullTable(book, ids, place));
  const tree = animal(book, seedId).familyTree;
  const closeness = (id: number) => FAMILY_TREE_RANKS.filter(rank => animal(book, id).familyTree[rank].latin === tree[rank].latin).length;
  const order = pool.filter(id => id !== seedId)
    .sort((a, b) => closeness(b) - closeness(a) || likeness(book, seedId, b) - likeness(book, seedId, a) || a - b);
  const set = [seedId];
  for (const id of order) {
    if (set.length === rules.suspects) break;
    if (tellsApart(cluesOn([...set, id]), set.length + 1)) set.push(id);
  }
  if (set.length < rules.suspects || rankedDecks(book, set, place, rules.clues).next().done) return null; // any deck will do
  return set.sort((a, b) => a - b);
}

/** Whether a suspect's field guide records every tag of the note, or a narrower sign that states it. */
export function animalFitsNote(suspect: Pick<Animal, 'tags'>, note: Pick<FieldNote, 'tags'>, table: SignTable = SIGNS): boolean {
  const held = new Set([...suspect.tags, ...heldSigns(suspect.tags, table)]);
  return (note.tags ?? []).every(tag => held.has(tag));
}

/** One of the mystery's signs as its standard sentence; `fits`: suspects holding the sign; `also`: narrower signs some suspects' guides show instead of this one (sorted). */
export interface WitnessNote { sign: string; text: string; fits: number; also: string[] }

/**
 * The mystery's witness notes: each sign it holds (own tags in clue order, each followed by what it implies) that has a
 * standard sentence and fits 2 or more suspects but not all of them, less any such sign another one implies (the
 * narrower note says it already). A sign fitting only the mystery would solve the round. A suspect fits when it holds
 * the sign or a narrower one stating it; `also` lists the narrower chips the suspects' guides show for it, so every
 * fitter shows `sign` or an `also` chip and no non-fitter does.
 */
export function witnessNotes(book: Book, suspects: readonly number[], mysteryId: number): WitnessNote[] {
  const kept = [...heldSigns(animal(book, mysteryId).tags)].flatMap(sign => {
    const text = witnessSentence(sign);
    if (text === null) return [];
    const fits = suspects.filter(id => animalFitsNote(animal(book, id), { tags: [sign] })).length;
    return fits >= 2 && fits < suspects.length ? [{ sign, text, fits }] : [];
  });
  const chips = [...new Set(suspects.flatMap(id => animal(book, id).signs.map(chip => chip.tag)))].sort();
  return kept
    .filter(({ sign }) => !kept.some(other => other.sign !== sign && heldSigns([other.sign]).has(sign)))
    .map(note => ({ ...note, also: chips.filter(tag => tag !== note.sign && heldSigns([tag]).has(note.sign)) }));
}

/** Whether a saved witness note is well formed and reads the same as a fresh one (a corrupt save never throws). */
function sameNote(saved: unknown, fresh: WitnessNote | undefined): boolean {
  if (typeof saved !== 'object' || saved === null || fresh === undefined) return false;
  const { sign, text, fits, also } = saved as Partial<Record<keyof WitnessNote, unknown>>;
  return typeof sign === 'string' && typeof text === 'string' && typeof fits === 'number'
    && Array.isArray(also) && also.every(tag => typeof tag === 'string')
    && sign === fresh.sign && text === fresh.text && fits === fresh.fits
    && also.length === fresh.also.length && also.every((tag, i) => tag === fresh.also[i]);
}

/**
 * Content can change between visits (the owner's content build lands after the deploy): a saved round resumes only if
 * every suspect (and the mystery) is still in the book and its `origin` may still deal it, and the book would deal
 * it the same clue rows and witness notes now. Ids first, so witnessNotes never meets an id the book lacks; notes
 * compare on what the player reads (sign, text, fits, also), and the log's note entries must be the collected notes in
 * order. A malformed saved note or log entry returns false, never throws.
 */
export function roundStillFits(book: Book, round: AnimalRound, origin: Origin = round.place): boolean {
  const mayDeal = (id: number) => {
    const found = book.byId.get(id);
    return found !== undefined && isFrom(found, origin);
  };
  if (!mayDeal(round.mysteryId) || !round.suspects.every(mayDeal)) return false;
  const rowsFit = round.orders.every(order => round.suspects.every((id, i) =>
    book.traits.get(id)?.get(prefixOf(order.tag))?.has(order.tag) === order.row[i]));
  if (!rowsFit) return false;
  const saved = [...round.notes, ...round.notesLeft];
  const fresh = witnessNotes(book, round.suspects, round.mysteryId);
  if (saved.length !== fresh.length || !saved.every((note, i) => sameNote(note, fresh[i]))) return false;
  if (!Array.isArray(round.log)) return false;
  const entries: unknown[] = round.log;
  if (!entries.every(entry => typeof entry === 'object' && entry !== null && !Array.isArray(entry)
    && typeof (entry as { kind?: unknown }).kind === 'string')) return false;
  const logged = (entries as Array<{ kind: string; note?: unknown }>)
    .filter((entry): entry is { kind: 'note'; note?: unknown } => entry.kind === 'note');
  return logged.length === round.notes.length && logged.every((entry, i) => sameNote(entry.note, round.notes[i]));
}

/**
 * Where the tiles go: at least 3 apart (counting steps up, down, left and right, so no cell touches two tiles) and
 * never in a corner. Null if the board is too small for that.
 */
export function tileCells(width: number, height: number, count: number, rng: () => number): Cell[] | null {
  const corner = ([x, y]: Cell) => (x === 0 || x === width - 1) && (y === 0 || y === height - 1);
  for (let attempt = 0; attempt < 100; attempt++) {
    const cells: Cell[] = [];
    for (let tries = 0; cells.length < count && tries < 200; tries++) {
      const cell: Cell = [Math.floor(rng() * width), Math.floor(rng() * height)];
      if (!corner(cell) && cells.every(([x, y]) => Math.abs(x - cell[0]) + Math.abs(y - cell[1]) >= 3)) cells.push(cell);
    }
    if (cells.length === count) return cells;
  }
  return null;
}

// ---- Wandering (plan 047) ----

/** How an animal moves (plan 046 exits, plan 047 steps): from its raw clue tags, never implied signs; bats fly, and a swimmer swims only from water.
 *  Birds fly unless flightless, which walks whatever its other tags (plan 2026-12-05-cc-birds-foundations, D2). */
export type Travel = 'fly' | 'swim' | 'dig' | 'walk';
export type Heading = 'up' | 'down' | 'left' | 'right';
export const HEADING_STEP: Record<Heading, readonly [dx: number, dy: number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function travelOf(animal: Pick<Animal, 'tags' | 'familyTree'>): Travel {
  const { tags } = animal;
  if (animal.familyTree.order.latin === 'Chiroptera' || tags.includes('glider')) return 'fly';
  if (animal.familyTree.class.latin === 'Aves') return tags.includes('flightless') ? 'walk' : 'fly';
  const inWater = tags.includes('system:freshwater') || tags.includes('system:marine');
  if (tags.includes('fully_aquatic') || (tags.includes('swimmer') && inWater)) return 'swim';
  if (tags.includes('burrower')) return 'dig';
  return 'walk';
}

/** Which way a marked card walks: fliers up, diggers and swimmers down, walkers to the nearer side (the middle goes right, as plan 046's exits). */
export function headingOf(travel: Travel, [x]: Cell, width: number): Heading {
  if (travel === 'fly') return 'up';
  if (travel === 'swim' || travel === 'dig') return 'down';
  return x < (width - 1) / 2 ? 'left' : 'right';
}

/** The marked suspects on the board that step this move, nearest their edge first (ties by id), so followers aren't blocked. */
export function walkers(state: Pick<AnimalRound, 'marked' | 'released' | 'headings'>, pins: ReadonlyArray<[Cell, number]>, width: number, height: number): Array<[id: number, heading: Heading]> {
  const edge: Record<Heading, (cell: Cell) => number> = { up: ([, y]) => y, down: ([, y]) => height - 1 - y, left: ([x]) => x, right: ([x]) => width - 1 - x };
  return pins.flatMap(([cell, id]) => {
    const heading = state.headings?.[id];
    return heading && state.marked.includes(id) && !state.released.includes(id) ? [{ id, heading, far: edge[heading](cell) }] : [];
  }).sort((a, b) => a.far - b.far || a.id - b.id).map(({ id, heading }): [number, Heading] => [id, heading]);
}

/** The reward toy: a line gem along the way the animal walked. */
export const rewardToy = (heading: Heading): Special => (heading === 'up' || heading === 'down' ? 'column' : 'row');

// ---- A round ----

/** 'out-of-moves': the moves ran out with look-alikes left; the player may still name the animal (a right name finds it), else it's lost. */
export type AnimalStatus = 'playing' | 'out-of-moves' | 'found' | 'lost';

/** `seen`: per suspect, whether its answer shows (always, unless the rules scout). */
export interface ClueOrder extends Clue { gem: GemType; have: number; answer: 'yes' | 'no' | null; seen: boolean[] }

export type AnimalLogEntry =
  | { kind: 'answer'; tag: string; question: string; answer: 'yes' | 'no' }
  | { kind: 'note'; note: WitnessNote }
  | { kind: 'scouted'; id: number; tag: string; question: string; yes: boolean }
  | { kind: 'released'; id: number; walked?: true }
  | { kind: 'escaped'; id: number }
  | { kind: 'found'; id: number }
  | { kind: 'out-of-moves' }
  | { kind: 'named'; id: number; correct: boolean };

export interface AnimalRound {
  rules: AnimalRules;
  place: ContinentKey | null;
  /** Sorted ids; each clue's row is in this order. */
  suspects: number[];
  mysteryId: number;
  orders: ClueOrder[];
  /** Witness notes still to come, in profile order, and the ones collected. */
  notesLeft: WitnessNote[];
  notes: WitnessNote[];
  marked: number[];
  /** Plan 047: the way each marked suspect walks, fixed when it was marked. */
  headings: Partial<Record<number, Heading>>;
  released: number[];
  movesLeft: number;
  movesUsed: number;
  status: AnimalStatus;
  /** 'wrong-name': the player named a look-alike (plan 053). */
  lostBy: 'escaped' | 'out-of-moves' | 'wrong-name' | null;
  /** The player's one name this round (plan 053): right finds the mystery, wrong loses the round. */
  named: { id: number; correct: boolean } | null;
  /** Plan 054: a right name's pencil bonus (`pencilBonus`); null when nothing was scored (a board find, a wrong name, nobody ruled out, no pencil counted). */
  pencilBonus: number | null;
  /** Plan 054: that name earned a Sharp eye (`sharpEye`). */
  sharp: boolean;
  /** Plan 054-1: the fewest animals not ruled out (nor released) at any point this round; taking a mark back doesn't raise it. */
  fewestIn: number;
  log: AnimalLogEntry[];
}

/** A round's questions as clues, in their order. Throws when a suspect has no record for one. */
function cluesOf(book: Book, suspects: readonly number[], questions: readonly string[]): Clue[] {
  return questions.map(tag => {
    const clue = clueFor(book, suspects, tag);
    if (!clue) throw new Error(`Not every suspect (${suspects.join(', ')}) has a record for ${tag}`);
    return clue;
  });
}

/** `questions`: the tags of the round's deck, in the order of its gems: drawn (dealer.ts) or a chapter's own. */
export function newAnimalRound(book: Book, rules: AnimalRules, { suspects, mysteryId, place, questions }: { suspects: readonly number[]; mysteryId: number; place: ContinentKey | null; questions: readonly string[] }): AnimalRound {
  const sorted = [...suspects].sort((a, b) => a - b);
  if (!sorted.includes(mysteryId)) throw new Error('The mystery must be a suspect');
  return {
    rules, place, suspects: sorted, mysteryId,
    orders: cluesOf(book, sorted, questions).map((clue, i) => ({ ...clue, gem: CLUE_GEMS[i], have: 0, answer: null, seen: sorted.map(() => !rules.scout) })),
    notesLeft: witnessNotes(book, sorted, mysteryId), notes: [],
    marked: [], headings: {}, released: [], movesLeft: rules.moves, movesUsed: 0, status: 'playing', lostBy: null, named: null, pencilBonus: null, sharp: false, fewestIn: sorted.length, log: [],
  };
}

/** What one explode phase of the board did, for the rules. */
export interface PhaseReport {
  collected: Partial<Record<GemType, number>>;
  witness: number;
  touched: readonly number[];
  /** Touched tiles with the colors cleared next to them (scouting). */
  nearColors?: ReadonlyArray<readonly [number, readonly GemType[]]>;
  /** A double's run colors (`doubleOf`), else none. */
  double?: readonly GemType[];
}

/** A double: the colors of a phase's runs (toys' clears and witness gems aside) when there are two or more, else none. */
export function doubleOf(groups: ReadonlyArray<{ gemType: GemType; blast?: boolean }>): GemType[] {
  const colors = [...new Set(groups.filter(group => !group.blast && group.gemType !== WITNESS_GEM).map(group => group.gemType))];
  return colors.length >= 2 ? colors : [];
}

/** A board phase as the rules see it: gems cleared by color (runs and toys' clears alike), witness gems, tiles touched. */
export function reportOf(phase: ExplodePhase): PhaseReport {
  const collected: Partial<Record<GemType, number>> = {};
  let witness = 0;
  for (const group of phase.groups) {
    if (group.gemType === WITNESS_GEM) witness += group.cells.length;
    else collected[group.gemType] = (collected[group.gemType] ?? 0) + group.cells.length;
  }
  return { collected, witness, touched: phase.touched, nearColors: phase.nearColors, double: doubleOf(phase.groups) };
}

/**
 * One explode phase: the move's own clear (cascade false, uses a move) or a cascade. Collected gems fill their orders
 * (a full order stamps its answer), witness gems show the next notes, and marked tiles touched are released. If the
 * mystery is among them it escapes and the round is lost, even when the same clear released every look-alike. With
 * wander the escape is decided in `endOfMove`, so the rest of the move (steps, rewards) still plays out.
 */
export function applyPhase(book: Book, state: AnimalRound, report: PhaseReport, cascade: boolean): AnimalRound {
  if (state.status !== 'playing') return state;
  const log = [...state.log];
  const mysteryTraits = book.traits.get(state.mysteryId)!;
  // Scouting: the move's own clear shows an unmarked tile's answer to each clue whose color was cleared next to it.
  // Rules 053-1: a double (the move's own clear, runs of two colors) adds its bonus to each clue order it hit.
  const double = !cascade && state.rules.doubleBonus > 0 ? report.double ?? [] : [];
  const scouted = state.rules.scout && !cascade ? (report.nearColors ?? []).filter(([id]) => !state.marked.includes(id) && !state.released.includes(id)) : [];
  const orders = state.orders.map(order => {
    const seen = scouted.some(([, colors]) => colors.includes(order.gem))
      ? state.suspects.map((id, i) => order.seen[i] || scouted.some(([other, colors]) => other === id && colors.includes(order.gem)))
      : order.seen;
    if (seen !== order.seen) {
      state.suspects.forEach((id, i) => { if (seen[i] && !order.seen[i]) log.push({ kind: 'scouted', id, tag: order.tag, question: order.question, yes: order.row[i] }); });
      order = { ...order, seen };
    }
    if (order.answer) return order;
    const bonus = double.includes(order.gem) ? state.rules.doubleBonus : 0;
    const have = Math.min(state.rules.orderSize, order.have + (report.collected[order.gem] ?? 0) + bonus);
    if (have < state.rules.orderSize) return { ...order, have };
    const answer = mysteryTraits.get(prefixOf(order.tag))!.has(order.tag) ? 'yes' as const : 'no' as const;
    log.push({ kind: 'answer', tag: order.tag, question: order.question, answer });
    return { ...order, have, answer };
  });
  const notesLeft = [...state.notesLeft];
  const notes = [...state.notes];
  for (let i = 0; i < report.witness && notesLeft.length > 0; i++) {
    const note = notesLeft.shift()!;
    notes.push(note);
    log.push({ kind: 'note', note });
  }
  const newly = report.touched.filter(id => state.marked.includes(id) && !state.released.includes(id));
  const released = [...state.released, ...newly];
  let status: AnimalStatus = state.status;
  let lostBy = state.lostBy;
  if (newly.includes(state.mysteryId)) {
    if (!state.rules.wander) {
      status = 'lost';
      lostBy = 'escaped';
    }
    log.push({ kind: 'escaped', id: state.mysteryId });
  } else {
    for (const id of newly) log.push({ kind: 'released', id });
    if (!state.rules.wander && released.length === state.suspects.length - 1) {
      status = 'found';
      log.push({ kind: 'found', id: state.mysteryId });
    }
  }
  const used = cascade ? 0 : 1;
  return { ...state, orders, notesLeft, notes, released, status, lostBy, movesLeft: state.movesLeft - used, movesUsed: state.movesUsed + used, log };
}

/** A marked suspect walked off the edge (plan 047): released, or the mystery escapes (decided in `endOfMove`). */
export function walkOff(state: AnimalRound, id: number): AnimalRound {
  if (state.status !== 'playing' || !state.marked.includes(id) || state.released.includes(id)) return state;
  if (id === state.mysteryId) return { ...state, released: [...state.released, id], log: [...state.log, { kind: 'escaped', id }] };
  return { ...state, released: [...state.released, id], log: [...state.log, { kind: 'released', id, walked: true }] };
}

/**
 * After a move, its cascades (and, with wander, its steps) have settled. With wander the round is decided here, once:
 * the mystery gone is an escape, even when every look-alike went too; else every look-alike gone is found. Then out of
 * moves with look-alikes left, the round waits for a name.
 */
export function endOfMove(state: AnimalRound): AnimalRound {
  if (state.status === 'playing' && state.rules.wander && state.released.includes(state.mysteryId)) {
    return { ...state, status: 'lost', lostBy: 'escaped' };
  }
  if (state.status === 'playing' && state.rules.wander && state.released.length === state.suspects.length - 1) {
    return { ...state, status: 'found', log: [...state.log, { kind: 'found', id: state.mysteryId }] };
  }
  if (state.status !== 'playing' || state.movesLeft > 0) return state;
  return { ...state, status: 'out-of-moves', log: [...state.log, { kind: 'out-of-moves' }] };
}

/** Mark a suspect "ruled out" (or clear the mark). Only marked suspects can be released. `heading`: the way it walks (plan 047). */
export function mark(state: AnimalRound, id: number, ruledOut: boolean, heading?: Heading): AnimalRound {
  if (state.status !== 'playing' || !state.suspects.includes(id) || state.released.includes(id)) return state;
  const marked = state.marked.filter(other => other !== id);
  const headings = { ...state.headings };
  if (!ruledOut) delete headings[id];
  else if (heading) headings[id] = heading;
  const next = ruledOut ? [...marked, id] : marked;
  // Plan 054-1: releases only take marked animals, so marks alone set the fewest still in.
  const fewestIn = Math.min(state.fewestIn, state.suspects.filter(other => !next.includes(other) && !state.released.includes(other)).length);
  return { ...state, marked: next, headings, fewestIn };
}

/** Plan 054: the player's pencil marks for hidden cells, by `${id}:${tag}` (the session's `pencil`). */
export type Pencil = Readonly<Record<string, 'yes' | 'no'>>;

/**
 * Plan 053: name the mystery, once, any time the round is undecided (out of moves too). A right name finds it, a wrong
 * one loses the round. Out of moves, `null` (skip) loses it. Ignored while a move's own end is pending (the mystery or
 * every look-alike already gone, decided at `endOfMove`), so a name never overrides what the board did.
 * Plan 054: a right name also scores `pencil` (`pencilBonus`).
 */
export function nameIt(state: AnimalRound, id: number | null, pencil: Pencil = {}): AnimalRound {
  if (state.status !== 'playing' && state.status !== 'out-of-moves') return state;
  if (state.status === 'playing' && (id === null || state.released.includes(state.mysteryId) || state.released.length === state.suspects.length - 1)) return state;
  if (id === null) return { ...state, status: 'lost', lostBy: 'out-of-moves' };
  if (!state.suspects.includes(id) || state.released.includes(id)) return state;
  const named = { id, correct: id === state.mysteryId };
  const log = [...state.log, { kind: 'named' as const, ...named }];
  const scored = named.correct ? scorePencils(state, pencil) : null;
  const sharp = scored !== null && scored.wrong === 0 && scored.counted >= PENCIL_POINTS.sharpPencils && scored.bonus >= PENCIL_POINTS.sharpAt;
  return named.correct
    ? { ...state, status: 'found', named, pencilBonus: scored?.bonus ?? null, sharp, log: [...log, { kind: 'found', id }] }
    : { ...state, status: 'lost', lostBy: 'wrong-name', named, log };
}

/** Plan 054: how hard each category is to call from the photo and field guide (owner: fixed by category). */
export const PENCIL_WEIGHT: Record<ChargeCategory, number> = { body: 1, habitat: 2, range: 2, habits: 3, life: 3 };
/** Plan 054: points per weight, and the cap either way (under board play's ★★★ lead over a find by name, plan 053; at -cap a find's star and bonus net 0, streak aside). */
export const PENCIL_POINTS = { perWeight: 2, cap: 50, sharpAt: 20, sharpPencils: 4 };

/**
 * Plan 054: a right name with a pencil bonus of `sharpAt` or more from at least `sharpPencils` counted pencils, none wrong:
 * a second star and a Sharp eye badge in the journal (owner, 2026-11-07). None wrong: the bonus's swings let random
 * pencilling reach `sharpAt` on about half its finds. At least 4 (054-1, Codex): one coin-flip pencil in a weight-3
 * category with 4 still in is ±24, so half of right names earned it; 4 all right by chance is 1 in 16.
 */
export function sharpEye(state: AnimalRound): boolean {
  return state.status === 'found' && state.sharp;
}

/**
 * Plan 054: the pencil bonus for a right name, once the player has ruled out at least one animal this round (054-1:
 * ever, a mark taken back still counts); null before that, or with no pencil counted. Counts each pencil on a cell still hidden at the name, on an unreleased
 * look-alike (the mystery's own cells would be free: its answers are the camera's). Right adds its category's weight,
 * wrong subtracts it (owner: random pencilling averages nothing). The net is multiplied by the distinct categories
 * pencilled (spread raises the stake both ways) and by the fewest animals still in this round, the named one too (owner:
 * naming with more left is a bigger gamble, so it pays more; 054-1: the fewest, so taking marks back can't raise it). It may go below 0, down to -cap; capped so a lucky name can't out-pay
 * board play (plan 053). A floor at 0, or multiplying gains only, made random pencilling pay (balance bot).
 * Returns the bonus with how many pencils counted and how many were wrong (Sharp eye: enough, none wrong).
 */
function scorePencils(state: AnimalRound, pencil: Pencil): { bonus: number; counted: number; wrong: number } | null {
  // 054-1: the fewest still in this round, not now (Codex: rule out four, take three back, and it paid x4).
  const stillIn = state.fewestIn ?? state.suspects.length;
  if (stillIn === state.suspects.length) return null;
  let net = 0, wrong = 0, counted = 0;
  const kinds = new Set<ChargeCategory>();
  state.suspects.forEach((id, i) => {
    if (id === state.mysteryId || state.released.includes(id)) return;
    for (const order of state.orders) {
      const mark = pencil[`${id}:${order.tag}`];
      if (!mark || order.seen[i]) continue;
      const category = PREFIX_CATEGORY[prefixOf(order.tag)];
      const right = (mark === 'yes') === order.row[i];
      net += right ? PENCIL_WEIGHT[category] : -PENCIL_WEIGHT[category];
      counted++;
      if (!right) wrong++;
      kinds.add(category);
    }
  });
  if (kinds.size === 0) return null;
  return { bonus: Math.max(-PENCIL_POINTS.cap, Math.min(PENCIL_POINTS.cap, net * kinds.size * stillIn * PENCIL_POINTS.perWeight)), counted, wrong };
}

/**
 * The suspects the answers and notes so far leave possible, released ones aside, judging only answers that show or that
 * `knows` (a clue tag the player knows without looking). A reasoning aid for the bot and the tests only: showing it to
 * players would do their reasoning for them.
 */
export function stillPossible(book: Book, state: AnimalRound, knows: (tag: string) => boolean = () => false): number[] {
  return state.suspects.filter((id, i) => !state.released.includes(id)
    && state.orders.every(order => order.answer === null || !(order.seen[i] || knows(order.tag)) || order.row[i] === (order.answer === 'yes'))
    && state.notes.every(note => animalFitsNote(animal(book, id), { tags: [note.sign] })));
}

/**
 * Auto rule-out (a menu setting, on by default): whether a suspect's own shown answer differs from a shown camera answer. Reads only
 * cells both showing, never hidden ones or notes; the mystery never mismatches.
 */
export function shownMismatch(state: AnimalRound, id: number): boolean {
  const i = state.suspects.indexOf(id);
  return i >= 0 && state.orders.some(order => order.answer !== null && order.seen[i] && order.row[i] !== (order.answer === 'yes'));
}

/** Auto rule-out: the unmarked suspects on the board with a shown mismatch. */
export function shownMismatches(state: AnimalRound): number[] {
  return state.suspects.filter(id => !state.marked.includes(id) && !state.released.includes(id) && shownMismatch(state, id));
}

/** A find's stars by moves left; a find by name earns one (plan 053: a lucky early name mustn't pay like board play), two with a Sharp eye (054). */
export function starsFor(state: AnimalRound): number {
  if (state.status !== 'found') return 0;
  if (state.named) return sharpEye(state) ? 2 : 1;
  const [two, three] = state.rules.starMoves;
  return 1 + (state.movesLeft >= two ? 1 : 0) + (state.movesLeft >= three ? 1 : 0);
}

/** Points for a found round; `streak` is the finds in a row before this one. A find by name earns nothing for moves left. */
export function scoreRound(state: AnimalRound, streak: number): number {
  const p = state.rules.points;
  if (state.status !== 'found') return 0;
  return starsFor(state) * p.star + (state.named ? 0 : state.movesLeft * p.moveLeft) + Math.min(p.streakMax, streak * p.streakStep) + (state.pencilBonus ?? 0);
}

// ---- The trail ----

export interface Trail { rounds: number; hearts: number; finds: number; over: boolean }

export const newTrail = (rules: AnimalRules): Trail => ({ rounds: 0, hearts: rules.hearts, finds: 0, over: false });

/** A finished round on the trail: a find, or a lost heart. The trail ends after its last round or its last heart. */
export function trailAfter(rules: AnimalRules, trail: Trail, round: AnimalRound): Trail {
  const found = round.status === 'found';
  const next = { ...trail, rounds: trail.rounds + 1, finds: trail.finds + (found ? 1 : 0), hearts: trail.hearts - (found ? 0 : 1) };
  return { ...next, over: next.hearts <= 0 || next.rounds >= rules.trailRounds };
}

/** Every round of the trail played with a heart left. */
export const trailFinished = (rules: AnimalRules, trail: Trail): boolean => trail.rounds >= rules.trailRounds && trail.hearts > 0;
