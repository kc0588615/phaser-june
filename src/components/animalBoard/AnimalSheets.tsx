// The sheets over the animal board (plan 044): the witness notes, the menu, out of moves (a last name), and how to play
// (with a worked comparison on made-up answers, never the live round's). An animal's field guide is in GuideCard, the
// round's end in RoundEndSheet. Players see the mystery as "the one caught on camera".
import Link from 'next/link';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, Camera, ChevronRight, CircleHelp, Gem, Globe2, Heart, HeartCrack, NotebookPen } from 'lucide-react';
import { motion } from 'motion/react';
import { PENCIL_POINTS, type AnimalRound } from '@/clueGame/animalBoard';
import { RIGHT_PER_DOT } from '@/clueGame/categoryDots';
import { clueFace } from '@/clueGame/clueFaces';
import { columnLabel } from '@/clueGame/questionMatch';
import { signCategory, signPhrase } from '@/clueGame/signs';
import { GlossaryText } from '@/components/clueGame/GlossaryText';
import { Sheet } from '@/components/clueGame/Sheet';
import { useEscapeKey } from '@/components/clueGame/useEscapeKey';
import { setUsUnitsOn, useUnits, useUsUnits } from '@/components/clueGame/useUnits';
import { backdropMotion, dialogMotion, drawerUpMotion, useOverlayPresence } from '@/lib/motion';
import { currentTheme, setTheme } from '@/lib/theme';
import { CategoryMark } from './CategoryMark';
import { FaceIcon } from './FaceIcon';
import type { ChapterText } from './useAnimalSession';

export const ANIMAL_HOW_TO_KEY = 'critter-connect:animal-board-how-to:v6';

/** The small category word under an answer or a witness note (plan 055). */
const MARK_CAPTION = 'text-xxs font-medium uppercase text-neutral-7';
/** A small square holding an animal's number this round, or a question's emoji. */
const TILE = 'grid shrink-0 place-items-center rounded-xs bg-neutral-3';

/** A trait or a sign on the field guide, a sign in the witness notes. */
export const CHIP = 'rounded-xs bg-neutral-3 px-xs text-xs font-medium text-neutral-8';
/** A sign's chip (its label), shared by the field guide and the witness notes. */
export function SignChip({ tag, as: Tag = 'li' }: { tag: string; as?: 'li' | 'span' }) {
  return <Tag data-sign={tag} className={CHIP}>{signPhrase(tag)}</Tag>;
}

export function NotesSheet({ round, onClose }: { round: AnimalRound; onClose: () => void }) {
  return (
    <Sheet
      title={<>Witness notes <span className="font-data text-neutral-7">{round.notes.length}</span></>}
      before={<span className="grid h-9 w-9 shrink-0 place-items-center rounded-xs bg-notes/15 text-notes" aria-hidden="true"><NotebookPen className="h-5 w-5" /></span>}
      detail={<p className="m-0 text-xs text-neutral-7">What witnesses saw the camera&apos;s animal do or have</p>}
      onClose={onClose}
    >
      <NotesList round={round} />
    </Sheet>
  );
}

