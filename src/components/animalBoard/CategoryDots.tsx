// The five category dots (plan 2027-01-01-cc-guess-dots): one for each question category, filled from below by the player's right
// guesses (`categoryDots.ts`). Each has a colour of its own, used nowhere else (`--dot-*`, globals.css), and always its
// category's icon, so the colour is never the only sign. They say nothing in print: their words are the picture's label.
import { RIGHT_PER_DOT, dotsText, type Dots } from '@/clueGame/categoryDots';
import { CHARGE_CATEGORIES } from '@/clueGame/questionMatch';
import { CATEGORY_ICON } from './CategoryMark';

const LAYER = 'absolute inset-0 grid place-items-center rounded-full';

/** 20 px each, 24 where its container holds five of those (136 px). */
export function CategoryDots({ dots }: { dots: Dots }) {
  return (
    <div role="img" aria-label={dotsText(dots)} data-category-dots="" className="flex gap-xxs">
      {CHARGE_CATEGORIES.map(category => {
        const Icon = CATEGORY_ICON[category];
        const icon = <Icon className="h-3 w-3 @min-[8.5rem]:h-3.5 @min-[8.5rem]:w-3.5" aria-hidden="true" />;
        // Two whole dots, the empty one and over it the full one, cut off above its level: each part of the icon stands on its own ground.
        return (
          <span key={category} data-category-dot={category} className="relative h-5 w-5 shrink-0 @min-[8.5rem]:h-6 @min-[8.5rem]:w-6">
            <span className={`${LAYER} text-neutral-7 ring-[1.5px] ring-inset ring-control-edge`}>{icon}</span>
            <span data-fill="" className={`${LAYER} text-neutral-1`} style={{ backgroundColor: `var(--dot-${category})`, clipPath: `inset(${100 * (1 - dots.level[category] / RIGHT_PER_DOT)}% 0 0 0)` }}>{icon}</span>
          </span>
        );
      })}
    </div>
  );
}
