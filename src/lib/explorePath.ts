/** The game's address: a chapter's animals, or a place's (`continent:africa`), else animals from everywhere; `seed` replays a session. */
export function explorePath({ chapter, place, seed }: { chapter?: string | null; place?: string | null; seed?: number }): string {
  const params = new URLSearchParams();
  if (chapter) params.set('chapter', chapter);
  if (place) params.set('place', place);
  if (seed) params.set('seed', String(seed));
  // A colon needs no escape in a query, and players read this address in the menu.
  return `/explore/?${params.toString().replaceAll('%3A', ':')}`;
}

/** A chapter's home: its best badge, the reviews and the final match. */
export const reviewPath = (chapter: string): string => `/review/?${new URLSearchParams({ chapter })}`;
