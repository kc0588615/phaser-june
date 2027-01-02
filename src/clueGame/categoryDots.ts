// The five category dots (plan 2027-01-01-cc-guess-dots): a pencilled guess that turns out right as a move scouts its
// cell counts toward its question's category. Everything is counted from the right guesses the device keeps, one by one
// (`useRightGuesses`); no total is stored. Pure.
import type { AnimalRound, Pencil } from '@/clueGame/animalBoard';

/** When each right guess counted (ms), by `${deal}:${animal id}:${tag}`. */
export type RightGuesses = ReadonlyMap<string, number>;

/** The cells (`${id}:${tag}`) a move scouted whose guess was right. A hidden cell is in none of them, also once the round is over and the grid shows it. */
export function rightCells({ suspects, orders }: AnimalRound, pencil: Pencil): string[] {
  return orders.flatMap(order => suspects.flatMap((id, i) => {
    const cell = `${id}:${order.tag}`, guess = pencil[cell];
    return order.seen[i] && guess && (guess === 'yes') === order.row[i] ? [cell] : [];
  }));
}
