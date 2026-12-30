// The content check's errors a playtest can't see (a misspelled realm rules every
// other candidate with range data out; two values of a one-value trait rule the
// answer's look-alikes out wrongly), and its warnings about a profile's gaps.
// Categories, written down first, the ways the check could fail (plan 2026-12-30-cc-animal-page):
//   (a) a clue whose category no group holds isn't an error (its note would sit under "Other notes");
//   (b) the same for a fact;
//   (c) `taxonomy` and `key_fact` clues, which few profiles write by hand, are reported by mistake;
//   (d) today's content is reported.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CluePool, PoolClue } from '@/clueGame/pool';
import { validatePool } from '@/clueGame/validatePool';
import { contentPool } from './contentPool';
import { clue, pool, species } from './testPool';

test('a misspelled realm is an error', () => {
  const report = validatePool({ ...pool, clues: [...pool.clues, clue(3, 'geography', 'Lives in North America.', ['realm:nearctik'])] });
  assert.ok(report.errors.some(error => error.includes('unknown realm tags [realm:nearctik]')));
});

test('two values of a one-value trait are an error', () => {
  assert.ok(!validatePool(pool).errors.some(error => error.includes('takes one value')));
  const clues = [...pool.clues, clue(7, 'morphology', 'It is large.', ['size:large']), clue(7, 'morphology', 'It is small.', ['size:small'], 2)];
  assert.ok(validatePool({ ...pool, clues }).errors.includes('Species 7: holds size:large and size:small, but size takes one value'));
});

const unknownCategory = (tested: CluePool) => validatePool(tested).errors.filter(error => error.includes('unknown category'));

test('a clue whose category no group holds is an error', () => {
  const odd = clue(7, 'folklore' as PoolClue['category'], 'People tell stories about it.', []);
  assert.deepEqual(unknownCategory({ ...pool, clues: [...pool.clues, odd] }), [`clue ${odd.id} (Species 7): unknown category "folklore"`], '(a)');
});

test('a fact whose category no group holds is an error', () => {
  const odd = { speciesId: 7, category: 'folklore', text: 'It is on a stamp.', sortOrder: 1 };
  assert.deepEqual(unknownCategory({ ...pool, facts: [...pool.facts, odd] }), ['fact (Species 7, folklore 1): unknown category "folklore"'], '(b)');
});

test('every category of today is known, taxonomy and key_fact clues too', () => {
  assert.ok(['taxonomy', 'key_fact'].every(category => pool.clues.some(row => row.category === category)), 'fixture: both kinds of clue');
  assert.deepEqual(unknownCategory(pool), [], '(c)');
  assert.deepEqual(unknownCategory(contentPool), [], '(d)');
});

test('the content check warns about each gap, by animal, group and kind', () => {
  const gaps: CluePool = {
    species: [
      species(101, 'AMPHIBIA', 'ANURA', 'RHINODERMATIDAE', 'Rhinoderma'),
      species(102, 'MAMMALIA', 'CARNIVORA', 'FELIDAE', 'Panthera'),
      species(103, 'REPTILIA', 'TESTUDINES', 'TESTUDINIDAE', 'Astrochelys'),
    ],
    clues: [
      clue(101, 'taxonomy', "It's an amphibian.", ['class:amphibia']),
      // Tagged, but not filtering: it can't deduce, so Body still has no tagged clue.
      clue(101, 'morphology', 'It is small.', ['size:small'], 1, false),
      // Habits from one of its two clue categories.
      clue(101, 'diet', 'It eats insects.', ['diet:insects']),
      clue(101, 'habitat', 'It lives in fresh water.', ['system:freshwater']),
      clue(101, 'geography', 'Lives in Central or South America.', ['realm:neotropical']),
      clue(102, 'taxonomy', 'Its family is Felidae.', ['family:felidae']),
    ],
    facts: [
      // Life cycle from a fact only: notes, but no tagged clue.
      { speciesId: 101, category: 'life_description', text: 'Tadpoles grow up in the vocal sac.', sortOrder: 1 },
      { speciesId: 101, category: 'key_fact', text: 'Named after a famous naturalist.', sortOrder: 1 },
      // 103 has no clue, so it isn't playable and gets no warnings.
      { speciesId: 103, category: 'key_fact', text: 'Its shell has star patterns.', sortOrder: 1 },
    ],
    citations: {},
  };
  const tagged = (animal: string, label: string) => `${animal}: no tagged ${label} clue`;
  const any = (animal: string, label: string) => `${animal}: no ${label} `;
  const bare = ['Body', 'Habits', 'Habitat', 'Range', 'Life cycle'];
  const starts = [
    tagged('Species 101', 'Body'), tagged('Species 101', 'Life cycle'), any('Species 101', 'Conservation'),
    ...bare.flatMap(label => [tagged('Species 102', label), any('Species 102', label)]),
    any('Species 102', 'Conservation'), any('Species 102', 'Key facts'),
  ];
  assert.equal(starts.length, 15);
  const { warnings } = validatePool(gaps);
  const message = warnings.join('\n');
  // Every warning is one expected gap, and every expected gap is one warning.
  assert.deepEqual(warnings.map(warning => starts.filter(start => warning.startsWith(start)).length), warnings.map(() => 1), message);
  assert.deepEqual(starts.map(start => warnings.filter(warning => warning.startsWith(start)).length), starts.map(() => 1), message);
});
