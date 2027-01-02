// The round's end over the board (and the trail's): how it went, the animal's page, then the key to the grid above, which
// replays the evidence (plan 052). On a phone it opens up to the mystery's row; pulled down, or by its button, it shows the
// whole grid (useCardStops). It can't be closed: its button goes on.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BookOpen, Grid3x3, HeartCrack, Maximize2 } from 'lucide-react';
import { motion, useIsPresent } from 'motion/react';
import { sharpEye } from '@/clueGame/animalBoard';
import { animalPage } from '@/clueGame/animalPage';
import type { AnimalSession } from '@/clueGame/animalSession';
import type { Dots, Gain } from '@/clueGame/categoryDots';
import type { JournalEntry } from '@/clueGame/journal';
import type { CluePool, PoolSpecies } from '@/clueGame/pool';
import type { Count } from '@/clueGame/progress';
import type { Animal } from '@/clueGame/questionMatch';
import { CARD_PHOTO_PX } from '@/clueGame/speciesInfo';
import type { SpeciesRange } from '@/clueGame/worldMap';
import { AnimalPage } from '@/components/clueGame/AnimalPage';
import { LABEL, NOTICE } from '@/components/clueGame/Sheet';
import { metWords } from '@/components/clueGame/savedMet';
import { backdropMotion, drawerUpMotion } from '@/lib/motion';
import { SuspectPhoto } from './AnimalCard';
import { CategoryDots } from './CategoryDots';
import type { ChapterText } from './useAnimalSession';
import { useCardStops, type CardStop } from './useCardStops';

/** The round-end card's headline: how the round ended. */
function endKicker({ round, end }: AnimalSession): string {
  if (end?.outcome === 'found') return round.named ? 'Named it!' : 'Found it!';
  return end?.lostBy === 'escaped' ? 'It escaped!' : end?.lostBy === 'wrong-name' ? 'Wrong animal' : 'Out of moves';
}

/** Read out once as the round-end card opens (AnimalGame's live region, there before the card mounts). */
export function roundEndAnnouncement(session: AnimalSession, animal: Animal, chapterText: ChapterText): string {
  const { end } = session;
  if (!end) return '';
  return end.outcome === 'found'
    ? `${endKicker(session)} ${animal.name}. ${end.stars} of 3 stars${chapterText ? '' : `, ${end.points} points`}.`
    : `${endKicker(session)} It was the ${animal.name}. ${chapterText?.lost ?? 'You lost a heart.'}`;
}

/** A grid-key swatch: a cell of the replay grid, small, with the answered cells' edge. */
const SWATCH = 'h-5 w-7 shrink-0 rounded-xs shadow-[inset_0_0_0_1px_var(--control-edge)]';

