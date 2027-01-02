// The evidence grid (plan 044): one table that lines the mystery up with the five
// suspects. A column per question (QuestionHead: its gem, how many of them are in, then the camera's answer);
// a row per suspect with that animal's own answers and its number, the same
// number its board card wears (plan 046: the same pinned card, AnimalCard). During play the rows re-order themselves, likeliest
// first (suspectOrder, from what's showing only; useRowOrder, once a move settles and never under a finger): no cell points at a
// contradiction, but its row sinks. The number stays the animal's wherever its row goes. Plan 045: a suspect's answer stays a dot
// until scouted (a move's clear of that clue's color next to its tile); tap a hidden
// cell to pencil your own guess (yes, no, blank). Once scouted, a right guess's cell sparkles
// for a moment and a wrong one shows the guess crossed out (the answer is showing by then, so
// this concludes nothing). An
// animal's name: tap to pick it (its tile pulses), hold for its field guide, drag its
// photo right across the name to rule it out (again to undo). `review` (the round-end card) shows
// every answer, outlines the mystery's own row; from its rise on, an answered question's cells
// say Yes or No on green (the camera's answer) or on red with a ring (the other one).
// Hold a hidden answer cell (or press H on it) to highlight it (purple, "this one matters"): its gems next to that animal's
// card glow on the board until it's scouted. Hold a question's gem up top (or press H): all its gems glow until the answer lands. A ruled-out animal's
// cells take no pencil or highlight. Drag over hidden cells to select several, then Yes, No or Clear (useCellSelection). Like pencil, the player's own mark: the rules never read it (liveHighlights).
// Players see the mystery as "the one on camera"; a ruled-out animal's row goes grey (the player's own mark), its words still 4.5:1, and the caption
// counts them for screen readers. `landOn` (the round is over): the mystery's row rises to the top and is outlined, then
// `onLanded`. `review` keeps it so. The other rows keep the order the round ended on (`endedOrder`: a reload's copy).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'motion/react';
import type { AnimalRound } from '@/clueGame/animalBoard';
import { canGuess, liveHighlights } from '@/clueGame/animalSession';
import type { PoolSpecies } from '@/clueGame/pool';
import { suspectOrder } from '@/clueGame/suspectOrder';
import { useUnits } from '@/components/clueGame/useUnits';
import { GEM_TEXT_COLOR, HOLD_MS, type GemType } from '@/game/constants';
import { LARGE } from '@/lib/motion';
import { AnimalCard } from './AnimalCard';
import { QuestionHead } from './QuestionHead';
import { useCellSelection } from './useCellSelection';
import { useRowOrder } from './useRowOrder';

const NEXT_PENCIL = { none: 'yes', yes: 'no', no: null } as const;
const NONE: ReadonlySet<string> = new Set();
/** `ev-flash` (globals.css): text that flashes these gems' colors (several: a rainbow across them), then back to its own. */
const flashStyle = (gems: readonly GemType[]): CSSProperties => {
  const colors = gems.map(gem => GEM_TEXT_COLOR[gem] ?? 'gray');
  return { '--flash': `linear-gradient(90deg, ${(colors.length === 1 ? [colors[0], colors[0]] : colors).join(', ')})` } as CSSProperties;
};
/** Holding an answer cell this long highlights it: longer than a name's hold, so a slow tap never highlights by mistake. */
const HIGHLIGHT_MS = 1000;
/** After the mystery's row reaches the top, how long its match shows before `onLanded`. */
const LANDED_MS = 900;
/** The photo is the slide's handle (`--ev-photo`, globals.css). Its track runs half the name's width; drag it halfway along to rule the animal out (or back in). */
const TRACK_SHARE = 0.5;
const SLIDE_TO_MARK = 0.5;
/** An animal's name in the grid; at `narrow` widths (globals.css) its words' first letters, the full name kept for screen readers. */
function GridName({ name }: { name: string }) {
  return (
    <>
      <span className="narrow:sr-only">{name}</span>
      <span className="hidden whitespace-nowrap narrow:inline" aria-hidden="true">{name.split(/[\s-]+/).map(word => word[0]).join('').toUpperCase()}</span>
    </>
  );
}

