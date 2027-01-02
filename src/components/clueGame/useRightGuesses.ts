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

/** Keeps those of a deal's cells (`${id}:${tag}`) that aren't kept yet, all with one time. */
function saveGuesses(deal: string, cells: readonly string[]): void {
  retryUnsaved(PREFIX); // earlier ones of this visit that storage refused
  const at = Date.now();
  for (const cell of cells) {
    const key = `${PREFIX}${deal}:${cell}`;
    if (readTime(key) === null) writeDevice(key, at);
  }
}

/**
 * The right guesses on this device, for the category dots (`categoryDots.ts`). Like the finished rounds, another tab's
 * show after this tab's own next one. Read at once, so only for what is never drawn on the server.
 */
export function useRightGuesses() {
  const [guesses, setGuesses] = useState(readGuesses);
  /** Counts right guesses, each once: safe to repeat after a reload, in a copied tab or in a replay. */
  const countRight = useCallback((deal: string, cells: readonly string[]) => {
    saveGuesses(deal, cells);
    setGuesses(readGuesses());
  }, []);
  return { guesses, countRight };
}
