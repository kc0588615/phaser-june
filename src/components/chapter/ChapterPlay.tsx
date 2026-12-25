// A chapter's run on /explore/: each round's primer, board and review, then the way to the final match on /review/. The
// tab keeps where the run stands, so a reload shows the same step; no step is a navigation or makes a history entry.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { textOf } from '@/clueGame/chapterCopy';
import { advance, mysteriesOf, stepOf } from '@/clueGame/chapterRun';
import type { Chapter } from '@/clueGame/chapters';
import { POOL_LOAD_ERROR, animalNamed, type CluePool } from '@/clueGame/pool';
import { AnimalGame } from '@/components/animalBoard/AnimalGame';
import { clearSavedGame } from '@/components/animalBoard/savedGame';
import type { ChapterBoard } from '@/components/animalBoard/useAnimalSession';
import { explorePath, reviewPath } from '@/lib/explorePath';
import { urlSeed } from '@/lib/urlParam';
import { ChapterNotice } from './ChapterNotice';
import { ChapterPage } from './ChapterPage';
import { Primer } from './Primer';
import { RoundReview } from './RoundReview';
import { BOARD_KEY, clearRun, openMatch, readRun, writeRun } from './savedChapter';
import { useChapter } from './useChapter';

/** The board of a round. `round` counts from 0. */
function boardOf(chapter: Chapter, pool: CluePool, seed: number, round: number, onDone: () => void): ChapterBoard {
  const { animals, questions } = chapter.rounds[round];
  const idOf = (animal: string): number => animalNamed(pool, animal)!.id; // the chapter's check has found them all
  return {
    saveKey: BOARD_KEY, seed, onDone,
    suspects: animals.map(idOf), mysteryId: idOf(mysteriesOf(chapter, seed)[round]), questions: questions.map(({ tag }) => tag),
    title: textOf(chapter, 'chapter.name'),
    progress: textOf(chapter, 'round.progress', { n: round + 1, total: chapter.rounds.length }),
    replayPath: explorePath({ chapter: chapter.key, seed }),
    text: { lost: textOf(chapter, 'board.lost'), outOfMoves: textOf(chapter, 'board.outOfMoves'), next: textOf(chapter, 'board.next') },
  };
}

export function ChapterPlay({ chapter }: { chapter: Chapter }) {
  const router = useRouter();
  const content = useChapter(chapter);
  const [run, setRun] = useState(() => readRun(chapter, urlSeed()));
  const { round, stage } = stepOf(run);
  useEffect(() => {
    writeRun(run);
    // A board is saved only while its step is open: the one just left, or an older run's, must not come back.
    if (stage !== 'board') clearSavedGame(BOARD_KEY);
  }, [run, stage]);

  if (content.status === 'closed') return <ChapterNotice name={textOf(chapter, 'chapter.name')} text={textOf(chapter, 'chapter.updating')} globe={textOf(chapter, 'nav.globe')} />;
  if (content.status !== 'open') {
    return (
      <ChapterPage chapter={chapter}>
        <h1 className="m-0 text-l font-heavy">{textOf(chapter, 'chapter.name')}</h1>
        {content.status === 'failed'
          ? <p className="m-0 rounded-xs bg-error-transparent p-s text-m" role="alert">{POOL_LOAD_ERROR}</p>
          : <p className="m-0 text-m text-neutral-7" role="status">{textOf(chapter, 'chapter.loading')}</p>}
      </ChapterPage>
    );
  }

  const { pool } = content;
  /** From the step on screen, so a second tap before the next one shows changes nothing. */
  const goOn = () => {
    const next = advance(run, chapter);
    if (next) {
      setRun(next);
      return;
    }
    openMatch(chapter);
    clearRun();
    void router.replace(reviewPath(chapter.key));
  };
  // A key per step: a screen starts at its top with focus on its heading, and a board never takes over another's state.
  if (stage === 'primer') return <Primer key={run.at} chapter={chapter} pool={pool} round={round} onStart={goOn} />;
  if (stage === 'review') return <RoundReview key={run.at} chapter={chapter} pool={pool} round={round} mystery={mysteriesOf(chapter, run.seed)[round]} onNext={goOn} />;
  return <AnimalGame key={run.at} chapterBoard={boardOf(chapter, pool, run.seed, round, goOn)} />;
}
