// Home: pick a continent on the globe (from the list, or by tapping its dot), see
// who lives there, then explore it. Found animals' ranges light up the globe.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Shuffle } from 'lucide-react';
import { MIN_PLACE_ANIMALS, classColor, type PlaceAnimal, type PlacesResponse } from '@/clueGame/places';
import { continentOf } from '@/clueGame/regions';
import { useFinishedRounds } from '@/components/clueGame/useFinishedRounds';
import { useJournal } from '@/components/clueGame/useJournal';
import Wordmark from '@/components/Wordmark';
import { explorePath } from '@/lib/explorePath';
import { getJson } from '@/lib/getJson';
import { clearSavedGame } from '@/components/animalBoard/savedGame';
import { speciesBadge } from '@/clueGame/speciesInfo';
import { Globe, type GlobeAnimal } from './Globe';
import { PlaceCard } from './PlaceCard';
import { PlaceList } from './PlaceList';
import { placeEmoji } from './placeEmoji';

export function GlobeScreen() {
  const router = useRouter();
  const [data, setData] = useState<PlacesResponse | null>(null);
  const { journal } = useJournal();
  const { rounds } = useFinishedRounds();
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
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

  const animals = useMemo(() => new Map((data?.animals ?? []).map(animal => [animal.id, animal])), [data]);
  const isFound = useCallback((animal: PlaceAnimal) => Boolean(journal[animal.scientificName]), [journal]);
  const selected = data?.places.find(place => place.key === selectedKey) ?? null;
  // Rounds draw from a whole continent (plan 041); countries and wildlife areas are too small a pool.
  const shown = useMemo(() => (data?.places ?? []).filter(place => place.kind === 'continent'), [data]);
  const found = useMemo<GlobeAnimal[]>(() => [...animals.values()].filter(isFound)
    .map(animal => ({ id: animal.id, badge: speciesBadge(animal), color: classColor(animal.className) })), [animals, isFound]);
  const foundCount = Object.keys(journal).length;

  return (
    <>
      <Head><title>Critter Connect</title></Head>
      <main className="grid h-dvh pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_42dvh_minmax(0,1fr)] overflow-hidden bg-neutral-1 text-neutral-10 [grid-template-areas:'top'_'globe'_'panel'] md:grid-cols-[minmax(0,1fr)_420px] md:grid-rows-[auto_minmax(0,1fr)] md:[grid-template-areas:'globe_top'_'globe_panel']">
        <header className="flex min-w-0 items-center gap-xs px-s py-xs [grid-area:top]">
          <div className="min-w-0 flex-1">
            <h1 className="m-0 leading-none"><Wordmark /></h1>
            <p className="m-0 truncate text-xs text-neutral-7">
              {data ? `${foundCount} of ${animals.size} animals found` : 'Pick a place to explore'}
            </p>
          </div>
          <Link href="/explore/" className="btn btn-ghost shrink-0 px-m" aria-label="Surprise me: animals from everywhere">
            <Shuffle className="h-4 w-4" aria-hidden="true" /> Surprise me
          </Link>
        </header>

        <section className="relative bg-color-4-transparent [grid-area:globe]" aria-label="Globe">
          <Globe places={shown} selected={selected} found={found} onPick={setSelectedKey} />
        </section>

        <div className="flex min-h-0 flex-col pt-xs shadow-[inset_0_1px_0_0_var(--neutral-4)] [grid-area:panel] md:shadow-[inset_1px_0_0_0_var(--neutral-4)]">
          {error && <p className="m-s rounded-xs bg-error-transparent p-xs text-xs text-neutral-10" role="alert">{error}</p>}
          {!data && !error && <p className="m-s text-xs text-neutral-7">Loading places…</p>}
          {data && selected && (
            <PlaceCard
              key={selected.key}
              place={selected}
              animals={selected.speciesIds.flatMap(id => animals.get(id) ?? [])}
              isFound={isFound}
              rounds={rounds.filter(({ place }) => `continent:${place}` === selected.key)}
              onBack={() => setSelectedKey(null)}
              minAnimals={MIN_PLACE_ANIMALS}
              onStart={() => router.push(explorePath({ origin: continentOf(selected.key) }))}
            />
          )}
          {data && !selected && (
            <PlaceList
              places={shown}
              minAnimals={MIN_PLACE_ANIMALS}
              selectedKey={selectedKey}
              foundIn={place => place.speciesIds.filter(id => { const animal = animals.get(id); return animal ? isFound(animal) : false; }).length}
              emojiOf={place => placeEmoji(place, animals)}
              onPick={setSelectedKey}
            />
          )}
        </div>
      </main>
    </>
  );
}
