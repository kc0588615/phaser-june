// A question's place at the top of its column: its gem as the board draws it, and a short label. Tap it for the whole
// question; hold it (or press H) to highlight its gems on the board.
import type { ThHTMLAttributes } from 'react';
import type { AnimalRound } from '@/clueGame/animalBoard';
import { clueFace } from '@/clueGame/clueFaces';
import { CATEGORY_LABELS, categoryOf, columnLabel } from '@/clueGame/questionMatch';
import { CategoryMark } from './CategoryMark';
import { FaceIcon } from './FaceIcon';

export function QuestionHead({ order, highlighted, hold, onQuestion, onHighlight }: {
  order: AnimalRound['orders'][number];
  highlighted: boolean;
  /** The long press that highlights it: the grid's own handlers, the same as an answer cell's. */
  hold: ThHTMLAttributes<HTMLTableCellElement>;
  onQuestion?: () => void;
  onHighlight?: () => void;
}) {
  const category = categoryOf(order.tag);
  return (
    <th scope="col" data-tag={order.tag} data-highlight={highlighted || undefined} {...hold} className="select-none p-0 align-bottom font-regular [-webkit-touch-callout:none]">
      <button
        type="button"
        disabled={!onQuestion}
        onClick={onQuestion}
        onKeyDown={event => {
          if ((event.key === 'h' || event.key === 'H') && onHighlight && !event.metaKey && !event.ctrlKey && !event.altKey) {
            event.preventDefault();
            onHighlight();
          }
        }}
        aria-label={`${CATEGORY_LABELS[category]}: ${order.question}${highlighted ? ', highlighted' : ''}`}
        className={`flex w-full flex-col items-center gap-xxs rounded-xs pb-xxs transition-colors short:max-lg:gap-zero short:max-lg:pb-zero ${highlighted ? 'ev-highlight' : 'enabled:hover:bg-neutral-3-transparent enabled:active:bg-neutral-3'}`}
      >
        <FaceIcon gem={order.gem} face={clueFace(order.tag)} className={`h-6 w-6 text-[13px] ${highlighted ? 'ev-glow' : ''}`} />
        <span className="line-clamp-2 min-h-[calc(2*var(--line-xs))] text-xs text-neutral-7 short:max-lg:min-h-[calc(2*var(--line-xxs))] short:max-lg:text-xxs lg:min-h-[calc(2*var(--line-s))] lg:text-s" lang="en"><CategoryMark category={category} word={false} small className="mr-xxs align-[-1px]" />{columnLabel(order.tag)}</span>
      </button>
    </th>
  );
}
