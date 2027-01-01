// The field journal's "Your averages": moves per find and rounds found, for all rounds, per continent and per animal group.
// A running round keeps back the groups or the continents when it asks what they would tell of an animal on its board.
import { averagesOf, movesPerFind, type FinishedRound, type Tally } from '@/clueGame/averages';
import { CLASS_NAMES, rankLabel } from '@/clueGame/questionMatch';
import { CONTINENT_NAMES } from '@/clueGame/regions';
import { isKindKept, type KeptBack } from '@/clueGame/spoilers';
import { dayOf } from '@/lib/dayOf';

type Row = [name: string, tally: Tally];

export function JournalAverages({ rounds, kept }: {
  rounds: readonly FinishedRound[];
  /** What the running round keeps back; null when none is running. */
  kept: KeptBack | null;
}) {
  return (
    <details className="rounded-s bg-neutral-2 p-s" data-averages>
      <summary className="cursor-pointer rounded-s py-xs text-s font-medium text-neutral-10">Your averages</summary>
      {rounds.length === 0 ? <p className="m-0 mt-xs text-s text-neutral-7">Your next round is the first one counted.</p> : <Table rounds={rounds} kept={kept} />}
    </details>
  );
}

function Table({ rounds, kept }: { rounds: readonly FinishedRound[]; kept: KeptBack | null }) {
  const { all, continents, groups, hasChapterRounds, since } = averagesOf(rounds);
  const sections: Array<{ title: string | null; rows: Row[]; isBack: boolean }> = [
    { title: null, rows: all.played > 0 ? [['All rounds', all]] : [], isBack: false },
    { title: 'Continents', rows: continents.map(([key, tally]) => [CONTINENT_NAMES[key], tally]), isBack: isKindKept(kept, 'region') },
    { title: 'Animal groups', rows: groups.map(([key, tally]) => [rankLabel({ latin: key, plain: CLASS_NAMES[key] }), tally]), isBack: isKindKept(kept, 'class') },
  ];
  const held = sections.filter(({ rows }) => rows.length > 0);
  const shown = held.filter(({ isBack }) => !isBack);
  const cell = 'py-xxs pl-s text-right tabular-nums';
  return (
    <div className="mt-xs flex flex-col gap-xs text-xs text-neutral-7">
      {shown.length > 0 && (
        <table className="w-full border-collapse text-s text-neutral-10">
          <caption className="sr-only">Moves per find, and rounds found of rounds played</caption>
          <thead className="align-bottom text-xs text-neutral-7">
            <tr>
              <td />
              <th scope="col" className={`${cell} font-regular`}>Moves per find</th>
              <th scope="col" className={`${cell} font-regular`}>Found</th>
            </tr>
          </thead>
          {shown.map(({ title, rows }) => (
            <tbody key={title}>
              {title && <tr><th scope="rowgroup" colSpan={3} className="pb-xxs pt-s text-left text-xs font-medium text-neutral-7">{title}</th></tr>}
              {rows.map(([name, tally]) => (
                <tr key={name} className="shadow-[inset_0_1px_0_0_var(--neutral-4)]">
                  <th scope="row" className="py-xxs text-left font-regular">{name}</th>
                  <td className={cell}>{movesPerFind(tally) ?? <><span aria-hidden="true">–</span><span className="sr-only">no finds yet</span></>}</td>
                  <td className={`${cell} whitespace-nowrap`}>{tally.found} of {tally.played}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}
      {hasChapterRounds && !isKindKept(kept, 'class') && <p className="m-0">Chapter rounds count in their animal group only.</p>}
      {shown.length < held.length && <p className="m-0">The rest is back when this round ends.</p>}
      {since && <p className="m-0">Rounds since {dayOf(since)}.</p>}
    </div>
  );
}
