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

export function writeDevice(key: string, value: unknown): void {
  const text = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, text);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, text);
  }
}
