// What a running round keeps back, wherever an animal of its board is shown: whatever answers one of its
// questions (plan 2026-12-30-cc-animal-page, item 7). The one place that decides it. Pure.
import type { AnimalRound } from '@/clueGame/animalBoard';
import { prefixOf } from '@/clueGame/questionMatch';

/** Kinds are tag prefixes (`size`, `order`, `realm`, `country`), whether or not a question asks them. */
export interface KeptBack { onBoard: ReadonlySet<number>; kinds: ReadonlySet<string> }

/** Other kinds that answer a question too, by the question's kind or its whole tag: a bird has feathers and lays eggs; realm and
 *  countries are the region in other words; "coasts & sea" and "in the sea" answer each other, or seem to. */
const ALSO_ANSWERS: Readonly<Record<string, readonly string[]>> = {
  covering: ['class', 'order'],
  birth: ['class', 'order'],
  region: ['realm', 'country'],
  'habitat:marine': ['system'],
  'system:marine': ['habitat'],
};

/** Kept back whatever is asked: a family's plain name can say a place, water or a body part ("the purple frogs of India"). */
const ALWAYS = 'family';

/** What this round keeps back; null once it's found or lost. Out of moves still counts as running: the name is still to be given. */
export function keptBack(round: Pick<AnimalRound, 'status' | 'suspects' | 'orders'> | undefined): KeptBack | null {
  if (!round || round.status === 'found' || round.status === 'lost') return null;
  const kinds = round.orders.flatMap(({ tag }) => {
    const kind = prefixOf(tag);
    return [kind, ...(ALSO_ANSWERS[kind] ?? []), ...(ALSO_ANSWERS[tag] ?? [])];
  });
  return { onBoard: new Set(round.suspects), kinds: new Set([ALWAYS, ...kinds]) };
}

/** Whether numbers by this kind are kept back, whatever animals they count: one find alone in its group tells where that animal belongs. */
export const isKindKept = (kept: KeptBack | null, kind: string): boolean => kept !== null && kept.kinds.has(kind);

/** Whether this kind of an animal's record is kept back. */
export const isKept = (kept: KeptBack | null, animalId: number, kind: string): boolean =>
  kept !== null && kept.onBoard.has(animalId) && kept.kinds.has(kind);
