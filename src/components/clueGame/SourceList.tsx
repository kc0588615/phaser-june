// The pages behind the lines on screen, one full citation each: as the closed "Sources (n)" list under an animal's facts
// (FactsWithSources) and on a chapter's review, or as bare entries for a list with its own summary (ChapterCredits).
import type { RefObject } from 'react';
import type { Citation } from '@/clueGame/citations';
import type { Source } from '@/clueGame/questionMatch';

const LINK = 'text-color-1 underline underline-offset-2 [overflow-wrap:anywhere]';

function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

/** Nothing without sources. `entryId` names entry n (from 1) and `detailsRef` holds the list, for a caller that jumps to an entry. */
export function SourceList({ sources, citations, entryId, detailsRef }: {
  sources: readonly Source[];
  citations: Readonly<Record<string, Citation>>;
  entryId?: (n: number) => string;
  detailsRef?: RefObject<HTMLDetailsElement>;
}) {
  if (sources.length === 0) return null;
  return (
    <details ref={detailsRef} className="mt-xs" data-sources>
      <summary className="cursor-pointer rounded-s py-s text-s font-medium text-neutral-10">Sources ({sources.length})</summary>
      <SourceEntries sources={sources} citations={citations} entryId={entryId} numberClass="font-data" />
    </details>
  );
}

/** One numbered entry per source, in the order given. `numberClass`: how the numbers look; the default is the page's own font, since a page without a board would have to fetch `font-data`. */
export function SourceEntries({ sources, citations, entryId, numberClass = 'tabular-nums' }: {
  sources: readonly Source[];
  citations: Readonly<Record<string, Citation>>;
  entryId?: (n: number) => string;
  numberClass?: string;
}) {
  return (
    <ol className="m-0 flex list-none flex-col gap-xxs p-0 text-xxs text-neutral-8">
      {sources.map((source, i) => {
        const citation = source.url ? citations[source.url] : undefined;
        return (
          // Focus is the highlight (focus:, not focus-visible:, which Chrome skips on a scripted focus after a tap).
          // The number sits inside the entry, so the highlight takes it in.
          <li key={i} id={entryId?.(i + 1)} tabIndex={-1} className="flex scroll-m-xs gap-xs rounded-xs p-xxs outline-none! focus:bg-color-1-transparent focus:shadow-[inset_0_0_0_2px_var(--color-1)]" data-source-entry={i + 1}>
            <span className={`shrink-0 text-neutral-7 ${numberClass}`}>{i + 1}.</span>
            {/* Some citations hold a web address in their text: break it rather than widen the page. */}
            <span className="[overflow-wrap:anywhere]">
              {citation ? <CitationText citation={citation} /> : (
                <>
                  {source.name}
                  {source.url && <>{' '}<a href={source.url} target="_blank" rel="noopener noreferrer" className={LINK}>{hostOf(source.url)}</a></>}
                  .
                </>
              )}
              {' '}Reworded for this game.
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** One page's full citation with its link (and archive and licence, when it has them). */
export function CitationText({ citation }: { citation: Citation }) {
  return (
    <>
      {citation.text}{' '}
      <a href={citation.url} target="_blank" rel="noopener noreferrer" className={LINK}>{hostOf(citation.url)}</a>
      {citation.archive && <>{' '}(<a href={citation.archive.url} target="_blank" rel="noopener noreferrer" className={LINK}>archived copy of {citation.archive.date}</a>)</>}
      .
      {citation.license && <> License: {citation.license}.</>}
    </>
  );
}
