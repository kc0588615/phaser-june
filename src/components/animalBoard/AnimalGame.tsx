// The animal board screen (plans 044, 045), the same for a continent's rounds and a chapter's. Mobile-first: the picture
// panel (RoundPanel) on top, with the status line (when the phone is tall enough, globals.css `roomy`), the witness notes'
// button and, over its picture, the menu button; then the evidence grid (its corner: the category dots and the moves left); then the board,
// which is as tall as the screen is wide. A tall phone's spare height grows the panel and the grid's rows.
// From the md breakpoint the board takes the left, the panel and the grid the right; from
// lg the witness notes fill the space below them (no notes drawer there, unless the window is too short for a note).
// In the grid, an animal's name pill picks it (tap), opens its field guide (hold)
// and rules it out (slide right).
import Head from 'next/head';
import { flushSync } from 'react-dom';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Gem, Menu, NotebookPen } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { sharpEye, type AnimalLogEntry, type Pencil } from '@/clueGame/animalBoard';
import { foldDots, rightCells, type Dots, type Gain } from '@/clueGame/categoryDots';
import { clueFace } from '@/clueGame/clueFaces';
import { groupIn, originName, type Origin } from '@/clueGame/origin';
import { countsByTag } from '@/clueGame/progress';
import { isAnimalClass } from '@/clueGame/questionMatch';
import { NOTHING, type PanelFocus, type PanelKnown } from '@/clueGame/roundPanel';
import { signPhrase } from '@/clueGame/signs';
import { keptBack } from '@/clueGame/spoilers';
import { cardPhotoUrls } from '@/clueGame/speciesInfo';
import { EventBus, type BoardKey, type EventPayloads } from '@/game/EventBus';
import { reducedMotion } from '@/game/motion';
import { isSoundOn, setSoundOn, sfx, wakeOnFirstGesture } from '@/game/sfx';
import { JournalSheet } from '@/components/clueGame/JournalSheet';
import { PhaserGame } from '@/components/clueGame/PhaserGame';
import { useFinishedRounds } from '@/components/clueGame/useFinishedRounds';
import { useJournal } from '@/components/clueGame/useJournal';
import { useRanges } from '@/components/clueGame/useRanges';
import { useRightGuesses } from '@/components/clueGame/useRightGuesses';
import { InUnits, useUnits } from '@/components/clueGame/useUnits';
import { explorePath } from '@/lib/explorePath';
import { LARGE } from '@/lib/motion';
import { loadPictures } from '@/lib/pictures';
import { ANIMAL_HOW_TO_KEY, AnimalHowToPlay, GameMenu, NotesList, NotesSheet, OutOfMovesSheet } from './AnimalSheets';
import { CategoryDots } from './CategoryDots';
import { EvidenceGrid } from './EvidenceGrid';
import { Face } from './FaceIcon';
import { GuideCard } from './GuideCard';
import { NotesButton } from './NotesButton';
import { RoundEndSheet, roundEndAnnouncement } from './RoundEndSheet';
import { RoundPanel } from './RoundPanel';
import { HINT_TEXT, STAYS_OUT, hintStage, hintText, witnessOnBoard } from './roundHint';
import { BOARD_KEYS_HINT, StatusTicker, type NowKind } from './StatusTicker';
import { useAnimalSession, type ChapterBoard } from './useAnimalSession';
import { useCardCover, type Cover } from './useCardCover';
import type { CardStop } from './useCardStops';
import { usePanelFocus } from './usePanelFocus';
import { useShownOrders } from './useShownOrders';

/** Set once the slide-to-rule-out hint has played. */
const SLIDE_HINT_KEY = 'critter-connect:slide-hint:v1';

