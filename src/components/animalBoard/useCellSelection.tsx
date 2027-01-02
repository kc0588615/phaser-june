// Guessing several answers at once (plan 2027-01-01-cc-guess-dots): drag over hidden cells to select them, lift, then Yes, No or Clear
// sets them all. The grid knows only what this returns, so another way to drag (paint, a pen picked first) is another hook in its place.
// A tap, a cell's hold and a name's slide stay the grid's: a drag starts only once a pointer has moved START_PX and left its cell.
// By keyboard, on an answer cell: Shift with an arrow key selects, Y, N and Delete set the selection (or that cell alone).
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type TouchEvent as ReactTouchEvent, type RefObject } from 'react';

type Guess = 'yes' | 'no' | null;
/** The lit cells in the order they were come onto, by `${id}:${tag}`: a key, so the light stays with its cell when rows move. */
type Trail = readonly string[];
interface Press { pointer: number; key: string; startX: number; startY: number; x: number; y: number; dragging: boolean }

/** Up to here it may still be a tap or a hold. */
const START_PX = 10;
/** Between two points the line is looked at this often, so a fast swipe skips no cell. */
const SAMPLE_PX = 8;
const NONE: Trail = [];
/** Each button with its key. */
const BUTTONS: ReadonlyArray<[string, Guess, string]> = [['Yes', 'yes', 'Y'], ['No', 'no', 'N'], ['Clear', null, 'Delete']];
const GUESS_KEYS: Readonly<Record<string, Guess>> = { y: 'yes', n: 'no', delete: null, backspace: null };
/** Rows and columns a key goes. */
const ARROWS: Readonly<Record<string, readonly [number, number]>> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
const SILENT = { times: 0, text: '' };

/** Coming onto a cell adds it; coming back onto the one before the last takes the last one out. */
const visit = (trail: Trail, key: string): Trail => (key === trail.at(-1) ? trail : key === trail.at(-2) ? trail.slice(0, -1) : [...trail, key]);

