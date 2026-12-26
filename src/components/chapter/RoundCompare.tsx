// How a round's animals compare, in its review: the clue grid, the sheet a column opens, and after a board the mystery's
// own traits. It draws what it is given; the review computes it once, for this and for the credits.
import { useState } from 'react';
import type { Column, Comparison, Profile } from '@/clueGame/chapterCompare';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { ClueGrid } from './ClueGrid';
import { ClueSheet } from './ClueSheet';
import { MysteryProfile } from './MysteryProfile';

/** `profile`: the mystery's, after a board; on the home there is none. */
export function RoundCompare({ chapter, pool, compared, profile }: { chapter: Chapter; pool: CluePool; compared: Comparison; profile?: Profile }) {
  const [opened, setOpened] = useState<{ column: Column; button: HTMLButtonElement } | null>(null);
  const nameOf = (animal: string): string => animalNamed(pool, animal)?.commonName ?? animal;
  return (
    <>
      <ClueGrid chapter={chapter} compared={compared} nameOf={nameOf} mystery={profile?.animal} level={profile ? 2 : 3} onOpen={(column, button) => setOpened({ column, button })} />
      {profile && <MysteryProfile chapter={chapter} profile={profile} />}
      {opened && <ClueSheet {...opened} chapter={chapter} pool={pool} animals={compared.animals} nameOf={nameOf} onClose={() => setOpened(null)} />}
    </>
  );
}
