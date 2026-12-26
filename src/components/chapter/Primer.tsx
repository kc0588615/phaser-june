// Before a round's board: its five animals, each with its one difference, and the button that opens it. The order is
// always the same, so nothing hints at the mystery.
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { metIn } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import { ChapterCards } from './ChapterCard';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { StepHeading } from './StepHeading';

/** `round` counts from 0. */
export function Primer({ chapter, pool, round, onStart }: { chapter: Chapter; pool: CluePool; round: number; onStart: () => void }) {
  const n = round + 1;
  const animals = metIn(chapter.rounds[round]);
  return (
    <ChapterPage
      chapter={chapter}
      title={textOf(chapter, 'title.primer', { n })}
      action={<button type="button" onClick={onStart} className="btn btn-primary min-h-xxl text-m" data-next>{textOf(chapter, 'primer.start', { n })}</button>}
    >
      <header className="flex flex-col gap-xxs" data-screen="primer">
        <StepHeading note={textOf(chapter, 'round.progress', { n, total: chapter.rounds.length })}>{textOf(chapter, copyId.theme(round))}</StepHeading>
        <p className="m-0 text-s text-neutral-8">{textOf(chapter, 'primer.intro')}</p>
      </header>
      <ChapterCards chapter={chapter} pool={pool} round={round} stage="primer" animals={animals} />
      <ChapterCredits chapter={chapter} pool={pool} animals={animals} facts={[chapter.rounds[round].theme]} />
    </ChapterPage>
  );
}
