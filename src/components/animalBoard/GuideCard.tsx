// An animal's field guide while its round plays (plan 045; its sections: plan 2026-12-30-cc-animal-page, item 9): the
// photo with its class and order, then a section per question category, each question beside the traits and signs that bear
// on it. It hides what answers the round's questions (spoilers.ts). Rule out and the round's one name (plan 053) are here.
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Ban, Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from 'motion/react';
import { PENCIL_POINTS, type AnimalRound } from '@/clueGame/animalBoard';
import { clueFace } from '@/clueGame/clueFaces';
import { guideSections, type GuideSection } from '@/clueGame/guideSections';
import type { PoolSpecies } from '@/clueGame/pool';
import { rankLabel, type Animal } from '@/clueGame/questionMatch';
import { CARD_PHOTO_PX } from '@/clueGame/speciesInfo';
import { isKept, type KeptBack } from '@/clueGame/spoilers';
import { LABEL, NOTICE, Sheet } from '@/components/clueGame/Sheet';
import { PhotoCredit } from '@/components/clueGame/SpeciesPortrait';
import { SMALL } from '@/lib/motion';
import { SuspectPhoto } from './AnimalCard';
import { CHIP, SignChip } from './AnimalSheets';
import { CategoryMark } from './CategoryMark';

/** Horizontal travel (px) that counts as a swipe on the title row. */
const SWIPE = 40;
/** Set once the photo row has nudged sideways, to show it swipes (plan 048). */
const GUIDE_SWIPE_HINT_KEY = 'critter-connect:guide-swipe-hint:v1';
/** The groups it names; the family's plain name can answer a question, so it is never here. */
const RANKS = [{ rank: 'class', label: 'Class' }, { rank: 'order', label: 'Order' }] as const;

type PencilValue = 'yes' | 'no';

