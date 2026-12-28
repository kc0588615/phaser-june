// The status line's teaching (plan 2026-12-11-cc-ux-polish, item 2): what to try next, read from what the grid shows.
// A hint points, never concludes: no text names or counts an animal, and none holds a digit.
import { WITNESS_GEM, type ClueOrder } from '@/clueGame/animalBoard';
import type { SavedBoard } from './savedGame';

export type HintStage = 'match' | 'scout' | 'compare';

/** The most a line here may hold: two lines of the status line, or of the turtle chapter's panel. */
export const HINT_MAX = 70;
/** The one source for the teaching words (the ticker and its live region). */
export const HINT_TEXT = {
  match: '📷 Which animal did the camera see? Match gems to fill a question.',
  scout: "🔍 Match those gems next to an animal's photo to see its own answer.",
  compareOff: '👀 Not the answer at the top? Drag its photo right to rule it out.',
  compareOn: '👀 Animals without the answer at the top are ruled out for you.',
  witness: "Glowing purple gem? Match beside it for a note on the camera's animal.",
} as const;
/** Why an animal the player brings back stays out. */
export const STAYS_OUT = "Its answer doesn't match the camera's: Auto rule-out keeps it out.";

/**
 * The round's teaching stage: `compare` once an answered question has some animal's answer showing, else `scout`
 * once any question is answered, else `match`. Answers and shown answers only grow, so it only moves forward.
 */
export function hintStage(orders: readonly ClueOrder[], answered: (tag: string) => boolean): HintStage {
  const done = orders.filter(order => answered(order.tag));
  if (done.some(order => order.seen.some(Boolean))) return 'compare';
  return done.length > 0 ? 'scout' : 'match';
}

/** A stage's words; compare's follow the Auto rule-out setting. */
export function hintText(stage: HintStage, autoRuleOut: boolean): string {
  if (stage !== 'compare') return HINT_TEXT[stage];
  return autoRuleOut ? HINT_TEXT.compareOn : HINT_TEXT.compareOff;
}

/**
 * A witness gem is on the board: on a board settled or restored this round, any unpinned cell holds one (a pinned
 * cell's grid value is ignored); on this round's fresh board, the setup contract (`startWitness` placed at the deal).
 */
export function witnessOnBoard(board: SavedBoard | null, roundNo: number, startWitness: number): boolean {
  if (board?.roundNo !== roundNo) return startWitness > 0;
  const pinned = new Set(board.pins.map(([[x, y]]) => `${x},${y}`));
  return board.grid.some((column, x) => column.some((gem, y) => gem === WITNESS_GEM && !pinned.has(`${x},${y}`)));
}
