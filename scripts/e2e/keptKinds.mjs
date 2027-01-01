// What a running round keeps back of its animals, for every part of the e2e that looks: the kinds of tag that answer one of
// its questions. Written out here, not read from src/clueGame/spoilers.ts, so that a change in the game's own table fails.
const ALSO_KEPT = {
  covering: ['class', 'order'], birth: ['class', 'order'], region: ['realm', 'country'],
  'habitat:marine': ['system'], 'system:marine': ['habitat'],
};

/** The kinds kept back in a round that asks these tags (whole tags: the sea's two questions keep back more than their kind). `isGroup`: an animal group was dealt, so the player knows the class. */
export function keptKinds(tags, isGroup = false) {
  const kinds = new Set(['family', ...tags.flatMap(tag => {
    const kind = tag.slice(0, tag.indexOf(':'));
    return [kind, ...(ALSO_KEPT[kind] ?? []), ...(ALSO_KEPT[tag] ?? [])];
  })]);
  if (isGroup) kinds.delete('class');
  return kinds;
}
