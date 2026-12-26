// What the app keeps for this tab (sessionStorage), so a reload picks up where the player was. It can be unavailable
// (private mode) or full: the app then works, and keeps things until the page is loaded again.

/** By key: the last text storage refused, until a later write works. This tab wrote it, so it is newer than what storage holds. */
const unsaved = new Map<string, string>();

/** What this tab last wrote under `key`; null when there is nothing. */
function readTab(key: string): string | null {
  const kept = unsaved.get(key);
  if (kept !== undefined) return kept;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/** What `writeTab` kept under `key`; null when there is nothing, or it isn't JSON. Any shape: the caller checks it. */
export function readTabJson(key: string): unknown {
  try {
    return JSON.parse(readTab(key) ?? 'null');
  } catch {
    return null;
  }
}

export function writeTab(key: string, value: unknown): void {
  const text = JSON.stringify(value);
  try {
    window.sessionStorage.setItem(key, text);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, text);
  }
}

export function clearTab(key: string): void {
  unsaved.delete(key);
  try { window.sessionStorage.removeItem(key); } catch { /* storage that refuses this held nothing we could read */ }
}
