// How many animals of each group the player has found (plan 2026-12-30-cc-animal-page, item 4): per class, order,
// family and world region. Computed from the pool and the saved finds; nothing is stored. Pure.
import { FAMILY_TREE_RANKS, prefixOf, type Animal } from '@/clueGame/questionMatch';
import { isKept, type KeptBack } from '@/clueGame/spoilers';

export interface Count { found: number; total: number }

/** The kinds of tag a player's progress is counted by. */
const COUNTED: ReadonlySet<string> = new Set([...FAMILY_TREE_RANKS, 'realm']);

/**
 * Every group's count, by its tag. An animal in two realms counts in both. A find on a running round's board isn't
 * counted under a kind kept back for it, so no count can tell its group.
 */
export function countsByTag(animals: Iterable<Animal>, isFound: (animal: Animal) => boolean, kept: KeptBack | null): ReadonlyMap<string, Count> {
  const counts = new Map<string, Count>();
  for (const animal of animals) {
    const found = isFound(animal);
    for (const tag of animal.tags) {
      const kind = prefixOf(tag);
      if (!COUNTED.has(kind)) continue;
      const count = counts.get(tag) ?? { found: 0, total: 0 };
      counts.set(tag, { found: count.found + (found && !isKept(kept, animal.id, kind) ? 1 : 0), total: count.total + 1 });
    }
  }
  return counts;
}
