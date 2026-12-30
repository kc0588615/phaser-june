// The field journal's overview: the player's progress by family tree or by world region (plan 2026-12-30-cc-animal-page,
// item 8). A class or region opens to its animals, each a tile that opens its page. An animal not found yet is a "?" that
// says nothing of it, and an order without a find has no name. While a round asks what a group would tell, the animals of
// its board stand in a row of their own, outside the groups.
import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { JournalEntry } from '@/clueGame/journal';
import type { PoolSpecies } from '@/clueGame/pool';
import { REALM_LABEL } from '@/clueGame/profiles';
import { familyTree, worldRegions, type AnimalGroup, type ClassGroup, type Count } from '@/clueGame/progress';
import type { Animal } from '@/clueGame/questionMatch';
import { isKept, type KeptBack } from '@/clueGame/spoilers';
import type { RealmTag } from '@/clueGame/traits';
import { SpeciesPortrait } from './SpeciesPortrait';

/** `kinds`: what a tile's place in the view tells of its animal. */
const VIEWS = {
  tree: { label: 'Family tree', kinds: ['class', 'order'] },
  regions: { label: 'World regions', kinds: ['realm'] },
} as const;
type View = keyof typeof VIEWS;

interface Tiles {
  speciesOf: (id: number) => PoolSpecies | undefined;
  /** The player's finds of an animal, or what the journal says of one only met; null for neither. */
  recordOf: (species: Pick<PoolSpecies, 'scientificName'>) => JournalEntry | string | null;
  /** Opens an animal's page from its tile. */
  onOpen: (id: number, tile: HTMLElement) => void;
}

export function JournalOverview({ animals, counts, kept, ...tiles }: Tiles & {
  animals: ReadonlyMap<number, Animal>;
  /** The player's progress by group (`countsByTag` of these animals). */
  counts: ReadonlyMap<string, Count>;
  /** What the running round keeps back; null when none is running. */
  kept: KeptBack | null;
}) {
  const [view, setView] = useState<View>('tree');
  const isKnown = (animal: Animal) => tiles.recordOf(animal) !== null;
  const isAway = (animal: Animal) => VIEWS[view].kinds.some(kind => isKept(kept, animal.id, kind));
  // In its group an animal kept back is one more "?", as its count has it: a group short of one would tell where it belongs.
  const isShown = (animal: Animal) => isKnown(animal) && !isAway(animal);
  const away = [...animals.values()].filter(animal => isKnown(animal) && isAway(animal));
  return (
    <>
      {/* cc Tabs' look. The pressed one is heavier and ringed too, so it isn't told by its shade alone. */}
      <div role="group" aria-label="Sort the animals by" className="flex gap-xxs rounded-m bg-neutral-3 p-xxs">
        {(Object.keys(VIEWS) as View[]).map(option => (
          <button key={option} type="button" onClick={() => setView(option)} aria-pressed={view === option} className={`min-h-[40px] flex-1 cursor-pointer rounded-s px-s text-s ${view === option ? 'bg-neutral-1 font-heavy text-neutral-10 shadow-[inset_0_0_0_1px_var(--control-edge)]' : 'font-medium text-neutral-7 hover:text-neutral-10'}`}>
            {VIEWS[option].label}
          </button>
        ))}
      </div>
      <div key={view} className="relative flex flex-col gap-xs" data-journal-view={view}>
        {away.length > 0 && (
          <section className="rounded-s bg-neutral-2 p-s" data-on-board>
            <h3 className="m-0 text-s font-medium">On this board</h3>
            <p className="m-0 mb-s text-xs text-neutral-7">Back in their groups when this round ends.</p>
            <TileGrid group={{ shown: away, unknown: 0 }} tiles={tiles} />
          </section>
        )}
        {view === 'tree'
          ? familyTree(animals.values(), counts, isShown).map(group => <ClassDetails key={group.tag} group={group} tiles={tiles} />)
          : <Regions {...worldRegions(animals.values(), counts, isShown)} total={animals.size} tiles={tiles} />}
      </div>
    </>
  );
}

function ClassDetails({ group: { tag, name, count, orders, listed, hidden }, tiles }: { group: ClassGroup; tiles: Tiles }) {
  return (
    <Group tag={tag} name={name} count={count} detail={`${orders.found} of ${orders.total} order${orders.total === 1 ? '' : 's'}`}>
      {listed.map(order => (
        <section key={order.tag} data-group={order.tag}>
          <h4 className="m-0 mb-s flex items-baseline justify-between gap-s text-s font-medium">{order.name}<CountText count={order.count} /></h4>
          <TileGrid group={order} tiles={tiles} />
        </section>
      ))}
      {hidden.orders > 0 && (
        <section data-hidden-orders>
          <p className="m-0 mb-s text-s text-neutral-7">{hidden.orders} {listed.length > 0 && 'more '}order{hidden.orders === 1 ? '' : 's'} to discover</p>
          <ul className={GRID}><Unknowns count={hidden.animals} /></ul>
        </section>
      )}
    </Group>
  );
}

