// The line of messages between the table and the board, or in a chapter's picture panel: new answers and notes, what just happened, and the round's teaching hint.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pause } from 'lucide-react';

/** Reading time for a status line: 1.5 s to look over plus 0.3 s a word (~200 wpm), 4-8 s; a new one at least 6 s. */
function dwellMs(text: string, fresh: boolean): number {
  const ms = Math.min(8000, Math.max(4000, 1500 + 300 * text.split(/\s+/).filter(Boolean).length));
  return fresh ? Math.max(ms, 6000) : ms;
}

/** A landed answer or witness note; `key` is its index in the round's log. */
export interface Fact { key: number; node: ReactNode; note?: boolean }
/** What changed `now`: the player's own action or the round's end, a new answer or note, or another event. */
export type NowKind = 'urgent' | 'fact' | 'event';
/** The line the status line rests on when nothing else is due (a teaching hint, the round's end); rendered live. */
interface Rest { key: string; node: ReactNode }
/** What the status line shows: its rest line, an event as it was when it came in (`key`: its `nowKey`), or a fact. */
type Line = { kind: 'rest' } | { kind: 'event'; key: string; node: ReactNode } | { kind: 'fact'; key: number; fresh: boolean };
const REST: Line = { kind: 'rest' };
/** The board's keys: its description, and shown while it has keyboard focus (the status line, or under the grid). */
export const BOARD_KEYS_HINT = 'Arrows move the cursor. Shift + arrows swap its gem that way.';

/** `pill`: between the table and the board. `panel`: plain text in a chapter's picture panel, three larger lines when it's tall. */
const LOOKS = {
  pill: 'h-12 grow rounded-full px-m text-s [--lines:2]',
  panel: 'min-h-0 flex-1 rounded-xs text-xs [--lines:2] tall-panel:text-s tall-panel:[--lines:3]',
} as const;

/**
 * The status line. New answers and witness notes each get a full turn (a burst queues up),
 * then they take turns round-robin with the rest line, each for its reading time. Other events
 * show at once unless a new fact is being read or the line is paused (then the latest waits its
 * turn); the player's own actions and the round's end always show at once. An event withdrawn
 * (`nowKey` back to one already in) never shows again. Text too long for its `--lines` scrolls up to
 * its end. A tap pauses; another resumes and moves on. While `held` (hidden or covered) lines
 * still change but nothing counts as read: a rest line is reported read (`onRestRead`) only after
 * a full, visible, unpaused turn.
 */
export function StatusTicker({ now, nowKey, nowKind, facts, rest, onRestRead, held, keys = false, look }: { now: ReactNode; nowKey: string; nowKind: NowKind; facts: Fact[]; rest: Rest; onRestRead?: (key: string) => void; held: boolean; keys?: boolean; look: keyof typeof LOOKS }) {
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

  // How far the text showing overflows its lines.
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
      type="button"
      aria-pressed={paused}
      aria-label="Pause the clue line"
      data-now={nowKey}
      onClick={onTap}
      // A witness note shows on the notes' purple, like the notes list.
      className={`hidden min-w-0 select-none items-center gap-xs text-left transition-colors roomy:flex md:flex ${LOOKS[look]} ${index >= 0 && facts[index].note ? 'bg-notes/20 outline outline-1 -outline-offset-1 outline-notes/40 dark:bg-notes/25' : look === 'pill' ? 'bg-neutral-2' : ''}`}
    >
      <span key={lineKey} ref={box} data-line={lineKey} aria-hidden="true" className="ev-fade block max-h-[calc(var(--lines)*1lh)] min-w-0 grow overflow-hidden">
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
