import { continentIn, groupIn, type Origin } from '@/clueGame/origin';

/** The game's address: a chapter's animals, or those of an origin (a continent, an animal group), else animals from everywhere; `seed` replays a session. */
export function explorePath({ chapter, origin = null, seed }: { chapter?: string; origin?: Origin; seed?: number }): string {
  const continent = continentIn(origin), group = groupIn(origin);
  const params = new URLSearchParams();
  if (chapter) params.set('chapter', chapter);
  if (group) params.set('group', group);
  if (continent) params.set('place', `continent:${continent}`);
  if (seed) params.set('seed', String(seed));
  // A colon needs no escape in a query, and players read this address in the menu.
  return `/explore/?${params.toString().replaceAll('%3A', ':')}`;
}

/** A chapter's home: its best badge, the reviews and the final match. */
export const reviewPath = (chapter: string): string => `/review/?${new URLSearchParams({ chapter })}`;
