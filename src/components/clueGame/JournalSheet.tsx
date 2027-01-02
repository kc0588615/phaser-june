import { ArrowLeft, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { animalPage } from '@/clueGame/animalPage';
import type { FinishedRound } from '@/clueGame/averages';
import type { Dots } from '@/clueGame/categoryDots';
import { GLOSSARY } from '@/clueGame/glossary';
import type { Journal, JournalEntry, Records } from '@/clueGame/journal';
import { playableSpeciesIds, type CluePool, type PoolSpecies } from '@/clueGame/pool';
import type { Count } from '@/clueGame/progress';
import type { Animal } from '@/clueGame/questionMatch';
import type { KeptBack } from '@/clueGame/spoilers';
import type { SpeciesRange } from '@/clueGame/worldMap';
import { SuspectPhoto } from '@/components/animalBoard/AnimalCard';
import { LARGE, backdropMotion, drawerSideMotion, useOverlayPresence } from '@/lib/motion';
import { loadPictures } from '@/lib/pictures';
import { AnimalPage } from './AnimalPage';
import { JournalAverages } from './JournalAverages';
import { JournalDots } from './JournalDots';
import { JournalOverview } from './JournalOverview';
import { RANGE_MAPS_CREDIT } from './RangeMap';
import { PORTRAIT_PX, portraitUrl } from './SpeciesPortrait';
import { metWords, readMet } from './savedMet';
import { useEscapeKey } from './useEscapeKey';
import { useWordsLearned } from './useWordsLearned';

/**
 * The field journal: its total and best score, then the overview (`JournalOverview`) of the animals this player has
 * identified or a chapter showed them, the category dots (`JournalDots`) and the player's averages (`JournalAverages`),
 * or the page of the animal opened there. Opening the journal asks for every animal's photo, found or not, and what it
 * shows only draws them: what the servers are asked for never tells what a player has found.
 */
export function JournalSheet({ pool, animals, journal, counts, records, dots, rounds, ranges, kept, onClose }: {
  pool: CluePool | null;
  /** The pool's animals as the game knows them, by id: undefined while loading. */
  animals: ReadonlyMap<number, Animal> | undefined;
  journal: Journal;
  /** The player's progress by group (`countsByTag`), without what the running round keeps back. */
  counts: ReadonlyMap<string, Count>;
  records: Records;
  dots: Dots;
  /** The finished rounds on this device, for the averages. */
  rounds: readonly FinishedRound[];
  /** Every animal's range (`useRanges`): undefined while loading. */
  ranges: ReadonlyMap<number, SpeciesRange> | undefined;
  /** What the running round keeps back, on the pages of its board's animals, by their place in the overview and in the averages; null when none is running. */
  kept: KeptBack | null;
  onClose: () => void;
}) {
  useEscapeKey(onClose);
  useEffect(() => {
    if (pool) loadPictures(pool.species.flatMap(({ photo }) => (photo ? [portraitUrl(photo)] : [])));
  }, [pool]);
  const words = useWordsLearned().flatMap(word => GLOSSARY.find(entry => entry.term === word) ?? []);
  const playable = pool ? playableSpeciesIds(pool).flatMap(id => pool.species.find(species => species.id === id) ?? []) : [];
  const [met] = useState(readMet);
  /** The player's finds of an animal, or what the journal says of one only met; null for neither. */
  const recordOf = ({ scientificName }: Pick<PoolSpecies, 'scientificName'>) => journal[scientificName] ?? metWords(scientificName, met);
  const found = playable.filter(species => journal[species.scientificName]);
  const isEmpty = !playable.some(recordOf);
  const presence = useOverlayPresence();

  // One scroller for the overview and the page. The overview stays in place, hidden, under a page, so Back returns to the
  // same spot with the same groups open, on the tile the page was opened from.
  const [openId, setOpenId] = useState<number | null>(null);
  const opened = openId === null ? undefined : playable.find(species => species.id === openId);
  const openedAnimal = opened && animals?.get(opened.id);
  const scroller = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const opener = useRef<{ tile: HTMLElement; top: number } | null>(null);
  const openPage = (id: number, tile: HTMLElement) => {
    opener.current = { tile, top: scroller.current?.scrollTop ?? 0 };
    setOpenId(id);
  };
  useLayoutEffect(() => {
    if (!scroller.current || !opener.current) return; // the journal has just opened
    const { tile, top } = opener.current;
    scroller.current.scrollTop = openId === null ? top : 0;
    (openId === null ? tile : title.current)?.focus({ preventScroll: true });
  }, [openId]);

  return (
    <div className="fixed inset-0 z-[8300] flex justify-end" {...presence} aria-labelledby="journal-title" onClick={onClose}>
      <motion.div className="absolute inset-0 bg-neutral-10-transparent" aria-hidden="true" {...backdropMotion} />
      <motion.div className="relative flex h-full w-full max-w-md flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] bg-neutral-1 text-s text-neutral-10 shadow-m" onClick={event => event.stopPropagation()} {...drawerSideMotion}>
        <header className={`flex items-center gap-xs py-s pr-l ${opened ? 'pl-s' : 'pl-l'}`}>
          {opened && (
            <button type="button" onClick={() => setOpenId(null)} className="btn btn-ghost btn-icon shrink-0" aria-label="Back to all animals">
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div>
            <h2 id="journal-title" className="m-0 text-m font-medium">Field Journal</h2>
            <p className="m-0 text-xs text-neutral-7">{found.length} of {playable.length} animals identified</p>
            {records.bestScore > 0 && <p className="m-0 text-xs font-medium text-neutral-10">Best score {records.bestScore} · best streak {records.bestStreak}</p>}
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon ml-auto" aria-label="Close journal">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="mx-l h-1.5 shrink-0 overflow-hidden rounded-full bg-neutral-3" aria-hidden="true">
          <motion.div className="h-full rounded-full bg-color-1" initial={false} animate={{ width: `${playable.length ? (100 * found.length) / playable.length : 0}%` }} transition={LARGE} />
        </div>
        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-journal-scroller>
        {pool && opened && openedAnimal && (
          <div className="px-l pb-[max(var(--space-l),env(safe-area-inset-bottom))] pt-m">
            <JournalPage key={opened.id} pool={pool} species={opened} animal={openedAnimal} record={recordOf(opened)} counts={counts} range={ranges && (ranges.get(opened.id) ?? null)} kept={kept} title={title} />
          </div>
        )}
        <div className={`flex-col gap-m p-m ${opened ? 'hidden' : 'flex'}`}>
          {isEmpty && <p className="m-0 px-m text-center text-s text-neutral-7">Find the animal the camera saw to start your journal.</p>}
          {pool && animals && <JournalOverview animals={animals} speciesOf={id => playable.find(species => species.id === id)} counts={counts} kept={kept} recordOf={recordOf} onOpen={openPage} />}
          <JournalDots dots={dots} />
          {/* Not before the animals are there: until then nobody knows whether a saved round goes on, or what it keeps back. */}
          {animals && <JournalAverages rounds={rounds} kept={kept} />}
          {words.length > 0 && (
            <details className="rounded-s bg-neutral-2 p-s">
              <summary className="cursor-pointer rounded-s py-xs text-s font-medium text-neutral-10">Words you&apos;ve learned ({words.length})</summary>
              <dl className="m-0 mt-xs flex flex-col gap-xs text-s text-neutral-8">
                {words.map(entry => (
                  <div key={entry.term}>
                    <dt className="inline font-medium text-neutral-10">{entry.term}: </dt>
                    <dd className="m-0 inline">{entry.definition}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {!isEmpty && <p className="m-0 pb-xs text-center text-xxs text-neutral-7">{RANGE_MAPS_CREDIT}</p>}
        </div>
        </div>
      </motion.div>
    </div>
  );
}

function JournalPage({ pool, species, animal, record, counts, range, kept, title }: {
  pool: CluePool; species: PoolSpecies; animal: Animal;
  record: JournalEntry | string | null; counts: ReadonlyMap<string, Count>; range: SpeciesRange | null | undefined; kept: KeptBack | null;
  title: RefObject<HTMLHeadingElement>;
}) {
  const data = useMemo(() => animalPage(pool, species, animal, kept), [pool, species, animal, kept]);
  return (
    <AnimalPage
      data={data}
      species={species}
      heading={<h2 ref={title} tabIndex={-1} className="m-0 text-l font-heavy outline-none! [overflow-wrap:anywhere] [text-wrap:balance]">{species.commonName}</h2>}
      // The width every photo of the journal has: a larger one for the animal opened would tell what was found.
      photo={<span className="block overflow-hidden rounded-xs bg-neutral-3"><SuspectPhoto species={species} size={PORTRAIT_PX} loaded /></span>}
      record={record}
      counts={counts}
      range={range}
      citations={pool.citations}
    />
  );
}
