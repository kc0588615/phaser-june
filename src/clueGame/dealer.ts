// The deal of a game with a trail (a continent, or "Surprise me"): which five animals, which of them is the mystery and
// which four questions, all from the seed. A chapter's boards are written, not dealt. A group of five has many equally
// good decks (`bestDecks`), so it can ask other questions when it comes back; those that few groups can ask are likelier.
// Pure. The game (useAnimalSession.ts) and the e2e (scripts/e2e/savedRounds.mjs) deal with `dealRound`. The balance bot
// (scripts/balance-044.ts) shares everything but the pick of group and mystery, on purpose: see the comment there.
import { bestDecks, newAnimalRound, pickSuspectSet, questionGroups, type AnimalRound, type AnimalRules, type Clue } from '@/clueGame/animalBoard';
import type { Book } from '@/clueGame/questionMatch';
import type { ContinentKey } from '@/clueGame/regions';
import { hash32, mulberry32 } from '@/lib/seededRng';

/** What a place deals from. */
export interface Dealer {
  place: ContinentKey | null;
  /** Its groups of five, one per animal that makes one, so a group of close relatives stands here more than once and comes up more often. */
  sets: number[][];
  /** How many of those can ask each question. */
  askable: ReadonlyMap<string, number>;
}

/** The dealer of a place, for its animals (`ids`). No sets when no five of them can be told apart. */
export function dealerFor(book: Book, ids: readonly number[], place: ContinentKey | null, rules: AnimalRules): Dealer {
  const sets = ids.flatMap(id => { const set = pickSuspectSet(book, ids, id, rules, place); return set ? [set] : []; });
  const askable = new Map<string, number>();
  for (const set of sets) for (const { tag } of questionGroups(book, set, place).flat()) askable.set(tag, (askable.get(tag) ?? 0) + 1);
  return { place, sets, askable };
}

/** The seed of a round's board, from the group and never the mystery. The suspects in the order given: a chapter's have an order of their own, and sorting them would change its boards. */
export const boardSeedOf = (seed: number, roundNo: number, suspects: readonly number[]): number => hash32(`044:${seed}:${roundNo}:${suspects.join(',')}`);

/** The session's rng once a saved round is restored: later rounds don't replay the uninterrupted session exactly; they just shouldn't repeat round 1's deal. */
export const rngAfter = (seed: number, roundNo: number): (() => number) => mulberry32(hash32(`${seed}:${roundNo}`));

/**
 * How likely a deck is, next to the group's others: a question few of the place's groups can ask counts most (1/n² for
 * n groups). Divided, not raised to a power: only a division gives the same bits in every browser. Throws for a
 * question the dealer didn't count: it was made for other animals.
 */
export function deckWeight(dealer: Dealer, deck: readonly Clue[]): number {
  return deck.reduce((sum, { tag }) => {
    const n = dealer.askable.get(tag);
    if (!n) throw new Error(`The dealer counted no group that can ask ${tag}`);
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
 * The questions of a round: one of the group's best decks, drawn by `deckWeight`, but not the round before's (`last`,
 * its tags in any order) unless the group has no other. The mystery isn't an input, and the draw has a stream of its own
 * from the board's seed, so the questions give no hint of it. Throws when the group has no deck.
 */
export function drawQuestions(book: Book, rules: AnimalRules, dealer: Dealer, suspects: readonly number[], boardSeed: number, last: readonly string[]): string[] {
  const decks = bestDecks(book, suspects, dealer.place, rules.clues);
  if (decks.length === 0) throw new Error(`No clue deck for ${suspects.join(', ')}`);
  const lastKey = deckKey(last);
  const others = decks.filter(deck => deckKey(deck.map(clue => clue.tag)) !== lastKey);
  const from = others.length > 0 ? others : decks;
  return pickWeighted(from, from.map(deck => deckWeight(dealer, deck)), mulberry32(hash32(`deck:${boardSeed}`))).map(clue => clue.tag);
}

export interface DealtRound { round: AnimalRound; boardSeed: number }

/** A round: a group of the place's and a mystery uniformly among it (not one of the last 8, `recent`, unless 30 tries find no other), then its board's seed and its questions. */
export function dealRound(
  book: Book, rules: AnimalRules, dealer: Dealer,
  { seed, roundNo, recent, last }: { seed: number; roundNo: number; recent: readonly number[]; last: readonly string[] },
  rng: () => number,
): DealtRound {
  const { sets, place } = dealer;
  let suspects = sets[0];
  let mysteryId = suspects[0];
  for (let tries = 0; tries < 30; tries++) {
    suspects = sets[Math.floor(rng() * sets.length)];
    mysteryId = suspects[Math.floor(rng() * suspects.length)];
    if (!recent.slice(-8).includes(mysteryId)) break;
  }
  const boardSeed = boardSeedOf(seed, roundNo, suspects);
  const questions = drawQuestions(book, rules, dealer, suspects, boardSeed, last);
  return { round: newAnimalRound(book, rules, { suspects, mysteryId, place, questions }), boardSeed };
}