/** Drawn only while the round plays (AnimalGame), so an answer not scouted yet is always still open. */
export function GuideCard({ animal, speciesById, round, kept, inChapter, top, pencil, onPencil, onMark, onName, onShow, onClose }: {
  animal: Animal; speciesById: Map<number, PoolSpecies>; round: AnimalRound;
  /** What the round keeps back of its animals. */
  kept: KeptBack | null;
  /** On a chapter's board: no score. */
  inChapter: boolean;
  /** The board's top edge (px from the viewport top): the drawer reaches up to it. */
  top: number;
  pencil: Readonly<Record<string, PencilValue>>;
  /** Pencil a guess for a hidden answer (null clears it), right here while reading the guide. */
  onPencil: (tag: string, value: PencilValue | null) => void;
  onMark: (ruledOut: boolean) => void;
  /** Plan 053: name this animal as the one caught on camera (once a round; right finds it, wrong loses the round). */
  onName: () => void;
  /** Show another animal's guide: arrows, ←/→, a swipe (wrapping 5 -> 1), or its number. */
  onShow: (id: number) => void;
  onClose: () => void;
}) {
  const { suspects } = round;
  const species = speciesById.get(animal.id);
  const index = suspects.indexOf(animal.id);
  const at = (by: number) => suspects[(index + by + suspects.length) % suspects.length];
  // The new photo slides in from the side it was flipped toward.
  const [dir, setDir] = useState<1 | -1>(1);
  const show = (id: number, by: 1 | -1) => { setDir(by); onShow(id); };
  const step = (by: 1 | -1) => show(at(by), by);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // Plan 048: the photo row follows the finger; a drag past a quarter of its width (or a flick) flips.
  const x = useMotionValue(0);
  const dragged = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const onDragEnd = (_event: unknown, info: PanInfo) => {
    const width = row.current?.offsetWidth ?? 300;
    const dx = info.offset.x;
    if (Math.abs(dx) > width / 4 || (Math.abs(info.velocity.x) > 400 && Math.abs(dx) > SWIPE / 2)) step(dx < 0 ? 1 : -1);
  };
  // Once ever: nudge the row sideways so the next photo peeks out further.
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    try {
      if (window.localStorage.getItem(GUIDE_SWIPE_HINT_KEY)) return;
      window.localStorage.setItem(GUIDE_SWIPE_HINT_KEY, '1');
    } catch { return; }
    const nudge = animate(x, [0, -24, 0], { duration: 0.7, delay: 0.5, ease: 'easeInOut' });
    return () => nudge.stop();
  }, [reduce, x]);
  const released = round.released.includes(animal.id);
  const marked = round.marked.includes(animal.id);
  // Naming asks twice: one try, and a wrong one loses the round. A new animal's guide, or one ruled out from the grid, starts unasked.
  const [confirming, setConfirming] = useState(false);
  // Plan 054: a right name scores the pencil marks once an animal is ruled out (`pencilBonus`).
  const scored = !inChapter && round.fewestIn < round.suspects.length
    && round.suspects.some((id, i) => id !== animal.id && !round.released.includes(id) && round.orders.some(order => !order.seen[i] && pencil[`${id}:${order.tag}`]));
  useEffect(() => setConfirming(false), [animal.id, marked]);
  const sections = guideSections(animal, round.orders, kept);
  return (
    <Sheet
      // At least two lines tall so the body doesn't jump between short and long names; never clipped (grades 6-12 must
      // read it whole). No number badge: the number tiles under it already show which animal this is.
      title={<span data-guide-name className="flex min-h-[2lh] items-center">{animal.name}</span>}
      center
      before={<button type="button" onClick={() => step(-1)} className="btn btn-ghost btn-icon shrink-0" aria-label="Previous animal"><ChevronLeft className="h-5 w-5" /></button>}
      after={<button type="button" onClick={() => step(1)} className="btn btn-ghost btn-icon shrink-0" aria-label="Next animal"><ChevronRight className="h-5 w-5" /></button>}
      detail={(
        <span className="flex gap-xxs" role="group" aria-label={`Animal ${index + 1} of ${suspects.length}`}>
          {suspects.map((id, i) => (
            <button
              key={id}
              type="button"
              data-guide-number={i + 1}
              aria-label={`Animal ${i + 1}`}
              aria-current={i === index || undefined}
              onClick={() => { if (i !== index) show(id, i > index ? 1 : -1); }}
              className={`h-6 w-6 rounded-xs font-data text-xs ${i === index ? 'bg-neutral-10 text-neutral-1' : 'bg-neutral-3 text-neutral-8'}`}
            >
              {i + 1}
            </button>
          ))}
        </span>
      )}
      headerProps={{
        className: 'touch-pan-y',
        onPointerDown: event => { swipe.current = { x: event.clientX, y: event.clientY }; },
        onPointerUp: event => {
          const start = swipe.current;
          swipe.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(event.clientY - start.y)) step(dx < 0 ? 1 : -1);
        },
        onPointerCancel: () => { swipe.current = null; },
      }}
      bodyProps={{ ref: body, role: 'region', 'aria-label': `About the ${animal.name}` }}
      onKeyDown={event => {
        if ((event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const focused = document.activeElement;
        step(event.key === 'ArrowLeft' ? -1 : 1);
        // The next animal can lack the button that had the focus (a pencil where its answer is known): the keys go on from the text.
        requestAnimationFrame(() => { if (!focused?.isConnected) body.current?.focus({ preventScroll: true }); });
      }}
      onClose={onClose}
      modeless
      top={top}
      footer={released ? undefined : confirming ? (
        <div className="flex flex-1 flex-col gap-xs" data-name-confirm>
          <p className="m-0 text-s text-neutral-8" role="status"><b className="font-medium text-neutral-10">One try only.</b> Right, and you find it (★){scored && `, plus a bonus for your pencil marks on the other animals: right ones add, wrong ones take away (${PENCIL_POINTS.sharpAt} or more from ${PENCIL_POINTS.sharpPencils}+ marks, none wrong: a second ★ and a Sharp eye badge)`}. Wrong, and the round is lost.</p>
          <div className="flex gap-xs">
            {/* Focus lands here: the button that opened the ask is gone. */}
            <button type="button" onClick={() => setConfirming(false)} className="btn btn-outline flex-1" autoFocus>Back</button>
            <button type="button" onClick={onName} className="btn btn-primary flex-1">Yes, it&apos;s this one</button>
          </div>
        </div>
      ) : (
        <>
          <button type="button" onClick={() => { onMark(!marked); onClose(); }} className={`btn flex-1 ${marked ? 'btn-outline' : 'btn-danger'}`}>
            {!marked && <Ban className="h-5 w-5" aria-hidden="true" />}
            {marked ? 'Bring back' : 'Rule out'}
          </button>
          {!marked && (
            <button type="button" onClick={() => setConfirming(true)} className="btn btn-primary flex-1" data-name-it>
              <Camera className="h-5 w-5" aria-hidden="true" />
              It&apos;s this one!
            </button>
          )}
        </>
      )}
    >
      {marked && !released && (
        <p className={`${NOTICE} mb-s bg-error-transparent`} role="status">
          <Ban className="mt-xxs h-4 w-4 shrink-0 text-error" aria-hidden="true" />
          <span><b className="font-medium">Ruled out:</b> it wanders a step toward the edge each move, or leaves at once when a gem next to it is cleared. If it&apos;s the one caught on camera, it escapes! Bring it back to stop it.</span>
        </p>
      )}
      {released && (
        <p className={`${NOTICE} mb-s bg-neutral-3`} role="status">
          <ArrowUpRight className="mt-xxs h-4 w-4 shrink-0 text-neutral-7" aria-hidden="true" />
          <span><b className="font-medium">Released:</b> not the one caught on camera.</span>
        </p>
      )}
      <motion.div
        ref={row}
        data-guide-swipe
        className="relative flex select-none gap-s"
        style={{ x }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.5}
        onPointerDownCapture={() => { dragged.current = false; }}
        onDragStart={() => { dragged.current = true; }}
        onDragEnd={onDragEnd}
        // Swallow only the pointer click that ends a drag; keyboard clicks (detail 0) still reach the photo's credit.
        onClickCapture={event => { if (dragged.current && event.detail > 0) { event.preventDefault(); event.stopPropagation(); } }}
      >
        {/* The neighbours' photos peek in from the sheet's edges: there is more to either side. */}
        <GuidePeek species={speciesById.get(at(-1))} side="left" />
        <GuidePeek species={speciesById.get(at(1))} side="right" />
        <figure className="m-0 flex w-36 shrink-0 flex-col gap-xxs">
          <span className="block aspect-[4/3] overflow-hidden rounded-xs bg-neutral-3">
            <motion.span key={animal.id} className={`block h-full w-full ${marked || released ? 'grayscale' : ''}`} initial={{ opacity: 0, x: dir * 32 }} animate={{ opacity: 1, x: 0 }} transition={SMALL}>
              <SuspectPhoto species={species} size={CARD_PHOTO_PX} loaded />
            </motion.span>
          </span>
          {species?.photo && <figcaption className="truncate text-xxs"><PhotoCredit photo={species.photo} /></figcaption>}
        </figure>
        <div className="flex min-w-0 flex-1 flex-col gap-xs [overflow-wrap:anywhere]">
          <p className="m-0 italic text-neutral-7" lang="la">{animal.scientificName}</p>
          <dl className="m-0 flex flex-col gap-xxs">
            {RANKS.filter(({ rank }) => !isKept(kept, animal.id, rank)).map(({ rank, label }) => (
              <div key={rank} data-guide-rank={rank}>
                <dt className="text-xs text-neutral-7">{label}</dt>
                <dd className="m-0">{rankLabel(animal.familyTree[rank])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
      {!marked && round.orders.some(order => !order.seen[index]) && <p className="m-0 mt-s text-xs text-neutral-7" data-pencil-hint>Pencil a guess where you haven&apos;t scouted</p>}
      <div className="mt-s flex flex-col">
        {sections.map(section => <Section key={section.category} section={section} index={index} disabled={marked} guessOf={tag => pencil[`${animal.id}:${tag}`]} onPencil={onPencil} />)}
      </div>
    </Sheet>
  );
}

/** A question category: its questions, each with this animal's answer or the two pencil buttons, then its traits and signs. */
function Section({ section: { category, orders, chips }, index, disabled, guessOf, onPencil }: {
  section: GuideSection;
  /** The animal's place among the suspects. */
  index: number;
  /** A ruled-out animal takes no pencil (animalSession). */
  disabled: boolean;
  guessOf: (tag: string) => PencilValue | undefined;
  onPencil: (tag: string, value: PencilValue | null) => void;
}) {
  return (
    <section data-guide-section={category} className="flex flex-col gap-xs py-s shadow-[inset_0_1px_0_0_var(--neutral-4)]">
      <h3 className={LABEL}><CategoryMark category={category} /></h3>
      {orders.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-xxs p-0">
          {orders.map(order => (
            <li key={order.tag} data-answer-tag={order.tag} className="flex min-h-11 items-center gap-s rounded-s bg-neutral-2 px-s py-xxs">
              <span className="w-6 shrink-0 text-center text-m" aria-hidden="true">{clueFace(order.tag)}</span>
              <span className="min-w-0 flex-1">{order.short}</span>
              {order.seen[index] ? <Answer yes={order.row[index]} /> : <PencilButtons question={order.question} guess={guessOf(order.tag)} disabled={disabled} onPencil={value => onPencil(order.tag, value)} />}
            </li>
          ))}
        </ul>
      )}
      {chips.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-xxs p-0">
          {chips.map(({ tag, text, isSign }) => (isSign ? <SignChip key={tag} tag={tag} /> : <li key={tag} data-trait={tag} className={CHIP}>{text}</li>))}
        </ul>
      )}
    </section>
  );
}

function Answer({ yes }: { yes: boolean }) {
  return (
    <b className={`flex w-20 shrink-0 -rotate-2 justify-center rounded-xs py-xxs font-heavy uppercase ${yes ? 'bg-color-1-transparent text-color-1 shadow-[inset_0_0_0_2px_var(--color-1)]' : 'bg-neutral-3 text-neutral-7 shadow-[inset_0_0_0_2px_var(--neutral-5)]'}`}>
      {yes ? 'yes' : 'no'}
    </b>
  );
}

function PencilButtons({ question, guess, disabled, onPencil }: { question: string; guess: PencilValue | undefined; disabled: boolean; onPencil: (value: PencilValue | null) => void }) {
  return (
    <span className="grid w-20 shrink-0 grid-cols-2 gap-xxs" role="group" aria-label={`${question} Not scouted`}>
      {(['yes', 'no'] as const).map(value => (
        <button
          key={value}
          type="button"
          data-pencil-guide={value}
          disabled={disabled}
          aria-pressed={guess === value}
          aria-label={`${question} Pencil ${value}`}
          onClick={() => onPencil(guess === value ? null : value)}
          className={`pencil-mark h-9 rounded-xs text-m outline-dashed disabled:opacity-50 outline-1 -outline-offset-1 ${guess === value ? 'bg-neutral-4 text-neutral-10 outline-neutral-7' : 'text-neutral-7 outline-control-edge'}`}
        >
          {value}
        </button>
      ))}
    </span>
  );
}

/** A sliver of the previous (left) or next (right) animal's photo, in the sheet's side padding. */
function GuidePeek({ species, side }: { species: PoolSpecies | undefined; side: 'left' | 'right' }) {
  return (
    <span className={`pointer-events-none absolute top-0 aspect-[1/9] w-3 overflow-hidden bg-neutral-3 opacity-70 ${side === 'left' ? '-left-6 rounded-r-xs' : '-right-6 rounded-l-xs'}`} aria-hidden="true">
      <span className={`absolute inset-y-0 w-36 ${side === 'left' ? 'right-0' : 'left-0'}`}><SuspectPhoto species={species} size={CARD_PHOTO_PX} loaded /></span>
    </span>
  );
}
