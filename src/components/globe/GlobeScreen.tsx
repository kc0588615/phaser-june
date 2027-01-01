// Home: pick a continent (from the list, or by tapping its dot on the globe) or, on the second tab, an animal group; see
// who is in it, then play it. Found animals' ranges light up the globe: all of them, or the picked group's.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Shuffle } from 'lucide-react';
import { classColor, type Place, type PlaceAnimal, type PlacesResponse } from '@/clueGame/places';
import { useFinishedRounds } from '@/components/clueGame/useFinishedRounds';
import { useJournal } from '@/components/clueGame/useJournal';
import Wordmark from '@/components/Wordmark';
import { getJson } from '@/lib/getJson';
import { clearSavedGame } from '@/components/animalBoard/savedGame';
import { speciesBadge } from '@/clueGame/speciesInfo';
import { Globe, type GlobeAnimal } from './Globe';
import { GlobeTabs } from './GlobeTabs';
import { PlaceCard } from './PlaceCard';
import { PlaceList } from './PlaceList';
import { continentChoices, groupChoices } from './choices';
import { useGlobeTab, type GlobeTab } from './globeTab';

/** The groups tab has no places to tap. One list: another each time would draw the globe again. */
const NO_PLACES: Place[] = [];

export function GlobeScreen() {
  const router = useRouter();
  const [data, setData] = useState<PlacesResponse | null>(null);
  const { journal } = useJournal();
  const { rounds } = useFinishedRounds();
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useGlobeTab();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  /** The card closed last on this tab. */
  const [closedKey, setClosedKey] = useState<string | null>(null);
  // Play from here always starts a new game; only coming back to /explore resumes one.
  useEffect(() => clearSavedGame(), []);

  useEffect(() => {
    let cancelled = false;
    getJson<PlacesResponse>('/api/places/')
      .then(result => { if (!cancelled) setData(result); })
      .catch(failure => {
        console.error('[Globe] Failed to load places:', failure);
        if (!cancelled) setError('Could not load places. Check the connection and reload.');
      });
    return () => { cancelled = true; };
  }, []);

  const isFound = useCallback((animal: PlaceAnimal) => Boolean(journal[animal.scientificName]), [journal]);
  const choices = useMemo(() => (data ? (tab === 'groups' ? groupChoices : continentChoices)(data, rounds) : []), [data, rounds, tab]);
  const selected = choices.find(choice => choice.key === selectedKey) ?? null;
  const places = useMemo(() => (tab === 'groups' ? NO_PLACES : choices.flatMap(({ place }) => place ?? [])), [choices, tab]);
  const onGlobe = selected?.kind === 'Animal group' ? selected.animals : data?.animals;
  const found = useMemo<GlobeAnimal[]>(() => (onGlobe ?? []).filter(isFound)
    .map(animal => ({ id: animal.id, badge: speciesBadge(animal), color: classColor(animal.className) })), [onGlobe, isFound]);
  const foundCount = Object.keys(journal).length;
  const changeTab = (next: GlobeTab) => {
    setTab(next);
    setClosedKey(null); // or its row would take the focus from the tab
  };
  const closeCard = () => {
    setSelectedKey(null);
    setClosedKey(selectedKey);
  };

  return (
    <>
      <Head><title>Critter Connect</title></Head>
      <main className="grid h-dvh pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_42dvh_minmax(0,1fr)] overflow-hidden bg-neutral-1 text-neutral-10 [grid-template-areas:'top'_'globe'_'panel'] md:grid-cols-[minmax(0,1fr)_420px] md:grid-rows-[auto_minmax(0,1fr)] md:[grid-template-areas:'globe_top'_'globe_panel']">
        <header className="flex min-w-0 items-center gap-xs px-s py-xs [grid-area:top]">
          <div className="min-w-0 flex-1">
            <h1 className="m-0 leading-none"><Wordmark /></h1>
            <p className="m-0 truncate text-xs text-neutral-7">
              {data ? `${foundCount} of ${data.animals.length} animals found` : 'Pick a place to explore'}
            </p>
          </div>
          <Link href="/explore/" className="btn btn-ghost shrink-0 px-m" aria-label="Surprise me: animals from everywhere">
            <Shuffle className="h-4 w-4" aria-hidden="true" /> Surprise me
          </Link>
        </header>

        <section className="relative bg-color-4-transparent [grid-area:globe]" aria-label="Globe">
          <Globe places={places} selected={selected?.place ?? null} found={found} isWorldView={tab === 'groups'} onPick={setSelectedKey} />
        </section>

        <div className="flex min-h-0 flex-col pt-xs shadow-[inset_0_1px_0_0_var(--neutral-4)] [grid-area:panel] md:shadow-[inset_1px_0_0_0_var(--neutral-4)]">
          {error && <p className="m-s rounded-xs bg-error-transparent p-xs text-xs text-neutral-10" role="alert">{error}</p>}
          {!data && !error && <p className="m-s text-xs text-neutral-7">Loading places…</p>}
          {selected && <PlaceCard key={selected.key} choice={selected} isFound={isFound} onBack={closeCard} onStart={() => router.push(selected.path)} />}
          {data && !selected && (
            <GlobeTabs tab={tab} onTab={changeTab}>
              <PlaceList key={tab} choices={choices} isFound={isFound} closedKey={closedKey} onPick={setSelectedKey} />
            </GlobeTabs>
          )}
        </div>
      </main>
    </>
  );
}
