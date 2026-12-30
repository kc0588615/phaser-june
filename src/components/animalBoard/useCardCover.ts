// What the open field guide covers takes no focus, no keys and no reading aloud (plan 2026-12-30-cc-animal-page, item 10),
// and the focus goes into the card and back with it. A round-end card over the whole screen covers the page too, but takes
// the focus itself.
import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Over the whole screen, over the board and the status row above it, or over nothing that still counts. */
export type Cover = 'page' | 'board' | null;

/** `isOpen`: the field guide is. */
export function useCardCover({ isOpen, covers, page, board, statusRow, card, title }: {
  isOpen: boolean;
  covers: Cover;
  page: RefObject<HTMLElement>;
  board: RefObject<HTMLElement>;
  statusRow: RefObject<HTMLElement>;
  card: RefObject<HTMLElement>;
  /** The animal's name on the card. */
  title: RefObject<HTMLElement>;
}): void {
  const wasOpen = useRef(false);
  /** What had the focus when the card opened. */
  const opener = useRef<HTMLElement | null>(null);
  // It hangs on `isOpen`, not on the card being drawn: the page is free as the card starts to leave, not once it has left.
  useLayoutEffect(() => {
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (isOpen && !wasOpen.current) opener.current = focused;
    wasOpen.current = isOpen;
    const under = [board.current, statusRow.current];
    page.current?.toggleAttribute('inert', covers === 'page');
    for (const part of under) part?.toggleAttribute('inert', covers === 'board');
    // Last: nothing inert takes the focus.
    const isInCard = Boolean(card.current?.contains(focused));
    if (!isOpen) {
      if (!isInCard) return;
      focused?.blur(); // the opener can be the page itself, or gone
      opener.current?.focus({ preventScroll: true });
    } else if (covers === 'page' ? !isInCard : covers === 'board' && under.some(part => part?.contains(focused))) {
      title.current?.focus({ preventScroll: true });
    }
  }, [isOpen, covers, page, board, statusRow, card, title]);
}
