// After a round's board, won or lost: the mystery beside the animal it is easiest to confuse with, then the round's other
// cards. When the mystery is one of the twins, the pair on top is the twins.
import { textOf } from '@/clueGame/chapterCopy';
import { metIn, reviewFacts } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { ReviewCards } from './ReviewCards';
import { StepHeading } from './StepHeading';

/** `round` counts from 0. */
export function RoundReview({ chapter, pool, round, mystery, onNext }: { chapter: Chapter; pool: CluePool; round: number; mystery: string; onNext: () => void }) {
  const n = round + 1;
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
      <ReviewCards chapter={chapter} pool={pool} round={round} mystery={mystery} />
      <ChapterCredits chapter={chapter} pool={pool} animals={metIn(chapter.rounds[round])} facts={reviewFacts(chapter, chapter.rounds[round])} />
    </ChapterPage>
  );
}
