// The witness notes' button: how many there are, and where a collected witness gem flies. One on a page.
import { NotebookPen } from 'lucide-react';

export function NotesButton({ count, onOpen, className = '' }: {
  count: number;
  /** Without it the button is disabled, and keeps its look and its count. */
  onOpen?: () => void;
  /** Its size and place. */
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={!onOpen}
      onClick={onOpen}
      data-flight-target="notes"
      data-notes={count}
      aria-label={count > 0 ? `${count} witness ${count === 1 ? 'note: open it' : 'notes: open them'}` : 'No witness notes yet'}
      className={`relative flex shrink-0 items-center justify-center gap-xxs rounded-xs text-s font-medium tabular-nums outline outline-1 -outline-offset-1 outline-control-edge ${count > 0 ? 'bg-notes/10' : ''} ${className}`}
    >
      {/* Keyed by the count, so it pulses for 3 s each time a note comes in. */}
      {count > 0 && <span key={count} className="ev-unread pointer-events-none absolute inset-0 rounded-xs" aria-hidden="true" />}
      <NotebookPen className={`h-4 w-4 shrink-0 ${count > 0 ? 'text-notes' : 'text-neutral-7'}`} aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
    </button>
  );
}
