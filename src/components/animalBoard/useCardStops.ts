// Where the mid-round card stands on a phone (plan 2026-12-30-cc-animal-page, item 10): over the whole screen, or from the
// board's top with the grid above it. One number, `y`, is the card's top edge; its height and place follow from it.
// Beside the grid (wide screens) the card has one place, the board's top.
import { useLayoutEffect, useRef } from 'react';
import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { LARGE } from '@/lib/motion';

export type CardStop = 'full' | 'half';

/** `half`: the board's top edge, px from the viewport's. Returns the card's style. */
export function useCardStops({ stop, half, beside }: { stop: CardStop; half: number; beside: boolean }) {
  const target = stop === 'full' && !beside ? 0 : half;
  const y = useMotionValue(target);
  const reduce = useReducedMotion();
  const last = useRef(stop);
  // A new stop slides there; a new size or layout stands there at once.
  useLayoutEffect(() => {
    const moved = last.current !== stop;
    last.current = stop;
    if (!moved || beside || reduce) { y.jump(target); return; }
    const slide = animate(y, target, LARGE);
    return () => slide.stop();
  }, [y, stop, target, beside, reduce]);
  // Down to `half` the card grows shorter, so its buttons stay in view; below it, it slides out whole.
  const height = useTransform(y, top => `calc(100dvh - ${Math.min(top, half)}px)`);
  const below = useTransform(y, top => Math.max(0, top - half));
  // Only at the top of the screen is there a camera to clear, and no corner to round.
  const paddingTop = useTransform(y, top => `max(0px, env(safe-area-inset-top) - ${top}px)`);
  const radius = useTransform(y, top => (beside ? 'var(--radius-m)' : `min(var(--radius-m), ${top}px)`));
  return { height, y: below, paddingTop, borderTopLeftRadius: radius, borderTopRightRadius: radius };
}
