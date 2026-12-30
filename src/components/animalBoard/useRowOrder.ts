// When and how the evidence grid's rows take a new order: `drawn` follows `live` unless `hold` says to wait (a move is
// still playing out, the round is over) or a finger is down on the grid, so a row never moves out from under one. Rows
// slide by the browser's own animation, not motion's `layout`, which can't pause: a press mid-slide holds them where they show.
// The round is over: `landOn`, the mystery, goes to the top the same way, slower. Its row is moved, never mounted again.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { reducedMotion } from '@/game/motion';
import { LARGE_WEB } from '@/lib/motion';

/** The animals' rows, as they stand in the page. */
const rowsIn = (body: HTMLElement | null) => [...(body?.querySelectorAll<HTMLElement>('tr[data-suspect]') ?? [])];
/** The mystery's rise at the end of a round. */
const RISE: KeyframeAnimationOptions = { duration: 800, easing: 'ease-in-out' };

export function useRowOrder(live: number[], hold: boolean, landOn: number | null, start: readonly number[] = live) {
  const ended = landOn !== null;
  const [drawn, setDrawn] = useState(() => [...start]);
  const [pressed, setPressed] = useState(false);
  const fingers = useRef(new Set<number>());
  const body = useRef<HTMLTableSectionElement>(null);
  const slides = useRef<Animation[]>([]);
  const onPointerDownCapture = (event: ReactPointerEvent) => {
    fingers.current.add(event.pointerId);
    setPressed(true);
    if (!ended) for (const slide of slides.current) if (slide.playState === 'running') slide.pause();
  };
  // On the window, so a finger that slid off its row (or whose button captured it) still counts as lifted. In a timer, so
  // this lift's click lands first: Chromium drops a mouse click whose pressed row has been re-inserted.
  useEffect(() => {
    const lift = (event: PointerEvent) => {
      if (!fingers.current.delete(event.pointerId)) return;
      window.setTimeout(() => {
        if (fingers.current.size > 0) return;
        setPressed(false);
        for (const slide of slides.current) if (slide.playState === 'paused') slide.play();
      }, 0);
    };
    window.addEventListener('pointerup', lift, true);
    window.addEventListener('pointercancel', lift, true);
    return () => {
      window.removeEventListener('pointerup', lift, true);
      window.removeEventListener('pointercancel', lift, true);
    };
  }, []);
  const before = useRef<{ focused: Element | null; tops: Map<HTMLElement, number>; timing: KeyframeAnimationOptions } | null>(null);
  const reorder = (ids: number[], timing: KeyframeAnimationOptions) => {
    // Only a focus in the grid: one on a field guide that is closing goes back to where it came from (useCardCover).
    const { activeElement } = document;
    before.current = { focused: body.current?.contains(activeElement) ? activeElement : null, tops: new Map(rowsIn(body.current).map(row => [row, row.getBoundingClientRect().top])), timing };
    setDrawn(ids);
  };
  useLayoutEffect(() => {
    if (hold || pressed || live.every((id, i) => id === drawn[i])) return;
    reorder(live, LARGE_WEB);
  }, [live, drawn, hold, pressed]);
  useLayoutEffect(() => {
    const was = before.current;
    if (!was) return;
    before.current = null;
    // React moves a row by re-inserting its DOM node, which drops focus from anything inside it: put it back.
    if (was.focused instanceof HTMLElement && was.focused.isConnected && document.activeElement !== was.focused) was.focused.focus({ preventScroll: true });
    if (reducedMotion()) return;
    // Each row slides from where it showed (mid-slide, if it was) to its new place.
    for (const slide of slides.current) if (slide.playState !== 'finished') slide.cancel();
    slides.current = rowsIn(body.current).flatMap(row => {
      const dy = (was.tops.get(row) ?? 0) - row.getBoundingClientRect().top;
      return dy === 0 ? [] : [row.animate({ transform: [`translateY(${dy}px)`, 'none'] }, was.timing)];
    });
  }, [drawn]);
  /** Calls `then` once no row is sliding, a paused one played on; at once when none is. Returns the way to call it off. */
  const afterSlides = (then: () => void) => {
    const moving = slides.current.filter(slide => slide.playState === 'running' || slide.playState === 'paused');
    if (moving.length === 0) { then(); return; }
    let current = true;
    for (const slide of moving) slide.play();
    void Promise.allSettled(moving.map(slide => slide.finished)).then(() => { if (current) then(); });
    return () => { current = false; };
  };
  // The round is over: any slide finishes first, so the rise starts from where the mystery's row stands. A row already
  // on top (or reduced motion) has nothing to slide, and has `risen` at once.
  const [standing, setStanding] = useState(false);
  const [risen, setRisen] = useState(false);
  useLayoutEffect(() => {
    if (!ended) { setStanding(false); setRisen(false); return; }
    return afterSlides(() => setStanding(true));
  }, [ended]);
  useLayoutEffect(() => {
    if (landOn === null || !standing) return;
    if (drawn[0] !== landOn) { reorder([landOn, ...drawn.filter(id => id !== landOn)], RISE); return; }
    return afterSlides(() => setRisen(true));
  }, [landOn, standing, drawn]);
  return { drawn, body, standing, risen, onPointerDownCapture };
}
