// The status line's teaching (plan 2026-12-11-cc-ux-polish, item 2): what to try next, read from what the grid shows.
// A hint points, never concludes: no text names or counts an animal, and none holds a digit.
import { WITNESS_GEM, type ClueOrder } from '@/clueGame/animalBoard';
import type { SavedBoard } from './savedGame';

export type HintStage = 'match' | 'scout' | 'compare';

/** The most characters a line here may hold: about what the status line, in the picture panel, shows without scrolling. */
export const HINT_MAX = 70;
/** The one source for the teaching words (the ticker and its live region). */
export const HINT_TEXT = {
  match: "📷 Match gems to fill a question's ring and get the camera's answer.",
  scout: "🔍 Match that question's gems next to an animal to see its answer.",
  compareOff: "👀 Animal's answer doesn't match the camera's? Drag its photo right.",
  compareOn: "👀 Animals whose shown answer doesn't match are ruled out for you.",
  witness: '✨ Match next to the glowing purple gem for a witness note.',
} as const;
/** Why an animal the player brings back stays out. */
export const STAYS_OUT = "Its answer doesn't match the camera's, so Auto rule-out keeps it out.";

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
