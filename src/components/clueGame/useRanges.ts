// Every animal's range and the land under it, for the maps (RangeMap). The screen asks for all of them at a fixed moment,
// whatever the player has found or how the round ends, so the requests tell nothing of either.
import { useEffect, useState } from 'react';
import { RANGES_URL, WORLD_LAND_URL, type SpeciesRange, type SpeciesRanges } from '@/clueGame/worldMap';
import { getJson } from '@/lib/getJson';
import { loadPictures } from '@/lib/pictures';

/** Asks once `wanted`. By species id: undefined while loading, none of them when that failed (it isn't tried again). */
export function useRanges(wanted: boolean): ReadonlyMap<number, SpeciesRange> | undefined {
  const [ranges, setRanges] = useState<ReadonlyMap<number, SpeciesRange>>();
  useEffect(() => {
    if (!wanted) return;
    let current = true;
    loadPictures([WORLD_LAND_URL]);
    getJson<SpeciesRanges>(RANGES_URL)
      .then(({ features }) => new Map(features.map(feature => [feature.properties.speciesId, feature])))
      .catch(error => {
        console.error('[ClueMatch] No range maps:', error);
        return new Map<number, SpeciesRange>();
      })
      .then(loaded => { if (current) setRanges(loaded); });
    return () => { current = false; };
  }, [wanted]);
  return ranges;
}
