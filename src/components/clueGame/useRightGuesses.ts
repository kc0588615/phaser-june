import { useCallback, useState } from 'react';
import type { RightGuesses } from '@/clueGame/categoryDots';
import { PREFIX_CATEGORY } from '@/clueGame/questionMatch';
import { deviceKeys, readDevice, readUnsaved, retryUnsaved, writeDevice } from '@/lib/deviceStorage';

/** Then the guess: its deal (the board's seed and the mystery's id), the animal's id and the question's tag. A key of its own for each: two tabs on one deal can't lose one another's, as they would in a shared list. */
const PREFIX = 'critter-connect:guess:v1:';
const GUESS = /^\d+:\d+:\d+:([a-z]+):.+$/;

/** A guess of a question some category asks. Anything else under the prefix is no guess of ours. */
function isGuess(guess: string): boolean {
  const kind = GUESS.exec(guess)?.[1];
  return kind !== undefined && Object.hasOwn(PREFIX_CATEGORY, kind);
}

/** A kept time in ms; null for anything that isn't one. */
function parseTime(text: string | null): number | null {
  const at = text && /^\d+$/.test(text) ? Number(text) : null;
  return Number.isSafeInteger(at) ? at : null;
}

/** What storage holds stands: a guess counts at its first time. */
const readTime = (key: string): number | null => parseTime(readDevice(key)) ?? parseTime(readUnsaved(key));
const readGuesses = (): RightGuesses => new Map(deviceKeys(PREFIX).flatMap((key): Array<[string, number]> => {
  const guess = key.slice(PREFIX.length), at = isGuess(guess) ? readTime(key) : null;
  return at === null ? [] : [[guess, at]];
}));

/** Keeps these, all with one time. */
function saveGuesses(guesses: readonly string[]): void {
  retryUnsaved(PREFIX); // earlier ones of this visit that storage refused
  const at = Date.now();
  for (const guess of guesses) writeDevice(PREFIX + guess, at);
}

/**
 * The right guesses on this device, for the category dots (`categoryDots.ts`). Like the finished rounds, another tab's
 * show after this tab's own next one. Read at once, so only for what is never drawn on the server.
 */
export function useRightGuesses() {
  /** `earned`: those this tab's last move has just added, for what plays and is said; null when a load or a new round was what counted. */
  const [kept, setKept] = useState<{ guesses: RightGuesses; earned: ReadonlySet<string> | null }>(() => ({ guesses: readGuesses(), earned: null }));
  /** Counts a deal's right cells (`${id}:${tag}`), each once: safe to repeat after a reload, in a copied tab or in a replay. `isLive`: a move has just scouted them. */
  const countRight = useCallback((deal: string, cells: readonly string[], isLive: boolean) => {
    const added = cells.map(cell => `${deal}:${cell}`).filter(guess => readTime(PREFIX + guess) === null);
    saveGuesses(added);
    setKept({ guesses: readGuesses(), earned: isLive ? new Set(added) : null });
  }, []);
  return { ...kept, countRight };
}
