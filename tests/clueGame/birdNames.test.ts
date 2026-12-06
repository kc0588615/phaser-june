// Plain names and glossary entries for the bird list's groups (plan 2026-12-06-cc-birds-list, D11). Written down first,
// the ways it could break:
//  N1 An order or family on the list has no plain name, so clues fall back to the Latin; or a family's name doesn't
//     start with "the " or "which ".
//  N2 GLOSSARY lacks Aves or a list order or family, or a definition doesn't end in ".".
//  N3 profileClues for a synthetic bird doesn't give "It belongs to the <plain> (order X)." and "Its family is X, <plain>."
//     (for example, a lowercased proper noun).
//  N4 taxonomyLine doesn't give "Bird · <Plain order> · <Family> family".
//  N5 A new glossary pattern matches any non-bird animal's clue or fact text (contentPool). A bird's own clues name
//     its class, order and family, so they're out of scope.
//  N5a N5's text selection misses the case (`Aves` in profiles, `AVES` in rows) and keeps bird text, or drops everything.
// The lists are the Red List orders and families of the 30 picks and 10 alternates (docs/research/birds-candidates.md),
// so swapping in an alternate never needs a new name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAMILY_NAMES, ORDER_NAMES, taxonomyLine } from '@/clueGame/speciesInfo';
import { GLOSSARY, glossaryParts } from '@/clueGame/glossary';
import { profileClues, type AnimalProfile } from '@/clueGame/profiles';
import type { CluePool } from '@/clueGame/pool';
import { contentPool, profiles } from './contentPool';

const ORDERS = [
  'Accipitriformes', 'Anseriformes', 'Bucerotiformes', 'Cathartiformes', 'Charadriiformes', 'Coraciiformes', 'Cuculiformes',
  'Galliformes', 'Gruiformes', 'Leptosomiformes', 'Otidiformes', 'Passeriformes', 'Pelecaniformes', 'Piciformes',
  'Psittaciformes', 'Trogoniformes',
];
const FAMILIES = [
  'Accipitridae', 'Anhimidae', 'Balaenicipitidae', 'Bucerotidae', 'Cacatuidae', 'Cathartidae', 'Corvidae', 'Cotingidae',
  'Cracidae', 'Cuculidae', 'Gruidae', 'Leptosomidae', 'Megapodiidae', 'Menuridae', 'Meropidae', 'Odontophoridae',
  'Otididae', 'Paradisaeidae', 'Pedionomidae', 'Phasianidae', 'Picidae', 'Psittacidae', 'Rallidae', 'Ramphastidae', 'Trogonidae',
];

const glossaryTerms = new Set(GLOSSARY.map(entry => entry.term));
const lower = (name: string) => name.toLowerCase();

test('N1: every list order and family has a plain name; family names start "the " or "which "', () => {
  assert.deepEqual(ORDERS.filter(order => !ORDER_NAMES[order.toUpperCase()]), []);
  assert.deepEqual(FAMILIES.filter(family => !FAMILY_NAMES[family.toUpperCase()]), []);
  assert.deepEqual(FAMILIES.filter(family => !/^(the|which) /.test(FAMILY_NAMES[family.toUpperCase()] ?? '')), []);
});

test('N2: the glossary has Aves and every list order and family, each a full sentence', () => {
  assert.deepEqual(['Aves', ...ORDERS, ...FAMILIES].filter(term => !glossaryTerms.has(term)), []);
  const birdEntries = GLOSSARY.filter(entry => entry.term === 'Aves' || ORDERS.includes(entry.term) || FAMILIES.includes(entry.term));
  assert.deepEqual(birdEntries.filter(entry => !entry.definition.endsWith('.')).map(entry => entry.term), []);
  // Each is marked by its own (default) pattern.
  for (const term of ['Aves', ...ORDERS, ...FAMILIES]) {
    const marked = glossaryParts(`Its group is ${term}.`).flatMap(part => typeof part === 'string' ? [] : [part.term.term]);
    assert.deepEqual(marked, [term], term);
  }
});

/** A synthetic bird: the first profile, with a bird's family tree. */
const birdOf = (order: string, family: string): AnimalProfile => {
  const profile = structuredClone(profiles[0]);
  profile.taxonomy = { class: 'Aves', order, family, genus: 'Avis' };
  return profile;
};

test('N3: profileClues names every list order and family in plain words', () => {
  for (const order of ORDERS) {
    const plain = ORDER_NAMES[order.toUpperCase()]!;
    const clue = profileClues(birdOf(order, FAMILIES[0])).find(draft => draft.tags.includes(`order:${lower(order)}`));
    assert.equal(clue?.text, `It belongs to the ${plain.toLowerCase()} (order ${order}).`);
    // profileClues lowercases the order's name, so it must read right lowercased (no proper nouns).
    assert.equal(plain.slice(1), plain.slice(1).toLowerCase(), `${order}: "${plain}" has a capital past its first letter`);
  }
  for (const family of FAMILIES) {
    const clue = profileClues(birdOf(ORDERS[0], family)).find(draft => draft.tags.includes(`family:${lower(family)}`));
    assert.equal(clue?.text, `Its family is ${family}, ${FAMILY_NAMES[family.toUpperCase()]}.`);
  }
});

test('N4: taxonomyLine gives "Bird · <Plain order> · <Family> family"', () => {
  for (const order of ORDERS) {
    for (const family of FAMILIES.slice(0, 2)) {
      const line = taxonomyLine({ id: 1, commonName: 'X', scientificName: 'Avis x', className: 'AVES', taxonOrder: order.toUpperCase(), family: family.toUpperCase(), genus: 'AVIS', conservationCode: 'LC' });
      assert.equal(line, `Bird · ${ORDER_NAMES[order.toUpperCase()]} · ${family} family`);
    }
  }
});

/** The clue and fact text of every species whose class isn't AVES. */
const nonBirdTexts = (pool: Pick<CluePool, 'species' | 'clues' | 'facts'>): string[] => {
  const birds = new Set(pool.species.filter(species => species.className?.toUpperCase() === 'AVES').map(species => species.id));
  return [...pool.clues.filter(clue => !birds.has(clue.speciesId)).map(clue => clue.label), ...pool.facts.filter(fact => !birds.has(fact.speciesId)).map(fact => fact.text)];
};

test('N5a: the N5 text selection drops a bird\'s clues and keeps the rest', () => {
  const bird = { ...contentPool.species[0], id: 9999, className: 'AVES' };
  const birdClue = { ...contentPool.clues[0], id: 999901, speciesId: 9999, label: "It's a bird (class Aves)." };
  const texts = nonBirdTexts({ species: [...contentPool.species, bird], clues: [...contentPool.clues, birdClue], facts: contentPool.facts });
  assert.ok(!texts.includes(birdClue.label), 'kept the bird clue');
  assert.ok(texts.length > 1000, `only ${texts.length} texts`);
});

test('N5: no bird glossary entry marks the non-bird animals\' clue or fact text', () => {
  const birdTerms = new Set(['Aves', ...ORDERS, ...FAMILIES]);
  const texts = nonBirdTexts(contentPool);
  assert.ok(texts.length > 1000, `only ${texts.length} texts`);
  const marked = texts.flatMap(text => glossaryParts(text).flatMap(part => typeof part !== 'string' && birdTerms.has(part.term.term) ? [`${part.term.term}: ${text}`] : []));
  assert.deepEqual(marked, []);
});