/** The hidden answer cell an element is in, by its key. */
function keyOf(element: Element | null): string | null {
  const cell = element?.closest<HTMLElement>('td[data-hidden]');
  const row = cell?.closest<HTMLElement>('tr[data-suspect]');
  return cell && row ? `${row.dataset.suspect}:${cell.dataset.tag}` : null;
}
/** `byTouch`: without the focus ring, which the browser would show for a finger too once a key has been used. */
function focusCell(body: HTMLElement | null, key: string | undefined, byTouch = false) {
  const cells = [...(body?.querySelectorAll<HTMLElement>('td[data-hidden]') ?? [])];
  cells.find(cell => keyOf(cell) === key)?.querySelector('button')?.focus({ preventScroll: true, ...(byTouch && { focusVisible: false }) });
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

export function useCellSelection({ body, rows, tags, covered, canGuess, onGuess }: {
  /** The grid's `<tbody>`, which stays mounted all round; a scouted cell doesn't. */
  body: RefObject<HTMLElement | null>;
  /** The animals and the questions as drawn, for the arrow keys. */
  rows: readonly number[];
  tags: readonly string[];
  /** A sheet is over the page: nothing is or stays selected. */
  covered: boolean;
  /** Whether a cell (`${id}:${tag}`) takes a guess now. */
  canGuess: (key: string) => boolean;
  onGuess?: (keys: readonly string[], value: Guess) => void;
}): {
  lit: ReadonlySet<string>;
  /** For `body`. */
  handlers: { onPointerDown: (event: ReactPointerEvent) => void; onPointerMove: (event: ReactPointerEvent) => void; onPointerUp: (event: ReactPointerEvent) => void; onPointerCancel: (event: ReactPointerEvent) => void; onClickCapture: (event: MouseEvent) => void; onKeyDown: (event: ReactKeyboardEvent) => void };
  /** This press is something else's, a hold's: no drag starts from it, and its click isn't swallowed here. */
  forget: () => void;
  /** Yes, No and Clear, over the questions: outside the table, so they cover no cell and move nothing. And what is said aloud. */
  overlay: ReactNode;
} {
  const [trail, setTrail] = useState(NONE);
  const [dragging, setDragging] = useState(false);
  const press = useRef<Press | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  // The click that ends a drag, or the tap that only ends a selection, changes no guess.
  const skipClick = useRef(false);
  /** What had the focus when a drag began, on the selection or not: rows that re-order give it back, which ends nothing. By keyboard the focus is on the selection itself. */
  const origin = useRef<Element | null>(null);
  /** What the last guesses did, for the live line; `times` makes the same words new again. */
  const [done, setDone] = useState(SILENT);
  const takesGuess = (key: string) => !covered && canGuess(key);
  const live = trail.filter(takesGuess);
  const lit = new Set(live);
  const isOpen = lit.size > 0;
  const drop = useCallback(() => {
    press.current = null;
    setDragging(false);
    setTrail(NONE);
    setDone(last => (last.text === '' ? last : { ...last, text: '' }));
  }, []);

  // A sheet opened, or a move took the last of its cells: dropped, not only dark, or it would light up again.
  const isLost = covered || (trail.length > 0 && !isOpen);
  useEffect(() => { if (isLost) drop(); }, [isLost, drop]);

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
      drop();
    };
    window.addEventListener('pointerdown', onPress, true);
    return () => window.removeEventListener('pointerdown', onPress, true);
  }, [isOpen, drop]);

  // So does Escape, which then does nothing else (a field guide under the grid stays open), and the focus landing off the selection.
  // Not the focus leaving: a row that re-orders is put in the page again, which takes the focus from it for a moment.
  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      drop();
    };
    const onFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof Element) || target === origin.current || target.closest('td[data-selected]') || bar.current?.contains(target)) return;
      drop();
    };
    window.addEventListener('keydown', onEscape, true);
    document.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('keydown', onEscape, true);
      document.removeEventListener('focusin', onFocus);
    };
  }, [isOpen, drop]);

  // A drag's moves are cancelled, or Chrome takes a fast one for a fling and for some 300 ms swallows the next tap's click. When the page
  // is slow to answer it may still, so Yes, No and Clear go by the finger's lift (below). Not by React, whose touchmove listeners are passive and can't.
  useEffect(() => {
    const grid = body.current;
    const onTouchMove = (event: TouchEvent) => { if (press.current?.dragging && event.cancelable) event.preventDefault(); };
    grid?.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => grid?.removeEventListener('touchmove', onTouchMove);
  }, [body]);

  const onPointerDown = ({ isPrimary, button, pointerId, target, clientX, clientY }: ReactPointerEvent) => {
    if (!isPrimary) return;
    const key = button === 0 ? keyOf(target as Element) : null;
    press.current = key !== null && takesGuess(key) ? { pointer: pointerId, key, startX: clientX, startY: clientY, x: clientX, y: clientY, dragging: false } : null;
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
      origin.current = document.activeElement;
      setDragging(true);
      setTrail([now.key]);
    }
    const crossed = path.slice(1).flatMap((to, i) => keysBetween(path[i], to)).filter(takesGuess);
    if (crossed.length > 0) setTrail(before => crossed.reduce(visit, before));
  };
  const isDraggedBy = ({ pointerId }: ReactPointerEvent) => press.current?.pointer === pointerId && press.current.dragging;
  const endPress = ({ pointerId }: ReactPointerEvent) => {
    if (press.current?.pointer !== pointerId) return;
    press.current = null;
    setDragging(false);
  };
  // The browser took the pointer away (a zoom, the phone's Back swipe).
  const onPointerCancel = (event: ReactPointerEvent) => {
    if (isDraggedBy(event)) setTrail(NONE);
    endPress(event);
  };
  const onClickCapture = (event: MouseEvent) => {
    const isOnCell = keyOf(event.target as Element) !== null;
    if (event.detail === 0) { // Enter, Space or a screen reader: as a tap, on a cell it only ends the selection
      if (!isOpen) return;
      drop();
      if (isOnCell) event.stopPropagation();
      return;
    }
    if (!skipClick.current) return;
    skipClick.current = false;
    event.stopPropagation();
  };
  const forget = () => { press.current = null; skipClick.current = false; };
  const set = (keys: readonly string[], value: Guess) => {
    if (keys.length === 0) return;
    onGuess?.(keys, value);
    drop();
    setDone(({ times }) => ({ times: times + 1, text: `${keys.length} ${value ? `set to ${value}` : 'cleared'}` }));
  };
  const choose = (value: Guess, byTouch = false) => { focusCell(body.current, live.at(-1), byTouch); set([...lit], value); };
  /** A finger lifted on the button it came down on. No click may follow: it would land on what the buttons hid. */
  const onLift = (event: ReactTouchEvent<HTMLButtonElement>, value: Guess) => {
    event.preventDefault();
    const { clientX, clientY } = event.changedTouches[0];
    if (event.currentTarget.contains(document.elementFromPoint(clientX, clientY))) choose(value, true);
  };
  /** On to the next cell that takes a guess, from the selection's end or, with none there, from the focused cell. */
  const extend = (focused: string, [down, across]: readonly [number, number]) => {
    const before = lit.has(focused) ? live : [focused];
    const end = before[before.length - 1];
    let row = rows.findIndex(id => end.startsWith(`${id}:`)), col = tags.findIndex(tag => end === `${rows[row]}:${tag}`), next: string;
    do {
      row += down;
      col += across;
      if (!(row in rows) || !(col in tags)) return;
      next = `${rows[row]}:${tags[col]}`;
    } while (!takesGuess(next));
    origin.current = null;
    // The focus first: it lands on a cell not lit yet, which ends the selection; then this one stands.
    focusCell(body.current, next);
    setTrail(visit(before, next));
  };
  const onKeyDown = (event: ReactKeyboardEvent) => {
    const key = keyOf(event.target as Element);
    if (key === null || event.ctrlKey || event.metaKey || event.altKey) return;
    const arrow = event.shiftKey ? ARROWS[event.key] : undefined;
    const value = GUESS_KEYS[event.key.toLowerCase()];
    if (arrow) extend(key, arrow);
    else if (value !== undefined) set(isOpen ? [...lit] : [key].filter(takesGuess), value);
    else return;
    event.preventDefault();
  };

  const overlay = (
    <>
      {isOpen && !dragging && (
        <div ref={bar} data-selection-bar="" role="group" aria-label={`${lit.size} ${lit.size === 1 ? 'answer' : 'answers'} selected`} className="absolute right-0 bottom-full z-20 flex gap-xxs rounded-full bg-neutral-1 shadow-m">
          {BUTTONS.map(([text, value, key]) => (
            // Out of the Tab order: Tab leaves the selection, which ends it, and the keys do the same.
            <button key={text} type="button" tabIndex={-1} aria-keyshortcuts={key} onTouchEnd={event => onLift(event, value)} onClick={() => choose(value)} className="btn btn-ghost h-11 min-w-14 px-m shadow-[inset_0_0_0_1px_var(--control-edge)] -outline-offset-2">{text}</button>
          ))}
        </div>
      )}
      <p aria-live="polite" data-selection-live="" className="sr-only"><span key={done.times}>{isOpen && !dragging ? `${lit.size} selected` : done.text}</span></p>
    </>
  );
  return { lit, handlers: { onPointerDown, onPointerMove, onPointerUp: endPress, onPointerCancel, onClickCapture, onKeyDown }, forget, overlay };
}