function Regions({ regions, inTwo, total, tiles }: { regions: AnimalGroup[]; inTwo: number; total: number; tiles: Tiles }) {
  return (
    <>
      {regions.map(region => (
        <Group key={region.tag} tag={region.tag} name={region.name} count={region.count} detail={`${REALM_LABEL[region.tag as RealmTag].realm} realm`}>
          <TileGrid group={region} tiles={tiles} />
        </Group>
      ))}
      <p className="m-0 px-xs text-xs text-neutral-7" data-two-regions>{inTwo} of the {total} animals live in two regions and count in both.</p>
    </>
  );
}

/** A class or a region, closed at first: its name, how many of its animals are found, and what `detail` says. */
function Group({ tag, name, count, detail, children }: { tag: string; name: string; count: Count; detail: string; children: ReactNode }) {
  return (
    <details className="group rounded-s bg-neutral-2" data-group={tag}>
      <summary className="flex cursor-pointer list-none items-center gap-s rounded-s p-s hover:bg-neutral-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-col gap-xxs">
          <span className="flex items-baseline justify-between gap-s"><h3 className="m-0 text-s font-medium">{name}</h3><CountText count={count} /></span>
          <span className="my-xxs h-1.5 overflow-hidden rounded-full bg-neutral-4" aria-hidden="true">
            <span className="block h-full rounded-full bg-color-1" style={{ width: `${(100 * count.found) / count.total}%` }} />
          </span>
          <span className="text-xs text-neutral-7" data-group-detail>{detail}</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-neutral-7 transition-transform group-open:rotate-90" aria-hidden="true" />
      </summary>
      <div className="flex flex-col gap-m px-s pb-s pt-xs">{children}</div>
    </details>
  );
}

/** "8 of 11", read out as "8 of 11 found". */
function CountText({ count: { found, total } }: { count: Count }) {
  return <span className="shrink-0 text-xs font-regular tabular-nums text-neutral-7" data-progress={`${found}/${total}`}>{found} of {total}<span className="sr-only"> found</span></span>;
}

const GRID = 'm-0 grid list-none grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-xs p-0';

/** A group's animals found or met, then a "?" for each one more. */
function TileGrid({ group: { shown, unknown }, tiles: { speciesOf, recordOf, onOpen } }: { group: Pick<AnimalGroup, 'shown' | 'unknown'>; tiles: Tiles }) {
  return (
    <ul className={GRID}>
      {shown.map(({ id }) => {
        const species = speciesOf(id);
        if (!species) return null;
        const record = recordOf(species);
        return (
          <li key={id}>
            <button type="button" onClick={event => onOpen(id, event.currentTarget)} className="flex h-full w-full cursor-pointer flex-col items-center gap-xxs rounded-s py-xxs text-center text-xs hover:bg-neutral-3" data-tile={id}>
              <SpeciesPortrait species={species} className="h-12 w-12 bg-neutral-3 text-l" />
              <span data-tile-name className="w-full hyphens-auto [overflow-wrap:anywhere]">{species.commonName}</span>
              <TileRecord record={record} />
            </button>
          </li>
        );
      })}
      <Unknowns count={unknown} />
    </ul>
  );
}

/** What a tile says of an animal beyond its name; its page has the whole record. */
function TileRecord({ record }: { record: JournalEntry | string | null }) {
  if (typeof record === 'string') return <span className="text-neutral-7" data-met>{record}</span>;
  if (!record?.sharpEyes) return null;
  return <span className="font-medium" data-sharp-eyes={record.sharpEyes}><span aria-hidden="true">🎯 </span>Sharp eye{record.sharpEyes > 1 ? ` ×${record.sharpEyes}` : ''}</span>;
}

/** A "?" for each animal still to find, read out once as a number. They hold no data: nothing in the page tells which animals they are. */
function Unknowns({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <>
      <li className="contents" aria-hidden="true" data-unknowns>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="flex justify-center p-xxs"><span className="grid h-12 w-12 place-items-center rounded-full bg-neutral-3 text-m text-neutral-7">?</span></span>
        ))}
      </li>
      <li className="sr-only">{count} more to discover</li>
    </>
  );
}
