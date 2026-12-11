// Birds in the game code (plan 2026-12-05-cc-birds-foundations, Goal 1, D2, D3). Written down first, the ways it could break (F6):
//  F6a checkProfile rejects `covering: feathers`, or profileClues doesn't give its sentence and tag.
//  F6b its question, short question, column label or face is missing (falls back to the tag, the question or '❓').
//  F6c the bare-skin question's text changes (it's shown for existing animals).
//  F6d travelOf: a flying bird doesn't fly; a flightless bird doesn't walk; a flightless bird tagged swimmer and
//      system:marine swims; a bat or a glider stops flying; a mammal walker, swimmer or digger changes.
//  F6e signProblems accepts `flightless` together with `wings`, or on a mammal; or rejects it alone on a bird.
//  (The active sign count, 201 -> 202, is signs.test.ts's A1.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkProfile, profileClues, type AnimalProfile } from '@/clueGame/profiles';
import { columnLabel, questionText, shortQuestionText } from '@/clueGame/questionMatch';
import { clueFace } from '@/clueGame/clueFaces';
import { travelOf } from '@/clueGame/animalBoard';
import { SIGNS, signProblems } from '@/clueGame/signs';
import { profiles, sources } from './contentPool';

const feathered = (): AnimalProfile => {
  const profile = structuredClone(profiles[0]);
  profile.traits.covering = { ...profile.traits.covering!, value: 'feathers' };
  return profile;
};

test('F6a: checkProfile accepts covering feathers, and its clue says so', () => {
  const profile = feathered();
  assert.deepEqual(checkProfile(profile, sources).filter(problem => problem.startsWith('traits.covering')), []);
  const clue = profileClues(profile).find(draft => draft.tags.includes('covering:feathers'));
  assert.match(clue?.text ?? '', /^Its body is covered in feathers\./);
});

test('F6b: covering:feathers has its question, short question, label and face', () => {
  assert.equal(questionText('covering:feathers'), 'Is it covered in feathers?');
  assert.equal(shortQuestionText('covering:feathers'), 'Covered in feathers?');
  assert.equal(columnLabel('covering:feathers'), 'Has feathers?');
  assert.equal(clueFace('covering:feathers'), '🪶');
});

test('F6c: the bare-skin question is unchanged', () => {
  assert.equal(questionText('covering:skin'), 'Does it have bare skin (no fur or scales)?');
  assert.equal(shortQuestionText('covering:skin'), 'Bare skin?');
  assert.equal(columnLabel('covering:skin'), 'Bare skin?');
});

const rank = (latin: string) => ({ latin, plain: null });
const traveler = (tags: string[], cls = 'Mammalia', order = 'Carnivora') => ({
  tags, familyTree: { class: rank(cls), order: rank(order), family: rank('F'), genus: 'G', species: 's' },
});
const bird = (tags: string[]) => traveler(tags, 'Aves', 'Casuariiformes');

test('F6d: birds fly unless flightless, whatever their other tags; mammals are unchanged', () => {
  assert.equal(travelOf(bird([])), 'fly');
  assert.equal(travelOf(bird(['swimmer', 'system:marine'])), 'fly');
  assert.equal(travelOf(bird(['burrower'])), 'fly');
  assert.equal(travelOf(bird(['flightless'])), 'walk');
  assert.equal(travelOf(bird(['flightless', 'swimmer', 'system:marine'])), 'walk');
  assert.equal(travelOf(bird(['flightless', 'fully_aquatic', 'burrower'])), 'walk');
  assert.equal(travelOf(traveler([], 'Mammalia', 'Chiroptera')), 'fly');
  assert.equal(travelOf(traveler(['glider'])), 'fly');
  assert.equal(travelOf(traveler([])), 'walk');
  assert.equal(travelOf(traveler(['flightless'])), 'walk');
  assert.equal(travelOf(traveler(['swimmer', 'system:marine'])), 'swim');
  assert.equal(travelOf(traveler(['burrower'])), 'dig');
});

const problemsOf = (tags: string[][], record: string[]) => signProblems(tags.map(t => ({ tags: t })), new Set(record));

test('F6e: flightless is a bird-only sign that rules out wings', () => {
  assert.ok(SIGNS.flightless && !SIGNS.flightless.retired, 'flightless is an active sign');
  assert.deepEqual(problemsOf([['flightless']], ['class:aves']), []);
  assert.match(problemsOf([['flightless']], ['class:mammalia']).join('\n'), /"flightless" contradicts.*class:aves/);
  assert.match(problemsOf([['flightless'], ['wings']], ['class:aves']).join('\n'), /"flightless" contradicts.*not wings/);
  assert.match(problemsOf([['wings'], ['flightless']], ['class:aves']).join('\n'), /"flightless" contradicts.*not wings/);
});
