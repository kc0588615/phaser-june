// The animals a chapter's reviews have shown this player, by scientific name, on this device only (for the visit when it
// can't be written). Met is not found: a list of its own, so the journal, the globe and their counts keep to finds.
import { textOf } from '@/clueGame/chapterCopy';
import { chapterOf } from '@/clueGame/chapters';
import { parseStringList } from '@/clueGame/journal';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

const MET_STORAGE_KEY = 'critter-connect:met:v1';

export const readMet = (): string[] => [...new Set([readDevice(MET_STORAGE_KEY), readUnsaved(MET_STORAGE_KEY)].flatMap(parseStringList))];

/** Adds to what storage holds at that moment, so another tab's animals are kept. */
export const addMet = (names: readonly string[]): void => writeDevice(MET_STORAGE_KEY, [...new Set([...readMet(), ...names])]);

/** What the journal says of an animal a chapter's review has shown this player ("Met in a chapter"); null for any other. `met`: a list read before. */
export function metWords(scientificName: string, met: readonly string[] = readMet()): string | null {
  const chapter = chapterOf(scientificName);
  return chapter && met.includes(scientificName) ? textOf(chapter, 'journal.met') : null;
}
