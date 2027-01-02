// The five category dots (plan 2027-01-01-cc-guess-dots): one for each question category, filled from below by the player's right
// guesses (`categoryDots.ts`). Each has a colour of its own, used nowhere else (`--dot-*`, globals.css), and always its
// category's icon, so the colour is never the only sign. In the grid's corner they say nothing in print; their words are
// the picture's label everywhere.
import { useLayoutEffect, useRef } from 'react';
import { dotsText, type Dots, type Gain } from '@/clueGame/categoryDots';
import { CATEGORY_LABELS, CHARGE_CATEGORIES } from '@/clueGame/questionMatch';
import { CATEGORY_ICON } from './CategoryMark';
import { clipTo, playDots } from './playDots';

const LAYER = 'absolute inset-0 grid place-items-center rounded-full';

/** 20 px each, 24 where its container holds five of those (136 px). */
export function CategoryDots({ dots, moment = null, filled, words = false }: {
  dots: Dots;
  /** What this tab's last move filled: it plays once. */
  moment?: Gain | null;
  /** The steps a round filled, printed under each dot it filled: "+2". */
  filled?: Gain['filled'];
  /** Print each category's word under its dot, across the whole width. */
  words?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  // One that was there before the dots has been seen.
  const last = useRef(moment);
  // Before the new level is painted.
  useLayoutEffect(() => {
    if (!root.current || last.current === moment) return;
    last.current = moment;
    playDots(root.current, dots, moment);
  }, [dots, moment]);
  return (
    <div ref={root} role="img" aria-label={dotsText(dots, filled)} data-category-dots="" className={words ? 'grid grid-cols-5' : 'flex gap-xxs'}>
      {CHARGE_CATEGORIES.map(category => {
        const Icon = CATEGORY_ICON[category];
        const icon = <Icon className="h-3 w-3 @min-[8.5rem]:h-3.5 @min-[8.5rem]:w-3.5" aria-hidden="true" />;
        const under = words ? CATEGORY_LABELS[category] : filled?.[category] ? `+${filled[category]}` : null;
        // Two whole dots, the empty one and over it the full one, cut off above its level: each part of the icon stands on its own ground.
        return (
          <span key={category} className="flex flex-col items-center gap-xxs">
            <span data-category-dot={category} className="relative h-5 w-5 shrink-0 rounded-full @min-[8.5rem]:h-6 @min-[8.5rem]:w-6">
              <span className={`${LAYER} text-neutral-7 ring-[1.5px] ring-inset ring-control-edge`}>{icon}</span>
              <span data-fill="" className={`${LAYER} text-neutral-1`} style={{ backgroundColor: `var(--dot-${category})`, clipPath: clipTo(dots.level[category]) }}>{icon}</span>
            </span>
            {under && <span className="text-center text-xs font-medium text-neutral-10">{under}</span>}
          </span>
        );
      })}
    </div>
  );
}
