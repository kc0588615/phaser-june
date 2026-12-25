import { isSeed } from '@/lib/seededRng';

/** A parameter of the page's address; null when it isn't there, or on the server. */
export const urlParam = (name: string): string | null => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get(name));

/** `?seed=N` names a game: the same boards every time. Null when there is none worth using. */
export function urlSeed(): number | null {
  const seed = Number(urlParam('seed'));
  return isSeed(seed) ? seed : null;
}
