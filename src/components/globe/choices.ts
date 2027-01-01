// What the globe's list offers on each tab: the continents, or the animal groups. A row and its card draw a `Choice`, so
// both kinds look and work the same. Pure.
import type { FinishedRound } from '@/clueGame/averages';
import { GROUPS, isInGroup } from '@/clueGame/origin';
import { MIN_PLACE_ANIMALS, type Place, type PlaceAnimal, type PlacesResponse } from '@/clueGame/places';
import { continentOf } from '@/clueGame/regions';
import { explorePath, reviewPath } from '@/lib/explorePath';
import { placeEmoji } from './placeEmoji';

/** A row of the list, and its card once picked. */
export interface Choice {
  key: string;
  kind: 'Continent' | 'Animal group';
  name: string;
  /** '' for none. */
  emoji: string;
  animals: PlaceAnimal[];
  /** The finished rounds played from its card. */
  rounds: FinishedRound[];
  isOpen: boolean;
  /** Where Play goes. */
  path: string;
  /** What the globe flies to and outlines. */
  place: Place | null;
  /** Its animals are played as this chapter, whose badge the card shows. */
  chapter: string | null;
}

/** Most animals first. */
const inOrder = (choices: Choice[]): Choice[] => choices.sort((a, b) => b.animals.length - a.animals.length || a.name.localeCompare(b.name));

/** Rounds draw from a whole continent (plan 041); countries and wildlife areas are too small a pool. */
export function continentChoices({ places, animals }: PlacesResponse, rounds: readonly FinishedRound[]): Choice[] {
  const byId = new Map(animals.map(animal => [animal.id, animal]));
  return inOrder(places.filter(({ kind }) => kind === 'continent').map(place => {
    const origin = continentOf(place.key), living = place.speciesIds.flatMap(id => byId.get(id) ?? []);
    return {
      key: place.key, kind: 'Continent', name: place.name, emoji: placeEmoji(place, byId), animals: living,
      rounds: rounds.filter(round => round.place !== null && round.place === origin), isOpen: living.length >= MIN_PLACE_ANIMALS, path: explorePath({ origin }), place, chapter: null,
    };
  }));
}

export function groupChoices({ animals }: PlacesResponse, rounds: readonly FinishedRound[]): Choice[] {
  return inOrder(GROUPS.map(({ key, name, emoji, chapter }) => {
    const members = animals.filter(({ className, taxonOrder }) => isInGroup(key, { class: className, order: taxonOrder }));
    return {
      key, kind: 'Animal group', name, emoji, animals: members, place: null, chapter,
      rounds: rounds.filter(round => (chapter === null ? round.pickedGroup === key : round.chapter === chapter)),
      isOpen: chapter !== null || members.length >= MIN_PLACE_ANIMALS,
      path: key === 'turtles' ? reviewPath(chapter) : explorePath({ origin: key }),
    };
  }));
}
