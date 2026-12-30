// Content checks for the Clue Match pool. Errors make the game wrong or
// unplayable; warnings are content worth a human look. Used by the unit tests
// (on db/content/) and by `npm run content -- check` (live DB).
import { GEM_CATEGORIES } from '@/clueGame/categories';
import { isDeductive } from '@/clueGame/deduction';
import { isPlaceholderText, playableSpeciesIds, type CluePool } from '@/clueGame/pool';
import { isHandWrittenClue } from '@/clueGame/profiles';
import { EXCLUSIVE_PREFIXES, REALM_TAGS, allTraits, buildSpeciesRecords, clueTags, prefixOf } from '@/clueGame/traits';

export interface PoolReport {
  errors: string[];
  warnings: string[];
  summary: { species: number; playable: number; clues: number; deductiveClues: number; facts: number };
}

export function validatePool(pool: CluePool): PoolReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const speciesById = new Map(pool.species.map(species => [species.id, species]));
  const name = (id: number) => speciesById.get(id)?.commonName ?? `species ${id}`;
  const records = buildSpeciesRecords(pool);

  for (const clue of pool.clues) {
    if (!speciesById.has(clue.speciesId)) errors.push(`clue ${clue.id}: species ${clue.speciesId} is missing from the pool`);
    if (!clue.label.trim()) errors.push(`clue ${clue.id}: empty text`);
  }
  for (const fact of pool.facts) {
    if (!speciesById.has(fact.speciesId)) errors.push(`fact for species ${fact.speciesId}: species is missing from the pool`);
    if (!fact.text.trim()) errors.push(`fact for ${name(fact.speciesId)}: empty text`);
  }

  // A note of a category no group holds would sit under "Other notes" on an animal's page.
  const clueCategories = new Set<string>(GEM_CATEGORIES.flatMap(group => group.clueCategories));
  const factCategories = new Set(GEM_CATEGORIES.flatMap(group => group.factCategories));
  for (const clue of pool.clues) if (!clueCategories.has(clue.category)) errors.push(`clue ${clue.id} (${name(clue.speciesId)}): unknown category "${clue.category}"`);
  for (const fact of pool.facts) if (!factCategories.has(fact.category)) errors.push(`fact (${name(fact.speciesId)}, ${fact.category} ${fact.sortOrder}): unknown category "${fact.category}"`);

  // Text a player would stumble on: placeholders, Red List codes, text an import
  // cut short (the full version survives in species_facts), numbers run together.
  const texts = [
    ...pool.clues.map(clue => ({ speciesId: clue.speciesId, where: `clue ${clue.id} (${name(clue.speciesId)}, ${clue.category})`, text: clue.label })),
    ...pool.facts.map(fact => ({ speciesId: fact.speciesId, where: `fact (${name(fact.speciesId)}, ${fact.category} ${fact.sortOrder})`, text: fact.text })),
  ];
  for (const { speciesId, where, text } of texts) {
    if (text.trim() && isPlaceholderText(text)) warnings.push(`${where}: placeholder text "${text.trim()}"; delete the row`);
    if (/^Status: [A-Z]{2}\b/.test(text)) warnings.push(`${where}: spell out the Red List code ("${text.slice(0, 11)}")`);
    if (/(?<![\d,.])0\d{2,}\b|\b(19|20)\d{2}(19|20)\d{2}\b/.test(text)) warnings.push(`${where}: numbers run together, a lost dash? "${text}"`);
    const body = text.replace(/^[A-Z][a-z ]+: /, '');
    const longer = body.length >= 20 && pool.facts.find(fact => fact.speciesId === speciesId && fact.text.length > body.length && fact.text.startsWith(body));
    if (longer) warnings.push(`${where}: looks cut off; species_facts (${longer.category}) has the full text`);
  }

  // Every line a player reads after a round (facts, hand-written clues) needs its page's citation.
  const cited = [
    ...pool.clues.filter(clue => isHandWrittenClue({ category: clue.category, text: clue.label, tags: clue.compareTags }))
      .map(clue => ({ where: `clue ${clue.id} (${name(clue.speciesId)}, ${clue.category})`, url: clue.source?.url })),
    ...pool.facts.map(fact => ({ where: `fact (${name(fact.speciesId)}, ${fact.category} ${fact.sortOrder})`, url: fact.source?.url })),
  ];
  for (const { where, url } of cited) {
    if (!url) errors.push(`${where}: no source page`);
    else if (!pool.citations[url]) errors.push(`${where}: no citation for ${url}`);
  }

  const orderKeys = new Set<string>();
  for (const clue of pool.clues) {
    const key = `${clue.speciesId}|${clue.category}|${clue.revealOrder}`;
    if (orderKeys.has(key)) errors.push(`${name(clue.speciesId)}: two ${clue.category} clues share reveal order ${clue.revealOrder}`);
    orderKeys.add(key);
  }

  const realms = new Set<string>(REALM_TAGS);
  for (const clue of pool.clues) {
    // Realms are a complete family: a misspelled one would rule out every candidate.
    const unknown = clueTags(clue).filter(tag => tag.startsWith('realm:') && !realms.has(tag));
    if (unknown.length) errors.push(`clue ${clue.id} (${name(clue.speciesId)}): unknown realm tags [${unknown.join(', ')}]`);
  }

  for (const [id, record] of records) {
    // Two values of a one-value trait would rule out the answer's look-alikes wrongly.
    const byPrefix = new Map<string, string[]>();
    for (const tag of allTraits(record)) {
      const prefix = prefixOf(tag);
      if (prefix && EXCLUSIVE_PREFIXES.has(prefix)) byPrefix.set(prefix, [...(byPrefix.get(prefix) ?? []), tag]);
    }
    for (const [prefix, held] of byPrefix) if (held.length > 1) errors.push(`${name(id)}: holds ${held.join(' and ')}, but ${prefix} takes one value`);
    if (!record.taxonomy.class) warnings.push(`${name(id)}: no class in the species table, so taxonomy clues can't rule it in or out`);
  }

  for (const id of playableSpeciesIds(pool)) {
    const own = pool.clues.filter(clue => clue.speciesId === id && isDeductive(clue));
    for (const category of GEM_CATEGORIES) {
      const deducesHere = own.some(clue => category.clueCategories.includes(clue.category));
      const hasClues = pool.clues.some(clue => clue.speciesId === id && category.clueCategories.includes(clue.category));
      const hasFacts = pool.facts.some(fact => fact.speciesId === id && category.factCategories.includes(fact.category));
      if (category.deduces && !deducesHere) warnings.push(`${name(id)}: no tagged ${category.label} clue (every profile needs one)`);
      if (!hasClues && !hasFacts) warnings.push(`${name(id)}: no ${category.label} clue or fact (every profile needs one)`);
    }
  }

  return {
    errors,
    warnings,
    summary: {
      species: pool.species.length,
      playable: playableSpeciesIds(pool).length,
      clues: pool.clues.length,
      deductiveClues: pool.clues.filter(isDeductive).length,
      facts: pool.facts.length,
    },
  };
}