/** The round's witness notes (or how to get one). In a drawer on phones, beside the board on desktop. */
export function NotesList({ round }: { round: AnimalRound }) {
  const count = round.suspects.length;
  if (round.notes.length === 0) {
    return (
      <p className="m-0 flex items-start gap-s rounded-s p-m text-s text-neutral-8 outline-dashed outline-1 -outline-offset-1 outline-neutral-5">
        <Gem className="h-6 w-6 shrink-0 text-notes" aria-hidden="true" />
        <span>Match next to a glowing <b className="font-medium text-neutral-10">purple witness gem</b> to get a note about the camera&apos;s animal: something it does or has, and how many of the {count} animals share it.</span>
      </p>
    );
  }
  return (
    <ol className="m-0 flex list-none flex-col gap-xs p-0">
      {round.notes.map(note => (
        <li key={note.sign} data-witness-sign={note.sign} className="flex flex-col gap-xs rounded-s bg-notes/15 p-s">
          <p className="m-0 text-m"><GlossaryText text={note.text} /></p>
          {/* The chips sit outside MARK_CAPTION, so they match the field guide's (not uppercase); "or" keeps alternatives from reading as AND. */}
          <p className="m-0 flex flex-wrap items-center gap-xxs">
            <CategoryMark category={signCategory(note.sign)} small className={MARK_CAPTION} />
            <SignChip tag={note.sign} as="span" />
            {note.also.map(alt => (
              <Fragment key={alt}>
                <span className="text-xxs text-neutral-7">or</span>
                <SignChip tag={alt} as="span" />
              </Fragment>
            ))}
          </p>
          <p className="m-0 flex items-center gap-xs text-xs text-neutral-7">
            <span className="flex gap-xxs" aria-hidden="true">
              {Array.from({ length: count }, (_, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < note.fits ? 'bg-notes' : 'bg-notes/25'}`} />)}
            </span>
            <span><b className="font-data font-medium text-neutral-10">{note.fits} of {count}</b> field guides say this too</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

/** A small fact beside others in the menu's head. */
const FACT = 'rounded-xs bg-neutral-3 px-xs py-xxs text-xs text-neutral-8';
/** A grouped list of rows, cc Menu style: one surface, rows split by a line. */
const GROUP = 'm-0 flex list-none flex-col overflow-hidden rounded-s bg-neutral-3 p-0';
const MENU_ROW = 'flex min-h-13 w-full items-center gap-s px-s text-left text-m font-medium text-neutral-10 no-underline hover:bg-neutral-4 focus-visible:-outline-offset-2 [li:not(:last-child)>&]:shadow-[inset_0_-1px_0_0_var(--neutral-4)]';

function MenuLink({ icon, children, ...action }: { icon: ReactNode; children: ReactNode } & ({ href: string } | { onClick: () => void })) {
  const inner = <>{icon}<span className="flex-1">{children}</span><ChevronRight className="h-5 w-5 text-neutral-6" aria-hidden="true" /></>;
  return <li>{'href' in action ? <Link href={action.href} className={MENU_ROW}>{inner}</Link> : <button type="button" onClick={action.onClick} className={MENU_ROW}>{inner}</button>}</li>;
}

/** cc Switch: a row that flips a setting. */
function SwitchRow({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button type="button" role="switch" aria-checked={on} onClick={onToggle} className={MENU_ROW}>
        <span className="flex-1">{label}</span>
        <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-color-1' : 'bg-control-edge'}`} aria-hidden="true">
          <span className={`absolute top-xxs h-5 w-5 rounded-full bg-neutral-1 transition-[left] ${on ? 'left-6' : 'left-xxs'}`} />
        </span>
      </button>
    </li>
  );
}

/** One question's gems, as the grid shows them. */
interface MenuGem { tag: string; gem: AnimalRound['orders'][number]['gem']; have: number; answer: 'yes' | 'no' | null }

/** The menu: the place and trail, each question's gems so far (or the camera's answer), then the globe, the journal, how to play, sound, auto rule-out, units and dark mode, then the seed. */
export function GameMenu({ title, stats, hearts, gems, orderSize, seed, replayPath, soundOn, onSound, autoRuleOut, onAutoRuleOut, onJournal, onHelp, onClose }: {
  title: string;
  /** Where the trail stands ([label, value]), or a chapter's board ([line]); null while loading. */
  stats: Array<[label: string, value?: string | number]> | null;
  /** Left, of how many; null on a chapter's board. */
  hearts: [number, number] | null;
  /** In column order. */
  gems: MenuGem[];
  /** Gems a question needs. */
  orderSize: number;
  /** This session's seed, and the address that deals the same animals again. */
  seed: number;
  replayPath: string;
  soundOn: boolean; onSound: () => void;
  /** On by default: the game rules out animals whose shown answer doesn't match the camera's. */
  autoRuleOut: boolean; onAutoRuleOut: () => void;
  onJournal: () => void; onHelp: () => void; onClose: () => void;
}) {
  const usUnits = useUsUnits(), inUnits = useUnits();
  // The menu only mounts after a tap, so reading <html> here can't mismatch the server render.
  const [dark, setDark] = useState(() => currentTheme() === 'dark');
  const toggleDark = () => { setTheme(dark ? 'light' : 'dark'); setDark(!dark); };
  // Full screen hides the browser's bars so the board can grow (the layout follows the screen). iPhones can't.
  const canFull = document.fullscreenEnabled;
  const [full, setFull] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const onChange = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggleFull = () => { (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); };
  const icon = 'h-5 w-5 shrink-0 text-color-1';
  return (
    <Sheet
      title={title}
      detail={stats ? (
        <p className="m-0 flex flex-wrap gap-xxs">
          {stats.map(([label, value], i) => (
            <Fragment key={label}>
              <span className={FACT}>{label}{value !== undefined && <> <b className="font-data font-medium text-neutral-10">{value}</b></>}</span>
              {i === 0 && hearts && (
                <span className={`${FACT} flex items-center`} role="img" aria-label={`${hearts[0]} of ${hearts[1]} hearts`}>
                  {Array.from({ length: hearts[1] }, (_, at) => <Heart key={at} className={`h-3 w-3 ${at < hearts[0] ? 'fill-error text-error' : 'text-control-edge'}`} aria-hidden="true" />)}
                </span>
              )}
            </Fragment>
          ))}
        </p>
      ) : <p className="m-0 text-xs text-neutral-7">Loading animals…</p>}
      onClose={onClose}
    >
      {gems.length > 0 && (
        <ul aria-label="Gems" className="m-0 mb-s flex list-none gap-xxs p-0">
          {gems.map(({ tag, gem, have, answer }) => (
            <li key={tag} data-menu-gem={tag} className="flex min-w-0 flex-1 flex-col items-center gap-xxs rounded-xs bg-neutral-3 px-xxs py-xs text-center text-xs text-neutral-8">
              <FaceIcon gem={gem} face={clueFace(tag)} className="h-6 w-6 text-[13px]" />
              <b className="font-medium text-neutral-10">{answer ? (answer === 'yes' ? 'Yes' : 'No') : `${have} of ${orderSize}`}</b>
              <span lang="en">{inUnits(columnLabel(tag))}</span>
            </li>
          ))}
        </ul>
      )}
      <nav aria-label="Go to">
        <ul className={GROUP}>
          <MenuLink href="/" icon={<Globe2 className={icon} aria-hidden="true" />}>Back to the globe</MenuLink>
          <MenuLink onClick={onJournal} icon={<BookOpen className={icon} aria-hidden="true" />}>Field journal</MenuLink>
          <MenuLink onClick={onHelp} icon={<CircleHelp className={icon} aria-hidden="true" />}>How to play</MenuLink>
        </ul>
      </nav>
      <ul className={`${GROUP} mt-s`} aria-label="Settings">
        <SwitchRow label="Sound" on={soundOn} onToggle={onSound} />
        <SwitchRow label="Auto rule-out" on={autoRuleOut} onToggle={onAutoRuleOut} />
        <SwitchRow label="Pounds and feet" on={usUnits} onToggle={() => setUsUnitsOn(!usUnits)} />
        <SwitchRow label="Dark mode" on={dark} onToggle={toggleDark} />
        {canFull && <SwitchRow label="Full screen" on={full} onToggle={toggleFull} />}
      </ul>
      <p className="m-0 mt-s text-center text-xxs text-neutral-7 [overflow-wrap:anywhere]">Seed {seed} · replay these animals at {replayPath}</p>
    </Sheet>
  );
}

export function OutOfMovesSheet({ round, chapterText, nameOf, onName }: { round: AnimalRound; chapterText: ChapterText; nameOf: (id: number) => string; onName: (id: number | null) => void }) {
  const Icon = chapterText ? Camera : HeartCrack;
  const left = round.suspects.filter(id => !round.released.includes(id));
  const presence = useOverlayPresence();
  return (
    <div className="fixed inset-0 z-[8200] flex items-end justify-center" {...presence} aria-label="Out of moves">
      <motion.div className="absolute inset-0 bg-neutral-10-transparent" aria-hidden="true" {...backdropMotion} />
      <motion.div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-m bg-neutral-1 p-l pb-[max(var(--space-l),env(safe-area-inset-bottom))] text-s text-neutral-10 shadow-m" {...drawerUpMotion}>
        <div className="flex items-start gap-s">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-s bg-error-transparent text-error" aria-hidden="true"><Icon className="h-6 w-6" /></span>
          <div>
            <h2 className="m-0 text-m font-medium">Out of moves!</h2>
            <p className="m-0 mt-xxs text-s text-neutral-7"><b className="font-medium text-neutral-10">Which one was it?</b> Name it right and you find it (★). {chapterText?.outOfMoves ?? 'Wrong, or skip, and you lose a heart.'}</p>
          </div>
        </div>
        <ul className="m-0 mt-m flex list-none flex-col gap-xs p-0" aria-label="Animals still on the board">
          {left.map(id => (
            <li key={id}>
              <button type="button" onClick={() => onName(id)} className="flex min-h-14 w-full items-center gap-s rounded-s bg-neutral-3 px-s text-left text-m font-medium text-neutral-10 hover:bg-neutral-4">
                <span className={`${TILE} h-7 w-7 bg-neutral-1 font-data text-s`} aria-hidden="true">{round.suspects.indexOf(id) + 1}</span>
                <span className="flex-1">{nameOf(id)}</span>
                <ChevronRight className="h-5 w-5 text-neutral-6" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => onName(null)} className="btn btn-ghost mx-auto mt-xs flex">Skip</button>
      </motion.div>
    </div>
  );
}

/** How to play, step 1: one column of a made-up grid, and the player decides whether animal 2 can be the camera's. */
function CompareExample() {
  const [pick, setPick] = useState<'yes' | 'no' | null>(null);
  return (
    <span className="mt-xs flex flex-col gap-xs rounded-s bg-neutral-2 p-s">
      <span className="grid grid-cols-[1fr_64px] items-center gap-x-xs gap-y-xxs text-neutral-10" aria-label="Example: active at night? The camera says Yes. Animal 2 says No." role="img">
        <span className="text-neutral-7">The camera&apos;s answer</span>
        <span className="flex flex-col items-center">
          <span className="flex items-center gap-xxs">🌙 <span className="rounded-xs bg-emphasis-icon px-[3px] text-xs font-heavy text-on-emphasis-icon">Yes</span></span>
          <span className="text-xs text-neutral-7">Night?</span>
        </span>
        <span className="flex items-center gap-xs"><span className={`${TILE} h-7 w-7 font-data text-s`}>2</span>Animal 2</span>
        <span className="text-center text-m text-neutral-7">No</span>
      </span>
      <span>Can animal 2 be the one caught on camera?</span>
      <span className="flex gap-xs">
        {(['yes', 'no'] as const).map(answer => (
          <button key={answer} type="button" onClick={() => setPick(answer)} aria-pressed={pick === answer} className={`btn flex-1 ${pick === answer ? 'btn-primary' : 'btn-outline'}`}>{answer === 'yes' ? 'Yes' : 'No'}</button>
        ))}
      </span>
      {pick && (
        <span role="status" className={pick === 'no' ? 'text-neutral-10' : 'text-error'}>
          {pick === 'no'
            ? <><b>Right!</b> The camera saw a night animal, and animal 2 isn&apos;t one. Rule it out.</>
            : <>Look again: in the 🌙 column, the camera says <b>Yes</b> and animal 2 says <b>No</b>. They don&apos;t match, so it can&apos;t be the one.</>}
        </span>
      )}
    </span>
  );
}

/** How to play: three steps that get a first round going, the rest in a closed "More tips". "Let's play" sits outside the scrolling body. */
export function AnimalHowToPlay({ rules, autoRuleOut, inChapter, onClose }: { rules: AnimalRound['rules']; autoRuleOut: boolean; inChapter: boolean; onClose: () => void }) {
  useEscapeKey(onClose);
  const presence = useOverlayPresence();
  const steps: ReactNode[] = [
    <>Your trail camera caught one of the <b>{rules.suspects} animals</b> on the board. Which one? Each column is a question, with the <b>camera&apos;s answer</b> at the top. Each row is an animal. Try it:<CompareExample /></>,
    <>Swap gems to make a line of 3. Matching a question&apos;s gems fills its <b>ring</b>. A full ring reveals the camera&apos;s answer: <b>Yes</b> or <b>No</b>.</>,
    <>Match gems next to an animal&apos;s card on the board to see its answer. If its answer doesn&apos;t match the camera&apos;s, {autoRuleOut
      ? <>that animal is ruled out for you. To rule one out yourself, <b>drag its photo</b> to the right in the grid.</>
      : <><b>drag its photo</b> to the right in the grid to rule it out.</>}</>,
  ];
  const tips: ReactNode[] = [
    <>Each animal&apos;s answers start hidden as <b>dots</b>. <b>Scout</b> them: clear a gem next to an animal&apos;s card to reveal its answer to that gem&apos;s question. Know one already? Tap a dot to pencil a guess, then scout it to check. Guesses rule nothing out.</>,
    <>Hold a dot to <b>highlight</b> it: that question&apos;s gems glow next to the animal&apos;s card until you scout it. Hold a gem at the top of a column and all those gems glow until the camera answers. Hold an animal&apos;s photo to open its <b>field guide</b> and pencil guesses as you read.</>,
    <><b>Drag over several dots</b> to guess them all at once: Yes, No or Clear. By keyboard: Shift and the arrow keys, then Y, N or Delete.</>,
    <>Each right guess you scout fills part of a <b>category dot</b>: body, habits, habitat, range or life cycle. {RIGHT_PER_DOT} fill a dot, five full dots make a set. Your journal keeps them.</>,
    <>After each move, <b>Auto rule-out</b> rules out every animal with a shown answer that doesn&apos;t match; turn it off in the menu to do it all yourself. Drag a ruled-out photo again to bring it back. A ruled-out animal <b>wanders</b> a step toward the edge after each move and leaves the board there (bring it back to stop it, unless Auto rule-out is on and it doesn&apos;t match). Clear a gem next to it to release it now: your own match leaves a <b>line gem</b> in its place. Release every look-alike: the last one is your find. <b>Rule out the one caught on camera and it escapes!</b></>,
    <>Sure already? Open its field guide and tap <b>It&apos;s this one!</b> You get one try a round, even when the moves run out: right is a find worth ★, wrong loses the round.{!inChapter && <> Once you&apos;ve ruled one out, a right name also scores your <b>pencil marks</b> on the other animals: each right one adds (harder kinds of questions more), each wrong one takes away, and calling more kinds, or naming it with more animals still in (the fewest you&apos;ve had in this round), multiplies it. A bonus of {PENCIL_POINTS.sharpAt} or more from {PENCIL_POINTS.sharpPencils} or more pencil marks, none wrong, earns a second ★ and a 🎯 <b>Sharp eye</b> badge on that animal&apos;s journal page.</>}</>,
    <>Glowing purple <b>witness gems</b> give a note about the camera&apos;s animal and how many of the {rules.suspects} share it.</>,
    inChapter ? <>{rules.moves} moves a round.</> : <>{rules.moves} moves a round, {rules.trailRounds} rounds a trail, {rules.hearts} hearts. A lost round costs a heart.</>,
  ];
  return (
    <div className="fixed inset-0 z-[8100] grid place-items-center p-m pt-[max(var(--space-m),env(safe-area-inset-top))]" {...presence} aria-labelledby="animal-how-title">
      <motion.div className="absolute inset-0 bg-neutral-10-transparent" aria-hidden="true" {...backdropMotion} />
      {/* min-h-0: a grid item's auto min-height is its content, which beats max-h-full on short phones (360x640). */}
      <motion.div className="relative flex max-h-full min-h-0 w-full max-w-md flex-col gap-m rounded-m bg-neutral-1 p-l text-s text-neutral-10 shadow-m" {...dialogMotion}>
        <h2 id="animal-how-title" className="m-0 shrink-0 text-m font-medium">How to play</h2>
        <div data-how-body className="flex min-h-0 flex-col gap-m overflow-y-auto text-s text-neutral-8 [&_b]:font-medium [&_b]:text-neutral-10">
          <ol data-how-steps className="m-0 flex list-none flex-col gap-s p-0">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-s">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-color-1-transparent font-data text-xs font-medium text-neutral-10" aria-hidden="true">{i + 1}</span>
                <span className="min-w-0">{step}</span>
              </li>
            ))}
          </ol>
          <details data-more-tips className="rounded-s bg-neutral-2 px-s">
            <summary className="cursor-pointer rounded-s py-xs text-s font-medium text-neutral-10">More tips</summary>
            <ul className="m-0 flex list-none flex-col gap-s p-0 pb-s">
              {tips.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </details>
        </div>
        <button type="button" onClick={onClose} className="btn btn-primary shrink-0">Let&apos;s play</button>
      </motion.div>
    </div>
  );
}
