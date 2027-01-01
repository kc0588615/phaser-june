// A chapter's home on /review/: the last match's result, the best badge, the rounds' reviews to study again, and the ways to
// the rounds and the final match. It needs no run: whoever opens the address can study first.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award } from 'lucide-react';
import { compareRound, shownSources, type Comparison } from '@/clueGame/chapterCompare';
import { copyId, textOf } from '@/clueGame/chapterCopy';
import type { Match } from '@/clueGame/chapterMatch';
import { reviewFacts } from '@/clueGame/chapterRules';
import { stepOf } from '@/clueGame/chapterRun';
import type { BadgeLevel, Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import type { Book } from '@/clueGame/questionMatch';
import { explorePath } from '@/lib/explorePath';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { MatchMisses, MatchResult } from './MatchResult';
import { ReviewCards } from './ReviewCards';
import { StepHeading } from './StepHeading';
import { readBestBadge } from './savedBadges';
import { openRun } from './savedChapter';

/** Two side by side, whatever their words. */
const ACTION = 'min-h-xxl min-w-0 flex-1 px-s text-center text-m';

/** `result`: the last match handed in, if this tab has one. */
export function ChapterHome({ chapter, pool, book, result, onMatch }: { chapter: Chapter; pool: CluePool; book: Book; result: Match | null; onMatch: () => void }) {
  const [best] = useState(() => readBestBadge(chapter.key));
  const [run] = useState(() => openRun(chapter));
  const compared = useMemo(() => chapter.rounds.map(round => compareRound(chapter, pool, book, round)), [chapter, pool, book]);
  const animals = Object.keys(chapter.animals);
  return (
    <ChapterPage
      chapter={chapter}
      title={result ? textOf(chapter, 'title.result') : undefined}
      action={(
        <div className="flex gap-xs">
          {/* Without an open run, /explore/ starts a new one. */}
          <Link href={explorePath({ chapter: chapter.key })} prefetch={false} className={`btn ${result ? 'btn-secondary' : 'btn-primary'} ${ACTION}`} data-next>
            {run ? textOf(chapter, 'home.resume', { n: stepOf(run).round + 1 }) : textOf(chapter, 'home.play')}
          </Link>
          <button type="button" onClick={onMatch} className={`btn ${result ? 'btn-primary' : 'btn-secondary'} ${ACTION}`} data-match>{textOf(chapter, result ? 'result.retry' : 'home.match')}</button>
        </div>
      )}
    >
      {result ? <MatchResult chapter={chapter} match={result} best={best} /> : (
        <header className="flex flex-col gap-xxs" data-screen="home">
          <StepHeading>{textOf(chapter, 'chapter.name')}</StepHeading>
          <p className="m-0 text-s text-neutral-8">{textOf(chapter, 'home.intro', { total: animals.length })}</p>
        </header>
      )}
      {/* A result says itself that no badge is earned yet. */}
      {(best || !result) && <BestBadge chapter={chapter} best={best} total={animals.length} />}
      {result && <MatchMisses chapter={chapter} pool={pool} match={result} />}
      <section aria-labelledby="home-reviews">
        <h2 id="home-reviews" className="m-0 mb-xs text-m font-heavy">{textOf(chapter, 'home.reviews')}</h2>
        {chapter.rounds.map((_, round) => <StudyRound key={round} chapter={chapter} pool={pool} round={round} compared={compared[round]} />)}
      </section>
      <ChapterCredits chapter={chapter} pool={pool} animals={animals} facts={chapter.rounds.flatMap(round => [round.theme, ...reviewFacts(chapter, round)])} shown={shownSources(compared)} />
    </ChapterPage>
  );
}

function BestBadge({ chapter, best, total }: { chapter: Chapter; best: BadgeLevel | null; total: number }) {
  if (!best) return <p className="m-0 rounded-s bg-neutral-2 p-s text-s text-neutral-9" data-badge="">{textOf(chapter, 'home.noBadge', { least: chapter.badges[0].least, total })}</p>;
  return (
    <p className="m-0 flex items-center gap-s rounded-s bg-color-1-transparent p-s text-m font-heavy" data-badge={best}>
      <Award className="h-7 w-7 shrink-0 text-color-1" aria-hidden="true" /> {textOf(chapter, `badge:${best}`)}
    </p>
  );
}

/** A round's review, closed at first. Its cards are drawn only while it is open: a closed one has shown nobody. */
function StudyRound({ chapter, pool, round, compared }: { chapter: Chapter; pool: CluePool; round: number; compared: Comparison }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <details className="shadow-[inset_0_1px_0_0_var(--neutral-4)]" onToggle={event => setIsOpen(event.currentTarget.open)} data-study={round + 1}>
      <summary className="cursor-pointer rounded-s py-s text-m font-medium">
        <span className="font-regular text-neutral-7">{textOf(chapter, 'round.name', { n: round + 1 })}</span> {textOf(chapter, copyId.theme(round))}
      </summary>
      {isOpen && <div className="flex flex-col gap-m pb-m"><ReviewCards chapter={chapter} pool={pool} round={round} compared={compared} /></div>}
    </details>
  );
}
