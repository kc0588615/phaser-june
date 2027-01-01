import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { TAB_BAR, tabLook } from '@/components/clueGame/tabLook';
import type { GlobeTab } from './globeTab';

const TABS: ReadonlyArray<{ key: GlobeTab; label: string }> = [{ key: 'continents', label: 'Continents' }, { key: 'groups', label: 'Animal groups' }];
const PANEL_ID = 'globe-list';
const idOf = (tab: GlobeTab) => `globe-tab-${tab}`;

/** The two tabs over the globe's list, which `children` is. One Tab stop: the arrows, Home and End change the tab. */
export function GlobeTabs({ tab, onTab, children }: { tab: GlobeTab; onTab: (tab: GlobeTab) => void; children: ReactNode }) {
  const buttons = useRef<Partial<Record<GlobeTab, HTMLButtonElement | null>>>({});
  const onKeyDown = (event: KeyboardEvent) => {
    const at = TABS.findIndex(({ key }) => key === tab);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const { key } = TABS[(to + TABS.length) % TABS.length];
    onTab(key);
    buttons.current[key]?.focus();
  };
  return (
    <>
      <div className="px-s pb-xs">
        <div role="tablist" aria-label="Pick a continent or an animal group" onKeyDown={onKeyDown} className={TAB_BAR}>
          {TABS.map(({ key, label }) => (
            <button
              key={key} ref={button => { buttons.current[key] = button; }} type="button" role="tab" id={idOf(key)}
              aria-selected={key === tab} aria-controls={PANEL_ID} tabIndex={key === tab ? 0 : -1} onClick={() => onTab(key)} className={tabLook(key === tab)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" id={PANEL_ID} aria-labelledby={idOf(tab)} className="flex min-h-0 flex-1 flex-col">{children}</div>
    </>
  );
}
