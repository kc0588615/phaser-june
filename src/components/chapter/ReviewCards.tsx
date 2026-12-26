// A round's review itself, after its board and on the chapter's home: every animal's card once, how they compare, and the
// answer that needs explaining. Whoever sees it has met the round's animals.
import { useEffect } from 'react';
import type { Comparison, Profile } from '@/clueGame/chapterCompare';
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { metIn } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import { addMet } from '@/components/clueGame/savedMet';
import { ChapterCard, ChapterCards, type CardPlace } from './ChapterCard';
import { RoundCompare } from './RoundCompare';

/** `round` counts from 0. `profile`: the mystery's, whose card stands on top beside the animal it is easiest to confuse with; on the home there is none. */
export function ReviewCards({ chapter, pool, round: index, compared, profile }: { chapter: Chapter; pool: CluePool; round: number; compared: Comparison; profile?: Profile }) {
  const round = chapter.rounds[index];
  const place: CardPlace = { chapter, pool, round: index, stage: 'review' };
  const animals = metIn(round);
  const mystery = profile?.animal;
  const pair = mystery ? [mystery, round.lookAlikes[mystery].like] : [];
  useEffect(() => addMet(metIn(round)), [round]);
  const compare = <RoundCompare chapter={chapter} pool={pool} compared={compared} profile={profile} />;
  return (
    <>
      {pair.length === 0 ? (
        <>
          <ChapterCards {...place} animals={animals} />
          {compare}
        </>
      ) : (
        <>
          <ul className="m-0 grid list-none grid-cols-2 gap-xs p-0" data-mystery-pair>
            {pair.map(animal => <li key={animal}><ChapterCard {...place} animal={animal} upright label={animal === mystery ? undefined : textOf(chapter, 'review.lookAlike')} /></li>)}
          </ul>
          {compare}
          <section className="flex flex-col gap-xs" aria-labelledby="review-others">
            <h2 id="review-others" className="m-0 text-m font-heavy">{textOf(chapter, 'review.others')}</h2>
            <ChapterCards {...place} animals={animals.filter(animal => !pair.includes(animal))} />
          </section>
        </>
      )}
      {round.note && <p className="m-0 text-s text-neutral-8" data-note>{textOf(chapter, copyId.note(index))}</p>}
    </>
  );
}
