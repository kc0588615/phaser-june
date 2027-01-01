// Guessing several answers at once (plan 2027-01-01-cc-guess-dots): drag over hidden cells to select them, lift, then Yes, No or Clear
// sets them all. The grid knows only what this returns, so another way to drag (paint, a pen picked first) is another hook in its place.
// A tap, a cell's hold and a name's slide stay the grid's: a drag starts only once a pointer has moved START_PX and left its cell.
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from 'react';

type Guess = 'yes' | 'no' | null;
/** The lit cells in the order they were come onto, by `${id}:${tag}`: a key, so the light stays with its cell when rows move. */
type Trail = readonly string[];
interface Press { pointer: number; key: string; startX: number; startY: number; x: number; y: number; dragging: boolean }

/** Up to here it may still be a tap or a hold. */
const START_PX = 10;
/** Between two points the line is looked at this often, so a fast swipe skips no cell. */
const SAMPLE_PX = 8;
const NONE: Trail = [];
const BUTTONS: ReadonlyArray<[string, Guess]> = [['Yes', 'yes'], ['No', 'no'], ['Clear', null]];

/** Coming onto a cell adds it; coming back onto the one before the last takes the last one out. */
const visit = (trail: Trail, key: string): Trail => (key === trail.at(-1) ? trail : key === trail.at(-2) ? trail.slice(0, -1) : [...trail, key]);

/** The hidden answer cell an element is in, by its key. */
function keyOf(element: Element | null): string | null {
  const cell = element?.closest<HTMLElement>('td[data-hidden]');
  const row = cell?.closest<HTMLElement>('tr[data-suspect]');
  return cell && row ? `${row.dataset.suspect}:${cell.dataset.tag}` : null;
}
const keyAt = (x: number, y: number) => keyOf(document.elementFromPoint(x, y));

/** The cells on the straight line between two points, `from` itself left out. */
function keysBetween(from: { x: number; y: number }, to: { x: number; y: number }): string[] {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / SAMPLE_PX);
  return Array.from({ length: steps }, (_, i) => (i + 1) / steps).flatMap(t => keyAt(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t) ?? []);
}
/** Where the pointer has been since the last event. The browser sends one event a frame: without the points it merged into it, a quick turn would cut the corner. */
function pointsOf({ nativeEvent, clientX, clientY }: ReactPointerEvent): Array<{ x: number; y: number }> {
  const merged = nativeEvent.getCoalescedEvents?.() ?? []; // none in an older Safari
  return merged.length > 0 ? merged.map(event => ({ x: event.clientX, y: event.clientY })) : [{ x: clientX, y: clientY }];
}

