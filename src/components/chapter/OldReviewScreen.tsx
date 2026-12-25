// A chapter's review at /review/?chapter=<key>: the *Read* page, with its points, chart and sources, then the quiz, then
// the way to a run. Opens only when every claim is proved (openChapter), as the game does.
import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Globe2 } from 'lucide-react';
import { chartCell, foundIn, quizAnimals, readSources } from '@/clueGame/oldChapterRules';
import { chapterByKey, type Chapter } from '@/clueGame/oldChapters';
import { POOL_LOAD_ERROR, POOL_URL, type CluePool } from '@/clueGame/pool';
import { makeBook } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { clearSavedGame, hasOpenRun } from '@/components/animalBoard/savedGame';
import { SourceList } from '@/components/clueGame/SourceList';
import { useJournal } from '@/components/clueGame/useJournal';
import { explorePath } from '@/lib/explorePath';
import { getJson } from '@/lib/getJson';
import { loadPictures } from '@/lib/pictures';
import { urlParam } from '@/lib/urlParam';
import { ChapterNotice } from './ChapterNotice';
import { openChapter } from './openChapter';
import { QuizQuestion, quizPhotoUrl } from './QuizQuestion';
import { isAnswered, newReview, readReview, writeReview, type Answer, type Review } from './savedReview';
import { StepHeading } from './StepHeading';
import { useChaptersDone } from './useChaptersDone';

/** Every photo the quiz shows, whatever the step, so the requests don't tell how far a player is. */
function loadQuizPhotos(chapter: Chapter, pool: CluePool): void {
  loadPictures(quizAnimals(chapter).map(animal => quizPhotoUrl(pool.species.find(species => species.scientificName === animal)!.photo!)));
}

export function OldReviewScreen() {
  const [chapter] = useState(() => chapterByKey(urlParam('chapter')));
  return chapter ? <ChapterReview chapter={chapter} /> : <ChapterNotice />;
}

function ChapterReview({ chapter }: { chapter: Chapter }) {
  const [pool, setPool] = useState<CluePool | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [review, setReview] = useState(() => readReview(chapter));
  const { done, markDone } = useChaptersDone();
  useEffect(() => writeReview(review), [review]);

  useEffect(() => {
    let cancelled = false;
    getJson<CluePool>(POOL_URL)
      .then(loaded => {
        if (cancelled) return;
        if (!openChapter(chapter, loaded, makeBook(animalsFromPool(loaded)))) return setBlocked(true);
        loadQuizPhotos(chapter, loaded);
        setPool(loaded);
      })
      .catch(error => {
        console.error('[Chapter] Failed to load the animals:', error);
        if (!cancelled) setFailed(true);
      });
    return () => { cancelled = true; };
  }, [chapter]);

  if (blocked) return <ChapterNotice name={chapter.name} text={`${chapter.name} is being updated. Try again soon.`} />;
  const { step, picks, seed } = review;
  const { quiz } = chapter;
  const goTo = (next: number) => setReview({ ...review, step: next });
  const onPick = (pick: Answer) => {
    setReview({ ...review, picks: [...picks.slice(0, step - 1), pick] });
    if (step === quiz.length && isAnswered(quiz[step - 1], pick)) markDone(chapter.key);
  };
  return (
    <>
      <Head><title>{`${stepTitle(review, chapter)}: ${chapter.name} · Critter Connect`}</title></Head>
      {/* Its own scroller: the page itself can't scroll (globals.css). A new one per step, so each starts at its top. */}
      <main key={step} className="h-dvh overflow-y-auto overscroll-contain bg-neutral-1 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-neutral-10">
        {/* A literal width: max-w-xl would be the spacing step xl. */}
        <div className="mx-auto flex max-w-[36rem] flex-col gap-l px-m pb-l pt-xs" data-step={step}>
          {/* No prefetch, here and below: nothing is asked for until the player taps. */}
          <Link href="/" prefetch={false} className="btn btn-ghost -mb-m -ml-s self-start px-s">
            <Globe2 className="h-5 w-5" aria-hidden="true" /> Back to the globe
          </Link>
          {(step === 0 || !pool) && <ReadHeader chapter={chapter} done={done.includes(chapter.key)} />}
          {failed && <p className="m-0 rounded-xs bg-error-transparent p-s text-m" role="alert">{POOL_LOAD_ERROR}</p>}
          {!pool && !failed && <p className="m-0 text-m text-neutral-7" role="status">Loading animals…</p>}
          {pool && step === 0 && <Read chapter={chapter} pool={pool} onStart={() => goTo(1)} />}
          {pool && step > 0 && step <= quiz.length && (
            <QuizQuestion chapter={chapter} pool={pool} index={step - 1} seed={seed} pick={picks[step - 1]} onPick={onPick} onNext={() => goTo(step + 1)} />
          )}
          {pool && step > quiz.length && <End chapter={chapter} picks={picks} onReadAgain={() => setReview(newReview(chapter))} />}
        </div>
      </main>
    </>
  );
}

