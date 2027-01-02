// The game in progress, kept for this tab (tabStorage.ts) so a reload, a Back that misses the page cache or a
// discarded tab picks up where the player left off. One slot for the game with a trail, which the globe clears; a
// chapter's board has a key of its own, so neither game ends the other's.
import type { AnimalSession } from '@/clueGame/animalSession';
import type { Origin } from '@/clueGame/origin';
import type { Grid, Toys } from '@/game/BoardModel';
import { clearTab, readTabJson, writeTab } from '@/lib/tabStorage';

/** The slot of the game with a trail, unless a caller names another. */
const EXPLORE_KEY = 'cc:explore:game';

/** The board after the last settled move of round `roundNo`; `pins`: where the animals stand now (plan 047: they walk). */
export interface SavedBoard { roundNo: number; grid: Grid; toys: Toys; pins: Array<[cell: [x: number, y: number], id: number]> }

export interface SavedRowOrder { roundNo: number; ids: number[] }

export interface SavedGame {
  v: 1;
  seed: number;
  /** What the address asked for, which for a continent with too few animals isn't what the round was dealt from. */
  requested: Origin;
  session: Omit<AnimalSession, 'book'>;
  board: SavedBoard | null;
  /** The evidence grid's rows as last drawn, so a reload on the round-end card shows the order the round ended on. */
  rowOrder?: SavedRowOrder | null;
  /** The number of the last round that found an animal for the first time: its end card's "+1", the same after a reload. */
  firstFind?: number | null;
  /** When this play of the round was dealt (ms): right guesses an earlier play of the same deal counted aren't this one's. Missing from saves older than it. */
  startedAt?: number;
}

/** Null for a save that names a `chapter` too: a chapter's trail was once kept in the other game's slot. */
export function readSavedGame(key = EXPLORE_KEY): SavedGame | null {
  const saved = readTabJson(key) as (SavedGame & { chapter?: string | null }) | null;
  return saved?.v === 1 && !saved.chapter ? saved : null;
}

const kindOf = (value: unknown) => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);

/** `saved` is an object that holds every key `fresh` holds with a defined value, each of the same JSON kind
 *  (null on either side matches anything; arrays aren't looked inside). */
function holdsKeys(saved: unknown, fresh: object): boolean {
  if (kindOf(saved) !== 'object') return false;
  const held = saved as Record<string, unknown>;
  return Object.entries(fresh).every(([key, value]) => value === undefined
    || (Object.hasOwn(held, key) && (value === null || held[key] === null || kindOf(held[key]) === kindOf(value))));
}

/** Whether a saved session is structurally compatible with today's code: the session, its round, the round's rules
 *  and the trail each hold every key a fresh round 1's holds (`book` aside), of the same JSON kind. Catches a field
 *  added without a rules version bump (the grid's row order, 2026-11-04). Not a full validation: values inside
 *  arrays and maps, `board`, `rowOrder`, `firstFind` and `startedAt` aren't checked. A save from before highlights (no `session.highlight`)
 *  is dropped, so `restore`'s `highlight ?? []` is no longer reached from a load (it stays: out of scope). */
export function fitsShape(saved: unknown, fresh: SavedGame['session']): boolean {
  const session = saved as Partial<Record<'round' | 'trail', { rules?: unknown }>> | null | undefined;
  return holdsKeys(saved, fresh) && holdsKeys(session?.round, fresh.round)
    && holdsKeys(session?.round?.rules, fresh.round.rules) && holdsKeys(session?.trail, fresh.trail);
}

/** Whether a saved session's end is its round's: none while the round runs, else the same outcome. One that isn't would
 *  show a false end card and count a round that never ended. */
export function endFits({ round, end }: SavedGame['session']): boolean {
  return round.status === 'found' || round.status === 'lost' ? end?.outcome === round.status : end === null;
}

export function writeSavedGame(game: SavedGame, key = EXPLORE_KEY): void {
  writeTab(key, game);
}

export function clearSavedGame(key = EXPLORE_KEY): void {
  clearTab(key);
}
