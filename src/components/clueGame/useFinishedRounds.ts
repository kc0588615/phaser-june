import { useCallback, useEffect, useState } from 'react';
import { parseRound, type FinishedRound } from '@/clueGame/averages';
import { deviceKeys, readDevice, readUnsaved, retryUnsaved, writeDevice } from '@/lib/deviceStorage';

/** Then the round's deal. A key of its own for each round: two tabs that end one at the same moment can't lose either, as they would in a shared total. */
const PREFIX = 'critter-connect:round:v1:';
/** A deal: the board's seed and the mystery's id. A round under any other key is a stray copy. */
const DEAL = /^\d+:\d+$/;

/** What storage holds stands: the first end of a deal counts. */
const readRound = (key: string): FinishedRound | null => parseRound(readDevice(key)) ?? parseRound(readUnsaved(key));
const readRounds = (): FinishedRound[] => deviceKeys(PREFIX).filter(key => DEAL.test(key.slice(PREFIX.length))).flatMap(key => readRound(key) ?? []);

/** Keeps the round unless its deal is kept already. */
function saveRound(deal: string, round: FinishedRound): void {
  const key = PREFIX + deal;
  if (!readRound(key)) writeDevice(key, round);
  retryUnsaved(PREFIX); // earlier rounds of this visit that storage refused
}

/**
 * The finished rounds on this device, for the averages (`averages.ts`). Like the journal (`useJournal`), another tab's
 * show when a screen opens or after this tab's own next round.
 */
export function useFinishedRounds() {
  const [rounds, setRounds] = useState<readonly FinishedRound[]>([]);
  useEffect(() => setRounds(readRounds()), []);
  /** Counts a round that ended. `deal` names the deal, so the same one counts once: safe to repeat after a reload, in a copied tab or in a replay. */
  const count = useCallback((deal: string, round: FinishedRound) => {
    saveRound(deal, round);
    setRounds(readRounds());
  }, []);
  return { rounds, count };
}
