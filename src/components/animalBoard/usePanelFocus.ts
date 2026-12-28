// What the picture panel shows: one state, and the last thing that happened wins, a tap or a finished move. (What comes
// first when one move brings several things: roundPanel.ts `focusAfter`.)
import { useCallback, useEffect, useRef, useState } from 'react';
import { NOTHING, focusAfter, type PanelFocus, type PanelKnown } from '@/clueGame/roundPanel';

/**
 * `known`: memoized, and `NOTHING` itself while there is no round. `quiet`: no move plays out and no gem flies. `ended`:
 * the round is over, so the panel stays as it is (a reload still tells the round once, from `NOTHING`). `look` shows
 * what the player tapped, until a move brings news.
 */
export function usePanelFocus(known: PanelKnown, quiet: boolean, ended: boolean): { focus: PanelFocus; look: (focus: PanelFocus) => void } {
  const [focus, setFocus] = useState<PanelFocus>({ kind: 'start' });
  /** What was known at the last quiet moment. */
  const last = useRef(NOTHING);
  /** What a move's news is compared with: `last` as the move began, kept until the next one. Auto rule-out marks in a
   *  later commit than the answer it follows from, and still counts as the same move. Null: a tap has the panel. */
  const before = useRef<PanelKnown | null>(NOTHING);
  const quietNow = useRef(quiet);
  useEffect(() => { quietNow.current = quiet; }, [quiet]);
  useEffect(() => {
    if (!quiet) { before.current = last.current; return; }
    last.current = known;
    const from = before.current;
    if (from && !(ended && from !== NOTHING)) setFocus(current => focusAfter(from, known, current));
  }, [quiet, known, ended]);
  // A tap during a move shows at once, and the move's news still replaces it.
  const look = useCallback((next: PanelFocus) => {
    if (quietNow.current) before.current = null;
    setFocus(next);
  }, []);
  return { focus, look };
}
