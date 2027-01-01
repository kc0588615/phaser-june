// How many animals of each group the player has found (plan 2026-12-30-cc-animal-page, items 4 and 8): per class, order,
// family and world region, and the journal's two overviews of them. Computed from the pool and the saved finds; nothing is
// stored. Pure.
import { REALM_LABEL } from '@/clueGame/profiles';
import { FAMILY_TREE_RANKS, prefixOf, rankLabel, type Animal, type FamilyTreeRank } from '@/clueGame/questionMatch';
import { isKept, type KeptBack } from '@/clueGame/spoilers';
import { REALM_TAGS, isRealmTag } from '@/clueGame/traits';

export interface Count { found: number; total: number }

/** The kinds of tag a player's progress is counted by. */
const COUNTED: ReadonlySet<string> = new Set([...FAMILY_TREE_RANKS, 'realm']);

/**
 * Every group's count, by its tag. An animal in two realms counts in both. A find on a running round's board isn't
 * counted under a kind kept back for it, so no count can tell its group. Nor in its class while its order is kept back
 * (an animal group's round keeps back only the order): a class always counts what its orders add up to.
 */
export function countsByTag(animals: Iterable<Animal>, isFound: (animal: Animal) => boolean, kept: KeptBack | null): ReadonlyMap<string, Count> {
  const counts = new Map<string, Count>();
  const isAway = ({ id }: Animal, kind: string) => isKept(kept, id, kind) || (kind === 'class' && isKept(kept, id, 'order'));
  for (const animal of animals) {
    const found = isFound(animal);
    for (const tag of animal.tags) {
      const kind = prefixOf(tag);
      if (!COUNTED.has(kind)) continue;
      const count = counts.get(tag) ?? { found: 0, total: 0 };
      counts.set(tag, { found: count.found + (found && !isAway(animal, kind) ? 1 : 0), total: count.total + 1 });
    }
  }
  return counts;
}

/** An order or a world region as the journal lists it. `shown`: its animals found or met, without those a running round keeps back. `unknown`: how many more it has. */
export interface AnimalGroup { tag: string; name: string; count: Count; shown: Animal[]; unknown: number }
/**
 * A class with its orders. `orders` counts those with a find. An order with only a met animal is listed without being one of
 * them. `hidden`: the orders with neither, as numbers only: most hold one animal, so an order's name would give it away.
 */
export interface ClassGroup { tag: string; name: string; count: Count; orders: Count; listed: AnimalGroup[]; hidden: { orders: number; animals: number } }

const largestFirst = (a: { count: Count }, b: { count: Count }) => b.count.total - a.count.total;

function groupOf(tag: string, name: string, members: readonly Animal[], counts: ReadonlyMap<string, Count>, isShown: (animal: Animal) => boolean): AnimalGroup {
  const shown = members.filter(isShown);
  return { tag, name, count: counts.get(tag)!, shown, unknown: members.length - shown.length };
}

/** The animals by their tag of this rank. */
function byRank(animals: Iterable<Animal>, rank: FamilyTreeRank): Map<string, Animal[]> {
  const groups = new Map<string, Animal[]>();
  for (const animal of animals) {
    const tag = animal.tags.find(held => prefixOf(held) === rank);
    if (tag) groups.set(tag, [...(groups.get(tag) ?? []), animal]);
  }
  return groups;
}

/** The classes, the largest first, each with its orders in the same way. `counts`: `countsByTag` of the same animals. `isShown`: found or met, and not kept back. */
export function familyTree(animals: Iterable<Animal>, counts: ReadonlyMap<string, Count>, isShown: (animal: Animal) => boolean): ClassGroup[] {
  return [...byRank(animals, 'class')].map(([tag, members]): ClassGroup => {
    const orders = [...byRank(members, 'order')].map(([order, own]) => groupOf(order, rankLabel(own[0].familyTree.order), own, counts, isShown));
    const hidden = orders.filter(order => order.shown.length === 0);
    return {
      tag, name: rankLabel(members[0].familyTree.class), count: counts.get(tag)!,
      orders: { found: orders.filter(order => order.count.found > 0).length, total: orders.length },
      listed: orders.filter(order => order.shown.length > 0).sort(largestFirst),
      hidden: { orders: hidden.length, animals: hidden.reduce((sum, order) => sum + order.unknown, 0) },
    };
  }).sort(largestFirst);
}

/** The world regions that have animals, the largest first. `inTwo`: how many of the animals live in two of them, and count in both. */
export function worldRegions(animals: Iterable<Animal>, counts: ReadonlyMap<string, Count>, isShown: (animal: Animal) => boolean): { regions: AnimalGroup[]; inTwo: number } {
  const all = [...animals];
  const regions = REALM_TAGS.filter(tag => counts.has(tag)).map(tag => groupOf(tag, REALM_LABEL[tag].plain, all.filter(animal => animal.tags.includes(tag)), counts, isShown));
  return { regions: regions.sort(largestFirst), inTwo: all.filter(animal => animal.tags.filter(isRealmTag).length > 1).length };
}
