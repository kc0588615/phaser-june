import { useEffect, useRef, type ReactNode } from 'react';

/** A review step's heading. Focus goes to it when the step shows: a screen reader reads on from it, and the keys that scroll need focus inside <main>. */
export function StepHeading({ note, id, children }: { note?: string; id?: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <h1 ref={heading} tabIndex={-1} className="m-0 text-l font-heavy outline-none! [text-wrap:balance]">
      {note && <span className="block text-s font-regular text-neutral-7">{note} </span>}
      <span id={id}>{children}</span>
    </h1>
  );
}