export function useCellSelection({ body, canGuess, onGuess }: {
  /** The grid's `<tbody>`, which stays mounted all round; a scouted cell doesn't. */
  body: RefObject<HTMLElement | null>;
  /** Whether a cell (`${id}:${tag}`) takes a guess now. */
  canGuess: (key: string) => boolean;
  onGuess?: (keys: readonly string[], value: Guess) => void;
}): {
  lit: ReadonlySet<string>;
  /** For `body`. */
  handlers: { onPointerDown: (event: ReactPointerEvent) => void; onPointerMove: (event: ReactPointerEvent) => void; onPointerUp: (event: ReactPointerEvent) => void; onPointerCancel: (event: ReactPointerEvent) => void; onClickCapture: (event: MouseEvent) => void };
  /** This press is something else's, a hold's: no drag starts from it, and its click isn't swallowed here. */
  forget: () => void;
  /** Yes, No and Clear, over the questions: outside the table, so they cover no cell and move nothing. */
  overlay: ReactNode;
} {
  const [trail, setTrail] = useState(NONE);
  const [dragging, setDragging] = useState(false);
  const press = useRef<Press | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  // The click that ends a drag, or the tap that only ends a selection, changes no guess.
  const skipClick = useRef(false);
  const lit = new Set(trail.filter(canGuess));
  const isOpen = lit.size > 0;

  // A press anywhere but on the buttons ends the selection, and on a cell does only that. In the capture phase, so that it comes before the cell's own.
  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!event.isPrimary) { // a second finger: two that come down together zoom, one that joins a drag does nothing
        if (!press.current?.dragging) press.current = null;
        return;
      }
      if (bar.current?.contains(target)) return;
      skipClick.current = isOpen && keyOf(target) !== null;
      setTrail(NONE);
    };
    window.addEventListener('pointerdown', onPress, true);
    return () => window.removeEventListener('pointerdown', onPress, true);
  }, [isOpen]);

  // A drag's moves are cancelled, or Chrome takes a fast one for a fling and for some 300 ms swallows the next tap, the one on Yes, No
  // or Clear. Not by React, whose touchmove listeners are passive and can't.
  useEffect(() => {
    const grid = body.current;
    const onTouchMove = (event: TouchEvent) => { if (press.current?.dragging && event.cancelable) event.preventDefault(); };
    grid?.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => grid?.removeEventListener('touchmove', onTouchMove);
  }, [body]);

  const onPointerDown = ({ isPrimary, button, pointerId, target, clientX, clientY }: ReactPointerEvent) => {
    if (!isPrimary) return;
    const key = button === 0 ? keyOf(target as Element) : null;
    press.current = key !== null && canGuess(key) ? { pointer: pointerId, key, startX: clientX, startY: clientY, x: clientX, y: clientY, dragging: false } : null;
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    const { pointerId, buttons, clientX, clientY, currentTarget } = event;
    const now = press.current;
    if (!now || now.pointer !== pointerId) return;
    if (buttons === 0) { press.current = null; return; } // a mouse let go outside the grid before it was a drag
    const path = [{ x: now.x, y: now.y }, ...pointsOf(event)];
    Object.assign(now, path.at(-1));
    if (!now.dragging) {
      if (Math.hypot(clientX - now.startX, clientY - now.startY) <= START_PX || keyAt(clientX, clientY) === now.key) return;
      now.dragging = true;
      skipClick.current = true;
      currentTarget.setPointerCapture(pointerId);
      setDragging(true);
      setTrail([now.key]);
    }
    const crossed = path.slice(1).flatMap((to, i) => keysBetween(path[i], to)).filter(canGuess);
    if (crossed.length > 0) setTrail(before => crossed.reduce(visit, before));
  };
  const lift = ({ pointerId }: ReactPointerEvent) => {
    if (press.current?.pointer !== pointerId) return false;
    const { dragging: dragged } = press.current;
    press.current = null;
    setDragging(false);
    return dragged;
  };
  // The browser took the pointer away (a zoom, the phone's Back swipe).
  const onPointerCancel = (event: ReactPointerEvent) => { if (lift(event)) setTrail(NONE); };
  // Only a pointer's click (`detail`): after a drag that made none, a key press still works.
  const onClickCapture = (event: MouseEvent) => {
    if (!skipClick.current || event.detail === 0) return;
    skipClick.current = false;
    event.stopPropagation();
  };
  const forget = () => { press.current = null; skipClick.current = false; };
  const set = (value: Guess) => { onGuess?.([...lit], value); setTrail(NONE); };

  const overlay = isOpen && !dragging && (
    <div ref={bar} data-selection-bar="" role="group" aria-label={`${lit.size} ${lit.size === 1 ? 'answer' : 'answers'} selected`} className="absolute right-0 bottom-full z-20 flex gap-xxs rounded-full bg-neutral-1 shadow-m">
      {BUTTONS.map(([text, value]) => (
        <button key={text} type="button" tabIndex={-1} onClick={() => set(value)} className="btn btn-ghost h-11 min-w-14 px-m shadow-[inset_0_0_0_1px_var(--control-edge)] -outline-offset-2">{text}</button>
      ))}
    </div>
  );
  return { lit, handlers: { onPointerDown, onPointerMove, onPointerUp: event => { lift(event); }, onPointerCancel, onClickCapture }, forget, overlay };
}
