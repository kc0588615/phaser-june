// Where a card stands on a phone (plan 2026-12-30-cc-animal-page, item 10): high, over the whole screen (the round-end card
// leaves the mystery's row in sight), or from the board's top with the grid above it. One number, `y`, is the card's top edge;
// its height and place follow from it.
// Beside the grid (wide screens) the card has one place, the board's top.
// It also owns the finger on the card: what a touch does is chosen once, as it starts to move, and holds until it lifts.
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { animate, useIsPresent, useMotionValue, useReducedMotion, useTransform, type MotionValue, type PanInfo } from 'motion/react';
import { LARGE } from '@/lib/motion';

export type CardStop = 'full' | 'half';

/** What a touch started on: the handle, title and numbers; the photo row; the rest of the text; the buttons at the foot. */
type Zone = 'head' | 'photo' | 'body' | 'foot';
/** What it does: moves the card, changes the animal, or neither (the browser scrolls, or nothing happens). */
type Kind = 'card' | 'animal' | 'none';

interface Gesture {
  zone: Zone;
  /** A mouse or a pen: neither is sure to send touch events. */
  isMouse: boolean;
  /** Where it began, and the card's stop then. */
  x: number; y: number; from: CardStop;
  /** null until it has moved `CHOOSE_PX`. */
  kind: Kind | null;
  /** Its first `CHOOSE_PX`, which moved nothing, and the card's top edge then: things follow it from there, without a jump. */
  dx: number; dy: number; top: number;
  /** Where it was, and when (event time, ms), a move at a time. */
  moves: Move[];
}
interface Move { x: number; y: number; at: number }

/** Travel (px) at which a touch's kind is chosen. */
const CHOOSE_PX = 8;
/** Vertical speed (px/s) that makes it a flick, and how long (ms) a finger may rest before it lifts and still flick. */
const FLICK = 500, REST_MS = 100;
/** A sideways swipe that counts: px on the title row; on the photo or the text a quarter of the photo row's width, or this
 *  fast (px/s) and this far. */
const SWIPE = 40, PAGE_FLICK = 400, PAGE_FLICK_PX = 20;
/** How much of a sideways drag the photo and the text follow. */
const FOLLOW = 0.5;

/** `atTop`: the text has nothing above to scroll to. A mouse leaves the text alone, to select in. */
function kindOf({ zone, isMouse, dx, dy, atTop }: { zone: Zone; isMouse: boolean; dx: number; dy: number; atTop: boolean }): Kind {
  if (zone === 'foot' || (zone === 'body' && isMouse)) return 'none';
  if (Math.abs(dx) > Math.abs(dy)) return 'animal';
  return zone === 'head' || (dy > 0 && atTop) ? 'card' : 'none';
}

/** A flick goes one stop on from where the gesture began, however far it went; anything slower to the nearest. `half` 0: no
 *  lower stop; `closed` null: it can't be dragged away. */
function stopAfter({ from, y, velocity, high, half, closed }: { from: CardStop; y: number; velocity: number; high: number; half: number; closed: number | null }): CardStop | 'closed' {
  const stops: { stop: CardStop | 'closed'; top: number }[] = [{ stop: 'full', top: high }];
  if (half > 0) stops.push({ stop: 'half', top: half });
  if (closed !== null) stops.push({ stop: 'closed', top: closed });
  if (Math.abs(velocity) > FLICK) {
    const next = stops.findIndex(({ stop }) => stop === from) + Math.sign(velocity);
    return stops[Math.min(Math.max(next, 0), stops.length - 1)].stop;
  }
  return stops.reduce((near, at) => (Math.abs(at.top - y) < Math.abs(near.top - y) ? at : near)).stop;
}

/** Its speed (px/s) as it lifts at `lift`, over its last `REST_MS`: none if it rested. `motion`'s own dates the start by the
 *  last frame drawn, which can be long ago, and keeps the old speed of a finger that has stopped. */
function speedAt(lift: number, moves: Move[]) {
  const recent = moves.filter(({ at }) => lift - at < REST_MS);
  const [first] = recent, last = recent[recent.length - 1];
  const seconds = first ? (last.at - first.at) / 1000 : 0;
  return seconds > 0 ? { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds } : { x: 0, y: 0 };
}

/** The stops' top edges, px from the viewport's: `high` (at 'full'), and `half`, 0 where there is no lower stop. `card`: an
 *  element around the card. Returns the card's style and gestures, `x` for the photo and the text, and refs for the parts a
 *  touch can start on. */
