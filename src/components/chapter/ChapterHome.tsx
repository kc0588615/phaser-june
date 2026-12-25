// A chapter's home on /review/: the best badge, the rounds' reviews to study again, and the way to the rounds. It needs no
// run: whoever opens the address can study first.
import { useState } from 'react';
import Link from 'next/link';
import { Award } from 'lucide-react';
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { reviewFacts } from '@/clueGame/chapterRules';
import { stepOf } from '@/clueGame/chapterRun';
import type { Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import { explorePath } from '@/lib/explorePath';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { ReviewCards } from './ReviewCards';
import { StepHeading } from './StepHeading';
import { readBestBadge } from './savedBadges';
import { openRun } from './savedChapter';

export function ChapterHome({ chapter, pool }: { chapter: Chapter; pool: CluePool }) {
  const [run] = useState(() => openRun(chapter));
  const animals = Object.keys(chapter.animals);
  return (
    <ChapterPage
      chapter={chapter}
      action={(
        // Without an open run, /explore/ starts a new one.
        <Link href={explorePath({ chapter: chapter.key })} prefetch={false} className="btn btn-primary min-h-xxl text-m" data-next>
          {run ? textOf(chapter, 'home.resume', { n: stepOf(run).round + 1 }) : textOf(chapter, 'home.play')}
        </Link>
      )}
    >
      <header className="flex flex-col gap-xxs" data-screen="home">
        <StepHeading>{textOf(chapter, 'chapter.name')}</StepHeading>
        <p className="m-0 text-s text-neutral-8">{textOf(chapter, 'home.intro', { total: animals.length })}</p>
      </header>
      <BestBadge chapter={chapter} total={animals.length} />
      <section aria-labelledby="home-reviews">
        <h2 id="home-reviews" className="m-0 mb-xs text-m font-heavy">{textOf(chapter, 'home.reviews')}</h2>
        {chapter.rounds.map((_, round) => <StudyRound key={round} chapter={chapter} pool={pool} round={round} />)}
      </section>
      <ChapterCredits chapter={chapter} pool={pool} animals={animals} facts={chapter.rounds.flatMap(round => [round.theme, ...reviewFacts(chapter, round)])} />
    </ChapterPage>
  );
}

function BestBadge({ chapter, total }: { chapter: Chapter; total: number }) {
  const [best] = useState(() => readBestBadge(chapter));
  if (!best) return <p className="m-0 rounded-s bg-neutral-2 p-s text-s text-neutral-9" data-badge="">{textOf(chapter, 'home.noBadge', { least: chapter.badges[0].least, total })}</p>;
  return (
    <p className="m-0 flex items-center gap-s rounded-s bg-color-1-transparent p-s text-m font-heavy" data-badge={best}>
      <Award className="h-7 w-7 shrink-0 text-color-1" aria-hidden="true" /> {textOf(chapter, `badge:${best}`)}
    </p>
  );
}

/** A round's review, closed at first. Its cards are drawn only while it is open: a closed one has shown nobody. */
function StudyRound({ chapter, pool, round }: { chapter: Chapter; pool: CluePool; round: number }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <details className="shadow-[inset_0_1px_0_0_var(--neutral-4)]" onToggle={event => setIsOpen(event.currentTarget.open)} data-study={round + 1}>
      <summary className="cursor-pointer rounded-s py-s text-m font-medium">
        <span className="font-regular text-neutral-7">{textOf(chapter, 'round.name', { n: round + 1 })}</span> {textOf(chapter, copyId.theme(round))}
      </summary>
      {isOpen && <div className="flex flex-col gap-m pb-m"><ReviewCards chapter={chapter} pool={pool} round={round} /></div>}
    </details>
  );
}
