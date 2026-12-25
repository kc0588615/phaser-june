// The chapters whose quiz was answered to its end, on this device only; for the visit when it can't be written.
import { useCallback, useState } from 'react';
import { parseStringList } from '@/clueGame/journal';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

const KEY = 'critter-connect:chapters-done:v1';

const kept = () => [...new Set([readDevice(KEY), readUnsaved(KEY)].flatMap(parseStringList))];
const withKey = (keys: readonly string[], key: string) => [...new Set([...keys, key])];

/** `markDone` adds to what storage holds at that moment, so another tab's chapters, and keys this version doesn't know, are kept. */
export function useChaptersDone(): { done: readonly string[]; markDone: (key: string) => void } {
  const [done, setDone] = useState<readonly string[]>(kept);
  const markDone = useCallback((key: string) => {
    writeDevice(KEY, withKey(kept(), key));
    setDone(shown => withKey(shown, key));
  }, []);
  return { done, markDone };
}
