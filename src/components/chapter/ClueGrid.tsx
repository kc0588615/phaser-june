// How a round's animals compare across clues: one fixed table that switches between the board's asked clues and up to
// four unasked traits without shifting height. Used after a board (with the mystery row marked) and on the chapter home.
import { useId, useState } from 'react';
import { Ban, Check } from 'lucide-react';
import type { Column, Comparison } from '@/clueGame/chapterCompare';
import { textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';
import { clueFace } from '@/clueGame/clueFaces';
import { categoryOf, columnLabel } from '@/clueGame/questionMatch';
import { CategoryMark } from '@/components/animalBoard/CategoryMark';
import { Face } from '@/components/animalBoard/FaceIcon';
import { useUnits } from '@/components/clueGame/useUnits';

type CellState = 'yes' | 'no' | 'none';
type View = 'board' | 'more';

const COLUMN_SLOTS = [0, 1, 2, 3] as const;
const STATES: readonly CellState[] = ['yes', 'no', 'none'];
const CELL_COPY: Record<CellState, string> = {
  yes: 'compare.yes',
  no: 'compare.no',
  none: 'compare.none',
};
const VIEW_COPY: Record<View, string> = {
  board: 'compare.board',
  more: 'compare.more',
};

/** Shared by the table's cells and the legend: three distinct shapes (filled disc, slashed ring, small dot). */
function CellMark({ state }: { state: CellState }) {
  if (state === 'yes') {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-color-1 text-neutral-1" aria-hidden="true">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (state === 'no') {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center text-neutral-7" aria-hidden="true">
        <Ban className="h-5 w-5" strokeWidth={2} />
      </span>
    );
  }
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
      <span className="h-1.5 w-1.5 rounded-full bg-neutral-7" />
    </span>
  );
}

export function ClueGrid({ chapter, compared, nameOf, mystery, level, onOpen }: {
  chapter: Chapter;
  compared: Comparison;
  nameOf: (animal: string) => string;
  /** The first row, marked so. None when studied from the home. */
  mystery?: string;
  /** Of the heading: 2 after a board, 3 inside a review on the home. */
  level: 2 | 3;
  /** `button`: the one pressed; it gets the focus back. */
  onOpen: (column: Column, button: HTMLButtonElement) => void;
}) {
  const headingId = useId();
  const inUnits = useUnits();
  const [view, setView] = useState<View>('board');
  const hasMore = compared.more.length > 0;
  const activeView: View = hasMore ? view : 'board';
  const columns = activeView === 'more' ? compared.more : compared.board;
  const Heading = level === 2 ? 'h2' : 'h3';

  return (
    <section data-clue-grid aria-labelledby={headingId} className="flex flex-col gap-xs">
      <Heading id={headingId} className="m-0 text-m font-heavy">{textOf(chapter, 'compare.title')}</Heading>
      {hasMore && (
        <div role="group" aria-labelledby={headingId} className="grid grid-cols-2 gap-xs">
          {(['board', 'more'] as const).map(option => {
            const pressed = activeView === option;
            return (
              <button
                key={option}
                type="button"
                data-view={option}
                aria-pressed={pressed}
                onClick={() => setView(option)}
                className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-s text-s ${
                  pressed
                    ? 'bg-color-1 font-heavy text-neutral-1'
                    : 'bg-neutral-2 font-regular text-neutral-8 shadow-[inset_0_0_0_1px_var(--control-edge)] hover:bg-neutral-3'
                }`}
              >
                {textOf(chapter, VIEW_COPY[option])}
              </button>
            );
          })}
        </div>
      )}
      <div className="narrow:-mx-xs">
        <table aria-labelledby={headingId} className="ev-grid w-full table-fixed border-separate [border-spacing:2px_3px]">
          <colgroup>
            <col />
            {/* Always four fixed tracks so the names column keeps its width when `more` holds fewer than four. */}
            {COLUMN_SLOTS.map(slot => <col key={slot} className="w-[54px]" />)}
          </colgroup>
          <thead>
            <tr>
              <td className="p-0" />
              {columns.map(column => (
                <th key={column.tag} scope="col" data-tag={column.tag} className="p-0 align-bottom font-regular">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={event => onOpen(column, event.currentTarget)}
                    className="group flex min-h-[44px] w-full cursor-pointer flex-col items-center gap-xxs rounded-xs pb-xxs text-center"
                  >
                    <span
                      className="grid h-7 w-11 shrink-0 place-items-center overflow-hidden rounded-xs bg-neutral-2 text-s font-medium text-neutral-10 shadow-[inset_0_0_0_1px_var(--control-edge)] group-hover:bg-neutral-3 group-active:bg-neutral-4"
                      aria-hidden="true"
                    >
                      <Face face={clueFace(column.tag)} />
                    </span>
                    <span className="min-h-[calc(2*var(--line-xs))] w-full text-xs text-neutral-9 tabular-nums hyphens-auto [overflow-wrap:anywhere]" lang="en">
                      <CategoryMark category={categoryOf(column.tag)} word={false} small className="align-[-1px] text-neutral-7" />
                      {'\u00a0'}
                      {inUnits(columnLabel(column.tag))}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compared.animals.map((animal, row) => {
              const isMystery = mystery !== undefined && animal === mystery;
              return (
                <tr
                  key={animal}
                  data-row={animal}
                  className={isMystery ? 'rounded-xs bg-color-3-transparent outline outline-2 outline-color-3' : undefined}
                >
                  <th
                    scope="row"
                    lang="en"
                    className={`rounded-xs px-xxs py-xxs text-left align-middle text-xs hyphens-auto [overflow-wrap:anywhere] ${
                      isMystery ? 'font-heavy text-neutral-10' : 'font-medium text-neutral-9'
                    }`}
                  >
                    <span className="block">{nameOf(animal)}</span>
                    {isMystery && (
                      <span className="inline-block rounded-xs bg-emphasis-icon px-xxs text-xxs font-heavy text-on-emphasis-icon shadow-[inset_0_0_0_1px_var(--control-edge)]">
                        {textOf(chapter, 'compare.mystery')}
                      </span>
                    )}
                  </th>
                  {columns.map(column => {
                    const state: CellState = column.cells[row]?.is ?? 'none';
                    return (
                      <td
                        key={column.tag}
                        data-cell={state}
                        className={`h-9 rounded-xs py-xxs align-middle ${isMystery ? '' : 'bg-neutral-3'}`}
                      >
                        <span className="flex items-center justify-center">
                          <CellMark state={state} />
                        </span>
                        <span className="sr-only">{textOf(chapter, CELL_COPY[state])}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-xxs">
        <ul data-legend className="m-0 flex list-none flex-wrap items-center gap-x-m gap-y-xxs p-0 text-xs text-neutral-8">
          {STATES.map(state => (
            <li key={state} className="inline-flex items-center gap-xxs">
              <CellMark state={state} />
              <span>{textOf(chapter, CELL_COPY[state])}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 text-xs text-neutral-7">{textOf(chapter, 'compare.tap')}</p>
      </div>
    </section>
  );
}
