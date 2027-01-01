// The player's averages (plan 2027-01-01-cc-units-and-stats): moves per find and rounds found, for all rounds, per
// continent and per animal group. Every number is counted from the finished rounds the device keeps, one by one
// (`useFinishedRounds`); no total is stored. Pure.
import { isContinent, isInGroup, isRoundGroup, type RoundGroup } from '@/clueGame/origin';
import { CLASS_NAMES, isAnimalClass, type AnimalClass } from '@/clueGame/questionMatch';
import { CONTINENT_NAMES, type ContinentKey } from '@/clueGame/regions';

/** A round that ended, as the device keeps it. */
export interface FinishedRound {
  /** When it was counted, as `toISOString` writes it. */
  at: string;
  /** Null for "Surprise me", for an animal group's round and for a chapter's. */
  place: ContinentKey | null;
  /** The chapter's key; null outside a chapter. */
  chapter: string | null;
  /** The mystery's. */
  group: AnimalClass;
  /** The animal group the round was dealt from; absent from any other round. */
  pickedGroup?: RoundGroup;
  found: boolean;
  /** As played; a loss's are never averaged. */
  moves: number;
}

/** `moves`: those of the finds only. */
export interface Tally { played: number; found: number; moves: number }

/** As `toISOString` writes it. JavaScript also reads "5" as a day, and February 31 as March 3. */
function isTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const ms = Date.parse(value);
  return !Number.isNaN(ms) && new Date(ms).toISOString() === value;
}

/** A stored round; null for anything that isn't one. */
export function parseRound(text: string | null): FinishedRound | null {
  if (!text) return null;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const { at, place, chapter, group, pickedGroup, found, moves } = value as Record<string, unknown>;
  if (!isTime(at)) return null;
  if (place !== null && !isContinent(place)) return null;
  if (chapter !== null && (typeof chapter !== 'string' || chapter.trim() === '')) return null;
  if (place !== null && chapter !== null) return null;
  if (!isAnimalClass(group) || typeof found !== 'boolean') return null;
  if (pickedGroup !== undefined && (!isRoundGroup(pickedGroup) || place !== null || chapter !== null || !isInGroup(pickedGroup, { class: group, order: null }))) return null;
  if (typeof moves !== 'number' || !Number.isSafeInteger(moves) || moves < 0) return null;
  return { at, place, chapter, group, found, moves, ...(pickedGroup && { pickedGroup }) };
}

export function tallyOf(rounds: readonly FinishedRound[]): Tally {
  const finds = rounds.filter(({ found }) => found);
  return { played: rounds.length, found: finds.length, moves: finds.reduce((sum, { moves }) => sum + moves, 0) };
}

/** "12" or "12.4"; null without a find. */
export const movesPerFind = ({ found, moves }: Tally): string | null => (found === 0 ? null : String(Math.round((10 * moves) / found) / 10));

export interface Averages {
  /** Every round outside a chapter. */
  all: Tally;
  /** Those with a round, in the order of their names' tables. */
  continents: Array<[ContinentKey, Tally]>;
  /** A chapter's rounds count here, and only here. */
  groups: Array<[AnimalClass, Tally]>;
  hasChapterRounds: boolean;
  /** The date of the earliest round; null without one. */
  since: string | null;
}

export function averagesOf(rounds: readonly FinishedRound[]): Averages {
  const rowsBy = <K extends string>(names: Readonly<Record<K, string>>, keyOf: (round: FinishedRound) => K | null) =>
    (Object.keys(names) as K[]).map((key): [K, Tally] => [key, tallyOf(rounds.filter(round => keyOf(round) === key))]).filter(([, { played }]) => played > 0);
  return {
    all: tallyOf(rounds.filter(({ chapter }) => chapter === null)),
    continents: rowsBy(CONTINENT_NAMES, ({ place }) => place),
    groups: rowsBy(CLASS_NAMES, ({ group }) => group),
    hasChapterRounds: rounds.some(({ chapter }) => chapter !== null),
    since: rounds.reduce<string | null>((first, { at }) => (first === null || Date.parse(at) < Date.parse(first) ? at : first), null),
  };
}
