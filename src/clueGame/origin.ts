// What a game's rounds are dealt from: a continent, an animal group, or everywhere. Also the globe's animal groups and who
// is in them. Pure; imports regions.ts only, so questionMatch.ts can import it.
import { CONTINENT_NAMES, type ContinentKey } from '@/clueGame/regions';

/** The animal groups that are played as rounds. */
export type RoundGroup = 'mammals' | 'birds' | 'amphibians';
/** What a trail's animals come from; null: everywhere. No key is in both kinds. */
export type Origin = ContinentKey | RoundGroup | null;

/** An animal group on the globe. `latin`: its name at that rank, in lower case. `chapter`: its animals are played as that chapter, not as rounds. */
export type GlobeGroup = { name: string; emoji: string; rank: 'class' | 'order'; latin: string }
  & ({ key: RoundGroup; chapter: null } | { key: 'turtles'; chapter: string });

export const GROUPS: readonly GlobeGroup[] = [
  { key: 'mammals', name: 'Mammals', emoji: '🐘', rank: 'class', latin: 'mammalia', chapter: null },
  { key: 'birds', name: 'Birds', emoji: '🦜', rank: 'class', latin: 'aves', chapter: null },
  { key: 'amphibians', name: 'Amphibians', emoji: '🐸', rank: 'class', latin: 'amphibia', chapter: null },
  { key: 'turtles', name: 'Turtles', emoji: '🐢', rank: 'order', latin: 'testudines', chapter: 'turtles' },
];

const groupOf = (key: GlobeGroup['key']): GlobeGroup => GROUPS.find(group => group.key === key)!;

/** `names`: the animal's Latin class and order, in any case. */
export function isInGroup(key: GlobeGroup['key'], names: Record<'class' | 'order', string | null>): boolean {
  const { rank, latin } = groupOf(key);
  return names[rank]?.toLowerCase() === latin;
}

export const isContinent = (value: unknown): value is ContinentKey => typeof value === 'string' && Object.hasOwn(CONTINENT_NAMES, value);
export const isRoundGroup = (value: unknown): value is RoundGroup => GROUPS.some(({ key, chapter }) => key === value && chapter === null);

/** The origin when it is a continent, else null. */
export const continentIn = (origin: Origin): ContinentKey | null => (isContinent(origin) ? origin : null);
/** The origin when it is an animal group, else null. */
export const groupIn = (origin: Origin): RoundGroup | null => (isRoundGroup(origin) ? origin : null);

/** Null for everywhere. */
export function originName(origin: Origin): string | null {
  if (origin === null) return null;
  return isContinent(origin) ? CONTINENT_NAMES[origin] : groupOf(origin).name;
}
