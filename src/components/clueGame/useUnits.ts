// The player's units: metric unless they turned on pounds and feet in the menu; kept on this device. `useUnits` gives what
// turns a text into the player's units; every text that can hold a measurement is shown through it.
import { type ReactNode, useSyncExternalStore } from 'react';
import { inUsUnits } from '@/clueGame/units';

const KEY = 'critter-connect:us-units:v1';
const listeners = new Set<() => void>();
let chosen: boolean | null = null;

export function isUsUnitsOn(): boolean {
  if (chosen === null) {
    try { chosen = window.localStorage.getItem(KEY) === 'on'; } catch { chosen = false; }
  }
  return chosen;
}

export function setUsUnitsOn(value: boolean): void {
  chosen = value;
  try { window.localStorage.setItem(KEY, value ? 'on' : 'off'); } catch { /* kept for this visit only */ }
  listeners.forEach(listener => listener());
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const asWritten = (text: string) => text;

export const useUsUnits = (): boolean => useSyncExternalStore(subscribe, isUsUnitsOn, () => false);
export const useUnits = (): ((text: string) => string) => (useUsUnits() ? inUsUnits : asWritten);
/** The same for a text kept as a node (the status line's): it changes with the switch, where it stands. */
export function InUnits({ text }: { text: string }): ReactNode {
  return useUnits()(text);
}
