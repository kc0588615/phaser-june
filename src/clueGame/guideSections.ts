// The mid-round card's sections (plan 2026-12-30-cc-animal-page, item 9): one per question category, those with a
// question first, each with its questions and then what the animal's record says, as short labels: its traits, less what
// the round keeps back (spoilers.ts), then its signs. Pure.
import type { AnimalRound } from '@/clueGame/animalBoard';
import { CHARGE_CATEGORIES, PREFIX_CATEGORY, categoryOf, traitLabel, type Animal, type ChargeCategory } from '@/clueGame/questionMatch';
import { isKept, type KeptBack } from '@/clueGame/spoilers';
import { neverAsked } from '@/clueGame/traits';

type Order = AnimalRound['orders'][number];
export interface GuideChip { tag: string; text: string; isSign: boolean }
export interface GuideSection { category: ChargeCategory; orders: Order[]; chips: GuideChip[] }

/** A trait's label, small like the signs; a region keeps its capital. */
const chipLabel = (kind: string, tag: string): string => {
  const label = traitLabel(tag);
  return kind === 'region' ? label : label.charAt(0).toLowerCase() + label.slice(1);
};

export function guideSections(animal: Animal, orders: readonly Order[], kept: KeptBack | null): GuideSection[] {
  const asked = orders.map(order => categoryOf(order.tag));
  return [...new Set([...asked, ...CHARGE_CATEGORIES])].map(category => {
    const kinds = Object.keys(PREFIX_CATEGORY).filter(kind => PREFIX_CATEGORY[kind] === category && !isKept(kept, animal.id, kind));
    const traits = kinds.flatMap(kind => (animal.traits[kind] ?? []).filter(tag => !neverAsked(tag)).map(tag => ({ tag, text: chipLabel(kind, tag), isSign: false })));
    const signs = animal.signs.filter(sign => sign.category === category).map(({ tag, text }) => ({ tag, text, isSign: true }));
    return { category, orders: orders.filter((_, i) => asked[i] === category), chips: [...traits, ...signs] };
  }).filter(section => section.orders.length > 0 || section.chips.length > 0);
}
