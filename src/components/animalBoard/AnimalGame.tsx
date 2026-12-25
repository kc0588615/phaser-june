// The animal board screen (plans 044, 045). Mobile-first: the evidence grid on top
// (its corner, the TopBar: menu, hearts, which animal, the place and moves left; its Camera cell, the witness notes), then the status line when the
// phone is tall enough (globals.css `roomy`), then the board, which is as tall as the screen is wide; a tall phone's
// spare height grows the grid's rows.
// From the md breakpoint the board takes the left, the grid and status the right; from
// lg the witness notes fill the space below them (no notes drawer there, unless the window is too short for a note).
// In the grid, an animal's name pill picks it (tap), opens its field guide (hold)
// and rules it out (slide right).
import Head from 'next/head';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Gem, Heart, Menu, NotebookPen, Pause } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { sharpEye, type AnimalLogEntry, type Pencil } from '@/clueGame/animalBoard';
import { roundLine } from '@/clueGame/oldChapterRules';
import { clueFace } from '@/clueGame/clueFaces';
import { CONTINENT_NAMES } from '@/clueGame/regions';
import { signPhrase } from '@/clueGame/signs';
import { EventBus, type BoardKey, type EventPayloads } from '@/game/EventBus';
import { reducedMotion } from '@/game/motion';
import { isSoundOn, setSoundOn, sfx, wakeOnFirstGesture } from '@/game/sfx';
import { ChapterNotice } from '@/components/chapter/ChapterNotice';
import { clearSavedReview } from '@/components/chapter/savedReview';
import { JournalSheet } from '@/components/clueGame/JournalSheet';
import { PhaserGame } from '@/components/clueGame/PhaserGame';
import { useJournal } from '@/components/clueGame/useJournal';
import { explorePath, reviewPath } from '@/lib/explorePath';
import { ANIMAL_HOW_TO_KEY, AnimalHowToPlay, GameMenu, NotesList, NotesSheet, OutOfMovesSheet, RoundEndSheet, roundEndAnnouncement, SuspectSheet, type ChapterEnd } from './AnimalSheets';
import { EvidenceGrid } from './EvidenceGrid';
import { HINT_TEXT, hintStage, hintText, witnessOnBoard } from './roundHint';
import { useAnimalSession, type ChapterBoard } from './useAnimalSession';
import { useShownOrders } from './useShownOrders';

/** Set once the slide-to-rule-out hint has played. */
const SLIDE_HINT_KEY = 'critter-connect:slide-hint:v1';

