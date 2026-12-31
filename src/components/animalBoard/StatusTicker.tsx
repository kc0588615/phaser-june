// The line of messages between the table and the board, or in a chapter's picture panel: what just happened, and the round's teaching hint.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pause } from 'lucide-react';

/** Reading time for a status line: 1.5 s to look over plus 0.3 s a word (~200 wpm), 4-8 s; an event at least 6 s. */
function dwellMs(text: string, isEvent: boolean): number {
  const ms = Math.min(8000, Math.max(4000, 1500 + 300 * text.split(/\s+/).filter(Boolean).length));
  return isEvent ? Math.max(ms, 6000) : ms;
}

/** What changed `now`: the player's own action or the round's end, another event, or an answer or note, which is shown elsewhere. */
export type NowKind = 'urgent' | 'event' | 'shown';
/** The line the status line rests on when nothing else is due (a teaching hint, the round's end); rendered live. */
interface Rest { key: string; node: ReactNode }
/** What the status line shows: its rest line, or an event as it was when it came in (`key`: its `nowKey`). */
type Line = { kind: 'rest' } | { kind: 'event'; key: string; node: ReactNode };
const REST: Line = { kind: 'rest' };
/** The board's keys: its description, and shown while it has keyboard focus (the status line, or under the grid). */
export const BOARD_KEYS_HINT = 'Arrows move the cursor. Shift + arrows swap its gem that way.';

/** `pill`: between the table and the board. `panel`: plain text in a chapter's picture panel, three larger lines when it's tall. */
const LOOKS = {
  pill: 'h-12 grow rounded-full bg-neutral-2 px-m text-s [--lines:2]',
  panel: 'min-h-0 flex-1 rounded-xs text-xs [--lines:2] tall-panel:text-s tall-panel:[--lines:3]',
} as const;

/**
 * The status line. It rests on the teaching hint, and an event takes it for its reading time. While
 * the line is paused the latest event waits for it to move on; the player's own actions and the
 * round's end always show at once. An answer or a note has no line: an event gives way to the hint.
 * An event withdrawn (`nowKey` back to one already in) never shows again. Text too long for its
 * `--lines` scrolls up to its end. A tap pauses; another resumes and moves on. While `held` (hidden
 * or covered) lines still change but nothing counts as read: a rest line is reported read
 * (`onRestRead`) only after a full, visible, unpaused turn.
 */
export function StatusTicker({ now, nowKey, nowKind, rest, onRestRead, held, keys = false, look }: { now: ReactNode; nowKey: string; nowKind: NowKind; rest: Rest; onRestRead?: (key: string) => void; held: boolean; keys?: boolean; look: keyof typeof LOOKS }) {
  const [at, setAt] = useState<Line>(REST);
  const [paused, setPaused] = useState(false);
  const [scroll, setScroll] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  // The line as last set, read by the commands below between renders.
  const atNow = useRef<Line>(REST);
  const onRead = useRef(onRestRead);
  useEffect(() => { onRead.current = onRestRead; }, [onRestRead]);
  // Every `nowKey` already come in (what was current at mount counts), the one current, and one event waiting its turn.
  const known = useRef(new Set([nowKey]));
  const current = useRef(nowKey);
  const pending = useRef<{ key: string; node: ReactNode } | null>(null);

  const go = useCallback((line: Line) => {
    atNow.current = line;
    setAt(line);
  }, []);
  // The waiting event if it's still current, else the rest line.
  const next = useCallback(() => {
    const waiting = pending.current;
    pending.current = null;
    if (waiting && waiting.key === current.current) go({ kind: 'event', ...waiting });
    else if (atNow.current.kind !== 'rest') go(REST);
  }, [go]);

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
    if (paused) {
      if (nowKind === 'event') pending.current = { key: nowKey, node: now };
      return;
    }
    if (nowKind === 'event') go({ kind: 'event', key: nowKey, node: now });
    else next();
  }, [now, nowKey, nowKind, paused, go, next]);

  // What shows, and its key: keys the text (fade), names it for the e2e (`data-line`), and drives the overflow measure.
  const [lineKey, node] = keys ? ['keys', <span key="keys" className="font-medium">{BOARD_KEYS_HINT}</span>]
    : at.kind === 'event' ? [`event:${at.key}`, at.node]
    : [`rest:${rest.key}`, rest.node];
  const restKey = at.kind === 'rest' ? rest.key : null;

  // How far the text showing overflows its lines.
  useLayoutEffect(() => setScroll(Math.max(0, (text.current?.offsetHeight ?? 0) - (box.current?.clientHeight ?? 0))), [lineKey]);
  const scrollMs = scroll * 50;
  // Held while paused, while the board's keys show, or while hidden or covered; after, the line showing gets its full
  // turn again. A rest line whose key changes gets its own turn, reported with the key it was armed for.
  useEffect(() => {
    if (paused || keys || held) return;
    const read = dwellMs(text.current?.textContent ?? '', at.kind === 'event');
    const timer = window.setTimeout(() => {
      if (restKey !== null) onRead.current?.(restKey);
      next();
    }, scroll ? Math.max(read, 1500 + scrollMs + 2500) : read);
    return () => window.clearTimeout(timer);
  }, [at, restKey, paused, keys, held, next, scroll, scrollMs]);

  const onTap = () => {
    if (!paused) { setPaused(true); return; }
    setPaused(false);
    next();
  };

  return (
    // The live region announces each event once; this copy is for the eyes, and the button pauses it.
    <button
      type="button"
      aria-pressed={paused}
      aria-label="Pause the clue line"
      data-now={nowKey}
      onClick={onTap}
      className={`hidden min-w-0 select-none items-center gap-xs text-left roomy:flex md:flex ${LOOKS[look]}`}
    >
      <span key={lineKey} ref={box} data-line={lineKey} aria-hidden="true" className="ev-fade block max-h-[calc(var(--lines)*1lh)] min-w-0 grow overflow-hidden">
        <span ref={text} className={`block ${scroll ? 'ev-scroll' : ''}`} style={scroll ? { '--scroll-y': `-${scroll}px`, '--scroll-ms': `${scrollMs}ms` } as CSSProperties : undefined}>
          {node}
        </span>
      </span>
      {!keys && paused && <Pause aria-hidden="true" className="h-3 w-3 shrink-0 fill-current text-neutral-7" />}
    </button>
  );
}
