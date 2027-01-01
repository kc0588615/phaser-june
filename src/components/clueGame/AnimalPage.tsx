// An animal's page: photo and names, links, the player's record, its classification, where it lives, its body and life,
// and its field notes, each fact ending in a source mark. One page for the round-end card and the Field Journal. It draws
// what `animalPage` lists and knows nothing of rounds, storage or requests.
import { useState, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { pageSources, type AnimalPageData, type PagePart, type PageRow } from '@/clueGame/animalPage';
import type { Citation } from '@/clueGame/citations';
import type { JournalEntry } from '@/clueGame/journal';
import type { PoolSpecies } from '@/clueGame/pool';
import type { Count } from '@/clueGame/progress';
import type { FieldNote, Source } from '@/clueGame/questionMatch';
import { redListStatus } from '@/clueGame/speciesInfo';
import type { SpeciesRange } from '@/clueGame/worldMap';
import { GlossaryText } from './GlossaryText';
import { RANGE_MAPS_CREDIT, RangeMap } from './RangeMap';
import { LABEL } from './Sheet';
import { CitationText } from './SourceList';
import { useSourceMarks } from './SourceMarks';
import { PhotoCredit } from './SpeciesPortrait';
import { useUnits } from './useUnits';

type MarkOf = (source: Source | null) => ReactNode;

export function AnimalPage({ data, species, heading, photo, record, counts, gained = false, range, citations, beside, children }: {
  data: AnimalPageData; species: PoolSpecies;
  /** The animal's name, in the caller's own heading. */
  heading: ReactNode;
  /** The picture, one element: it fills a 4:3 box. */
  photo: ReactNode;
  /** The player's finds, or what the journal says of an animal only met; null for neither. */
  record: JournalEntry | string | null;
  /** The player's progress by group, by the rows' tags. */
  counts: ReadonlyMap<string, Count>;
  /** Each count has just grown by this animal: "+1". */
  gained?: boolean;
  /** As `RangeMap` takes it: undefined while loading, null without a map. */
  range: SpeciesRange | null | undefined;
  citations: Readonly<Record<string, Citation>>;
  /** What the round-end card adds: under the name, and under the photo and name together. */
  beside?: ReactNode;
  children?: ReactNode;
}) {
  const { markOf, list } = useSourceMarks(pageSources(data), citations);
  const status = redListStatus(species.conservationCode);
  return (
    <article className="flex flex-col gap-m" data-animal-page={species.id}>
      {/* The name drops under the photo when there's no room beside it (320px phones). */}
      <div className="flex flex-wrap items-start gap-m" data-page-section="head">
        <figure className="m-0 flex w-36 shrink-0 flex-col gap-xxs">
          {/* Laid over the box, so a tall picture can't stretch it. */}
          <span className="relative block aspect-[4/3] *:absolute *:inset-0" data-page-photo>{photo}</span>
          {species.photo && <figcaption className="text-xs [overflow-wrap:anywhere]"><PhotoCredit photo={species.photo} /></figcaption>}
        </figure>
        <div className="flex min-w-[150px] flex-1 flex-col items-start gap-xxs">
          {heading}
          <p className="m-0 text-m italic text-neutral-7" lang="la">{species.scientificName}</p>
          {status && <span className={`rounded-full px-xs py-xxs text-xs font-medium ${status.badge}`} data-status={status.code}>{status.label}</span>}
          {beside}
        </div>
      </div>
      {children}
      {data.links.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-x-m gap-y-xs p-0" data-page-section="links">
          {data.links.map(({ label, url }) => (
            <li key={label}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-xxs py-xxs text-color-1 underline underline-offset-2">
                {label}<ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {record && <Finds record={record} />}
      <Section name="classification" title="Classification">
        <Rows rows={data.classification} counts={counts} gained={gained} markOf={markOf} />
      </Section>
      {/* A round can keep back all of it: its map always, and every row when it asks for region, waters and habitat. */}
      {(data.map || data.places.length > 0) && (
        <Section name="places" title="Where it lives">
          {data.map && <RangeMap range={range} name={species.commonName} />}
          <Rows rows={data.places} counts={counts} gained={gained} markOf={markOf} />
          {data.map && (
            <p className="m-0 mt-xs text-xxs text-neutral-7" data-map-credit>
              {data.map.credit && <><CitationText citation={data.map.credit} />{' '}</>}{RANGE_MAPS_CREDIT}
            </p>
          )}
        </Section>
      )}
      <Section name="body" title="Body and life">
        <Rows rows={data.body} markOf={markOf} />
      </Section>
      {data.notes && <Notes notes={data.notes} markOf={markOf} />}
      {data.keptBack && <p className="m-0 text-s text-neutral-7" data-kept-back>The rest is back when this round ends.</p>}
      {list}
    </article>
  );
}

function Section({ name, title, children }: { name: string; title: ReactNode; children: ReactNode }) {
  return (
    <section data-page-section={name}>
      <h3 className={`${LABEL} mb-xs tracking-[0.04em]`}>{title}</h3>
      {children}
    </section>
  );
}

/** "27 Dec 2026", the player's own day; null for a date that doesn't parse. */
function dayOf(iso: string): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** The player's record: a tile each for the finds, the best moves, the first find and any Sharp eye. */
function Finds({ record }: { record: JournalEntry | string }) {
  if (typeof record === 'string') return <p className="m-0 text-s text-neutral-7" data-page-section="record" data-met>{record}</p>;
  const tiles = [
    { label: 'found', value: `×${record.timesSolved}` },
    { label: record.bestMoves === 1 ? 'best move' : 'best moves', value: record.bestMoves },
    { label: 'first found', value: dayOf(record.firstSolvedAt) },
    { label: 'Sharp eye', value: record.sharpEyes ? <><span aria-hidden="true">🎯 </span>×{record.sharpEyes}</> : null, sharpEyes: record.sharpEyes },
  ];
  return (
    <dl className="m-0 flex flex-wrap gap-xs" data-page-section="record">
      {tiles.filter(({ value }) => value !== null).map(({ label, value, sharpEyes }) => (
        <div key={label} className="flex min-w-[5rem] flex-1 flex-col items-center rounded-s bg-neutral-2 px-xxs py-xs text-center" data-sharp-eyes={sharpEyes}>
          <dt className="text-xs text-neutral-7">{label}</dt>
          <dd className="order-first m-0 whitespace-nowrap font-heavy tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Rows({ rows, counts, gained = false, markOf }: { rows: readonly PageRow[]; counts?: ReadonlyMap<string, Count>; gained?: boolean; markOf: MarkOf }) {
  return (
    <dl className="m-0 flex flex-col">
      {rows.map(row => (
        <div key={row.key} className="flex gap-s py-xs shadow-[inset_0_1px_0_0_var(--neutral-4)]" data-page-row={row.key}>
          <dt className="w-20 shrink-0 text-neutral-7">{row.label}</dt>
          <dd className="m-0 flex min-w-0 flex-1 flex-col gap-xxs">
            <Parts parts={row.parts} latin={row.latin} isLatin={row.key === 'genus'} markOf={markOf} />
          </dd>
          <Progress count={row.tag ? counts?.get(row.tag) : undefined} gained={gained} />
        </div>
      ))}
    </dl>
  );
}

/** "8 of 11", read out as "8 of 11 found"; with what this find added, "+1", read out as ", 1 new". */
function Progress({ count, gained }: { count: Count | undefined; gained: boolean }) {
  if (!count) return null;
  const { found, total } = count;
  return (
    <dd className={`m-0 shrink-0 self-start whitespace-nowrap rounded-full px-xs py-xxs text-xs tabular-nums ${gained ? 'bg-color-1-transparent' : 'bg-neutral-3'}`} data-progress={`${found}/${total}`}>
      {gained && <b className="mr-xxs font-heavy text-color-1" aria-hidden="true" data-gained>+1</b>}
      {found} of {total}<span className="sr-only"> found{gained && ', 1 new'}</span>
    </dd>
  );
}

/** Bare labels share one line ("Fresh water, land, forests"); a fact with a source has its own, its sentence under its label. */
function Parts({ parts, latin, isLatin, markOf }: { parts: readonly PagePart[]; latin?: string; isLatin: boolean; markOf: MarkOf }) {
  const inUnits = useUnits();
  const labels = parts.filter(part => !part.source && !part.detail).map(part => inUnits(part.text));
  const facts = parts.filter(part => part.source || part.detail);
  return (
    <>
      {labels.length > 0 && (
        <span className={isLatin ? 'italic' : undefined} lang={isLatin ? 'la' : undefined}>
          {[labels[0], ...labels.slice(1).map(label => label.charAt(0).toLowerCase() + label.slice(1))].join(', ')}
          {latin && <> <i className="text-xs text-neutral-7" lang="la">{latin}</i></>}
        </span>
      )}
      {facts.map(({ text, detail, source }) => (
        <span key={text} data-fact={source ? '' : undefined}>
          {inUnits(text)}
          {detail && <span className="block text-neutral-8">{inUnits(detail)}{markOf(source)}</span>}
          {!detail && markOf(source)}
        </span>
      ))}
    </>
  );
}

/** Three notes, and a button that opens the rest in their groups. */
function Notes({ notes: { total, first, groups }, markOf }: { notes: NonNullable<AnimalPageData['notes']>; markOf: MarkOf }) {
  const [open, setOpen] = useState(false);
  if (total === 0) return null;
  const listOf = (notes: readonly FieldNote[]) => (
    <ul className="m-0 flex list-disc flex-col gap-xs pl-m text-neutral-8 marker:text-neutral-6">
      {notes.map((note, i) => <li key={i} data-field-note><GlossaryText text={note.text} />{markOf(note.source)}</li>)}
    </ul>
  );
  return (
    <Section name="notes" title={<>Field notes <span className="ml-xxs rounded-full bg-color-1-transparent px-xs text-neutral-10">{total}</span></>}>
      {listOf(first)}
      {groups.length > 0 && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="btn btn-outline mt-s w-full" data-show-notes>{open ? 'Show fewer' : `Show all ${total} notes`}</button>}
      {open && groups.map(({ label, notes }) => (
        <div key={label} className="mt-m" data-note-group={label}>
          <h4 className="m-0 mb-xs text-s font-medium text-neutral-10">{label} <span className="font-regular text-neutral-7">{notes.length}</span></h4>
          {listOf(notes)}
        </div>
      ))}
    </Section>
  );
}