const BOARD_KEYS = new Set<string>(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape']);

function onBoardKey(event: React.KeyboardEvent): void {
  if (!BOARD_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  EventBus.emit('clue-board-key', { key: event.key as BoardKey, shift: event.shiftKey });
}

const NO_REVEAL: ReadonlySet<string> = new Set();
/** How long a just-scouted guess sparkles (or shows crossed out) in the grid; the sparkle runs 3 s. */
const REVEAL_MS = 3100;

function LogText({ entry, nameOf, count, pencil = {} }: { entry: AnimalLogEntry; nameOf: (id: number) => string; count: number; pencil?: Pencil }): ReactNode {
  switch (entry.kind) {
    case 'answer': return <span>{clueFace(entry.tag)} {entry.question} <Stamp>{entry.answer === 'yes' ? 'Yes.' : 'No.'}</Stamp></span>;
    case 'scouted': {
      const guess = pencil[`${entry.id}:${entry.tag}`];
      return (
        <span>
          🔍 The {nameOf(entry.id)}: {clueFace(entry.tag)} {entry.question} <b className="font-medium">{entry.yes ? 'Yes.' : 'No.'}</b>
          {guess && ((guess === 'yes') === entry.yes ? <> <Stamp>You called it! ✨</Stamp></> : <span className="text-neutral-7"> You guessed {guess === 'yes' ? 'Yes' : 'No'}.</span>)}
        </span>
      );
    }
    case 'note': return <span><NotebookPen className="inline h-4 w-4 align-[-3px] text-notes" aria-hidden="true" /> {entry.note.text} <span className="text-neutral-7">({[entry.note.sign, ...entry.note.also].map(signPhrase).join(' or ')}) Fits {entry.note.fits} of {count}.</span></span>;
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
const WIDE = '(min-width: 64rem) and (min-height: 508px)';
/** Where the status line is drawn (its `roomy:flex md:flex`). */
const TICKER_SHOWN = '(min-height: 560px), (min-width: 48rem)';

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(false);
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

/** Reading time for a status line: 1.5 s to look over plus 0.3 s a word (~200 wpm), 4-8 s; a new one at least 6 s. */
function dwellMs(text: string, fresh: boolean): number {
  const ms = Math.min(8000, Math.max(4000, 1500 + 300 * text.split(/\s+/).filter(Boolean).length));
  return fresh ? Math.max(ms, 6000) : ms;
}

/** A landed answer or witness note; `key` is its index in the round's log. */
interface Fact { key: number; node: ReactNode; note?: boolean }
/** What changed `now`: the player's own action or the round's end, a new answer or note, or another event. */
type NowKind = 'urgent' | 'fact' | 'event';
/** The line the status line rests on when nothing else is due (a teaching hint, the round's end); rendered live. */
interface Rest { key: string; node: ReactNode }
/** What the status line shows: its rest line, an event as it was when it came in (`key`: its `nowKey`), or a fact. */
type Line = { kind: 'rest' } | { kind: 'event'; key: string; node: ReactNode } | { kind: 'fact'; key: number; fresh: boolean };
const REST: Line = { kind: 'rest' };
/** The board's keys: its description, and shown while it has keyboard focus (the status line, or under the grid). */
const BOARD_KEYS_HINT = 'Arrows move the cursor. Shift + arrows swap its gem that way.';

/**
 * The status line. New answers and witness notes each get a full turn (a burst queues up),
 * then they take turns round-robin with the rest line, each for its reading time. Other events
 * show at once unless a new fact is being read or the line is paused (then the latest waits its
 * turn); the player's own actions and the round's end always show at once. An event withdrawn
 * (`nowKey` back to one already in) never shows again. Text too long for two lines scrolls up to
 * its end. A tap pauses; another resumes and moves on. While `held` (hidden or covered) lines
 * still change but nothing counts as read: a rest line is reported read (`onRestRead`) only after
 * a full, visible, unpaused turn.
 */
function StatusTicker({ now, nowKey, nowKind, facts, rest, onRestRead, held, keys = false, boxRef }: { now: ReactNode; nowKey: string; nowKind: NowKind; facts: Fact[]; rest: Rest; onRestRead?: (key: string) => void; held: boolean; keys?: boolean; boxRef?: RefObject<HTMLButtonElement> }) {
  const [at, setAt] = useState<Line>(REST);
  const [paused, setPaused] = useState(false);
  const [scroll, setScroll] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  // The line as last set (read by the commands below between renders), the facts read in full, the last fact shown.
  const atNow = useRef<Line>(REST);
  const seen = useRef(new Set<number>());
  const last = useRef<number | null>(null);
  const latest = useRef(facts);
  useEffect(() => { latest.current = facts; }, [facts]);
  const onRead = useRef(onRestRead);
  useEffect(() => { onRead.current = onRestRead; }, [onRestRead]);
  // Every `nowKey` already come in (what was current at mount counts), the one current, and one event waiting its turn.
  const known = useRef(new Set([nowKey]));
  const current = useRef(nowKey);
  const pending = useRef<{ key: string; node: ReactNode } | null>(null);

  const go = useCallback((line: Line) => {
    atNow.current = line;
    if (line.kind === 'fact') last.current = line.key;
    setAt(line);
  }, []);
  // The oldest fact not yet read in full; else the waiting event if it's still current; else, after an event, the
  // rest line (the teaching comes back right after a move); else the next fact round-robin, with the rest line after
  // the last one (no facts: rest, left as is when already there).
  const next = useCallback(() => {
    const all = latest.current;
    const unseen = all.find(fact => !seen.current.has(fact.key));
    if (unseen) { go({ kind: 'fact', key: unseen.key, fresh: true }); return; }
    const waiting = pending.current;
    pending.current = null;
    if (waiting && waiting.key === current.current) { go({ kind: 'event', ...waiting }); return; }
    const line = atNow.current;
    if (all.length === 0 || line.kind === 'event') { if (line.kind !== 'rest') go(REST); return; }
    const index = all.findIndex(fact => fact.key === last.current);
    if (line.kind === 'fact' && index === all.length - 1) go(REST);
    else go({ kind: 'fact', key: all[(index + 1) % all.length].key, fresh: false });
  }, [go]);
  // Moving on from a fact counts it as read (one cut short by an urgent event comes round again as new).
  const finish = useCallback(() => {
    const line = atNow.current;
    if (line.kind === 'fact') seen.current.add(line.key);
    next();
  }, [next]);

  useEffect(() => {
    if (current.current === nowKey) return;
    const before = current.current;
    current.current = nowKey;
    const line = atNow.current;
    // Back to a key already in: the event was withdrawn (the board's hint caption). Nothing old shows again.
    if (known.current.has(nowKey)) {
      pending.current = null;
      if (line.kind === 'event' && line.key === before) next();
      return;
    }
    known.current.add(nowKey);
    if (nowKind === 'urgent') { pending.current = null; setPaused(false); go({ kind: 'event', key: nowKey, node: now }); return; }
    // Paused, or a new answer or note still being read: an event waits (latest wins); a fact queues by itself.
    if (paused || (line.kind === 'fact' && line.fresh)) {
      if (nowKind === 'event') pending.current = { key: nowKey, node: now };
      return;
    }
    if (nowKind === 'event') go({ kind: 'event', key: nowKey, node: now });
    else next();
  }, [now, nowKey, nowKind, paused, go, next]);

  const index = at.kind === 'fact' ? facts.findIndex(fact => fact.key === at.key) : -1;
  // What shows, and its key: keys the text (fade), names it for the e2e (`data-line`), and drives the overflow measure.
  const [lineKey, node] = keys ? ['keys', <span key="keys" className="font-medium">{BOARD_KEYS_HINT}</span>]
    : at.kind === 'event' ? [`event:${at.key}`, at.node]
    : at.kind === 'fact' && index >= 0 ? [`fact:${at.key}`, facts[index].node]
    : [`rest:${rest.key}`, rest.node];
  const restKey = at.kind === 'rest' ? rest.key : null;

  // How far the text showing overflows its two lines.
  useLayoutEffect(() => setScroll(Math.max(0, (text.current?.offsetHeight ?? 0) - (box.current?.clientHeight ?? 0))), [lineKey]);
  const scrollMs = scroll * 50;
  // Held while paused, while the board's keys show, or while hidden or covered; after, the line showing gets its full
  // turn again. A rest line whose key changes gets its own turn, reported with the key it was armed for.
  useEffect(() => {
    if (paused || keys || held) return;
    const read = dwellMs(text.current?.textContent ?? '', at.kind === 'event' || (at.kind === 'fact' && at.fresh));
    const timer = window.setTimeout(() => {
      if (restKey !== null) onRead.current?.(restKey);
      finish();
    }, scroll ? Math.max(read, 1500 + scrollMs + 2500) : read);
    return () => window.clearTimeout(timer);
  }, [at, restKey, paused, keys, held, finish, scroll, scrollMs]);

  const onTap = () => {
    if (!paused) { setPaused(true); return; }
    setPaused(false);
    finish();
  };

  return (
    // The live region announces each event once; this rotating copy is for the eyes, and the button pauses it.
    <button
      ref={boxRef}
      type="button"
      aria-pressed={paused}
      aria-label="Pause the clue line"
      data-now={nowKey}
      onClick={onTap}
      // A witness note shows on the notes' purple, like the notes list.
      className={`mx-xs my-xxs hidden h-12 min-w-0 shrink-0 select-none items-center gap-xs rounded-full px-m text-left text-s transition-colors [grid-area:status] roomy:flex md:mx-s md:flex ${index >= 0 && facts[index].note ? 'bg-notes/20 outline outline-1 -outline-offset-1 outline-notes/40 dark:bg-notes/25' : 'bg-neutral-2'}`}
    >
      <span key={lineKey} ref={box} data-line={lineKey} aria-hidden="true" className="ev-fade block max-h-[2lh] min-w-0 grow overflow-hidden">
        <span ref={text} className={`block ${scroll ? 'ev-scroll' : ''}`} style={scroll ? { '--scroll-y': `-${scroll}px`, '--scroll-ms': `${scrollMs}ms` } as CSSProperties : undefined}>
          {node}
        </span>
      </span>
      {!keys && (paused || (index >= 0 && facts.length > 1)) && (
        <span aria-hidden="true" className="flex shrink-0 items-center gap-xxs font-data text-xs tabular-nums text-neutral-7">
          {index >= 0 && facts.length > 1 && <span className="whitespace-nowrap">Clue {index + 1} of {facts.length}</span>}
          {paused && <Pause className="h-3 w-3 fill-current" />}
        </span>
      )}
    </button>
  );
}

// The grid's corner: the menu and hearts, then each phrase on its own unbroken line ("Animal 1 of 5" or a chapter's
// "Round 1 of 3", the place, "30 moves left"), so the corner stays no taller than a column header and the board keeps
// its size. Sizes follow the corner's width (@container); short screens may only shrink them to the same step. Narrow
// phones keep "1 of 5" and "30 moves"; under 5.5rem the menu and hearts share a row and the text wraps under them.
function TopBar({ onMenu, hearts, progress, placeName, movesLeft }: { onMenu: () => void; hearts: [number, number] | null; progress: ReactNode; placeName: string | null; movesLeft: number }) {
  return (
    <div className="@container">
      <div className="flex flex-wrap items-start gap-xxs pb-xxs short:pb-zero">
        <div className="flex flex-col items-center @max-[5.5rem]:flex-row">
          <button type="button" onClick={onMenu} aria-label="Menu" className="btn btn-ghost btn-icon shrink-0 @max-[9rem]:p-xs short:p-xs"><Menu className="h-5 w-5" /></button>
          {hearts && (
            <span className="flex" role="img" aria-label={`${hearts[0]} of ${hearts[1]} hearts`}>
              {Array.from({ length: hearts[1] }, (_, i) => <Heart key={i} className={`h-3 w-3 ${i < hearts[0] ? 'fill-error text-error' : 'text-control-edge'}`} aria-hidden="true" />)}
            </span>
          )}
        </div>
        <div className="min-w-0 whitespace-nowrap text-xs text-neutral-7 short:text-xxs @max-[7.25rem]:text-xxs">
          <div data-trail>{progress}</div>
          {placeName && <div data-place className="truncate narrow:sr-only">{placeName}</div>}
          <div data-moves><b className="font-data text-m font-heavy tabular-nums text-neutral-10 short:text-s @max-[7.25rem]:text-s">{movesLeft}</b> {movesLeft === 1 ? 'move' : 'moves'}<span className="narrow:sr-only"> left</span></div>
        </div>
      </div>
    </div>
  );
}

/** The continent game, or the old chapter's, as the address says; with a `chapterBoard`, that one board, without hearts, trail or score. */
export function AnimalGame({ chapterBoard }: { chapterBoard?: ChapterBoard }) {
  const { session, loadError, seed, rules, recordedRound, board: settledBoard, pool, continent, chapter, blocked, markSuspect, name, nextRound, pencil, highlight, autoRuleOut, toggleAutoRuleOut, rowOrder, setRowOrder } = useAnimalSession(chapterBoard);
  const inChapter = chapterBoard !== undefined;
  const { journal, records, record } = useJournal();
  const [sheet, setSheet] = useState<Sheet>(null);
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
  // The field guide's and round end's drawers reach up to the board's top edge, or on a phone with the status line
  // (above the board) to that line's top, so they keep their height and cover it (the grid above stays visible).
  const board = useRef<HTMLElement>(null);
  const gridBox = useRef<HTMLDivElement>(null);
  const tickerBox = useRef<HTMLButtonElement>(null);
  // The drawers' box: the top as above; the round-end card also keeps to the board's left and width (desktop: the grid is beside it).
  const [boardBox, setBoardBox] = useState({ top: 0, left: 0, width: 0 });
  const drawerUp = sheet?.kind === 'suspect' || Boolean(session?.end);
  useLayoutEffect(() => {
    if (!drawerUp) return;
    const measure = () => {
      const box = board.current?.getBoundingClientRect();
      if (!box) { setBoardBox({ top: 0, left: 0, width: window.innerWidth }); return; }
      const line = tickerBox.current;
      const lineBox = line && line.getClientRects().length > 0 ? line.getBoundingClientRect() : null;
      // The line's slot starts at its top margin: the drawer covers the whole 56px row the line sits in.
      const top = line && lineBox && lineBox.bottom <= box.top + 0.5 ? lineBox.top - parseFloat(getComputedStyle(line).marginTop) : box.top;
      setBoardBox({ top, left: box.left, width: box.width });
    };
    measure();
    // The grid above can change height (round end: the mystery's row rises into the Camera row), moving the board.
    const grid = new ResizeObserver(measure);
    if (gridBox.current) grid.observe(gridBox.current);
    window.addEventListener('resize', measure);
    return () => { grid.disconnect(); window.removeEventListener('resize', measure); };
  }, [drawerUp]);
  useEffect(() => setSoundOnState(isSoundOn()), []);
  useEffect(() => wakeOnFirstGesture(), []);
  const toggleSound = useCallback(() => { setSoundOn(!soundOn); setSoundOnState(!soundOn); }, [soundOn]);

  useEffect(() => {
    const onAnnounce = (text: string) => setBoardStatus(text);
    // A tapped tile picks (or drops) its animal; a move drops the pick, so its events show.
    const onTile = ({ id }: { id: number }) => setSelected(current => (current === id ? null : id));
    const onMatched = ({ cascade }: { cascade: boolean }) => { setBoardBusy(true); if (!cascade) setSelected(null); };
    const onSettled = () => setBoardBusy(false);
    // A long-pressed tile opens its animal's field guide.
    const onTileHold = ({ id }: { id: number }) => setSheet({ kind: 'suspect', id });
    EventBus.on('clue-board-announce', onAnnounce);
    EventBus.on('clue-board-tile', onTile);
    EventBus.on('clue-board-tile-hold', onTileHold);
    EventBus.on('gems-matched', onMatched);
    EventBus.on('clue-board-settled', onSettled);
    return () => {
      EventBus.off('clue-board-announce', onAnnounce);
      EventBus.off('clue-board-tile', onTile);
      EventBus.off('clue-board-tile-hold', onTileHold);
      EventBus.off('gems-matched', onMatched);
      EventBus.off('clue-board-settled', onSettled);
    };
  }, []);
  useEffect(() => {
    try { if (!window.localStorage.getItem(ANIMAL_HOW_TO_KEY)) setHelpOpen(true); } catch { setHelpOpen(true); }
  }, []);
  // Once ever, after how to play: show the slide on the first animal (EvidenceGrid `slideHint`).
  const [slideHint, setSlideHint] = useState(false);
  const playing = session?.round.status === 'playing';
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
  const roundNo = session?.roundNo;
  const { shown, landed: gemsLanded } = useShownOrders(round, roundNo);
  useEffect(() => { setSheet(null); setSelected(null); setHint(null); setBoardBusy(false); }, [roundNo]);
  useEffect(() => { EventBus.emit('clue-board-select', { id: selected }); }, [selected, roundNo]);

  // Record each finished round once in the journal: every find (by release or by name).
  const recorded = useRef<number | null>(null);
  const end = session?.end;
  useEffect(() => {
    if (!session || !end || recorded.current === session.roundNo || recordedRound === session.roundNo) return;
    recorded.current = session.roundNo;
    const { round: done } = session;
    if (end.outcome !== 'found') return;
    const species = speciesById.get(done.mysteryId);
    if (!species) return;
    record(species, done.movesUsed, inChapter ? null : { score: session.score, streak: session.bestStreak }, sharpEye(done));
  }, [session, end, speciesById, record, recordedRound, inChapter]);

  // Which answers the grid shows: an order's answer stamps once its gems have landed.
  const size = rules.orderSize;
  const answerShown = useCallback((tag: string) => {
    const i = round?.orders.findIndex(order => order.tag === tag) ?? -1;
    return i >= 0 && round?.orders[i].answer !== null && (shown[i] ?? 0) >= size;
  }, [round, shown, size]);

  // Sounds: an answer when its stamp lands; a find or an escape when it happens; a sparkle when a scouted guess was right.
  const heard = useRef({ roundNo: 0, logLength: 0, answers: new Set<string>() });
  useEffect(() => {
    if (!session) return;
    const { roundNo: current, round: { log, orders }, pencil: guesses } = session;
    // A new round, or this one resumed after a reload: answers already earned don't sound or play again.
    if (heard.current.roundNo !== current) {
      heard.current = { roundNo: current, logLength: log.length, answers: new Set(orders.filter(order => order.answer !== null).map(order => order.tag)) };
      setReveal(NO_REVEAL);
    }
    const scouted: string[] = [];
    let called = false;
    for (const entry of log.slice(heard.current.logLength)) {
      if (entry.kind === 'found') sfx.solve();
      if (entry.kind === 'note') setIntro('done');
      if (entry.kind === 'escaped' || (entry.kind === 'named' && !entry.correct)) sfx.wrong();
      if (entry.kind !== 'scouted') continue;
      scouted.push(`${entry.id}:${entry.tag}`);
      const guess = guesses[`${entry.id}:${entry.tag}`];
      if (guess && (guess === 'yes') === entry.yes) called = true;
    }
    if (called) sfx.calledIt();
    // Added to, so a quick next move doesn't cut the last one's flash short.
    if (scouted.length > 0) setReveal(before => new Set([...before, ...scouted]));
    heard.current.logLength = log.length;
    for (const order of orders) {
      if (!answerShown(order.tag) || heard.current.answers.has(order.tag)) continue;
      heard.current.answers.add(order.tag);
      sfx.answer(order.answer === 'yes');
      EventBus.emit('clue-board-answer', { tag: order.tag, yes: order.answer === 'yes' });
    }
  }, [session, answerShown]);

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
      say(<>{clueFace(order.tag)} {order.question} <span className="text-neutral-7">Match more of its gems to find out.</span></>, false);
    });
  }, [round, roundNo, shown, say]);

  const onQuestion = useCallback((i: number) => {
    const order = round?.orders[i];
    if (!order) return;
    say(<>{clueFace(order.tag)} {order.question} {answerShown(order.tag)
      ? <Stamp>{order.answer === 'yes' ? 'Yes.' : 'No.'}</Stamp>
      : <span className="text-neutral-7">{shown[i] ?? 0} of {size} gems.</span>}</>);
  }, [round, answerShown, say, shown, size]);

  // With a field guide open (it leaves the grid tappable), a row switches the guide to that animal.
  const onSelect = useCallback((id: number) => {
    if (round?.status !== 'playing') return;
    if (sheet?.kind === 'suspect') { setSheet({ kind: 'suspect', id }); setSelected(id); return; }
    setSelected(current => (current === id ? null : id));
  }, [round?.status, sheet?.kind]);

  // The field guide's arrows, swipe and numbers switch it to another animal (and pick that row, like onSelect).
  const onShowGuide = useCallback((id: number) => {
    setSheet({ kind: 'suspect', id });
    if (round?.status === 'playing') setSelected(id);
  }, [round?.status]);

  // Pencil a guess in a hidden cell; the first time a round, say what it is (and isn't).
  const pencilled = useRef(0);
  const onPencil = useCallback((id: number, tag: string, value: 'yes' | 'no' | null) => {
    pencil(id, tag, value);
    if (value && pencilled.current !== roundNo) {
      pencilled.current = roundNo ?? 0;
      say(<>Pencilled your guess for the {nameOf(id)}. <span className="text-neutral-7">Clear that color next to its card to see the real answer.</span></>);
    }
  }, [pencil, roundNo, nameOf, say]);

  const rule = useCallback((id: number, ruledOut: boolean) => {
    const changed = markSuspect(id, ruledOut);
    setSelected(null);
    say(ruledOut ? `You ruled out the ${nameOf(id)}. It will wander off the board, or clear a gem next to its card to release it now.`
      : changed ? `The ${nameOf(id)} is back in.` : `Auto rule-out is on: the ${nameOf(id)} has an answer that doesn't match the camera's, so it stays out.`);
  }, [markSuspect, nameOf, say]);

  const latest = visibleLog.at(-1);
  const hinting = hint && hint.roundNo === roundNo && hint.seen === visibleLog.length;
  const status: ReactNode = hinting ? hint.text
    : latest && session && round ? <LogText entry={latest} nameOf={nameOf} count={round.suspects.length} pencil={session.pencil} />
    : ''; // the teaching live region reads the hint instead
  // What the status line takes turns showing: the answers (once their gems land) and witness notes so far.
  const facts = useMemo<Fact[]>(() => round ? round.log.flatMap((entry, key) => (entry.kind === 'answer' && answerShown(entry.tag)) || entry.kind === 'note'
    ? [{ key, node: <LogText entry={entry} nameOf={nameOf} count={round.suspects.length} />, note: entry.kind === 'note' }] : []) : [], [round, answerShown, nameOf]);
  const nowKind: NowKind = hinting ? (hint.own ? 'urgent' : 'event') : latest && ['found', 'escaped', 'out-of-moves', 'named'].includes(latest.kind) ? 'urgent'
    : latest?.kind === 'answer' || latest?.kind === 'note' ? 'fact' : 'event';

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

  const placeName = chapterBoard?.title ?? chapter?.name ?? (continent ? CONTINENT_NAMES[continent] : null);
  const picked = session && sheet?.kind === 'suspect' ? session.book.byId.get(sheet.id) : undefined;
  const mystery = session && round ? session.book.byId.get(round.mysteryId) : undefined;
  // The journal has this round's find by the time the card opens, after a reload too. A new run's review starts at *Read*.
  const chapterEnd: ChapterEnd | null = chapter && end && mystery ? {
    line: roundLine(chapter, { scientificName: mystery.scientificName, commonName: mystery.name }, end.outcome === 'found', journal),
    reviewHref: reviewPath(chapter.key), onReview: clearSavedReview,
  } : null;
  const chapterText = chapterBoard?.text ?? null;
  const trail = session?.trail;
  const inTrail = trail ? Math.min(rules.trailRounds, trail.rounds + (session?.end ? 0 : 1)) : 0;
  const progress = chapterBoard?.progress ?? <><span className="narrow:sr-only">Animal </span>{inTrail} of {rules.trailRounds}</>;
  const pick = round && selected !== null && round.status === 'playing' ? selected : null;

  // Round over: the grid's Camera row slides onto the mystery's row first, then the round-end card opens
  // over the board and the grid itself turns into the replay (plan 052; the Camera row slides back up).
  const [landed, setLanded] = useState(0);
  const onLanded = useCallback(() => setLanded(roundNo ?? 0), [roundNo]);
  const onRowOrder = useCallback((ids: number[]) => setRowOrder({ roundNo: roundNo ?? 0, ids }), [roundNo, setRowOrder]);
  const reviewing = Boolean(end) && !boardBusy && landed === roundNo;
  // The notes drawer is drawn only below WIDE: `sheet` can still say notes after the window grows past it.
  const notesOpen = !wide && sheet?.kind === 'notes';
  // The status line is hidden (short screens, a background tab) or covered: nothing on it counts as read.
  const tickerHeld = !tickerShown || pageHidden || helpOpen || journalOpen || notesOpen || (sheet !== null && sheet.kind !== 'notes') || round?.status === 'out-of-moves' || reviewing;
  const landOn = round && end && !boardBusy && !reviewing ? round.mysteryId : null;

  // The Camera cell opens the notes: a drawer on phones; on desktop they're already beside the board, so it shows the newest.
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
  const corner = (
    <TopBar onMenu={() => setSheet({ kind: 'menu' })} hearts={trail && !inChapter ? [trail.hearts, rules.hearts] : null}
      progress={progress} placeName={inChapter ? null : chapter?.shortName ?? placeName} movesLeft={round?.movesLeft ?? 0} />
  );

  if (blocked) return chapter ? <ChapterNotice name={chapter.name} text={`${chapter.name} is being updated. Try again soon.`} /> : <ChapterNotice />;
  return (
    <>
      <Head><title>{placeName ? `${placeName} · Critter Connect` : 'Critter Connect'}</title></Head>
      <main className="flex h-dvh flex-col overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] overscroll-none bg-neutral-1 text-neutral-10 md:grid md:grid-cols-[minmax(0,1fr)_400px] md:grid-rows-[auto_auto_minmax(0,1fr)] md:[grid-template-areas:'board_grid'_'board_status'_'board_.'] lg:grid-cols-[minmax(0,1fr)_460px] lg:[grid-template-areas:'board_grid'_'board_status'_'board_side']">
        <h1 className="sr-only">{placeName ?? 'Critter Connect'}</h1>
        <div ref={gridBox} className="min-w-0 shrink-0 px-xxs pt-xxs [grid-area:grid] md:px-s md:pt-s">
          {session && round ? (
            <EvidenceGrid key={session.roundNo} round={round} speciesById={speciesById} shown={shown} landed={gemsLanded} busy={boardBusy} endedOrder={end && rowOrder && rowOrder.roundNo === roundNo ? rowOrder.ids : undefined} onRowOrder={onRowOrder} selected={pick} onSelect={reviewing ? undefined : onSelect} onGuide={reviewing ? undefined : id => setSheet({ kind: 'suspect', id })} onMark={round.status === 'playing' ? rule : undefined} slideHint={slideHint && session.roundNo === 1} onQuestion={reviewing ? undefined : onQuestion} onNotes={reviewing ? undefined : openNotes} review={reviewing} pencil={session.pencil} onPencil={round.status === 'playing' ? onPencil : undefined} highlight={session.highlight} onHighlight={round.status === 'playing' ? highlight : undefined} reveal={reveal} landOn={landOn} onLanded={onLanded} corner={corner} />
          ) : (
            <div className="flex items-center">{corner}</div>
          )}
          {loadError && <p className="m-0 px-xs py-xxs text-s text-error" role="alert">{loadError}</p>}
          {/* Where the status line is hidden (short screens), the board's keys show here while it has keyboard focus. */}
          {boardFocus && <p className="m-0 px-xs py-xxs text-s font-medium roomy:hidden md:hidden" aria-hidden="true">{BOARD_KEYS_HINT}</p>}
          <p className="sr-only" aria-live="polite">{session ? status : 'Loading animals…'}</p>
          {/* The status line's teaching (a stage hint or the witness intro), said once per change wherever the line shows. */}
          <p className="sr-only" aria-live="polite" data-teach-live>{teaching}</p>
          {/* Mounted before the round-end card, so its result is read out once as the card opens. */}
          <p className="sr-only" aria-live="polite">{session && mystery && reviewing ? roundEndAnnouncement(session, mystery, chapterEnd, chapterText) : ''}</p>
        </div>

        <StatusTicker key={reviewing ? `end-${roundNo}` : roundNo ?? 0} keys={boardFocus} now={session ? status : 'Loading animals…'} nowKey={hinting ? `h${hint.id}` : `l${visibleLog.length}`} nowKind={nowKind} facts={reviewing ? [] : facts} rest={rest} onRestRead={onRestRead} held={tickerHeld} boxRef={tickerBox} />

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
          <p className="sr-only" aria-live="polite">{boardStatus}</p>
        </section>

        {/* Hidden during review: the card then shows the animal's own field notes (with sources); this list is the round's witness notes, one standard sentence per sign. */}
        {wide && round && !reviewing && (
          <section ref={sideNotes} aria-labelledby="side-notes" className="min-h-0 overflow-y-auto overscroll-contain px-m pb-m pt-xs [grid-area:side]">
            <h2 id="side-notes" className="m-0 mb-xs text-xs font-medium uppercase text-neutral-7">📓 Witness notes</h2>
            <NotesList round={round} />
          </section>
        )}
      </main>

      {/* Overlays animate in and out (src/lib/motion.ts); each needs its own key here. */}
      <AnimatePresence>
        {session && round && picked && <SuspectSheet key="suspect" animal={picked} species={speciesById.get(picked.id)} round={round} inChapter={inChapter} top={boardBox.top} pencil={session.pencil} onPencil={(tag, value) => onPencil(picked.id, tag, value)} speciesById={speciesById} onMark={ruledOut => rule(picked.id, ruledOut)} onName={() => { name(picked.id); setSheet(null); }} onShow={onShowGuide} onClose={() => setSheet(null)} />}
        {notesOpen && round && <NotesSheet key="notes" round={round} onClose={() => setSheet(null)} />}
        {sheet?.kind === 'menu' && (
          <GameMenu
            key="menu"
            title={placeName ?? 'Critter Connect'}
            stats={!trail ? null : chapterBoard ? [[chapterBoard.progress]] : [['Animal', `${inTrail} of ${rules.trailRounds}`], ['Trail', session?.trailNo ?? 1], ['Score', session?.score ?? 0]]}
            seed={seed}
            replayPath={chapterBoard?.replayPath ?? explorePath({ chapter: chapter?.key, place: continent && `continent:${continent}`, seed })}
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
        {session && pool && mystery && reviewing && (
          <RoundEndSheet key={`end-${session.roundNo}`} session={session} animal={mystery} species={speciesById.get(mystery.id)} citations={pool.citations} chapterEnd={chapterEnd} chapterText={chapterText} box={boardBox} nameOf={nameOf} onNext={chapterBoard?.onDone ?? (() => { nextRound(); board.current?.focus({ preventScroll: true }); })} />
        )}
        {helpOpen && <AnimalHowToPlay key="help" rules={rules} autoRuleOut={autoRuleOut} inChapter={inChapter} onClose={closeHelp} />}
        {journalOpen && <JournalSheet key="journal" pool={pool} journal={journal} records={records} onClose={() => setJournalOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
