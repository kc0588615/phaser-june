// Fact lines that end in a source number, and below them a closed "Sources (n)" list with one
// full citation per page (plan 2026-11-07-fact-sources §3). Used where a player reads an animal's
// facts after a round: the round-end card and the Field Journal.
import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { numberSources, type Citation } from '@/clueGame/citations';
import type { Source } from '@/clueGame/questionMatch';
import { SourceList } from './SourceList';

export interface SourcedFact { key: string | number; text: ReactNode; source: Source | null }

export function FactsWithSources({ facts, citations, className = '' }: {
  facts: readonly SourcedFact[];
  citations: Readonly<Record<string, Citation>>;
  /** The fact list's classes (its bullets, size, gap). */
  className?: string;
}) {
  const id = useId();
  const sources = useRef<HTMLDetailsElement>(null);
  const { marks, list } = numberSources(facts.map(fact => fact.source));
  // A mark opens Sources and moves focus to its entry; no hash change, so the page and URL stay put.
  // Enter on the link fires the same click.
  const jump = (event: MouseEvent<HTMLAnchorElement>, n: number) => {
    event.preventDefault();
    const entry = document.getElementById(`${id}-${n}`);
    if (!sources.current || !entry) return;
    sources.current.open = true;
    entry.focus({ preventScroll: true });
    entry.scrollIntoView({ block: 'nearest' });
  };
  return (
    <>
      <ul className={`m-0 ${className}`} data-sourced-facts>
        {facts.map((fact, i) => {
          const n = marks[i];
          return (
            <li key={fact.key}>
              {fact.text}
              {n !== null && (
                // Zero line height: the number doesn't push its line apart. The after: box widens the tap target without moving layout.
                <sup className="ml-[0.1em] text-xxs leading-[0] text-neutral-7">
                  <a href={`#${id}-${n}`} aria-label={`Source ${n}`} onClick={event => jump(event, n)} className="relative rounded-xs no-underline after:absolute after:-inset-x-xs after:-inset-y-s after:content-['']" data-source-mark={n}>{n}</a>
                </sup>
              )}
            </li>
          );
        })}
      </ul>
      <SourceList sources={list} citations={citations} entryId={n => `${id}-${n}`} detailsRef={sources} />
    </>
  );
}