const BOARD_KEYS = new Set<string>(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape']);

function onBoardKey(event: React.KeyboardEvent): void {
  if (!BOARD_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  EventBus.emit('clue-board-key', { key: event.key as BoardKey, shift: event.shiftKey });
}

/** Faces a fresh board draws nothing in, with a letter from each file. Asked for with the board, or opening a card would be
 * what asks: the field guide's numbers, the round-end card's result and name, and cited authors such as Pašukonis. */
const LATER_FONTS = [['400 1em "Open Runde"', '1'], ['800 1em "Nunito"', 'a'], ['400 1em "Nunito"', 'š']] as const;
const NO_REVEAL: ReadonlySet<string> = new Set();
/** How long a just-scouted guess sparkles (or shows crossed out) in the grid; the sparkle runs 3 s. */
const REVEAL_MS = 3100;

function LogText({ entry, nameOf, count, pencil = {} }: { entry: AnimalLogEntry; nameOf: (id: number) => string; count: number; pencil?: Pencil }): ReactNode {
  const inUnits = useUnits();
  switch (entry.kind) {
    case 'answer': return <span><Face face={clueFace(entry.tag)} /> {inUnits(entry.question)} <Stamp>{entry.answer === 'yes' ? 'Yes.' : 'No.'}</Stamp></span>;
    case 'scouted': {
      const guess = pencil[`${entry.id}:${entry.tag}`];
      return (
        <span>
          🔍 The {nameOf(entry.id)}: <Face face={clueFace(entry.tag)} /> {inUnits(entry.question)} <b className="font-medium">{entry.yes ? 'Yes.' : 'No.'}</b>
          {guess && ((guess === 'yes') === entry.yes ? <> <Stamp>You called it! ✨</Stamp></> : <span className="text-neutral-7"> You guessed {guess === 'yes' ? 'Yes' : 'No'}.</span>)}
        </span>
      );
    }
    case 'note': return <span><NotebookPen className="inline h-4 w-4 align-[-3px] text-notes" aria-hidden="true" /> {inUnits(entry.note.text)} <span className="text-neutral-7">({[entry.note.sign, ...entry.note.also].map(signPhrase).join(' or ')}) Fits {entry.note.fits} of {count}.</span></span>;
    case 'released': return <span>The {nameOf(entry.id)} {entry.walked ? 'wandered off' : 'left'} the board.</span>;
    case 'escaped': return <span className="font-medium text-error">The {nameOf(entry.id)} was the one caught on camera. It escaped!</span>;
    case 'found': return <span className="font-medium text-color-1">Found it: the {nameOf(entry.id)}!</span>;
    case 'out-of-moves': return <span>Out of moves!</span>;
    case 'named': return entry.correct ? <span>You named the {nameOf(entry.id)}.</span> : <span className="font-medium text-error">You named the {nameOf(entry.id)}. It wasn&apos;t the one caught on camera!</span>;
  }
}

/** A landed answer: cc's emphasis pair (color-3 with its foreground) in both modes. */
function Stamp({ children }: { children: ReactNode }) {
  return <b className="rounded-xs bg-emphasis-icon px-xxs font-heavy text-on-emphasis-icon">{children}</b>;
}

/** Tailwind's lg breakpoint, tall enough for a note under the grid (globals.css lg `--ev-row`): the witness notes sit
 * beside the board instead of in a drawer. */
const WIDE = '(min-width: 64rem) and (min-height: 538px)';
/** Tailwind's md breakpoint: the grid stands beside the board, not above it. */
const BESIDE = '(min-width: 48rem)';
/** Where the status line is drawn (its `roomy:flex md:flex`). */
const TICKER_SHOWN = '(min-height: 560px), (min-width: 48rem)';

/** The least height (px) of a card under the grid: its head, its buttons and a few lines. With less, as on a phone on its
 *  side, it stands over the whole screen. */
const MIN_CARD_PX = 240;

function useMedia(query: string): boolean {
  // The game is drawn in the browser only (explore.tsx), so the first paint has the right layout.
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** The tab is in the background (minimized, another tab): nothing on screen is being read. */
function usePageHidden(): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const onChange = () => setHidden(document.hidden);
    onChange();
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return hidden;
}

type Sheet = { kind: 'suspect'; id: number } | { kind: 'notes' } | { kind: 'menu' } | null;
/** A passing message in the status line, shown until the next event (`seen`: how many events were showing; `own`: answers the player's action). */
interface Hint { id: number; text: ReactNode; seen: number; roundNo: number; own: boolean }

function MenuButton({ onMenu, className }: { onMenu: () => void; className: string }) {
  return <button type="button" onClick={onMenu} aria-label="Menu" className={`btn btn-icon shrink-0 ${className}`}><Menu className="h-5 w-5" aria-hidden="true" /></button>;
}

// The grid's corner: the moves left, after the menu button where no picture panel holds it, or else under the category dots,
// if it is wide enough for them (116 px). It stays no taller than a column header, so the board keeps its size. Sizes follow
// the corner's width (@container); narrow phones keep "30 moves".
function Corner({ menuButton, movesLeft, dots, moment }: { menuButton: ReactNode; movesLeft: number; dots: Dots; moment: Gain | null }) {
  return (
    <div className="@container">
      {!menuButton && <div className="pb-xxs @max-[7.25rem]:hidden"><CategoryDots dots={dots} moment={moment} /></div>}
      <div className="flex flex-wrap items-center gap-xxs pb-xxs short:pb-zero">
        {menuButton}
        <div data-moves className={`whitespace-nowrap text-xs text-neutral-7 short:text-xxs @max-[7.25rem]:text-xxs ${menuButton ? '' : 'pl-xxs'}`}><b className="font-data text-m font-heavy tabular-nums text-neutral-10 short:text-s @max-[7.25rem]:text-s">{movesLeft}</b> {movesLeft === 1 ? 'move' : 'moves'}<span className="narrow:sr-only"> left</span></div>
      </div>
    </div>
  );
}

/** The game with a trail, dealt from the origin `asked` for; with a `chapterBoard`, that one board, without hearts, trail or score (and nothing asked). */
export function AnimalGame({ asked, chapterBoard }: { asked: Origin; chapterBoard?: ChapterBoard }) {
  const inUnits = useUnits();
  const { session, loadError, seed, rules, recordedRound, board: settledBoard, pool, origin, markSuspect, name, nextRound, pencil, highlight, autoRuleOut, toggleAutoRuleOut, rowOrder, setRowOrder, firstFind, setFirstFind, startedAt } = useAnimalSession(asked, chapterBoard);
  const inChapter = chapterBoard !== undefined;
  const chapter = chapterBoard?.chapter ?? null;
  const { journal, records, isNew, record } = useJournal();
  const { rounds, count } = useFinishedRounds();
  const { guesses, earned, countRight } = useRightGuesses();
  /** What the device keeps of a round goes by its deal: the board's seed and the mystery. */
  const deal = session && `${session.boardSeed}:${session.round.mysteryId}`;
  // The dots, and what this play of the round has filled in them: its own right cells, kept since it was dealt. Another play
  // of the deal, before or in another tab, has its own.
  const { dots, gain } = useMemo(() => {
    const own = new Set(session && rightCells(session.round, session.pencil).map(cell => `${deal}:${cell}`));
    return foldDots(guesses, (guess, at) => at >= startedAt && own.has(guess));
  }, [guesses, session, deal, startedAt]);
  // What this tab's last move filled: only that plays and is said, never another tab's, an old save's or a reload's.
  const moment = useMemo(() => earned && foldDots(guesses, guess => earned.has(guess)).gain, [guesses, earned]);
  const [sheet, setSheet] = useState<Sheet>(null);
  // Where a field guide stands on a phone, kept for the rest of the round.
  const [cardStop, setCardStop] = useState<CardStop>('full');
  const [helpOpen, setHelpOpen] = useState(false);
  // The witness intro (item 7), once per page load: due after a stage hint's first full read, done once read itself
  // or once a witness note lands.
  const [intro, setIntro] = useState<'wait' | 'due' | 'done'>('wait');
  const onRestRead = useCallback((key: string) => {
    if (key === 'witness') setIntro('done');
    else if (key.startsWith('stage-')) setIntro(before => before === 'wait' ? 'due' : before);
  }, []);
  const [journalOpen, setJournalOpen] = useState(false);
  const [boardStatus, setBoardStatus] = useState('');
  // The board has keyboard focus: its keys show in the status line (not over the gems, WCAG 1.4.13).
  const [boardFocus, setBoardFocus] = useState(false);
  const [soundOn, setSoundOnState] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const wide = useMedia(WIDE);
  const beside = useMedia(BESIDE);
  const tickerShown = useMedia(TICKER_SHOWN);
  const pageHidden = usePageHidden();
  const [hint, setHint] = useState<Hint | null>(null);
  const [boardBusy, setBoardBusy] = useState(false);
  // Cells just scouted, for the grid's one-time gem-color flash (and a pencilled one's sparkle or crossed-out guess).
  const [reveal, setReveal] = useState(NO_REVEAL);
  useEffect(() => {
    if (reveal.size === 0) return;
    // Clear only the set this timer was armed for: a stale timer can fire after a newer move's add has queued.
    const timer = window.setTimeout(() => setReveal(current => (current === reveal ? NO_REVEAL : current)), REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [reveal]);
  // The field guide's lower stop is the board's top edge, so the panel and the grid stay in sight; the round-end card's is
  // where that edge is once the grid has taken the panel's place.
  const board = useRef<HTMLElement>(null);
  const gridBox = useRef<HTMLDivElement>(null);
  // The two cards' box. `top`: the field guide's lower stop, `endTop`: the round-end card's, each 0 where it leaves less than MIN_CARD_PX. The round-end card also keeps to the board's left and width (desktop: the grid is beside it).
  // `fold`: the height over the grid (the picture panel). `row`: the bottom of the mystery's row, once it is up.
  const [boardBox, setBoardBox] = useState({ top: 0, endTop: 0, left: 0, width: 0, fold: 0, row: 0 });
  // A field guide is drawn only while the round plays: out of moves, the name is still to be given.
  const playing = session?.round.status === 'playing';
  const picked = playing && sheet?.kind === 'suspect' ? session.book.byId.get(sheet.id) : undefined;
  const isGuideOpen = picked !== undefined;
  const page = useRef<HTMLElement>(null);
  const guideCard = useRef<HTMLDivElement>(null);
  const guideTitle = useRef<HTMLHeadingElement>(null);
  /** The field guide has no room under the grid of a phone. The stop the player chose stays, for when it has. */
  const isTight = !beside && boardBox.top === 0;
  const stop = isTight ? 'full' : cardStop;
  const drawerUp = isGuideOpen || Boolean(session?.end);
  // Round over: the mystery's row rises to the top of the grid first, then the round-end card opens and the grid itself
  // turns into the replay (plan 052). On a phone the card leaves only the questions and that row in sight, and the grid
  // takes the place of the picture panel; the board under the card keeps its size.
  const roundNo = session?.roundNo;
  const [landed, setLanded] = useState(0);
  const onLanded = useCallback(() => setLanded(roundNo ?? 0), [roundNo]);
  const reviewing = Boolean(session?.end) && !boardBusy && landed === roundNo;
  const folded = reviewing && !beside;
  // Measured with no drawer up too: one that opens finds the box of the screen as it is now.
  useLayoutEffect(() => {
    const measure = () => {
      const box = board.current?.getBoundingClientRect();
      const grid = gridBox.current;
      if (!box || !grid || !page.current) { setBoardBox({ top: 0, endTop: 0, left: 0, width: window.innerWidth, fold: 0, row: 0 }); return; }
      const fold = grid.offsetTop - parseFloat(getComputedStyle(page.current).paddingTop);
      const stopAt = (top: number) => window.innerHeight - top < MIN_CARD_PX ? 0 : top;
      // The grid can be on its way up or down: its place in the page (offsetTop) and the row's place in it hold still.
      const row = grid.querySelector('tr[data-match]')?.getBoundingClientRect().bottom;
      setBoardBox({
        top: stopAt(box.top), endTop: stopAt(beside ? box.top : box.top - fold), left: box.left, width: box.width, fold,
        row: row === undefined ? 0 : grid.offsetTop + row - grid.getBoundingClientRect().top,
      });
    };
    measure();
    // The grid above can change height (the board's keys under it on a short phone), moving the board.
    const grid = new ResizeObserver(measure);
    if (gridBox.current) grid.observe(gridBox.current);
    window.addEventListener('resize', measure);
    return () => { grid.disconnect(); window.removeEventListener('resize', measure); };
  }, [drawerUp, reviewing, beside]);
  useEffect(() => setSoundOnState(isSoundOn()), []);
  useEffect(() => wakeOnFirstGesture(), []);
  // One that fails is drawn in the fallback, as any font.
  useEffect(() => { for (const [font, text] of LATER_FONTS) document.fonts.load(font, text).catch(() => null); }, []);
  const toggleSound = useCallback(() => { setSoundOn(!soundOn); setSoundOnState(!soundOn); }, [soundOn]);

  useEffect(() => {
    const onAnnounce = (text: string) => setBoardStatus(text);
    // A move drops the picked animal, so its events show.
    const onMatched = ({ cascade }: { cascade: boolean }) => { setBoardBusy(true); if (!cascade) setSelected(null); };
    const onSettled = () => setBoardBusy(false);
    EventBus.on('clue-board-announce', onAnnounce);
    EventBus.on('gems-matched', onMatched);
    EventBus.on('clue-board-settled', onSettled);
    return () => {
      EventBus.off('clue-board-announce', onAnnounce);
      EventBus.off('gems-matched', onMatched);
      EventBus.off('clue-board-settled', onSettled);
    };
  }, []);
  // One left open as the round stops is put away, or it would open again with the next round.
  useEffect(() => { if (!playing) setSheet(current => (current?.kind === 'suspect' ? null : current)); }, [playing]);
  const openGuide = useCallback((id: number) => { if (playing) setSheet({ kind: 'suspect', id }); }, [playing]);
  // A long-pressed tile opens its animal's field guide.
  useEffect(() => {
    const onTileHold = ({ id }: { id: number }) => openGuide(id);
    EventBus.on('clue-board-tile-hold', onTileHold);
    return () => { EventBus.off('clue-board-tile-hold', onTileHold); };
  }, [openGuide]);
  useEffect(() => {
    try { if (!window.localStorage.getItem(ANIMAL_HOW_TO_KEY)) setHelpOpen(true); } catch { setHelpOpen(true); }
  }, []);
  // Once ever, after how to play: show the slide on the first animal (EvidenceGrid `slideHint`).
  const [slideHint, setSlideHint] = useState(false);
  useEffect(() => {
    if (helpOpen || !playing) return;
    try {
      if (window.localStorage.getItem(SLIDE_HINT_KEY)) return;
      window.localStorage.setItem(SLIDE_HINT_KEY, '1');
    } catch { return; }
    setSlideHint(true);
  }, [helpOpen, playing]);
  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    try { window.localStorage.setItem(ANIMAL_HOW_TO_KEY, '1'); } catch { /* shows again next visit */ }
  }, []);

  const speciesById = useMemo(() => new Map((pool?.species ?? []).map(species => [species.id, species])), [pool]);
  const nameOf = useCallback((id: number) => session?.book.byId.get(id)?.name ?? 'animal', [session?.book]);
  const round = session?.round;
  // All that a field guide or the round-end card can need is asked for as the board is dealt, and they only draw it: asked
  // for later, it would tell the servers which animal it was or how the round ended.
  const ranges = useRanges(Boolean(session));
  const suspects = round?.suspects;
  useEffect(() => { if (suspects) loadPictures(cardPhotoUrls(suspects.map(id => speciesById.get(id)))); }, [suspects, speciesById]);
  const kept = useMemo(() => keptBack(round, origin), [round, origin]);
  const counts = useMemo(() => countsByTag(session?.book.byId.values() ?? [], animal => Boolean(journal[animal.scientificName]), kept), [session?.book, journal, kept]);
  const { shown, landed: gemsLanded } = useShownOrders(round, roundNo);
  useEffect(() => { setSheet(null); setCardStop('full'); setSelected(null); setHint(null); setBoardBusy(false); }, [roundNo]);
  useEffect(() => { EventBus.emit('clue-board-select', { id: selected }); }, [selected, roundNo]);

  // Count each finished round once for the averages, lost ones too, and record every find (by release or by name) once in the journal.
  const recorded = useRef<number | null>(null);
  const end = session?.end;
  useEffect(() => {
    if (!session || !deal || !end || recorded.current === session.roundNo) return;
    recorded.current = session.roundNo;
    const { round: done } = session;
    const group = session.book.byId.get(done.mysteryId)?.familyTree.class.latin.toLowerCase();
    const pickedGroup = groupIn(origin);
    // Its deal is its name, so this is safe to repeat: also for a round resumed on its end card, which storage may have refused before.
    if (isAnimalClass(group)) count(deal, { at: new Date().toISOString(), place: done.place, chapter, group, found: end.outcome === 'found', moves: done.movesUsed, ...(pickedGroup && { pickedGroup }) });
    if (recordedRound === session.roundNo || end.outcome !== 'found') return; // the journal has this find, or there is none
    const species = speciesById.get(done.mysteryId);
    if (!species) return;
    if (isNew(species.scientificName)) setFirstFind(session.roundNo); // asked before the find is in the journal
    record(species, done.movesUsed, inChapter ? null : { score: session.score, streak: session.bestStreak }, sharpEye(done));
  }, [session, end, speciesById, isNew, setFirstFind, record, recordedRound, inChapter, chapter, origin, count, deal]);

  // Quiet: the move has settled and no question gem is still flying to the grid.
  const flying = round?.orders.some((order, i) => (shown[i] ?? 0) < order.have) ?? false;
  const quiet = !boardBusy && !flying;

  // Which answers the grid shows: an order's answer stamps once its gems have landed.
  const size = rules.orderSize;
  const answerShown = useCallback((tag: string) => {
    const i = round?.orders.findIndex(order => order.tag === tag) ?? -1;
    return i >= 0 && round?.orders[i].answer !== null && (shown[i] ?? 0) >= size;
  }, [round, shown, size]);

  // The picture panel's part of the round: what the grid shows by now, and never the mystery.
  const known = useMemo<PanelKnown>(() => round ? {
    questions: round.orders.map((order, i) => ({ tag: order.tag, have: Math.min(shown[i] ?? 0, size), answer: answerShown(order.tag) ? order.answer : null })),
    notes: round.notes,
    ruledOut: round.marked.filter(id => !round.released.includes(id)),
    gone: round.released,
  } : NOTHING, [round, shown, size, answerShown]);
  const { focus, look: showInPanel } = usePanelFocus(roundNo, known, quiet, Boolean(end));
  // The status line mustn't go on answering the player's last tap once something else is up.
  const look = useCallback((next: PanelFocus) => {
    if (!playing) return;
    showInPanel(next);
    setHint(current => (current?.own ? null : current));
  }, [playing, showInPanel]);

  // Sounds: an answer when its stamp lands; a find or an escape when it happens; a sparkle when a scouted guess was right, which then counts toward the category dots.
  const heard = useRef({ roundNo: 0, logLength: 0, answers: new Set<string>() });
  useEffect(() => {
    if (!session || !deal) return;
    const { roundNo: current, round: { log, orders } } = session;
    const right = rightCells(session.round, session.pencil);
    // A new round, or this one resumed after a reload: answers already earned don't sound or play again.
    if (heard.current.roundNo !== current) {
      heard.current = { roundNo: current, logLength: log.length, answers: new Set(orders.filter(order => order.answer !== null).map(order => order.tag)) };
      setReveal(NO_REVEAL);
      countRight(deal, right, false); // all kept already, unless storage refused one or the round was saved before they were
    }
    const scouted: string[] = [];
    for (const entry of log.slice(heard.current.logLength)) {
      if (entry.kind === 'found') sfx.solve();
      if (entry.kind === 'note') setIntro('done');
      if (entry.kind === 'escaped' || (entry.kind === 'named' && !entry.correct)) sfx.wrong();
      if (entry.kind === 'scouted') scouted.push(`${entry.id}:${entry.tag}`);
    }
    const called = scouted.filter(cell => right.includes(cell));
    if (called.length > 0) {
      sfx.calledIt();
      countRight(deal, called, true);
    }
    // Added to, so a quick next move doesn't cut the last one's flash short.
    if (scouted.length > 0) setReveal(before => new Set([...before, ...scouted]));
    heard.current.logLength = log.length;
    for (const order of orders) {
      if (!answerShown(order.tag) || heard.current.answers.has(order.tag)) continue;
      heard.current.answers.add(order.tag);
      sfx.answer(order.answer === 'yes');
      EventBus.emit('clue-board-answer', { tag: order.tag, yes: order.answer === 'yes' });
    }
  }, [session, deal, answerShown, countRight]);

  const visibleLog = useMemo(() => (round?.log ?? []).filter(entry => entry.kind !== 'answer' || answerShown(entry.tag)), [round, answerShown]);
  const hintId = useRef(0);
  const say = useCallback((text: ReactNode, own = true) => setHint({ id: ++hintId.current, text, seen: visibleLog.length, roundNo: roundNo ?? 0, own }), [visibleLog.length, roundNo]);

  // Plan 046: the first try at moving an animal's card in a round says why it doesn't move.
  const nudgedRound = useRef(0);
  useEffect(() => {
    const onNudge = () => {
      if (!playing || !roundNo || nudgedRound.current === roundNo) return;
      nudgedRound.current = roundNo;
      say('📌 Animals are pinned in place. Swap the gems around them.');
    };
    EventBus.on('clue-board-nudge', onNudge);
    return () => { EventBus.off('clue-board-nudge', onNudge); };
  }, [playing, roundNo, say]);

  // The idle hint's yellow box on the board: say what that swap does, and withdraw the caption when the box goes.
  const hintCaption = useRef(0);
  useEffect(() => {
    const onHint = ({ why }: EventPayloads['clue-board-hint']) => {
      if (why === null) { setHint(h => h && h.id === hintCaption.current ? null : h); return; }
      if (!playing) return;
      hintCaption.current = hintId.current + 1;
      say(<span data-caption>{why === 'release' ? 'Stuck? Swap the gems in the yellow box to release an animal you ruled out.'
        : why === 'scout' ? 'Stuck? Swap the gems in the yellow box to scout a hidden answer.'
        : 'Stuck? Try swapping the gems in the yellow box.'}</span>, false);
    };
    EventBus.on('clue-board-hint', onHint);
    return () => { EventBus.off('clue-board-hint', onHint); };
  }, [playing, say]);

  // The first gems into a question: say the whole question once, qualifiers and all.
  const started = useRef({ roundNo: 0, tags: new Set<string>() });
  useEffect(() => {
    if (!round || !roundNo) return;
    if (started.current.roundNo !== roundNo) started.current = { roundNo, tags: new Set() };
    round.orders.forEach((order, i) => {
      if ((shown[i] ?? 0) === 0 || order.answer || started.current.tags.has(order.tag)) return;
      started.current.tags.add(order.tag);
      say(<><Face face={clueFace(order.tag)} /> <InUnits text={order.question} /> <span className="text-neutral-7">Match more of its gems to find out.</span></>, false);
    });
  }, [round, roundNo, shown, say]);

  // Its gem count is on the head's ring, in the head's name and in the menu, not here.
  const onQuestion = useCallback((i: number) => {
    const order = round?.orders[i];
    if (!order) return;
    look({ kind: 'question', tag: order.tag });
    say(<><Face face={clueFace(order.tag)} /> <InUnits text={order.question} /> {answerShown(order.tag) && <Stamp>{order.answer === 'yes' ? 'Yes.' : 'No.'}</Stamp>}</>);
  }, [round, answerShown, look, say]);

  // A tap picks an animal, which the panel then shows, or drops it, which leaves the panel as it is.
  const pickAnimal = useCallback((id: number) => {
    setSelected(id);
    look({ kind: 'animal', id });
  }, [look]);
  const pickOrDrop = useCallback((id: number) => { if (selected === id) setSelected(null); else pickAnimal(id); }, [selected, pickAnimal]);
  useEffect(() => {
    const onTile = ({ id }: { id: number }) => pickOrDrop(id);
    EventBus.on('clue-board-tile', onTile);
    return () => { EventBus.off('clue-board-tile', onTile); };
  }, [pickOrDrop]);

  // With a field guide open under or beside the grid, a row switches the guide to that animal.
  const onSelect = useCallback((id: number) => {
    if (!playing) return;
    if (isGuideOpen) { openGuide(id); pickAnimal(id); return; }
    pickOrDrop(id);
  }, [playing, isGuideOpen, openGuide, pickAnimal, pickOrDrop]);

  // The field guide's arrows, swipe and numbers switch it to another animal (and pick that row, like onSelect).
  const onShowGuide = useCallback((id: number) => {
    openGuide(id);
    pickAnimal(id);
  }, [openGuide, pickAnimal]);

  // Pencil a guess in one or more hidden cells (`${id}:${tag}`); the first time a round, say what it is (and isn't).
  const pencilled = useRef(0);
  const onPencil = useCallback((cells: readonly string[], value: 'yes' | 'no' | null) => {
    pencil(cells, value);
    if (value && pencilled.current !== roundNo) {
      pencilled.current = roundNo ?? 0;
      say(cells.length === 1
        ? <>Pencilled your guess for the {nameOf(Number(cells[0].split(':')[0]))}. <span className="text-neutral-7">Clear that color next to its card to see the real answer.</span></>
        : <>Pencilled {cells.length} guesses. <span className="text-neutral-7">Clear those colors next to their cards to see the real answers.</span></>);
    }
  }, [pencil, roundNo, nameOf, say]);

  const rule = useCallback((id: number, ruledOut: boolean) => {
    const changed = markSuspect(id, ruledOut);
    setSelected(null);
    look({ kind: 'animal', id });
    say(ruledOut ? `You ruled out the ${nameOf(id)}. It will wander off the board, or clear a gem next to its card to release it now.`
      : changed ? `The ${nameOf(id)} is back in.` : STAYS_OUT);
  }, [markSuspect, nameOf, look, say]);

  const latest = visibleLog.at(-1);
  const hinting = hint && hint.roundNo === roundNo && hint.seen === visibleLog.length;
  const status: ReactNode = hinting ? hint.text
    : latest && session && round ? <LogText entry={latest} nameOf={nameOf} count={round.suspects.length} pencil={session.pencil} />
    : ''; // the teaching live region reads the hint instead
  const nowKind: NowKind = hinting ? (hint.own ? 'urgent' : 'event') : latest && ['found', 'escaped', 'out-of-moves', 'named'].includes(latest.kind) ? 'urgent'
    : latest?.kind === 'answer' || latest?.kind === 'note' ? 'shown' : 'event';

  // The status line's rest: the round's teaching stage while it plays, else its end (or loading).
  const stage = round ? hintStage(round.orders, answerShown) : 'match';
  // The witness intro comes first while it's due and a witness gem is there to point at (rechecked every render).
  const introShown = intro === 'due' && playing && session !== null && round !== undefined && round.notes.length === 0
    && witnessOnBoard(settledBoard, session.roundNo, rules.startWitness);
  const teaching = !playing ? '' : introShown ? HINT_TEXT.witness : hintText(stage, autoRuleOut);
  const rest = !session || !round ? { key: 'loading', node: 'Loading animals…' }
    : round.status !== 'playing' ? { key: 'end', node: status }
    : introShown ? { key: 'witness', node: <span data-witness-intro><Gem className="inline h-4 w-4 align-[-3px] text-notes" aria-hidden="true" /> {teaching}</span> }
    : { key: `stage-${stage}${stage === 'compare' && autoRuleOut ? '-auto' : ''}`, node: <span data-hint-stage={stage}>{teaching}</span> };

  const placeName = chapterBoard?.title ?? originName(origin);
  const mystery = session && round ? session.book.byId.get(round.mysteryId) : undefined;
  const mysterySpecies = mystery && speciesById.get(mystery.id);
  const chapterText = chapterBoard?.text ?? null;
  const trail = session?.trail;
  const inTrail = trail ? Math.min(rules.trailRounds, trail.rounds + (session?.end ? 0 : 1)) : 0;
  const pick = round && selected !== null && round.status === 'playing' ? selected : null;

  const onRowOrder = useCallback((ids: number[]) => setRowOrder({ roundNo: roundNo ?? 0, ids }), [roundNo, setRowOrder]);
  const guideCovers: Cover = beside ? null : stop === 'full' ? 'page' : 'board';
  // The round-end card stands on the board beside the grid too.
  const endCovers: Cover = !beside && boardBox.endTop === 0 ? 'page' : 'board';
  const covers: Cover = isGuideOpen ? guideCovers : reviewing ? endCovers : null;
  useCardCover({ isOpen: isGuideOpen, covers, page, board, card: guideCard, title: guideTitle });
  // The notes drawer is drawn only below WIDE: `sheet` can still say notes after the window grows past it.
  const notesOpen = !wide && sheet?.kind === 'notes';
  /** A sheet is over the page. */
  const covered = helpOpen || journalOpen || notesOpen || sheet?.kind === 'menu' || round?.status === 'out-of-moves' || covers === 'page';
  // The status line is hidden (short screens, a background tab) or covered: nothing on it counts as read.
  const tickerHeld = !tickerShown || pageHidden || covered || isGuideOpen || reviewing;
  const landOn = round && end && !boardBusy && !reviewing ? round.mysteryId : null;

  // The notes button opens them: a drawer on phones; on desktop they're already beside the board, so it shows the newest.
  const sideNotes = useRef<HTMLElement>(null);
  const openNotes = () => {
    if (!wide) { setSheet({ kind: 'notes' }); return; }
    const newest = sideNotes.current?.querySelector<HTMLElement>('li:last-child');
    if (!newest) return;
    newest.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    newest.classList.remove('ev-pulse');
    void newest.offsetWidth; // restart the pulse
    newest.classList.add('ev-pulse');
  };
  const endBox = { left: boardBox.left, width: boardBox.width, top: boardBox.endTop, high: boardBox.endTop === 0 ? 0 : boardBox.row - boardBox.fold };
  // One on a page: over the picture, or in the grid's corner where the picture is tiny or folded away.
  const menuOnPicture = tickerShown && !folded;
  const menuButton = <MenuButton onMenu={() => setSheet({ kind: 'menu' })} className={menuOnPicture ? 'absolute left-xxs top-xxs z-10 h-8 w-8 rounded-xs bg-neutral-1 p-zero text-neutral-10 hover:bg-neutral-3 not-narrow:tall-panel:h-10 not-narrow:tall-panel:w-10' : 'btn-ghost @max-[9rem]:p-xs short:p-xs'} />;
  const corner = <Corner menuButton={menuOnPicture ? null : menuButton} movesLeft={round?.movesLeft ?? 0} dots={dots} moment={moment} />;

  const ticker = (
    <StatusTicker key={reviewing ? `end-${roundNo}` : roundNo ?? 0} keys={boardFocus} now={session ? status : 'Loading animals…'} nowKey={hinting ? `h${hint.id}` : `l${visibleLog.length}`} nowKind={nowKind}
      rest={rest} onRestRead={onRestRead} held={tickerHeld} />
  );
  const notesButton = <NotesButton count={round?.notes.length ?? 0} onOpen={playing ? openNotes : undefined} className="h-full w-12" />;

  return (
    <>
      <Head><title>{placeName ? `${placeName} · Critter Connect` : 'Critter Connect'}</title></Head>
      <main ref={page} className="flex h-dvh flex-col overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] overscroll-none bg-neutral-1 text-neutral-10 md:grid md:grid-cols-[minmax(0,1fr)_400px] md:grid-rows-[auto_auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_460px] md:[grid-template-areas:'board_panel'_'board_grid'_'board_.'] lg:[grid-template-areas:'board_panel'_'board_grid'_'board_side']">
        <h1 className="sr-only">{placeName ?? 'Critter Connect'}</h1>
        <RoundPanel focus={focus} known={known} speciesById={speciesById} nameOf={nameOf} animals={round?.suspects.length ?? 0} compact={!tickerShown}
          menuButton={menuOnPicture ? menuButton : null} folded={folded} ticker={ticker} notesButton={notesButton} onNote={playing ? sign => look({ kind: 'note', sign }) : undefined} onRule={playing ? rule : undefined} />
        {/* It slides up over the panel at a round's end. The next round's is under the panel at once: sliding down it would cross the new picture. */}
        <motion.div ref={gridBox} initial={false} animate={{ y: folded ? -boardBox.fold : 0 }} transition={folded ? LARGE : { duration: 0 }} className="min-w-0 shrink-0 px-xxs pt-xxs [grid-area:grid] md:px-s md:pt-s">
          {session && round ? (
            <EvidenceGrid key={session.roundNo} round={round} speciesById={speciesById} shown={shown} landed={gemsLanded} busy={!quiet} endedOrder={end && rowOrder && rowOrder.roundNo === roundNo ? rowOrder.ids : undefined} onRowOrder={onRowOrder} selected={pick} onSelect={reviewing ? undefined : onSelect} onGuide={reviewing ? undefined : openGuide} onMark={round.status === 'playing' ? rule : undefined} slideHint={slideHint && session.roundNo === 1} onQuestion={reviewing ? undefined : onQuestion} review={reviewing} pencil={session.pencil} onPencil={round.status === 'playing' ? onPencil : undefined} highlight={session.highlight} onHighlight={round.status === 'playing' ? highlight : undefined} reveal={reveal} landOn={landOn} onLanded={onLanded} corner={corner} covered={covered} />
          ) : (
            <div className="flex items-center">{corner}</div>
          )}
          {loadError && <p className="m-0 px-xs py-xxs text-s text-error" role="alert">{loadError}</p>}
          {/* Where the status line is hidden (short screens), the board's keys show here while it has keyboard focus. */}
          {boardFocus && <p className="m-0 px-xs py-xxs text-s font-medium roomy:hidden md:hidden" aria-hidden="true">{BOARD_KEYS_HINT}</p>}
        </motion.div>

        <section
          ref={board}
          role="application"
          aria-label="Game board"
          aria-describedby="board-keys"
          tabIndex={0}
          onKeyDown={onBoardKey}
          onFocus={event => setBoardFocus(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setBoardFocus(false)}
          className="relative min-h-0 w-full shrink grow-0 basis-[100vw] outline-none [grid-area:board] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-color-1"
        >
          <PhaserGame className="absolute inset-0" />
          <p id="board-keys" className="sr-only">{BOARD_KEYS_HINT}</p>
        </section>

        {/* Hidden during review: the card then shows the animal's own field notes (with sources); this list is the round's witness notes, one standard sentence per sign. */}
        {wide && round && !reviewing && (
          <section ref={sideNotes} aria-labelledby="side-notes" className="min-h-0 overflow-y-auto overscroll-contain px-m pb-m pt-xs [grid-area:side]">
            <h2 id="side-notes" className="m-0 mb-xs text-xs font-medium uppercase text-neutral-7">📓 Witness notes</h2>
            <NotesList round={round} />
          </section>
        )}
      </main>

      {/* What is said aloud, beside the page and not in it: a field guide over the page makes it inert, which would silence them. */}
      <div className="sr-only" data-spoken>
        <p aria-live="polite">{session ? status : 'Loading animals…'}</p>
        {/* The status line's teaching (a stage hint or the witness intro), said once per change wherever the line shows. */}
        <p aria-live="polite" data-teach-live>{teaching}</p>
        {/* Mounted before the round-end card, so its result is read out once as the card opens. */}
        <p aria-live="polite">{session && mystery && reviewing ? roundEndAnnouncement(session, mystery, chapterText) : ''}</p>
        {/* A line of its own: the status line has the move's message. */}
        <p aria-live="polite" data-set-live>{moment?.fullSet ? `All five category dots are full: full set number ${moment.fullSet}! They start again.` : ''}</p>
        <p aria-live="polite">{inUnits(boardStatus)}</p>
      </div>

      {/* Overlays animate in and out (src/lib/motion.ts); each needs its own key here. */}
      <AnimatePresence>
        {session && round && picked && <GuideCard key="suspect" card={guideCard} title={guideTitle} isModal={covers === 'page'} animal={picked} round={round} kept={kept} inChapter={inChapter} half={boardBox.top} beside={beside} stop={stop} onStop={setCardStop} pencil={session.pencil} onPencil={(tag, value) => onPencil([`${picked.id}:${tag}`], value)} speciesById={speciesById} onMark={ruledOut => rule(picked.id, ruledOut)} onName={() => { name(picked.id); setSheet(null); }} onShow={onShowGuide} onClose={() => setSheet(null)} />}
        {notesOpen && round && <NotesSheet key="notes" round={round} onClose={() => setSheet(null)} />}
        {sheet?.kind === 'menu' && (
          <GameMenu
            key="menu"
            title={placeName ?? 'Critter Connect'}
            stats={!trail ? null : chapterBoard ? [[chapterBoard.progress]] : [['Animal', `${inTrail} of ${rules.trailRounds}`], ['Trail', session?.trailNo ?? 1], ['Score', session?.score ?? 0]]}
            hearts={trail && !inChapter ? [trail.hearts, rules.hearts] : null}
            gems={round?.orders.map(({ gem }, i) => ({ ...known.questions[i], gem })) ?? []}
            orderSize={size}
            seed={seed}
            replayPath={chapterBoard?.replayPath ?? explorePath({ origin, seed })}
            soundOn={soundOn}
            onSound={toggleSound}
            autoRuleOut={autoRuleOut}
            onAutoRuleOut={toggleAutoRuleOut}
            onJournal={() => { setSheet(null); setJournalOpen(true); }}
            onHelp={() => { setSheet(null); setHelpOpen(true); }}
            onClose={() => setSheet(null)}
          />
        )}
        {round?.status === 'out-of-moves' && <OutOfMovesSheet key="out-of-moves" round={round} chapterText={chapterText} nameOf={nameOf} onName={name} />}
        {session && pool && mystery && mysterySpecies && reviewing && (
          <RoundEndSheet key={`end-${session.roundNo}`} session={session} pool={pool} animal={mystery} species={mysterySpecies} entry={journal[mysterySpecies.scientificName]} counts={counts} isFirstFind={firstFind === session.roundNo} dots={dots} gain={gain} range={ranges && (ranges.get(mystery.id) ?? null)} chapterText={chapterText} box={endBox} beside={beside} nameOf={nameOf} onNext={chapterBoard?.onDone ?? (() => { flushSync(nextRound); board.current?.focus({ preventScroll: true }); })} />
        )}
        {helpOpen && <AnimalHowToPlay key="help" rules={rules} autoRuleOut={autoRuleOut} inChapter={inChapter} onClose={closeHelp} />}
        {journalOpen && <JournalSheet key="journal" pool={pool} animals={session?.book.byId} journal={journal} counts={counts} records={records} dots={dots} rounds={rounds} ranges={ranges} kept={kept} onClose={() => setJournalOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
