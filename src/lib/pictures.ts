// The only code that asks for the journal's, the field guide's and the round-end card's pictures, and for the witness gem that
// flies to the notes. A sheet or page asks for all it may need, whatever the player has found; its rows draw from here and
// never ask. So neither the servers' requests nor their order tell what was found: a visible <img> would jump the queue, or ask again for one that failed.
import { useSyncExternalStore } from 'react';

/** By address: its `blob:` address, null when it failed, undefined on its way. Kept for the page's life. */
const pictures = new Map<string, string | null | undefined>();
const listeners = new Set<() => void>();

function settle(url: string, picture: string | null): void {
  pictures.set(url, picture);
  listeners.forEach(listener => listener());
}

async function fetchPicture(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`answered ${response.status}`);
  return URL.createObjectURL(await response.blob());
}

/** Fetches each address not asked for yet, in the order given, once per page load. A failed one stays failed. */
export function loadPictures(urls: readonly string[]): void {
  for (const url of urls) {
    if (pictures.has(url)) continue;
    pictures.set(url, undefined);
    fetchPicture(url).then(
      picture => settle(url, picture),
      error => {
        console.warn(`[pictures] ${url} didn't load:`, error);
        settle(url, null);
      },
    );
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** The picture's `blob:` address; undefined on its way, null if it failed. Never asks. */
export function usePicture(url: string): string | null | undefined {
  return useSyncExternalStore(subscribe, () => pictures.get(url), () => undefined);
}
