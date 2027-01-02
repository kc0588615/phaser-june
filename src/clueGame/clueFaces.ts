// The picture each question shows on its gems: one emoji, two (drawn as one: faceMarks in src/game/faceGlyphs.ts), or
// letters. It shows the same subject as the question's drawing in the panel (tagDrawings.tsx). No animal emoji: it would
// read as a suspect.
const FACES: Record<string, string> = {
  'size:tiny': 'XS', 'size:small': 'S', 'size:medium': 'M', 'size:large': 'L', 'size:huge': 'XL',
  'covering:fur': '🧶', 'covering:spines': '🪡', 'covering:scales': '💠', 'covering:armor': '🛡️', 'covering:shell': '🐚', 'covering:skin': '✋', 'covering:feathers': '🪶',
  'diet:plants': '🥬', 'diet:meat': '🍖', 'diet:insects': '🐜', 'diet:mixed': '🍽️',
  'activity:day': '☀️', 'activity:night': '🌙', 'activity:twilight': '🌅', 'activity:any': '🌓',
  'social:alone': '👤', 'social:pairs': '👥', 'social:groups': '👥👥', 'trees:yes': '🌳',
  'birth:eggs': '🥚', 'birth:live': '🍼',
  'young:one': '1', 'young:few': '3', 'young:many': '10',
  'lifespan:short': '⏱️', 'lifespan:medium': '⏳', 'lifespan:long': '🕰️',
  'system:terrestrial': '🟫', 'system:freshwater': '💧', 'system:marine': '🌊',
  'habitat:forest': '🌲', 'habitat:savanna': '🌳🌾', 'habitat:shrubland': '🌿', 'habitat:grassland': '🌾', 'habitat:wetlands': '🏞️',
  'habitat:rocky': '🪨', 'habitat:caves': '🕳️', 'habitat:desert': '🏜️', 'habitat:marine': '🏖️',
};

/** Range questions point the way inside the continent, so two Range clues in a round look different. */
const REGION_FACES: Record<string, string> = {
  'north-africa': '⬆️', 'west-africa': '⬅️', 'central-africa': '🎯', 'east-africa': '➡️', 'southern-africa': '⬇️',
  'west-asia': '⬅️', 'central-asia': '🎯', 'east-asia': '➡️', 'south-asia': '⬇️', 'southeast-asia': '↘️',
  'northern-europe': '⬆️', 'western-europe': '⬅️', 'eastern-europe': '➡️', 'southern-europe': '⬇️',
  'usa-canada': '⬆️', 'central-america': '🎯', 'caribbean': '🏝️', 'south-america': '🧭',
  'melanesia': '⬆️', 'micronesia': '↗️', 'polynesia': '➡️', 'australia-nz': '⬇️',
};

/** The picture for a clue's tag. */
export function clueFace(tag: string): string {
  if (tag.startsWith('region:')) return REGION_FACES[tag.slice('region:'.length)] ?? '🧭';
  return FACES[tag] ?? '❓';
}
