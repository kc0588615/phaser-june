// What the evidence grid shows of each clue order (plan 044). The rules count a
// match's gems the moment it clears, a beat before the board animates it, so the
// grid trails them: each color cleared sends one gem flying from the board to its
// column's head, and the count catches up when it lands, or once the board
// settles, each time only to where it stood then: the next clear's gems may be in the air already. (`landed` counts the
// gems that flew in, per order: the head flashes.) The answer stamps when the count looks full. A collected witness gem
// flies to the notes button, unless its picture isn't there yet. Reduced motion: no flight, no lag.
// The rules' own counts stay on the head (data-have) for tests.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { WITNESS_GEM, type AnimalRound } from '@/clueGame/animalBoard';
import { clueFace } from '@/clueGame/clueFaces';
import { EventBus, type EventPayloads } from '@/game/EventBus';
import { EMOJI_FONT, FACE_Y } from '@/game/faceGlyphs';
import type { GemType } from '@/game/constants';
import { loadPictures, usePicture } from '@/lib/pictures';

const FLIGHT_MS = 600;
const pictureOf = (gem: GemType) => `/assets/evidence/${gem}.svg`;
/** A question's gem is in its column's head already. This one is on no head: its first flight would ask for it, and tell the server that a note came. */
const WITNESS_PICTURE = pictureOf(WITNESS_GEM);

/** A gem (its face drawn the way FaceIcon draws it) flying from a point on the board to an element. `picture`: the gem's, already loaded. */
function flyGem(from: { x: number; y: number }, target: Element, gem: GemType, face: string, picture = pictureOf(gem)): Promise<void> {
  const to = target.getBoundingClientRect();
  const size = 26;
  const el = document.createElement('span');
  el.className = 'ev-fly';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { left: `${from.x - size / 2}px`, top: `${from.y - size / 2}px`, width: `${size}px`, height: `${size}px` });
  const img = document.createElement('img');
  img.src = picture;
  img.alt = '';
  el.append(img);
  const top = `${((FACE_Y[gem] ?? 64) / 128) * 100}%`;
  const text = document.createElement('span');
  text.textContent = face;
  Object.assign(text.style, { left: '50%', top, fontFamily: EMOJI_FONT, fontSize: '13px', lineHeight: '1' });
  el.append(text);
  document.body.append(el);
  const dx = to.left + to.width / 2 - from.x;
  const dy = to.top + to.height / 2 - from.y;
  const animation = el.animate([
    { transform: 'translate(0, 0) scale(1.2)' },
    { transform: `translate(${dx * 0.3}px, ${dy * 0.55 - 30}px) scale(1)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.7)` },
  ], { duration: FLIGHT_MS, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'both' });
  return animation.finished.then(() => el.remove(), () => el.remove());
}

export function useShownOrders(round: AnimalRound | undefined, roundNo: number | undefined): { shown: number[]; landed: number[] } {
  const [shown, setShown] = useState<number[]>([]);
  const [landed, setLanded] = useState<number[]>([]);
  const [still, setStill] = useState(false);
  const roundRef = useRef(round);
  const shownRef = useRef(shown);
  /** The gems that took off since the rules last counted: `have` becomes their order's count with their own clear in it. */
  const uncounted = useRef<Array<{ i: number; have: number }>>([]);
  // In the commit itself, so no clear can come between the rules' count and this.
  useLayoutEffect(() => {
    roundRef.current = round;
    for (const flight of uncounted.current) flight.have = round?.orders[flight.i].have ?? 0;
    uncounted.current = [];
  }, [round]);
  useEffect(() => { shownRef.current = shown; }, [shown]);
  useEffect(() => {
    try { setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { /* animate */ }
  }, []);

  useEffect(() => loadPictures([WITNESS_PICTURE]), []);
  const witnessPicture = usePicture(WITNESS_PICTURE);
  const witnessPictureRef = useRef(witnessPicture);
  useEffect(() => { witnessPictureRef.current = witnessPicture; }, [witnessPicture]);

  // Each round starts from the rules' counts (none).
  useEffect(() => { setShown(roundRef.current?.orders.map(order => order.have) ?? []); setLanded([]); }, [roundNo]);

  useEffect(() => {
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    /** Shows these counts (by order), never fewer than before, and never more than the round has: it may be a new one. */
    const catchUp = (counts: Readonly<Record<number, number>>) => setShown(before => (roundRef.current?.orders ?? []).map((order, i) =>
      Math.max(before[i] ?? 0, Math.min(counts[i] ?? 0, order.have))));
    const onMatched = ({ from = [] }: EventPayloads['gems-matched']) => {
      const current = roundRef.current;
      if (!current || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      for (const point of from) {
        if (point.gemType === WITNESS_GEM) {
          const notes = document.querySelector('[data-flight-target="notes"]');
          if (notes && witnessPictureRef.current) void flyGem(point, notes, WITNESS_GEM, '', witnessPictureRef.current);
          continue;
        }
        const i = current.orders.findIndex(order => order.gem === point.gemType);
        if (i < 0 || (shownRef.current[i] ?? 0) >= current.rules.orderSize) continue;
        const order = current.orders[i];
        const target = document.querySelector(`[data-flight-target="${order.tag}"]`);
        if (!target) continue;
        const flight = { i, have: order.have };
        uncounted.current.push(flight);
        void flyGem(point, target, order.gem, clueFace(order.tag)).then(() => {
          catchUp({ [i]: flight.have });
          setLanded(before => Object.assign([...before], { [i]: (before[i] ?? 0) + 1 }));
        });
      }
    };
    // Whatever didn't fly (or is still flying) shows once the move is over.
    const onSettled = () => {
      const counts = (roundRef.current?.orders ?? []).map(order => order.have);
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => catchUp(counts), FLIGHT_MS);
    };
    EventBus.on('gems-matched', onMatched);
    EventBus.on('clue-board-settled', onSettled);
    return () => {
      clearTimeout(settleTimer);
      EventBus.off('gems-matched', onMatched);
      EventBus.off('clue-board-settled', onSettled);
    };
  }, []);

  // The same array while the numbers stay the same, so an effect that depends on it runs only when one changes.
  const counts = (round?.orders ?? []).map((order, i) => still ? order.have : Math.min(shown[i] ?? 0, order.have)).join();
  return { shown: useMemo(() => counts === '' ? [] : counts.split(',').map(Number), [counts]), landed };
}