export function RoundEndSheet({ session, pool, animal, species, entry, counts, isFirstFind, dots, gain, range, chapterText, box, beside, nameOf, onNext }: {
  session: AnimalSession; pool: CluePool; animal: Animal; species: PoolSpecies;
  /** The player's finds of this animal, a find just made included. */
  entry: JournalEntry | undefined;
  /** The player's progress by group (`countsByTag`), a find just made included. */
  counts: ReadonlyMap<string, Count>;
  /** This round's find was the animal's first on this device. */
  isFirstFind: boolean;
  /** The category dots as they stand, and what this round's guesses did in them. */
  dots: Dots; gain: Gain;
  range: SpeciesRange | null | undefined;
  chapterText: ChapterText;
  /** The board's box (px, viewport), which the card covers, so the grid (above, or beside on desktop) shows the replay (plan 052).
   *  `high`: the bottom of the mystery's row, where it stands at first on a phone. `top` and `high` 0: no room under the grid
   *  (a phone on its side), so the card is over it all and its key says nothing. */
  box: { top: number; left: number; width: number; high: number };
  /** The grid is beside the board, not above it: the card has one place. */
  beside: boolean;
  nameOf: (id: number) => string; onNext: () => void;
}) {
  const { round, end, trail } = session;
  const present = useIsPresent();
  // Focus moves to the name as the card opens (the grid it came from stops taking input). On a narrow phone the name
  // sits under the photo, so the card scrolls it into view; only the card scrolls (preventScroll keeps the page still).
  const title = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState<CardStop>('full');
  const { place, gestures, body: details, foot } = useCardStops({ card, stop, high: box.high, half: box.top, beside, onStop: setStop });
  const coversGrid = !beside && box.top === 0;
  const canMove = !beside && !coversGrid;
  useEffect(() => {
    const heading = title.current, scroller = details.current;
    if (!heading || !scroller) return;
    heading.focus({ preventScroll: true });
    // The scroll padding stands for the footer's fade: the name stops above it.
    const bottom = heading.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + scroller.scrollTop + parseFloat(getComputedStyle(scroller).scrollPaddingBottom);
    if (bottom > scroller.scrollTop + scroller.clientHeight) scroller.scrollTo(0, bottom - scroller.clientHeight);
  }, [details]);
  // The round is over, so nothing is kept back.
  const page = useMemo(() => animalPage(pool, species, animal, null), [pool, species, animal]);
  const [met] = useState(() => metWords(species.scientificName));
  if (!end) return null;
  const found = end.outcome === 'found';
  // The player's pencilled guesses, each right or wrong (scouted or not).
  const guesses = round.suspects.flatMap((id, i) => round.orders.flatMap(order => {
    const guess = session.pencil[`${id}:${order.tag}`];
    return guess ? [(guess === 'yes') === order.row[i]] : [];
  }));
  const called = guesses.filter(Boolean).length;
  const counted = Object.values(gain.filled).reduce((sum, steps) => sum + steps, 0);
  const answered = round.orders.some(order => order.answer);
  const pencilBonus = chapterText ? null : round.pencilBonus;
  const LostIcon = chapterText ? BookOpen : HeartCrack;
  // A find pops the photo in, then fills the stars one by one (MotionConfig turns this off for reduced motion).
  const pop = (delay: number) => (found ? { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, transition: { type: 'spring' as const, stiffness: 420, damping: 18, delay } } : {});
  return (
    // Under the menu, help and journal (z 8100+), which stay reachable from the grid's corner. Not a dialog: the replay
    // grid outside it is part of the reading. Animating out, it's hidden and lets taps through (like useOverlayPresence).
    <div
      ref={card}
      className={`pointer-events-none fixed inset-y-0 z-[8000] flex items-end justify-center ${present ? '*:pointer-events-auto' : ''}`}
      aria-hidden={present ? undefined : true}
      style={{ left: box.left, width: box.width || '100%' }}
    >
      <motion.div className="absolute inset-x-0 bottom-0 bg-neutral-10-transparent" style={{ top: box.top }} aria-hidden="true" {...backdropMotion} />
      {/* The outer one opens and closes it, the inner one is its place. */}
      <motion.div className="relative w-full max-w-md" {...drawerUpMotion}>
      <motion.section data-end-card={beside ? 'side' : stop} className="relative flex flex-col touch-pinch-zoom bg-neutral-1 text-s text-neutral-10 shadow-m" aria-labelledby="end-title" style={place} {...(canMove ? gestures : {})}>
        {canMove && <span data-end-handle className="flex h-6 shrink-0 items-center justify-center" aria-hidden="true"><span className="h-1 w-10 rounded-full bg-control-edge" /></span>}
        {/* Focusable, so a keyboard can scroll the page; the padding keeps what scrolls into view clear of the footer's fade. */}
        <div ref={details} tabIndex={0} role="region" aria-label="Round details" className={`min-h-0 flex-1 touch-pan-y touch-pinch-zoom scroll-pb-xl overflow-y-auto overscroll-contain px-l pb-s ${canMove ? '' : 'rounded-t-m pt-l'} outline-none! focus-visible:shadow-[inset_0_0_0_2px_var(--color-1)]`}>
        {/* Its own box, so the scroller doesn't squeeze its rows. */}
        <div className="flex flex-col gap-m">
          {/* The reward reads together: stars, points, moves to spare (a loss always scores 0, so it shows none). */}
          <div className="flex items-start gap-xs">
          <p className="m-0 flex min-h-9 flex-1 flex-wrap items-center gap-xs">
            <span className={`text-s font-heavy uppercase tracking-[0.02em] ${found ? 'text-color-1' : 'text-error'}`}>{endKicker(session)}</span>
            {found && (
              <span className="flex rounded-xs bg-emphasis-icon px-xs text-m tracking-[0.08em] text-on-emphasis-icon">
                {[0, 1, 2].map(i => <motion.span key={i} className="inline-block" aria-hidden="true" {...(i < end.stars ? pop(0.5 + i * 0.18) : {})}>{i < end.stars ? '★' : '☆'}</motion.span>)}
                <span className="sr-only">{end.stars} of 3 stars</span>
              </span>
            )}
            {found && !chapterText && (
              <motion.span className="flex items-baseline gap-xxs whitespace-nowrap" {...pop(0.5 + end.stars * 0.18)}>
                <b className="font-data text-m font-heavy text-color-1">+{end.points}</b>
                <span className="text-s text-neutral-7">points</span>
              </motion.span>
            )}
            {/* A find by name earns nothing for moves left (plan 053), so it shows none. */}
            {found && !round.named && (
              <span className="flex items-baseline gap-xxs whitespace-nowrap">
                <b className="font-data text-m font-heavy">{round.movesLeft}/{round.rules.moves}</b>
                <span className="text-s text-neutral-7">moves to spare</span>
              </span>
            )}
          </p>
          {canMove && (
            <button type="button" data-end-stop onClick={() => setStop(stop === 'full' ? 'half' : 'full')} className="btn btn-ghost btn-icon -mr-xs h-9 w-9 shrink-0 p-zero" aria-label={stop === 'full' ? 'Show the grid' : 'Show more of the card'}>
              {stop === 'full' ? <Grid3x3 className="h-5 w-5" aria-hidden="true" /> : <Maximize2 className="h-5 w-5" aria-hidden="true" />}
            </button>
          )}
          </div>
          <AnimalPage
            data={page}
            species={species}
            // By its number on the board and in the grid: the camera's animal was one of the five all along.
            heading={(
              <h2 id="end-title" ref={title} tabIndex={-1} className="m-0 flex flex-col outline-none!">
                <span className="text-s font-regular text-neutral-7">The camera saw #{round.suspects.indexOf(round.mysteryId) + 1}</span>
                <span className="text-l font-heavy [text-wrap:balance] [overflow-wrap:anywhere]">{animal.name}</span>
              </h2>
            )}
            photo={<motion.span className="block overflow-hidden rounded-xs bg-neutral-3" {...pop(0.25)}><SuspectPhoto species={species} size={CARD_PHOTO_PX} loaded /></motion.span>}
            record={entry ?? met}
            counts={counts}
            gained={found && isFirstFind}
            range={range}
            citations={pool.citations}
            beside={(
              <>
                {(guesses.length > 0 || pencilBonus !== null) && <dl className="m-0 mt-xxs flex flex-col">
                  {guesses.length > 0 && <Stat label="pencil guesses right" value={`${called}/${guesses.length}`} data-guesses={`${called}/${guesses.length}`} row />}
                  {pencilBonus !== null && <Stat label="pencil bonus (in the points)" value={pencilBonus < 0 ? `−${-pencilBonus}` : `+${pencilBonus}`} data-pencil-bonus={pencilBonus} row />}
                </dl>}
                <div className="@container mt-xxs flex w-full flex-col gap-xxs" data-card-dots>
                  <CategoryDots dots={dots} filled={gain.filled} />
                  {gain.fullSet !== null && <p className="m-0 text-s font-medium" data-full-set>Full set number {gain.fullSet}!</p>}
                  {counted < called && <p className="m-0 text-xs text-neutral-7" data-dots-note>A right guess counts once, when you scout it, if its dot isn&apos;t full.</p>}
                </div>
                {sharpEye(round) && <p className="m-0 mt-xxs flex items-center gap-xs text-s font-medium" data-sharp-eye><span aria-hidden="true">🎯</span>Sharp eye! A badge for its journal page.</p>}
              </>
            )}
          >
            {!found && (
              <p className={`${NOTICE} bg-error-transparent`}>
                <LostIcon className="mt-xxs h-4 w-4 shrink-0 text-error" aria-hidden="true" />
                <span>{chapterText?.lost ?? 'You lost a heart.'}{round.named && ` You named the ${nameOf(round.named.id)}.`}</span>
              </p>
            )}
          </AnimalPage>
          {/* The key to the replay in the grid above: one row per kind of cell it shows. */}
          {!coversGrid && <section aria-labelledby="end-key" className="flex flex-col gap-xs rounded-s bg-neutral-2 px-m py-s">
            <h3 id="end-key" className={`${LABEL} tracking-[0.04em]`}>Reading the grid above</h3>
            <ul className="m-0 flex list-none flex-col gap-xs p-0 text-s text-neutral-8">
              {answered ? (
                <>
                  <li className="flex items-center gap-s"><span className={`${SWATCH} ev-match`} aria-hidden="true" />Same answer as the camera</li>
                  <li className="flex items-center gap-s">
                    <span className={`${SWATCH} ev-clash`} aria-hidden="true" />
                    <span><b className="font-medium text-neutral-10">Red ring:</b> a different answer, so that animal is ruled out</span>
                  </li>
                  {round.orders.some(order => !order.answer) && <li className="flex items-center gap-s"><span className="w-7 shrink-0 text-center font-medium text-neutral-7" aria-hidden="true">–</span>Never answered this round</li>}
                </>
              ) : <li>No question was answered this time.</li>}
            </ul>
          </section>}
        </div>
        </div>
        <div ref={foot} className="relative flex shrink-0 flex-col gap-s px-l pb-[max(var(--space-l),env(safe-area-inset-bottom))] pt-xs">
          {/* No divider: the page fades out under the button, so it sits on the card. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-full h-l bg-linear-to-t from-neutral-1 to-transparent" aria-hidden="true" />
          {trail.over && !chapterText && (
            <div className="flex items-center justify-between gap-s rounded-s bg-color-3-transparent px-s py-xs">
              <div className="flex flex-col">
                <b className="text-s font-medium">{trail.hearts > 0 ? 'Trail finished!' : 'Out of hearts: the trail is over.'}</b>
                <span className="text-xs text-neutral-7">Trail {session.trailNo} total</span>
              </div>
              <dl className="m-0 flex gap-m text-center">
                <Stat label="finds" value={`${trail.finds}/${trail.rounds}`} />
                <Stat label="score" value={session.score} />
              </dl>
            </div>
          )}
          <button type="button" onClick={onNext} className="btn btn-primary min-h-xxl w-full text-m">{chapterText?.next ?? (trail.over ? 'New trail' : 'Next animal')}</button>
        </div>
      </motion.section>
      </motion.div>
    </div>
  );
}

/** A number over its label (the trail total), or before it on one line (`row`, the round-end card). */
function Stat({ label, value, row = false, ...rest }: { label: string; value: ReactNode; row?: boolean; 'data-guesses'?: string; 'data-pencil-bonus'?: number }) {
  return (
    <div className={`flex ${row ? 'items-baseline gap-xxs' : 'flex-col'}`} {...rest}>
      <dt className={`${row ? 'text-s' : 'text-xs'} text-neutral-7`}>{label}</dt>
      <dd className="order-first m-0 font-data text-m font-heavy">{value}</dd>
    </div>
  );
}
