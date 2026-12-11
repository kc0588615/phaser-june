// A few of each continent's animals as emoji, for the globe's continent list.
// Each emoji is tied to one species, so a pool change drops it and never shows a
// wrong one; a continent without an entry shows none.
import type { Place, PlaceAnimal } from '@/clueGame/places';

/** Place key → [scientific name, emoji] pairs (plan 2026-12-11-cc-ux-polish). */
export const PLACE_EMOJI: Record<string, ReadonlyArray<readonly [string, string]>> = {
  'continent:africa': [['Equus grevyi', '🦓'], ['Loxodonta africana', '🐘'], ['Diceros bicornis', '🦏']],
  'continent:asia': [['Ailuropoda melanoleuca', '🐼'], ['Panthera tigris', '🐅'], ['Pongo abelii', '🦧']],
  'continent:north-america': [['Meleagris ocellata', '🦃'], ['Agalychnis callidryas', '🐸'], ['Emydoidea blandingii', '🐢']],
  'continent:south-america': [['Anodorhynchus hyacinthinus', '🦜'], ['Bradypus variegatus', '🦥'], ['Pteronura brasiliensis', '🦦']],
  'continent:oceania': [['Dendrolagus goodfellowi', '🦘'], ['Probosciger aterrimus', '🦜'], ['Carettochelys insculpta', '🐢']],
};

/** The place's emoji whose species are in its pool, in table order ('' if none). */
export function placeEmoji(place: Place, animals: ReadonlyMap<number, PlaceAnimal>): string {
  const pool = new Set(place.speciesIds.map(id => animals.get(id)?.scientificName));
  return (PLACE_EMOJI[place.key] ?? []).filter(([name]) => pool.has(name)).map(([, emoji]) => emoji).join('');
}
