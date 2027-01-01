// What the app keeps on this device (localStorage). It can be unavailable (private mode) or full: the app then works, and
// keeps things for the visit only.

/** By key: the last text storage refused, until a later write works. A module's, so it outlasts the screen that wrote it. */
const unsaved = new Map<string, string>();

/** What storage holds under `key` now; null when there is nothing, or it can't be read. */
export function readDevice(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** What this visit couldn't write under `key`; null when nothing is waiting. Merge it with `readDevice`: another tab may have saved since. */
export function readUnsaved(key: string): string | null {
  return unsaved.get(key) ?? null;
}

/** Every key that starts with `prefix`, in storage or waiting to be. */
export function deviceKeys(prefix: string): string[] {
  let stored: string[] = [];
  try {
    stored = Object.keys(window.localStorage);
  } catch {
    // Only what is waiting, then.
  }
  return [...new Set([...stored, ...unsaved.keys()])].filter(key => key.startsWith(prefix));
}

function store(key: string, text: string): void {
  try {
    window.localStorage.setItem(key, text);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, text);
  }
}

export const writeDevice = (key: string, value: unknown): void => store(key, JSON.stringify(value));

/** Tries again what storage refused this visit under the keys that start with `prefix`. */
export function retryUnsaved(prefix: string): void {
  for (const [key, text] of [...unsaved]) if (key.startsWith(prefix)) store(key, text);
}