function stepTitle({ step }: Review, { quiz }: Chapter): string {
  if (step === 0) return 'Review';
  return step <= quiz.length ? `Question ${step} of ${quiz.length}` : 'Quiz done';
}

function ReadHeader({ chapter, done }: { chapter: Chapter; done: boolean }) {
  const { journal } = useJournal();
  return (
    <header>
      <StepHeading>{chapter.name}</StepHeading>
      <p className="m-0 text-s text-neutral-7" data-progress>
        {foundIn(chapter, journal)} of {chapter.animals.length} found
        {done && <> · <span className="font-medium text-neutral-10"><span aria-hidden="true">✓</span> Done</span></>}
      </p>
    </header>
  );
}

function Read({ chapter, pool, onStart }: { chapter: Chapter; pool: CluePool; onStart: () => void }) {
  const sources = useMemo(() => readSources(chapter, pool), [chapter, pool]);
  return (
    <>
      <ul className="m-0 flex list-disc flex-col gap-s pl-m text-m text-neutral-9 marker:text-neutral-7" data-points>
        {chapter.points.map(point => <li key={point.text}>{point.text}</li>)}
      </ul>
      <Chart chapter={chapter} pool={pool} />
      <div className="flex flex-col gap-s">
        <button type="button" onClick={onStart} className="btn btn-primary min-h-xxl text-m" data-start>Start the quiz</button>
        <RunLink chapter={chapter} className="btn-secondary" />
      </div>
      <SourceList sources={sources} citations={pool.citations} />
    </>
  );
}

function End({ chapter, picks, onReadAgain }: { chapter: Chapter; picks: Review['picks']; onReadAgain: () => void }) {
  const right = chapter.quiz.filter((question, i) => picks[i].option === question.right).length;
  return (
    <>
      <StepHeading note={chapter.name}>Quiz done</StepHeading>
      <p className="m-0 text-m" data-score>You found the right animal in {right} of {chapter.quiz.length} questions.</p>
      <div className="flex flex-col gap-s">
        <RunLink chapter={chapter} className="btn-primary" />
        <button type="button" onClick={onReadAgain} className="btn btn-secondary min-h-xxl text-m" data-read-again>Read it again</button>
      </div>
    </>
  );
}

/** To a new run, or back to this tab's unfinished one. */
function RunLink({ chapter, className }: { chapter: Chapter; className: string }) {
  const [openRun] = useState(() => hasOpenRun(chapter.key));
  return (
    <Link href={explorePath({ chapter: chapter.key })} prefetch={false} onClick={openRun ? undefined : () => clearSavedGame()} className={`btn min-h-xxl text-m ${className}`} data-run>
      {openRun ? 'Back to your run' : 'Play a new run'}
    </Link>
  );
}

/** A column that names animals is only an example: silence about the others isn't a no. */
function Chart({ chapter, pool }: { chapter: Chapter; pool: CluePool }) {
  const { columns, rows } = chapter.chart;
  const cells = useMemo(() => rows.map(row => columns.map(column => chartCell(chapter, pool, row.animals, column.tag))), [chapter, pool, rows, columns]);
  const nameOf = (animal: string) => pool.species.find(species => species.scientificName === animal)?.commonName ?? animal;
  return (
    <div className="rounded-s bg-neutral-2 px-xs py-xxs">
      <table className="w-full border-collapse text-left align-top text-s" aria-label={`${chapter.name} compared`}>
        <thead>
          <tr>
            <td className="p-xs" />
            {columns.map((column, c) => (
              <th key={column.tag} scope="col" className="p-xs align-bottom font-medium text-neutral-7">
                {column.label}{cells.some(row => Array.isArray(row[c])) && ': for example'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={row.label} className="[&>*]:p-xs [&>*]:align-top [&>*]:shadow-[inset_0_1px_0_0_var(--neutral-4)]">
              <th scope="row" className="font-medium">{row.label}</th>
              {cells[r].map((cell, c) => (
                <td key={columns[c].tag}>
                  {Array.isArray(cell)
                    ? <ul className="m-0 flex list-none flex-col gap-xs p-0">{cell.map(animal => <li key={animal}>{nameOf(animal)}</li>)}</ul>
                    : <><span aria-hidden="true">{cell === 'yes' ? '✓' : '✗'}</span> {cell === 'yes' ? 'Yes' : 'No'}</>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
