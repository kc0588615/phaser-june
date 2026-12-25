// What the app keeps on this device (localStorage). It can be unavailable (private mode): the app then works, and keeps
// things for the visit only.

/** What storage holds under `key` now; null when there is nothing, or it can't be read. */
export function readDevice(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeDevice(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not kept this time; what the tab holds still stands.
  }
}