/**
 * A press on an animal's name: still a tap, a long press (`held`), a slide (only from the photo, `handle`), or a
 * scroll (ignored). `travel`: how far the photo can go.
 */
interface Gesture { id: number; x: number; y: number; travel: number; handle: boolean; timer: number; mode: 'press' | 'held' | 'slide' | 'scroll' }

export function EvidenceGrid({ round, speciesById, shown, landed = [], busy = false, endedOrder, onRowOrder, selected = null, onSelect, onGuide, onMark, slideHint = false, onQuestion, pencil = {}, onPencil, highlight = [], onHighlight, reveal = NONE, landOn = null, onLanded, corner, covered = false, review = false }: {
  round: AnimalRound;
  speciesById: Map<number, PoolSpecies>;
  /** Gems each order shows as collected (the grid trails the rules while gems fly); an answer shows once its order looks full. */
  shown: readonly number[];
  /** Gems each order has had fly in this round: its gem flashes with each. */
  landed?: readonly number[];
  /** A move is playing out on the board, or its gems are still flying here: the rows wait for it. */
  busy?: boolean;
  /** A resumed round that had already ended: the rows as it ended, drawn from the start. */
  endedOrder?: readonly number[];
  /** The rows' order, each time it changes. */
  onRowOrder?: (ids: number[]) => void;
  selected?: number | null;
  onSelect?: (id: number) => void;
  /** A long press on an animal's row: open its field guide. */
  onGuide?: (id: number) => void;
  /** An animal's photo dragged right: rule it out (or, if it is, back in). */
  onMark?: (id: number, ruledOut: boolean) => void;
  /** Once, for a new player: the first animal's photo nudges right and says "Slide to rule out". */
  slideHint?: boolean;
  onQuestion?: (index: number) => void;
  /** The player's pencilled answers for hidden cells, by `${id}:${tag}`; `onPencil` sets one for these cells. */
  pencil?: Readonly<Record<string, 'yes' | 'no'>>;
  onPencil?: (cells: readonly string[], value: 'yes' | 'no' | null) => void;
  /** The player's highlights, by `${id}:${tag}` (a cell) or `*:${tag}` (a question's gem); a long press toggles one (id null: the gem). */
  highlight?: readonly string[];
  onHighlight?: (id: number | null, tag: string) => void;
  /** Cells (`${id}:${tag}`) just scouted: the answer and the animal's name flash the clue's gem color; a right guess sparkles, a wrong one shows, a ruled-out card wiggles. */
  reveal?: ReadonlySet<string>;
  /** The round is over: this animal's row (the mystery's) rises to the top, then `onLanded`. */
  landOn?: number | null;
  onLanded?: () => void;
  /** The top-left cell, over the animals' names. */
  corner?: ReactNode;
  /** A sheet is over the page: no answer stays selected under it. */
  covered?: boolean;
  review?: boolean;
}) {
  const inUnits = useUnits();
  const gesture = useRef<Gesture | null>(null);
  const [slide, setSlide] = useState<{ id: number; dx: number; travel: number } | null>(null);
  // The click that ends a long press or a slide doesn't also pick the row.
  const skipClick = useRef(false);
  const press = (event: React.PointerEvent<HTMLButtonElement>, id: number) => {
    if (gesture.current) window.clearTimeout(gesture.current.timer);
    skipClick.current = false; // a gesture that ended without its click (a cancel) mustn't swallow this one
    const box = event.currentTarget.getBoundingClientRect();
    const photo = event.currentTarget.querySelector('[data-handle]')?.clientWidth ?? 30;
    const next: Gesture = { id, x: event.clientX, y: event.clientY, travel: Math.round((box.width - photo) * TRACK_SHARE), handle: event.clientX - box.left <= photo + 6, timer: 0, mode: 'press' };
    next.timer = window.setTimeout(() => {
      if (next.mode !== 'press' || !onGuide) return;
      next.mode = 'held';
      skipClick.current = true;
      onGuide(id);
    }, HOLD_MS);
    gesture.current = next;
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* a synthetic pointer */ }
  };
  const move = (event: React.PointerEvent<HTMLButtonElement>, canSlide: boolean) => {
    const g = gesture.current;
    if (!g || g.mode === 'held' || g.mode === 'scroll') return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (g.mode === 'press') {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g.mode = 'scroll'; window.clearTimeout(g.timer); return; }
      if (dx <= 10 || !canSlide || !g.handle) return;
      g.mode = 'slide';
      window.clearTimeout(g.timer);
    }
    setSlide({ id: g.id, dx: Math.max(0, Math.min(dx, g.travel)), travel: g.travel });
  };
  const release = (event: React.PointerEvent<HTMLButtonElement>, marked: boolean) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    window.clearTimeout(g.timer);
    if (g.mode === 'slide') {
      skipClick.current = true;
      if (event.clientX - g.x >= g.travel * SLIDE_TO_MARK) onMark?.(g.id, !marked);
    }
    setSlide(null);
  };
  // A finger's lift after a hold or a slide: its click would land on what is under the finger by then, the field guide the
  // hold opened. Cancelled, there is none (a mouse's click still comes here, for `pick` to skip).
  const lift = (event: React.TouchEvent) => {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.preventDefault();
  };
  const cancel = () => {
    if (gesture.current) window.clearTimeout(gesture.current.timer);
    skipClick.current = false;
    gesture.current = null;
    setSlide(null);
  };
  // A long press on an answer cell highlights it; the click that ends it doesn't also pencil or pick.
  const cellHold = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null);
  const cellPress = (event: React.PointerEvent, id: number | null, tag: string) => {
    if (!event.isPrimary) return; // a second finger that rests here while the first one drags
    if (cellHold.current) window.clearTimeout(cellHold.current.timer);
    const hold = { x: event.clientX, y: event.clientY, timer: 0, held: false };
    hold.timer = window.setTimeout(() => { hold.held = true; forget(); onHighlight?.(id, tag); }, HIGHLIGHT_MS);
    cellHold.current = hold;
  };
  const cellMove = (event: React.PointerEvent) => {
    const hold = cellHold.current;
    if (hold && !hold.held && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) { window.clearTimeout(hold.timer); cellHold.current = null; }
  };
  const cellEnd = () => { if (cellHold.current && !cellHold.current.held) { window.clearTimeout(cellHold.current.timer); cellHold.current = null; } };
  const cellClick = (event: React.MouseEvent) => {
    if (!cellHold.current?.held) return;
    cellHold.current = null;
    event.stopPropagation();
  };
  const holdCell = (id: number | null, tag: string) => onHighlight ? {
    onPointerDown: (event: React.PointerEvent) => cellPress(event, id, tag),
    onPointerMove: cellMove, onPointerUp: cellEnd, onPointerCancel: cellEnd, onPointerLeave: cellEnd,
    onClickCapture: cellClick,
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  } : {};
  const highlighted = new Set(liveHighlights(round, highlight));
  const pick = (id: number) => {
    if (skipClick.current) { skipClick.current = false; return; }
    onSelect?.(id);
  };
  // The first animal or none: never on to the next once that one is out, which may be the mystery.
  // Gone once it has played: its row moving would start the animation again.
  const [slideShown, setSlideShown] = useState(false);
  const hinted = slideHint && !slideShown ? round.suspects.slice(0, 1).find(id => !round.marked.includes(id) && !round.released.includes(id)) : undefined;
  const size = round.rules.orderSize;
  const answered = round.orders.map((order, j) => order.answer !== null && (review || (shown[j] ?? 0) >= size));
  const { drawn, body, standing, risen, onPointerDownCapture } = useRowOrder(suspectOrder(round, answered), busy || review || landOn !== null, landOn, endedOrder);
  const takesGuess = (key: string) => onPencil !== undefined && canGuess(round, key);
  const { lit: selection, handlers: selecting, forget, overlay } = useCellSelection({ body, rows: drawn, tags: round.orders.map(order => order.tag), covered, canGuess: takesGuess, onGuess: onPencil });
  useEffect(() => onRowOrder?.(drawn), [drawn, onRowOrder]);
  // The animal the camera caught, from the start of its rise; `matched` once its row is up.
  const raised = review ? round.mysteryId : standing ? landOn : null;
  const matched = review || risen ? raised : null;
  // From the rise on: an answered column's words stand on green (the camera's answer) or on ringed red (the other one);
  // the word against the head's stamp says it without color. An unanswered column's stay plain.
  const done = raised !== null;
  const truth = (order: AnimalRound['orders'][number]) => order.row[round.suspects.indexOf(round.mysteryId)];
  useEffect(() => {
    if (!risen) return;
    const timer = window.setTimeout(() => onLanded?.(), LANDED_MS);
    return () => window.clearTimeout(timer);
  }, [risen, onLanded]);
  return (
    <div className="relative">
      <table aria-label={review ? 'How the evidence lined up' : 'Evidence'} className="ev-grid w-full table-fixed border-separate [border-spacing:3px_2px]">
        {/* Mounted all round: a caption adds a border-spacing to the table's height. */}
        <caption className="sr-only">
          One of these {round.suspects.length} animals is on camera.{round.marked.length > 0 && ` ${round.marked.length} ruled out.`}
          {onMark && <> Drag an animal&apos;s photo right across its name, or press the right arrow on it, to rule it out (left arrow: back in). Hold it, or press Shift and Enter, for its field guide. Press H on an answer cell or a question to highlight it.</>}
          {onPencil && <> On an answer cell, press Y, N or Delete to guess yes, no or nothing. Shift with the arrow keys selects several cells first, as dragging over them does.</>}
        </caption>
        <colgroup>
          <col />
          {round.orders.map(order => <col key={order.tag} className="w-[54px] lg:w-[64px]" />)}
        </colgroup>
        <thead>
          <tr>
            <td className="p-0 align-bottom">{corner}</td>
            {round.orders.map((order, j) => (
              <QuestionHead key={order.tag} order={order} have={Math.min(shown[j] ?? 0, size)} size={size} landed={landed[j]} answered={answered[j]} review={review} highlighted={highlighted.has(`*:${order.tag}`)} hold={holdCell(null, order.tag)} onQuestion={onQuestion && (() => onQuestion(j))} onHighlight={onHighlight && (() => onHighlight(null, order.tag))} />
            ))}
          </tr>
        </thead>
        <tbody ref={body} onPointerDownCapture={onPointerDownCapture} {...selecting}>
          {drawn.map(id => {
            const i = round.suspects.indexOf(id); // the card's own place, not the row's: every order's answers and the number go by it
            const species = speciesById.get(id);
            const name = species?.commonName ?? 'animal';
            const match = matched === id;
            const rising = raised === id && !match;
            const released = round.released.includes(id) && !review && raised !== id; // the mystery's row stays readable
            const marked = round.marked.includes(id) && !released && !match;
            const dim = (released || marked) && !review && raised !== id;
            const picked = selected === id;
            const canSlide = Boolean(onMark) && !released;
            // (The photo slides; the track behind it shows only while dragging.)
            const dx = slide?.id === id ? slide.dx : 0;
            const missed = (order: AnimalRound['orders'][number]) => {
              const guess = pencil[`${id}:${order.tag}`];
              return Boolean(guess) && (guess === 'yes') !== order.row[i];
            };
            const wiggle = marked && round.orders.some(order => reveal.has(`${id}:${order.tag}`) && missed(order));
            const flashGems = review ? [] : round.orders.filter(order => reveal.has(`${id}:${order.tag}`)).map(order => order.gem);
            return (
              <tr
                key={id}
                data-suspect={id}
                data-match={match || undefined}
                onClick={onSelect ? () => pick(id) : undefined}
                // The rising row passes over the others: it draws on top, on a ground of its own.
                className={`${rising ? 'relative z-30 [&>*]:bg-neutral-1' : ''} ${dim ? '[&_[data-dot]]:opacity-50 [&_[data-name]]:text-neutral-7' : ''} ${released ? '[&_[data-handle]]:opacity-30' : ''} ${onSelect ? 'cursor-pointer' : ''}`}
              >
                <th scope="row" className={`relative h-(--ev-row) rounded-xs p-0 text-left font-regular ${match ? 'ev-lit bg-color-3-transparent outline outline-2 outline-color-3' : picked ? 'bg-color-1-transparent outline outline-2 outline-color-1' : ''}`}>
                  {dx > 0 && (
                    // The slide's track, only while dragging: it fills behind the photo toward the target at the end.
                    <span aria-hidden="true" style={{ width: `calc(${slide?.travel ?? 0}px + var(--ev-photo))` }} className={`absolute inset-y-0 left-0 flex items-center justify-end overflow-hidden rounded-full pr-xs text-s font-heavy ${marked ? 'bg-neutral-3 text-neutral-7' : 'bg-error-transparent text-error'}`}>
                      <span className={`absolute inset-y-0 left-0 rounded-full ${marked ? 'bg-neutral-5' : 'bg-error'}`} style={{ width: `calc(${dx}px + var(--ev-photo))` }} />
                      <span className="relative">{marked ? '↩' : '✕'}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={!onSelect}
                    data-pill=""
                    aria-pressed={onSelect ? picked : undefined}
                    aria-label={`${match ? 'On camera: ' : ''}${i + 1}: ${name}${released ? ', released' : marked ? ', ruled out' : ''}`}
                    onPointerDown={onSelect ? event => press(event, id) : undefined}
                    onPointerMove={onSelect ? event => move(event, canSlide) : undefined}
                    onPointerUp={onSelect ? event => release(event, marked) : undefined}
                    onPointerCancel={cancel}
                    onTouchEnd={lift}
                    onContextMenu={onGuide ? event => event.preventDefault() : undefined}
                    onKeyDown={event => {
                      if (event.key === 'ArrowRight' && canSlide && !marked) { event.preventDefault(); onMark?.(id, true); }
                      else if (event.key === 'ArrowLeft' && canSlide && marked) { event.preventDefault(); onMark?.(id, false); }
                      else if (event.key === 'Enter' && event.shiftKey && onGuide) { event.preventDefault(); onGuide(id); }
                    }}
                    className="relative flex w-full touch-pan-y select-none items-center gap-xs text-left [-webkit-touch-callout:none]"
                  >
                    <span
                      data-handle=""
                      style={{ transform: `translateX(${dx}px)`, transition: dx > 0 ? 'none' : 'transform 160ms ease-out' }}
                      className={`relative z-10 block w-(--ev-photo) shrink-0 ${hinted === id ? 'ev-nudge' : ''} ${wiggle ? 'ev-wiggle' : ''}`}
                    >
                      <AnimalCard species={species} number={i + 1} marked={marked} picked={picked} />
                    </span>
                    {/* Keyed by its flash, so a later move's scouting flashes it again. */}
                    <span key={flashGems.join()} data-name="" className={`line-clamp-2 min-w-0 text-xs [hyphens:auto] lg:text-s ${released ? 'line-through' : ''} ${flashGems.length > 0 ? 'ev-flash' : ''}`} style={{ ...(flashGems.length > 0 ? flashStyle(flashGems) : {}), ...(dx > 0 ? { opacity: Math.max(0.15, 1 - dx / 80) } : {}) }} lang="en"><GridName name={name} /></span>
                    {hinted === id && <span aria-hidden="true" onAnimationEnd={() => setSlideShown(true)} className="ev-hint pointer-events-none absolute inset-y-0 left-[calc(var(--ev-photo)+8px)] right-0 flex items-center bg-neutral-1 text-xs font-medium text-error narrow:right-auto narrow:w-max narrow:pr-xs">Slide to rule out →</span>}
                  </button>
                </th>
                {round.orders.map((order, j) => {
                  if (!done && !order.seen[i]) {
                    const key = `${id}:${order.tag}`;
                    const guess = pencil[key];
                    const starred = highlighted.has(key);
                    const isSelected = selection.has(key);
                    const isOpen = takesGuess(key); // not once its animal is ruled out (or released), or the round has stopped
                    return (
                      <td key={order.tag} data-tag={order.tag} data-hidden="" data-pencil={guess ?? ''} data-highlight={starred || undefined} data-selected={isSelected || undefined} {...(isOpen ? holdCell(id, order.tag) : {})} className={`h-(--ev-row) select-none rounded-xs p-0 text-center [-webkit-touch-callout:none] ${isOpen ? 'touch-pinch-zoom' : ''} ${starred ? 'ev-highlight' : isSelected ? 'bg-neutral-3' : picked ? 'bg-color-1-transparent' : ''} ${isSelected ? 'outline outline-2 -outline-offset-2 outline-neutral-10' : ''}`}>
                        <button
                          type="button"
                          disabled={!isOpen}
                          onClick={event => { event.stopPropagation(); onPencil?.([key], NEXT_PENCIL[guess ?? 'none']); }}
                          onKeyDown={event => {
                            if ((event.key === 'h' || event.key === 'H') && onHighlight && isOpen && !event.metaKey && !event.ctrlKey && !event.altKey) {
                              event.preventDefault();
                              onHighlight(id, order.tag);
                            }
                          }}
                          aria-label={`${name}, ${inUnits(order.short).replace(/\?$/, '')}: not scouted${guess ? `, your guess ${guess}` : ''}${starred ? ', highlighted' : ''}${isSelected ? ', selected' : ''}${isOpen ? '. Tap to pencil a guess. Hold, or press H, to highlight.' : ''}`}
                          className={`grid h-full w-full place-items-center rounded-xs ${starred ? '' : 'enabled:hover:bg-neutral-3 enabled:active:bg-neutral-3'}`}
                        >
                          {guess ? <span aria-hidden="true" className="pencil-mark text-m text-neutral-7">{guess}?</span>
                            : <span aria-hidden="true" data-dot="" className={`block h-1.5 w-1.5 rounded-full ${starred ? 'bg-(--notes-edge)' : 'bg-control-edge'}`} />}
                        </button>
                      </td>
                    );
                  }
                  const yes = order.row[i];
                  const guess = pencil[`${id}:${order.tag}`];
                  const called = guess !== undefined && !missed(order);
                  const fresh = !done && reveal.has(`${id}:${order.tag}`);
                  const miss = review && order.answer !== null && yes !== (order.answer === 'yes');
                  const lit = !done && answered[j];
                  const judged = done && answered[j];
                  const fill = judged ? (yes === truth(order) ? 'ev-match' : 'ev-clash') : picked && !done ? 'bg-color-1-transparent' : '';
                  const ink = judged ? 'font-heavy' : yes && !done && !dim ? 'font-heavy text-color-1' : 'text-neutral-7';
                  return (
                    // Keyed by the answer showing, so the cell remounts and lights up once when it lands.
                    <td key={`${order.tag}:${lit}:seen`} data-tag={order.tag} data-yes={yes} data-miss={miss || undefined} data-guess={guess ? (called ? 'right' : 'wrong') : undefined} className={`relative h-(--ev-row) rounded-xs p-0 text-center text-m ${fill} ${lit ? 'ev-lit' : ''}`}>
                      {called && fresh && <span aria-hidden="true" className="ev-sparkle" />}
                      <motion.span data-word="" className={`relative inline-block ${ink} ${fresh ? 'ev-flash' : ''}`} style={fresh ? flashStyle([order.gem]) : undefined} initial={done ? false : { scale: 1.6 }} animate={{ scale: 1 }} transition={LARGE}>{yes ? 'Yes' : 'No'}</motion.span>
                      {guess && <span className="sr-only">{called ? ', you called it' : `, you guessed ${guess}`}</span>}
                      {guess && !called && fresh && <span aria-hidden="true" className="ev-missed is-fresh absolute right-xxs top-px">{guess}</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      {overlay}
    </div>
  );
}
