// A question's place at the top of its column: its gem as the board draws it, and a short label. Tap it for the whole
// question; hold it (or press H) to highlight its gems on the board. Its gems fly here: until the answer lands a ring
// round the gem fills with them, then the camera's answer stands beside the gem.
import type { CSSProperties, ThHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import type { AnimalRound } from '@/clueGame/animalBoard';
import { clueFace } from '@/clueGame/clueFaces';
import { CATEGORY_LABELS, categoryOf, columnLabel } from '@/clueGame/questionMatch';
import { GEM_COLOR } from '@/game/constants';
import { useUnits } from '@/components/clueGame/useUnits';
import { LARGE } from '@/lib/motion';
import { CategoryMark } from './CategoryMark';
import { FaceIcon } from './FaceIcon';

/** How many of its gems are in, as an arc from the top. 28 px round a 24 px slot, so the head's height never changes. */
function CountRing({ have, size }: { have: number; size: number }) {
  return (
    <svg viewBox="0 0 28 28" data-count={have} className="absolute -inset-[2px] h-7 w-7 -rotate-90 fill-none" aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" className="stroke-control-edge" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="12.5" className="stroke-neutral-10 transition-[stroke-dasharray] motion-reduce:transition-none" strokeWidth="3" pathLength={size} strokeDasharray={`${have} ${size}`} />
    </svg>
  );
}

export function QuestionHead({ order, have, size, landed = 0, answered, review, highlighted, hold, onQuestion, onHighlight }: {
  order: AnimalRound['orders'][number];
  /** Gems shown as in (they trail the rules while some fly), of `size`. */
  have: number;
  size: number;
  /** Gems that have flown in this round: the gem flashes with each. */
  landed?: number;
  /** The camera's answer shows. */
  answered: boolean;
  /** The round-end card is up: a question without an answer never gets one. */
  review: boolean;
  highlighted: boolean;
  /** The long press that highlights it: the grid's own handlers, the same as an answer cell's. */
  hold: ThHTMLAttributes<HTMLTableCellElement>;
  onQuestion?: () => void;
  onHighlight?: () => void;
}) {
  const category = categoryOf(order.tag);
  const stamp = answered ? order.answer : null;
  const ring = !answered && !review;
  const says = stamp ? `The camera says ${stamp === 'yes' ? 'Yes' : 'No'}` : review ? 'Never answered' : `${have} of ${size} gems`;
  const inUnits = useUnits();
  return (
    <th scope="col" data-tag={order.tag} data-have={order.have} data-answer={order.answer ?? ''} data-highlight={highlighted || undefined} {...hold} className="select-none p-0 align-bottom font-regular [-webkit-touch-callout:none]">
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
        aria-label={`${CATEGORY_LABELS[category]}: ${inUnits(order.question)} ${says}${highlighted ? ', highlighted' : ''}`}
        className={`flex w-full flex-col items-center gap-xxs rounded-xs pb-xxs transition-colors short:max-lg:gap-zero short:max-lg:pb-zero ${highlighted ? 'ev-highlight' : 'enabled:hover:bg-neutral-3-transparent enabled:active:bg-neutral-3'}`}
      >
        <span className="flex h-6 items-center gap-xxs">
          <span data-flight-target={review ? undefined : order.tag} className="relative grid h-6 w-6 shrink-0 place-items-center">
            {ring && <CountRing have={have} size={size} />}
            {/* Keyed by the gems that flew in, so it plays again for each (not on a reload). */}
            {ring && landed > 0 && <span key={landed} className="ev-landed absolute inset-px rounded-full" style={{ '--gem': GEM_COLOR[order.gem] } as CSSProperties} aria-hidden="true" />}
            <FaceIcon gem={order.gem} face={clueFace(order.tag)} className={`${ring ? 'h-[19px] w-[19px] text-[10px]' : 'h-6 w-6 text-[13px]'} ${highlighted ? 'ev-glow' : ''}`} />
          </span>
          {stamp && <motion.span data-stamp={stamp} aria-hidden="true" className="block rounded-xs bg-emphasis-icon px-[3px] text-xs font-heavy text-on-emphasis-icon" initial={review ? false : { rotateX: 90, scale: 1.3 }} animate={{ rotateX: 0, scale: 1 }} transition={LARGE}>{stamp === 'yes' ? 'Yes' : 'No'}</motion.span>}
          {review && !stamp && <span data-stamp="none" aria-hidden="true" className="text-xs font-medium text-neutral-7">–</span>}
        </span>
        <span className="line-clamp-2 min-h-[calc(2*var(--line-xs))] text-xs text-neutral-7 short:max-lg:min-h-[calc(2*var(--line-xxs))] short:max-lg:text-xxs lg:min-h-[calc(2*var(--line-s))] lg:text-s" lang="en"><CategoryMark category={category} word={false} small className="mr-xxs align-[-1px]" />{inUnits(columnLabel(order.tag))}</span>
      </button>
    </th>
  );
}
