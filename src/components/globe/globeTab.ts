// Which tab the globe's list is on, kept on this device. Anything but a kept "groups" is Continents, a first visit too.
import { useCallback, useEffect, useState } from 'react';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

export type GlobeTab = 'continents' | 'groups';

const KEY = 'critter-connect:globe-tab:v1';

/** What storage refused this visit is newer than what it holds. */
const readTab = (): GlobeTab => ((readUnsaved(KEY) ?? readDevice(KEY)) === JSON.stringify('groups') ? 'groups' : 'continents');

export function useGlobeTab(): [GlobeTab, (tab: GlobeTab) => void] {
  // The server can't know the tab, so the first paint is Continents.
  const [tab, setTab] = useState<GlobeTab>('continents');
  useEffect(() => setTab(readTab()), []);
  const keepTab = useCallback((next: GlobeTab) => {
    writeDevice(KEY, next);
    setTab(next);
  }, []);
  return [tab, keepTab];
}
