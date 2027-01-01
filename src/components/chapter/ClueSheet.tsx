// A column of the clue grid, opened: its question in full, each animal's countries for a region, and the pages its answers
// rest on. It sits beside the page in <body>, so everything behind it can be made inert while it is open.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { Column } from '@/clueGame/chapterCompare';
import { textOf } from '@/clueGame/chapterCopy';
import { oncePerUrl } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import { categoryOf, prefixOf, questionText } from '@/clueGame/questionMatch';
import { countryName } from '@/clueGame/regions';
import { CategoryMark } from '@/components/animalBoard/CategoryMark';
import { LABEL, Sheet } from '@/components/clueGame/Sheet';
import { SourceEntries } from '@/components/clueGame/SourceList';
import { useUnits } from '@/components/clueGame/useUnits';

/** `animals`: the grid's rows. `button`: the one that opened it; it gets the focus back. */
export function ClueSheet({ chapter, pool, animals, nameOf, column, button, onClose }: {
  chapter: Chapter; pool: CluePool; animals: readonly string[]; nameOf: (animal: string) => string;
  column: Column; button: HTMLButtonElement; onClose: () => void;
}) {
  const inUnits = useUnits();
  const title = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // Every other child of <body>, not only the page's: `next dev` puts its own button there.
    const behind = [...document.body.children].filter((child): child is HTMLElement => child instanceof HTMLElement && !child.inert && !child.contains(title.current));
    for (const child of behind) child.inert = true;
    title.current?.focus({ preventScroll: true });
    return () => {
      for (const child of behind) child.inert = false;
      button.focus({ preventScroll: true });
    };
  }, [button]);

  const { tag, cells } = column;
  // The whole list, whatever the answer: it is what shows a no as well as a yes.
  const listed = prefixOf(tag) === 'region' ? animals.filter((_, row) => cells[row]) : [];
  return createPortal(
    <Sheet
      title={<span ref={title} tabIndex={-1} className="outline-none!">{inUnits(questionText(tag))}</span>}
      detail={<CategoryMark category={categoryOf(tag)} small className="text-xs text-neutral-7" />}
      onClose={onClose}
    >
      <div className="flex flex-col gap-m" data-clue-sheet={tag}>
        {listed.length > 0 && (
          <section className="flex flex-col gap-xs">
            <h3 className={LABEL}>{textOf(chapter, 'compare.countries')}</h3>
            <dl className="m-0 flex flex-col gap-xs">
              {listed.map(animal => (
                <div key={animal} data-lands={animal}>
                  <dt className="font-medium">{nameOf(animal)}</dt>
                  <dd className="m-0 text-neutral-8">{chapter.animals[animal].lands.map(code => countryName(code) ?? code).join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <section className="flex flex-col gap-xs">
          <h3 className={LABEL}>{textOf(chapter, 'compare.sources')}</h3>
          <SourceEntries sources={oncePerUrl(cells.flatMap(cell => cell?.sources ?? []))} citations={pool.citations} />
        </section>
      </div>
    </Sheet>,
    document.body,
  );
}
