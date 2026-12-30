// Fact lines that end in a source mark, and below them their Sources list (SourceMarks). Used by the Field Journal.
import type { ReactNode } from 'react';
import type { Citation } from '@/clueGame/citations';
import type { Source } from '@/clueGame/questionMatch';
import { useSourceMarks } from './SourceMarks';

export interface SourcedFact { key: string | number; text: ReactNode; source: Source | null }

export function FactsWithSources({ facts, citations, className = '' }: {
  facts: readonly SourcedFact[];
  citations: Readonly<Record<string, Citation>>;
  /** The fact list's classes (its bullets, size, gap). */
  className?: string;
}) {
  const { markOf, list } = useSourceMarks(facts.map(fact => fact.source), citations);
  return (
    <>
      <ul className={`m-0 ${className}`} data-sourced-facts>
        {facts.map(fact => <li key={fact.key}>{fact.text}{markOf(fact.source)}</li>)}
      </ul>
      {list}
    </>
  );
}