export function useCardStops({ card, stop, high = 0, half, beside, onStop, onClose, onStep }: {
  card: RefObject<HTMLElement>;
  stop: CardStop; high?: number; half: number; beside: boolean;
  onStop: (stop: CardStop) => void;
  /** Without it the card can't be dragged away. */
  onClose?: () => void;
  /** The next animal, or the one before; without it a sideways swipe does nothing. */
  onStep?: (by: 1 | -1) => void;
}) {
  const target = stop === 'full' && !beside ? high : half;
  const y = useMotionValue(target);
  const x = useMotionValue(0);
  // Down to `half` the card grows shorter, so its buttons stay in view; below it, it slides out whole.
  const height = useTransform(y, top => `calc(100dvh - ${Math.min(top, half)}px)`);
  const below = useTransform(y, top => Math.max(0, top - half));
  // Only at the top of the screen is there a camera to clear, and no corner to round.
  const paddingTop = useTransform(y, top => `max(0px, env(safe-area-inset-top) - ${top}px)`);
  const radius = useTransform(y, top => (beside ? 'var(--radius-m)' : `min(var(--radius-m), ${top}px)`));
  const place = { height, y: below, paddingTop, borderTopLeftRadius: radius, borderTopRightRadius: radius };
  const reduce = useReducedMotion();
  const isPresent = useIsPresent();
  const last = useRef({ stop, high, half });
  // A new stop slides there; a new size or layout stands there at once. One dragged away leaves from where it was let go,
  // and stands at its stop again if it is opened before it has left.
  // This effect stays below the values above: they listen to `y` anew after each render, and a jump before that is lost.
  useLayoutEffect(() => {
    if (!isPresent) return;
    const moved = last.current.stop !== stop && last.current.high === high && last.current.half === half;
    last.current = { stop, high, half };
    if (!moved || beside || reduce) { y.jump(target); return; }
    const slide = animate(y, target, LARGE);
    return () => slide.stop();
  }, [y, stop, high, half, target, beside, reduce, isPresent]);

  const body = useRef<HTMLDivElement>(null);
  const photoRow = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const zoneOf = (at: Node): Zone => (photoRow.current?.contains(at) ? 'photo' : body.current?.contains(at) ? 'body' : foot.current?.contains(at) ? 'foot' : 'head');
  const settle = (value: MotionValue<number>, to: number) => { if (reduce) value.jump(to); else animate(value, to, LARGE); };
  /** What it does if it's chosen now. */
  const kindNow = ({ zone, isMouse }: Gesture, dx: number, dy: number) => {
    const kind = kindOf({ zone, isMouse, dx, dy, atTop: !isMouse && (body.current?.scrollTop ?? 0) <= 0 });
    return (kind === 'card' && beside) || (kind === 'animal' && !onStep) ? 'none' : kind;
  };
  const choose = (at: Gesture, dx: number, dy: number) => {
    if (at.kind || Math.hypot(dx, dy) < CHOOSE_PX) return;
    const kind = kindNow(at, dx, dy), share = CHOOSE_PX / Math.hypot(dx, dy);
    // The finger takes over what it moves, also if that still slides; anything else slides on.
    if (kind === 'card') y.stop();
    if (kind === 'animal') x.stop();
    Object.assign(at, { kind, dx: dx * share, dy: dy * share, top: y.get() });
  };
  // A finger's kind is chosen here: only a touchmove can still tell the browser not to scroll, and a pan comes a frame late.
  const onTouchMove = (event: TouchEvent) => {
    const at = gesture.current;
    if (!at) return;
    const dx = event.touches[0].clientX - at.x, dy = event.touches[0].clientY - at.y;
    if (!at.kind && (!event.cancelable || event.touches.length > 1)) at.kind = 'none'; // it scrolls or zooms already
    choose(at, dx, dy);
    const isOurs = at.kind ? at.kind !== 'none' : kindNow(at, dx, dy) === 'card';
    if (isOurs && event.cancelable) event.preventDefault();
  };
  const touchMove = useRef(onTouchMove);
  useLayoutEffect(() => { touchMove.current = onTouchMove; });
  useEffect(() => {
    const element = card.current;
    const listener = (event: TouchEvent) => touchMove.current(event);
    element?.addEventListener('touchmove', listener, { passive: false });
    return () => element?.removeEventListener('touchmove', listener);
  }, [card]);

  const gestures = {
    onPointerDownCapture: (event: React.PointerEvent) => {
      if (!event.isPrimary) return;
      gesture.current = { zone: zoneOf(event.target as Node), isMouse: event.pointerType !== 'touch', x: event.clientX, y: event.clientY, from: stop, kind: null, dx: 0, dy: 0, top: 0, moves: [{ x: event.clientX, y: event.clientY, at: event.timeStamp }] };
    },
    onPan: (event: PointerEvent, { offset }: PanInfo) => {
      const at = gesture.current;
      if (!at) return;
      at.moves.push({ x: event.clientX, y: event.clientY, at: event.timeStamp });
      if (at.isMouse) choose(at, offset.x, offset.y);
      if (at.kind === 'card') y.set(Math.min(Math.max(at.top + offset.y - at.dy, high), onClose ? window.innerHeight : half));
      if (at.kind === 'animal' && at.zone !== 'head') x.set((offset.x - at.dx) * FOLLOW);
    },
    onPanEnd: (event: PointerEvent, { offset }: PanInfo) => {
      const at = gesture.current;
      gesture.current = null;
      if (!at) return;
      const speed = speedAt(event.timeStamp, at.moves);
      const isCancelled = event.type === 'pointercancel';
      if (at.kind === 'card') {
        const next = isCancelled ? at.from : stopAfter({ from: at.from, y: y.get(), velocity: speed.y, high, half, closed: onClose ? window.innerHeight : null });
        if (next === 'closed') onClose?.();
        else if (next === stop) settle(y, target);
        else onStop(next);
      } else if (at.kind === 'animal') {
        const far = Math.abs(offset.x);
        const isSwipe = at.zone === 'head' ? far > SWIPE
          : far > (photoRow.current?.offsetWidth ?? 0) / 4 || (Math.abs(speed.x) > PAGE_FLICK && far > PAGE_FLICK_PX);
        settle(x, 0);
        if (isSwipe && !isCancelled) onStep?.(offset.x < 0 ? 1 : -1);
      }
    },
    // The click that ends a mouse's drag comes before its onPanEnd. A keyboard's click (detail 0) passes.
    onClickCapture: (event: React.MouseEvent) => {
      if (event.detail > 0 && gesture.current?.kind && gesture.current.kind !== 'none') { event.preventDefault(); event.stopPropagation(); }
    },
  };

  return { place, gestures, x, body, photoRow, foot };
}
