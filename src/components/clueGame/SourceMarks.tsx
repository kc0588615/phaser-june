// One numbering for a page of facts: a source mark for the end of each, and one closed "Sources (n)" list with a full
// citation per page cited (plan 2026-11-07-fact-sources §3). Used where a player reads an animal's facts after a round.
import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { numberSources, type Citation } from '@/clueGame/citations';
import type { Source } from '@/clueGame/questionMatch';
import { SourceList } from './SourceList';

/** `sources`: every fact's, in reading order, so the marks count up as they're read. `markOf` takes one of them (nothing for a fact without one). */
export function useSourceMarks(sources: ReadonlyArray<Source | null>, citations: Readonly<Record<string, Citation>>): { markOf: (source: Source | null) => ReactNode; list: ReactNode } {
  const id = useId();
  const details = useRef<HTMLDetailsElement>(null);
  const { marks, list } = numberSources(sources);
  const numbers = new Map(sources.map((source, i) => [source, marks[i]]));
  // A mark opens Sources and moves focus to its entry; no hash change, so the page and URL stay put.
  // Enter on the link fires the same click.
  const jump = (event: MouseEvent<HTMLAnchorElement>, n: number) => {
    event.preventDefault();
    const entry = document.getElementById(`${id}-${n}`);
    if (!details.current || !entry) return;
    details.current.open = true;
    entry.focus({ preventScroll: true });
    entry.scrollIntoView({ block: 'nearest' });
  };
  const markOf = (source: Source | null) => {
    if (!source) return null;
    const n = numbers.get(source);
    if (!n) throw new Error(`a source that isn't on this page's list: ${source.url ?? source.name}`);
    return (
      // Zero line height: the number doesn't push its line apart. The after: box widens the tap target without moving layout.
      <sup className="ml-[0.1em] text-xxs leading-[0] text-neutral-7">
        <a href={`#${id}-${n}`} aria-label={`Source ${n}`} onClick={event => jump(event, n)} className="relative rounded-xs no-underline after:absolute after:-inset-x-xs after:-inset-y-s after:content-['']" data-source-mark={n}>{n}</a>
      </sup>
    );
  };
  return { markOf, list: <SourceList sources={list} citations={citations} entryId={n => `${id}-${n}`} detailsRef={details} /> };
}
