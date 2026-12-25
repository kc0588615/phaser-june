// A chapter's review at /review/?chapter=<key>: the *Read* page, with its points, chart and sources, and the way to a
// run. Opens only when every claim is proved (openChapter), as the game does.
import { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Globe2 } from 'lucide-react';
import { chartCell, foundIn, readSources } from '@/clueGame/chapterRules';
import { chapterByKey, type Chapter } from '@/clueGame/chapters';
import { POOL_LOAD_ERROR, POOL_URL, type CluePool } from '@/clueGame/pool';
import { makeBook } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { clearSavedGame, hasOpenRun } from '@/components/animalBoard/savedGame';
import { SourceList } from '@/components/clueGame/SourceList';
import { useJournal } from '@/components/clueGame/useJournal';
import { explorePath } from '@/lib/explorePath';
import { getJson } from '@/lib/getJson';
import { urlParam } from '@/lib/urlParam';
import { ChapterNotice } from './ChapterNotice';
import { openChapter } from './openChapter';

export function ReviewScreen() {
  const [chapter] = useState(() => chapterByKey(urlParam('chapter')));
  const [pool, setPool] = useState<CluePool | null>(null);
  const [blocked, setBlocked] = useState(!chapter);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!chapter) return;
    let cancelled = false;
    getJson<CluePool>(POOL_URL)
      .then(loaded => {
        if (cancelled) return;
        if (openChapter(chapter, loaded, makeBook(animalsFromPool(loaded)))) setPool(loaded);
        else setBlocked(true);
      })
      .catch(error => {
        console.error('[Chapter] Failed to load the animals:', error);
        if (!cancelled) setFailed(true);
      });
    return () => { cancelled = true; };
  }, [chapter]);

  if (!chapter || blocked) return <ChapterNotice chapter={chapter} />;
  return (
    <>
      <Head><title>{`Review: ${chapter.name} · Critter Connect`}</title></Head>
      {/* Its own scroller: the page itself can't scroll (globals.css). */}
      <main className="h-dvh overflow-y-auto overscroll-contain bg-neutral-1 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-neutral-10">
        {/* A literal width: max-w-xl would be the spacing step xl. */}
        <div className="mx-auto flex max-w-[36rem] flex-col gap-l px-m pb-l pt-xs">
          <ReadHeader chapter={chapter} />
          {failed && <p className="m-0 rounded-xs bg-error-transparent p-s text-m" role="alert">{POOL_LOAD_ERROR}</p>}
          {!pool && !failed && <p className="m-0 text-m text-neutral-7" role="status">Loading animals…</p>}
          {pool && <Read chapter={chapter} pool={pool} />}
        </div>
      </main>
    </>
  );
}

function ReadHeader({ chapter }: { chapter: Chapter }) {
  const { journal } = useJournal();
  // Focus starts on the heading: a screen reader reads on from it, and the keys that scroll need focus inside <main>.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <header className="flex flex-col items-start">
      <Link href="/" prefetch={false} className="btn btn-ghost -ml-s px-s">
        <Globe2 className="h-5 w-5" aria-hidden="true" /> Back to the globe
      </Link>
      <h1 ref={heading} tabIndex={-1} className="m-0 mt-xs text-l font-heavy outline-none! [text-wrap:balance]">{chapter.name}</h1>
      <p className="m-0 text-s text-neutral-7">{foundIn(chapter, journal)} of {chapter.animals.length} found</p>
    </header>
  );
}

function Read({ chapter, pool }: { chapter: Chapter; pool: CluePool }) {
  const sources = useMemo(() => readSources(chapter, pool), [chapter, pool]);
  const [openRun] = useState(() => hasOpenRun(chapter.key));
  return (
    <>
      <ul className="m-0 flex list-disc flex-col gap-s pl-m text-m text-neutral-9 marker:text-neutral-7" data-points>
        {chapter.points.map(point => <li key={point.text}>{point.text}</li>)}
      </ul>
      <Chart chapter={chapter} pool={pool} />
      {/* No prefetch, here and above: nothing is asked for until the player taps. */}
      <Link href={explorePath({ chapter: chapter.key })} prefetch={false} onClick={openRun ? undefined : clearSavedGame} className="btn btn-primary min-h-xxl text-m" data-run>
        {openRun ? 'Back to your run' : 'Play a new run'}
      </Link>
      <SourceList sources={sources} citations={pool.citations} />
    </>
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
