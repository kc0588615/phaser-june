import { ExternalLink, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { textOf } from '@/clueGame/chapterCopy';
import { chapterOf } from '@/clueGame/chapters';
import { GLOSSARY } from '@/clueGame/glossary';
import type { Journal, Records } from '@/clueGame/journal';
import { keyFacts, playableSpeciesIds, rangeCredit, type CluePool } from '@/clueGame/pool';
import { redListStatus, taxonomyLine } from '@/clueGame/speciesInfo';
import { RANGES_URL, WORLD_LAND_URL, type SpeciesRange, type SpeciesRanges } from '@/clueGame/worldMap';
import { getJson } from '@/lib/getJson';
import { LARGE, backdropMotion, drawerSideMotion, useOverlayPresence } from '@/lib/motion';
import { loadPictures } from '@/lib/pictures';
import { FactsWithSources } from './FactsWithSources';
import { GlossaryText } from './GlossaryText';
import { RangeMap } from './RangeMap';
import { CitationText } from './SourceList';
import { PhotoCredit, SpeciesPortrait, portraitUrl } from './SpeciesPortrait';
import { readMet } from './savedMet';
import { useEscapeKey } from './useEscapeKey';
import { useWordsLearned } from './useWordsLearned';

const LEARNED_FACTS = 3;

/** Every animal's range by species id; undefined while loading, none of them when that failed. */
function useRanges(): Map<number, SpeciesRange> | undefined {
  const [ranges, setRanges] = useState<Map<number, SpeciesRange>>();
  useEffect(() => {
    let current = true;
    getJson<SpeciesRanges>(RANGES_URL)
      .then(({ features }) => new Map(features.map(feature => [feature.properties.speciesId, feature])))
      .catch(error => {
        console.error('[ClueMatch] No range maps:', error);
        return new Map<number, SpeciesRange>();
      })
      .then(loaded => { if (current) setRanges(loaded); });
    return () => { current = false; };
  }, []);
  return ranges;
}

/**
 * Every animal this player has identified, with facts to revisit, and those a chapter showed them, marked so and not
 * counted. Opening it asks for every animal's range and photo, found or not, and its rows only draw them: what the
 * servers are asked for never tells what a player has found.
 */
export function JournalSheet({ pool, journal, records, onClose }: { pool: CluePool | null; journal: Journal; records: Records; onClose: () => void }) {
  useEscapeKey(onClose);
  const ranges = useRanges();
  useEffect(() => {
    if (pool) loadPictures([WORLD_LAND_URL, ...pool.species.flatMap(({ photo }) => (photo ? [portraitUrl(photo)] : []))]);
  }, [pool]);
  const words = useWordsLearned().flatMap(word => GLOSSARY.find(entry => entry.term === word) ?? []);
  const playable = pool ? playableSpeciesIds(pool).flatMap(id => pool.species.find(species => species.id === id) ?? []) : [];
  const found = playable.filter(species => journal[species.scientificName]);
  const [met] = useState(readMet);
  const listed = playable.filter(species => journal[species.scientificName] || (met.includes(species.scientificName) && chapterOf(species.scientificName)));
  const hidden = playable.length - found.length;
  const presence = useOverlayPresence();

  return (
    <div className="fixed inset-0 z-[8300] flex justify-end" {...presence} aria-labelledby="journal-title" onClick={onClose}>
      <motion.div className="absolute inset-0 bg-neutral-10-transparent" aria-hidden="true" {...backdropMotion} />
      <motion.div className="relative flex h-full w-full max-w-md flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] bg-neutral-1 text-s text-neutral-10 shadow-m" onClick={event => event.stopPropagation()} {...drawerSideMotion}>
        <header className="flex items-center gap-xs px-l py-s">
          <div>
            <h2 id="journal-title" className="m-0 text-m font-medium">Field Journal</h2>
            <p className="m-0 text-xs text-neutral-7">{found.length} of {playable.length} animals identified</p>
            {records.bestScore > 0 && <p className="m-0 text-xs font-medium text-neutral-10">Best score {records.bestScore} · best streak {records.bestStreak}</p>}
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon ml-auto" aria-label="Close journal">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="mx-l h-1.5 overflow-hidden rounded-full bg-neutral-3" aria-hidden="true">
          <motion.div className="h-full rounded-full bg-color-1" initial={false} animate={{ width: `${playable.length ? (100 * found.length) / playable.length : 0}%` }} transition={LARGE} />
        </div>
        <ul className="m-0 flex min-h-0 flex-1 list-none flex-col gap-xs overflow-y-auto p-m">
          {listed.length === 0 && <li className="p-m text-center text-s text-neutral-7">Find the animal the camera saw to start your journal.</li>}
          {listed.map(species => {
            const entry = journal[species.scientificName];
            const chapter = chapterOf(species.scientificName);
            const status = redListStatus(species.conservationCode);
            // Only a traced range has its own credit (its Red List or BirdLife map's citation); the footer credits every map in general.
            const credit = pool && rangeCredit(pool, species.id);
            return (
              <li key={species.id} className="rounded-s bg-neutral-2 p-s">
                <div className="flex items-center gap-xs">
                  <SpeciesPortrait species={species} className="h-12 w-12 bg-neutral-3 text-l" />
                  <div className="min-w-0">
                    <p className="m-0 font-medium">{species.commonName}</p>
                    <p className="m-0 text-xs italic text-neutral-7">{species.scientificName}</p>
                  </div>
                  {entry
                    ? <p className="m-0 ml-auto text-right font-data text-xs text-neutral-7">×{entry.timesSolved}<br />best {entry.bestMoves} move{entry.bestMoves === 1 ? '' : 's'}</p>
                    : chapter && <p className="m-0 ml-auto text-right text-xs text-neutral-7" data-met>{textOf(chapter, 'journal.met')}</p>}
                </div>
                {/* Plan 054: finds by name with a big pencil bonus. */}
                {entry?.sharpEyes ? <p className="m-0 mt-xs flex items-center gap-xxs text-xs font-medium" data-sharp-eyes={entry.sharpEyes}><span aria-hidden="true">🎯</span>Sharp eye{entry.sharpEyes > 1 ? ` ×${entry.sharpEyes}` : ''}</p> : null}
                <p className="m-0 mt-xs flex flex-wrap items-center gap-xs text-xs text-neutral-7">
                  {taxonomyLine(species)}
                  {status && <span className={`rounded-full px-xs py-xxs font-medium ${status.badge}`}>{status.label}</span>}
                  {species.redlistUrl && (
                    <a href={species.redlistUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-xxs text-color-1 underline underline-offset-2">
                      Red List<ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </p>
                <div className="mt-xs"><RangeMap range={ranges && (ranges.get(species.id) ?? null)} name={species.commonName} /></div>
                {credit && <p className="m-0 mt-xxs text-xxs text-neutral-7"><CitationText citation={credit} /></p>}
                {pool && (
                  <FactsWithSources
                    facts={keyFacts(pool, species.id).slice(0, LEARNED_FACTS).map(fact => ({ key: fact.text, text: <GlossaryText text={fact.text} />, source: fact.source }))}
                    citations={pool.citations}
                    className="mt-xs list-disc pl-m text-xs text-neutral-8 marker:text-neutral-6"
                  />
                )}
                {species.photo && <p className="m-0 mt-xxs text-xxs"><PhotoCredit photo={species.photo} /></p>}
              </li>
            );
          })}
          {hidden > 0 && listed.length > 0 && (
            <li className="p-s text-center text-xs text-neutral-7">{hidden} more animal{hidden === 1 ? '' : 's'} to discover.</li>
          )}
          {words.length > 0 && (
            <li className="rounded-s bg-neutral-2 p-s">
              <details>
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
            </li>
          )}
          {listed.length > 0 && <li className="pb-xs text-center text-xxs text-neutral-7">Range maps: IUCN Red List and BirdLife International. Realms: One Earth Bioregions Framework, One Earth. 2023. Los Angeles, CA. oneearth.org</li>}
        </ul>
      </motion.div>
    </div>
  );
}
