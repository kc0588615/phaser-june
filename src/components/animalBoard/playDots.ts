// What the category dots do as a move fills them (plan 2027-01-01-cc-guess-dots, Design 8): a step rises with a small pop, a full dot
// pops more and sends out a ring, and a full set stands full for a moment, with a wave across it, before the dots start
// again. Over what is drawn already, and with the browser's own animations: one started by a class would play again
// each time the dots come back in sight, as when a phone is turned.
import { RIGHT_PER_DOT, type Dots, type Gain } from '@/clueGame/categoryDots';
import type { ChargeCategory } from '@/clueGame/questionMatch';
import { reducedMotion } from '@/game/motion';

const RISE_MS = 600, FULL_MS = 900, WAVE_MS = 500, WAVE_STEP_MS = 120;
/** A full set stands for the first 80%, then falls to the new count. */
const SET_MS = 3000, SET_STANDS = 0.8;

/** Cuts a full dot down to its level. */
export const clipTo = (level: number): string => `inset(${100 * (1 - level / RIGHT_PER_DOT)}% 0 0 0)`;

const pop = (size: number): Keyframe[] => [{ transform: 'scale(1)' }, { transform: `scale(${size})`, offset: 0.35 }, { transform: 'scale(1)' }];
const ring = (category: string): Keyframe[] => [{ boxShadow: `0 0 0 0 var(--dot-${category})` }, { boxShadow: '0 0 0 8px transparent' }];

/** Plays what `moment` filled on the dots inside `root`, which stand at `level`. Without one, or once it filled more, what still plays stops. With reduced motion only a full set shows: it stands still, then is gone. */
export function playDots(root: HTMLElement, { level }: Dots, moment: Gain | null): void {
  if (moment && Object.values(moment.filled).every(steps => steps === 0)) return;
  for (const running of root.getAnimations({ subtree: true })) running.cancel();
  if (!moment) return;
  const still = reducedMotion();
  root.querySelectorAll<HTMLElement>('[data-category-dot]').forEach((dot, i) => {
    const category = dot.dataset.categoryDot as ChargeCategory, fill = dot.querySelector('[data-fill]')!;
    const to = level[category], from = Math.max(0, to - moment.filled[category]);
    if (moment.fullSet !== null) {
      const full = clipTo(RIGHT_PER_DOT);
      fill.animate([{ clipPath: full }, { clipPath: full, offset: SET_STANDS }, { clipPath: clipTo(to) }], { duration: SET_MS, easing: still ? 'step-end' : 'linear' });
      if (!still) dot.animate(pop(1.25), { duration: WAVE_MS, delay: i * WAVE_STEP_MS, easing: 'ease-out' });
    } else if (from < to && !still) {
      const isFull = to === RIGHT_PER_DOT;
      fill.animate([{ clipPath: clipTo(from) }, { clipPath: clipTo(to) }], { duration: RISE_MS, easing: 'ease-out' });
      dot.animate(pop(isFull ? 1.35 : 1.15), { duration: isFull ? FULL_MS : RISE_MS, easing: 'ease-out' });
      if (isFull) dot.animate(ring(category), { duration: FULL_MS, easing: 'ease-out' });
    }
  });
}
