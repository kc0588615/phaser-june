// The five category dots (plan 2027-01-01-cc-guess-dots): a pencilled guess that turns out right as a move scouts its
// cell counts toward its question's category. Everything is counted from the right guesses the device keeps, one by one
// (`useRightGuesses`); no total is stored. Pure.
import type { AnimalRound, Pencil } from '@/clueGame/animalBoard';
import { CATEGORY_LABELS, CHARGE_CATEGORIES, categoryOf, type ChargeCategory } from '@/clueGame/questionMatch';

/** Right guesses that fill a dot. Everything is counted again from the guesses, so a new number changes what players have. */
export const RIGHT_PER_DOT = 2;

/** When each right guess counted (ms), by `${deal}:${animal id}:${tag}`. */
export type RightGuesses = ReadonlyMap<string, number>;

/** `level`: the right guesses in each dot, up to RIGHT_PER_DOT. `sets`: how often all five were full, which empties them. */
export interface Dots { level: Record<ChargeCategory, number>; sets: number }

/** What some of the guesses did themselves: the steps they filled, and the number of the last set one of them completed. */
export interface Gain { filled: Record<ChargeCategory, number>; fullSet: number | null }

/** The cells (`${id}:${tag}`) a move scouted whose guess was right. A hidden cell is in none of them, also once the round is over and the grid shows it. */
export function rightCells({ suspects, orders }: AnimalRound, pencil: Pencil): string[] {
  return orders.flatMap(order => suspects.flatMap((id, i) => {
    const cell = `${id}:${order.tag}`, guess = pencil[cell];
    return order.seen[i] && guess && (guess === 'yes') === order.row[i] ? [cell] : [];
  }));
}

const NO_STEPS: Dots['level'] = { body: 0, habits: 0, habitat: 0, range: 0, life: 0 };
/** The question's tag in `${boardSeed}:${mystery id}:${animal id}:${tag}`. */
const tagOf = (guess: string): string => guess.split(':').slice(3).join(':');

/**
 * The dots these guesses filled, and what those `isMine` picks did in them. A guess on a full dot is lost. Those one move
 * counted share a time: then their text decides, so the order is the same everywhere.
 */
export function foldDots(guesses: RightGuesses, isMine: (guess: string, at: number) => boolean = () => false): { dots: Dots; gain: Gain } {
  let level = { ...NO_STEPS }, sets = 0;
  const gain: Gain = { filled: { ...NO_STEPS }, fullSet: null };
  for (const [guess, at] of [...guesses].sort(([a, atA], [b, atB]) => atA - atB || (a < b ? -1 : 1))) {
    const category = categoryOf(tagOf(guess));
    if (level[category] === RIGHT_PER_DOT) continue;
    const mine = isMine(guess, at);
    level[category]++;
    if (mine) gain.filled[category]++;
    if (CHARGE_CATEGORIES.some(other => level[other] < RIGHT_PER_DOT)) continue;
    sets++;
    if (mine) gain.fullSet = sets;
    level = { ...NO_STEPS };
  }
  return { dots: { level, sets }, gain };
}

/** The dots in words, for who can't see them; on the round-end card with the steps the round `filled`. */
export const dotsText = ({ level }: Dots, filled?: Gain['filled']): string => `Category dots: ${CHARGE_CATEGORIES.map(category => `${CATEGORY_LABELS[category]} ${level[category]} of ${RIGHT_PER_DOT}${filled?.[category] ? ` (${filled[category]} this round)` : ''}`).join(', ')}`;
