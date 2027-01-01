import { useEffect, useRef } from 'react';
import type { PlaceAnimal } from '@/clueGame/places';
import type { Choice } from './choices';

/** What a tab offers, a row each. One with too few animals yet shows "coming soon". */
export function PlaceList({ choices, isFound, closedKey, onPick }: {
  choices: readonly Choice[];
  isFound: (animal: PlaceAnimal) => boolean;
  /** The row whose card was just closed: it takes the focus back when the list shows. */
  closedKey: string | null;
  onPick: (key: string) => void;
}) {
  const closedRow = useRef<HTMLButtonElement>(null);
  useEffect(() => closedRow.current?.focus(), []);
  return (
    <ul className="m-0 flex min-h-0 flex-1 list-none flex-col gap-xxs overflow-y-auto overscroll-contain px-s pb-[max(var(--space-s),env(safe-area-inset-bottom))] pt-0">
      {choices.map(({ key, name, emoji, animals, isOpen }) => {
        const found = animals.filter(isFound).length;
        return (
          <li key={key}>
            <button
              ref={key === closedKey ? closedRow : undefined}
              type="button"
              onClick={() => onPick(key)}
              className="flex min-h-12 w-full items-center gap-xs rounded-s bg-neutral-2 px-s py-xs text-left transition-colors hover:bg-neutral-3"
            >
              <span className={`min-w-0 truncate text-s font-medium ${isOpen ? 'text-neutral-10' : 'text-neutral-7'}`}>{name}</span>
              <span data-emoji aria-hidden="true" className="mr-auto shrink-0 text-s leading-none">{emoji}</span>
              {found > 0 && <span className="shrink-0 rounded-full bg-option-badge px-xs py-xxs text-xs font-medium text-on-option-badge">{found} found</span>}
              {isOpen
                ? <span className="shrink-0 font-data text-xs tabular-nums text-neutral-7">{animals.length} animals</span>
                : <span className="shrink-0 rounded-full bg-neutral-3 px-xs py-xxs text-xs text-neutral-7">coming soon</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
