// The deal of a game with a trail (a continent, an animal group, or "Surprise me"): which five animals, which of them is
// the mystery and which four questions, all from the seed. A chapter's boards are written, not dealt. A five has many
// equally good decks (`bestDecks`), so it can ask other questions when it comes back; those that few fives can ask are likelier.
// Pure. The game (useAnimalSession.ts) and the e2e (scripts/e2e/savedRounds.mjs) deal with `dealRound`. The balance bot
// (scripts/balance-044.ts) shares everything but the pick of five and mystery, on purpose: see the comment there.
import { bestDecks, newAnimalRound, pickSuspectSet, questionGroups, type AnimalRound, type AnimalRules, type Clue } from '@/clueGame/animalBoard';
import { continentIn, groupIn, type Origin, type RoundGroup } from '@/clueGame/origin';
import { MIN_PLACE_ANIMALS } from '@/clueGame/places';
import { poolFor, prefixOf, type Book } from '@/clueGame/questionMatch';
import { hash32, mulberry32 } from '@/lib/seededRng';

/** What rounds are dealt from. */
export interface Dealer {
  /** The one dealt from, which for a continent with too few animals isn't the one asked for. */
  origin: Origin;
  /** Its fives, one per animal that makes one, so a five of close relatives stands here more than once and comes up more often. */
  sets: number[][];
  /** How many of those can ask each question. */
  askable: ReadonlyMap<string, number>;
}

/**
 * The dealer of an origin; a continent with too few animals deals from everywhere. No sets when no five of its animals
 * can be told apart. In an animal group some region nearly always tells two animals apart, as the whole world counts: a
 * five that needs more than one Range question is picked again without them, and the new one kept if it needs fewer.
 */
export function dealerFor(book: Book, asked: Origin, rules: AnimalRules): Dealer {
  const animals = [...book.byId.values()];
  const origin = continentIn(asked) && poolFor(animals, asked).length < MIN_PLACE_ANIMALS ? null : asked;
  const place = continentIn(origin);
  const ids = poolFor(animals, origin);
  // A set's best decks all ask as many: that is part of their rank.
  const regionsAsked = (set: readonly number[]) => bestDecks(book, set, place, rules.clues)[0].filter(({ tag }) => prefixOf(tag) === 'region').length;
  const setOf = (id: number): number[] | null => {
    const usual = pickSuspectSet(book, ids, id, rules, place);
    if (!usual || !groupIn(origin) || regionsAsked(usual) <= 1) return usual;
    const other = pickSuspectSet(book, ids, id, rules, place, true);
    return other && regionsAsked(other) < regionsAsked(usual) ? other : usual;
  };
  const sets = ids.flatMap(id => { const set = setOf(id); return set ? [set] : []; });
  const askable = new Map<string, number>();
  for (const set of sets) for (const { tag } of questionGroups(book, set, place).flat()) askable.set(tag, (askable.get(tag) ?? 0) + 1);
  return { origin, sets, askable };
}

/**
 * The seed of a round's board, from the five and never the mystery. The suspects in the order given: a chapter's have an
 * order of their own, and sorting them would change its boards. `group`: the animal group dealt from. A finished round is
 * kept under this seed and its mystery, so the same five in "Surprise me" must have another.
 */
export const boardSeedOf = (seed: number, roundNo: number, suspects: readonly number[], group: RoundGroup | null = null): number =>
  hash32(`044:${group ? `${group}:` : ''}${seed}:${roundNo}:${suspects.join(',')}`);

/** The session's rng once a saved round is restored: later rounds don't replay the uninterrupted session exactly; they just shouldn't repeat round 1's deal. */
export const rngAfter = (seed: number, roundNo: number): (() => number) => mulberry32(hash32(`${seed}:${roundNo}`));

/**
 * How likely a deck is, next to the five's others: a question few of the dealer's fives can ask counts most (1/n² for
 * n fives). Divided, not raised to a power: only a division gives the same bits in every browser. Throws for a
 * question the dealer didn't count: it was made for other animals.
 */
export function deckWeight(dealer: Dealer, deck: readonly Clue[]): number {
  return deck.reduce((sum, { tag }) => {
    const n = dealer.askable.get(tag);
    if (!n) throw new Error(`The dealer counted no five that can ask ${tag}`);
    return sum + 1 / (n * n);
  }, 0);
}

/** One item by its weight. */
function pickWeighted<T>(items: readonly T[], weights: readonly number[], rng: () => number): T {
  let left = rng() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < items.length - 1; i++) {
    left -= weights[i];
    if (left < 0) return items[i];
  }
  return items[items.length - 1]; // also when rounding leaves a sliver past the last one
}

const deckKey = (tags: readonly string[]) => [...tags].sort().join('|');

/**
 * The questions of a round: one of the five's best decks, drawn by `deckWeight`, but not the round before's (`last`,
 * its tags in any order) unless the five has no other. The mystery isn't an input, and the draw has a stream of its own
 * from the board's seed, so the questions give no hint of it. Throws when the five has no deck.
 */
export function drawQuestions(book: Book, rules: AnimalRules, dealer: Dealer, suspects: readonly number[], boardSeed: number, last: readonly string[]): string[] {
  const decks = bestDecks(book, suspects, continentIn(dealer.origin), rules.clues);
  if (decks.length === 0) throw new Error(`No clue deck for ${suspects.join(', ')}`);
  const lastKey = deckKey(last);
  const others = decks.filter(deck => deckKey(deck.map(clue => clue.tag)) !== lastKey);
  const from = others.length > 0 ? others : decks;
  return pickWeighted(from, from.map(deck => deckWeight(dealer, deck)), mulberry32(hash32(`deck:${boardSeed}`))).map(clue => clue.tag);
}

export interface DealtRound { round: AnimalRound; boardSeed: number }

/** A round: one of the dealer's fives and a mystery uniformly among it (not one of the last 8, `recent`, unless 30 tries find no other), then its board's seed and its questions. */
export function dealRound(
  book: Book, rules: AnimalRules, dealer: Dealer,
  { seed, roundNo, recent, last }: { seed: number; roundNo: number; recent: readonly number[]; last: readonly string[] },
  rng: () => number,
): DealtRound {
  const { sets, origin } = dealer;
  let suspects = sets[0];
  let mysteryId = suspects[0];
  for (let tries = 0; tries < 30; tries++) {
    suspects = sets[Math.floor(rng() * sets.length)];
    mysteryId = suspects[Math.floor(rng() * suspects.length)];
    if (!recent.slice(-8).includes(mysteryId)) break;
  }
  const boardSeed = boardSeedOf(seed, roundNo, suspects, groupIn(origin));
  const questions = drawQuestions(book, rules, dealer, suspects, boardSeed, last);
  return { round: newAnimalRound(book, rules, { suspects, mysteryId, place: continentIn(origin), questions }), boardSeed };
}
