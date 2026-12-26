// After a round's board, won or lost: the mystery beside the animal it is easiest to confuse with, how the round's animals
// compare, then its other cards. When the mystery is one of the twins, the pair on top is the twins.
import { useMemo } from 'react';
import { compareRound, profileOf, shownSources } from '@/clueGame/chapterCompare';
import { textOf } from '@/clueGame/chapterCopy';
import { metIn, reviewFacts } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import type { Book } from '@/clueGame/questionMatch';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { ReviewCards } from './ReviewCards';
import { StepHeading } from './StepHeading';

/** `round` counts from 0. */
export function RoundReview({ chapter, pool, book, round: index, mystery, onNext }: { chapter: Chapter; pool: CluePool; book: Book; round: number; mystery: string; onNext: () => void }) {
  const n = index + 1;
  const round = chapter.rounds[index];
  const { compared, profile, shown } = useMemo(() => {
    const compared = compareRound(chapter, pool, book, round, mystery);
    const profile = profileOf(chapter, pool, book, round, mystery);
    return { compared, profile, shown: shownSources([compared], profile) };
  }, [chapter, pool, book, round, mystery]);
  return (
    <ChapterPage
      chapter={chapter}
      title={textOf(chapter, 'title.review', { n })}
      action={(
        <button type="button" onClick={onNext} className="btn btn-primary min-h-xxl text-m" data-next>
          {n < chapter.rounds.length ? textOf(chapter, 'review.next', { n: n + 1 }) : textOf(chapter, 'review.toMatch')}
        </button>
      )}
    >
      <header data-screen="review">
        <StepHeading note={textOf(chapter, 'round.progress', { n, total: chapter.rounds.length })}>
          {textOf(chapter, 'review.mystery', { name: animalNamed(pool, mystery)?.commonName ?? mystery })}
        </StepHeading>
      </header>
      <ReviewCards chapter={chapter} pool={pool} round={index} compared={compared} profile={profile} />
      <ChapterCredits chapter={chapter} pool={pool} animals={metIn(round)} facts={reviewFacts(chapter, round)} shown={shown} />
    </ChapterPage>
  );
}
