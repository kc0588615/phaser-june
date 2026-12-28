// What the turtle chapter's picture panel shows next (`focusAfter`, plan 2026-12-27-cc-picture-grid, Design 3). One move can
// bring an answer, a note, a rule-out and gems at once, in mixes a played board can't be made to give one by one; the
// panel itself is proven on screen (scripts/e2e/panel.mjs). Written down first, the ways it could break:
//  1. A new answer loses to a note, a rule-out or a count in the same move.
//  2. Two new answers: the right one shows, or the one that got more gems, not the left one.
//  3. An answer that was already there counts as new.
//  4. Two new notes show the first, not the last; or a note loses to a rule-out or a count.
//  5. An animal that was ruled out before and leaves now is told again.
//  6. An animal that is ruled out and gone in one move isn't told, or is told as two.
//  7. Two animals newly out: not the lowest card number, counted over both lists.
//  8. Bring back counts as news.
//  9. Counts: not the one that grew most, or a tie that isn't the left one.
// 10. Nothing new gives a new object, so React draws again for nothing. It must be the same focus.
// 11. From `NOTHING` with a whole round (a reload): throws, or doesn't follow the same order.
// 12. Questions are matched by place in the list, not by tag.
// 13. A full count whose answer is still null (gems in the air) is shown as an answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTHING, focusAfter, type Answer, type PanelFocus, type PanelKnown } from '@/clueGame/roundPanel';

const WATER = 'system:freshwater', SMALL = 'size:small', WEST = 'region:west-africa', SOUTH = 'region:south-america';
const TAGS = [WATER, SMALL, WEST, SOUTH];
const FULL = 20;

const question = (tag: string, have: number, answer: Answer = null) => ({ tag, have, answer });
const note = (sign: string) => ({ sign, also: [], fits: 3 });
/** A round in play: no gems, notes or marks but the ones given. */
const known = (more: Partial<PanelKnown> = {}): PanelKnown => ({ questions: TAGS.map(tag => question(tag, 0)), notes: [], ruledOut: [], gone: [], ...more });
/** The four questions, left to right. */
const questions = (...each: Array<[have: number, answer?: Answer]>) => each.map(([have, answer], i) => question(TAGS[i], have, answer));

const START: PanelFocus = { kind: 'start' };
const onQuestion = (tag: string): PanelFocus => ({ kind: 'question', tag });
const onNote = (sign: string): PanelFocus => ({ kind: 'note', sign });
const onAnimal = (id: number): PanelFocus => ({ kind: 'animal', id });

test('1. a new answer comes before a note, a rule-out and a count of the same move', () => {
  const before = known({ questions: questions([0], [0], [0], [18]) });
  const now = known({ questions: questions([9], [0], [0], [FULL, 'no']), notes: [note('spots')], ruledOut: [31], gone: [30] });
  assert.deepEqual(focusAfter(before, now, START), onQuestion(SOUTH));
});

test('2. of two new answers the left one shows, whichever got more gems', () => {
  const before = known({ questions: questions([0], [19], [3], [0]) });
  const now = known({ questions: questions([0], [FULL, 'no'], [FULL, 'yes'], [0]) });
  assert.deepEqual(focusAfter(before, now, START), onQuestion(SMALL));
});

test('3. an answer that was already there is no news', () => {
  const answered = questions([FULL, 'yes'], [4], [0], [0]);
  assert.deepEqual(focusAfter(known({ questions: answered }), known({ questions: answered, notes: [note('spots')] }), START), onNote('spots'));
  assert.deepEqual(focusAfter(known({ questions: answered }), known({ questions: questions([FULL, 'yes'], [7], [0], [0]) }), START), onQuestion(SMALL));
});

test('4. of two new notes the last one shows, before a rule-out and a count', () => {
  const before = known({ notes: [note('spots')] });
  const now = known({ questions: questions([6], [0], [0], [0]), notes: [note('spots'), note('flat_shell'), note('webbed_feet')], ruledOut: [31], gone: [30] });
  assert.deepEqual(focusAfter(before, now, START), onNote('webbed_feet'));
});

test('5. a ruled-out animal that leaves the board is not told again', () => {
  const before = known({ ruledOut: [30, 31] });
  assert.deepEqual(focusAfter(before, known({ questions: questions([0], [0], [3], [0]), ruledOut: [31], gone: [30] }), START), onQuestion(WEST));
  const focus = onNote('spots');
  assert.equal(focusAfter(before, known({ ruledOut: [31], gone: [30] }), focus), focus);
});

test('6. an animal ruled out and gone in one move is told, once', () => {
  const before = known({ gone: [29] });
  const now = known({ questions: questions([0], [5], [0], [0]), gone: [29, 30] });
  assert.deepEqual(focusAfter(before, now, START), onAnimal(30));
  const later = known({ questions: questions([0], [5], [2], [0]), gone: [29, 30] });
  assert.deepEqual(focusAfter(now, later, onAnimal(30)), onQuestion(WEST));
});

test('7. of the animals newly out, the lowest card number shows, over both lists', () => {
  assert.deepEqual(focusAfter(known(), known({ ruledOut: [31], gone: [30] }), START), onAnimal(30));
  assert.deepEqual(focusAfter(known(), known({ ruledOut: [30], gone: [31] }), START), onAnimal(30));
  // `gone` is in the order they left, and an id sorts as a number, not as text.
  assert.deepEqual(focusAfter(known(), known({ gone: [100, 31, 9] }), START), onAnimal(9));
  // The lowest of the new ones, not of all.
  assert.deepEqual(focusAfter(known({ ruledOut: [5] }), known({ ruledOut: [5, 31], gone: [40] }), START), onAnimal(31));
});

test('8. an animal brought back is no news', () => {
  const focus = onQuestion(WATER);
  assert.equal(focusAfter(known({ ruledOut: [30, 31] }), known({ ruledOut: [31] }), focus), focus);
  assert.deepEqual(focusAfter(known({ ruledOut: [30] }), known({ questions: questions([0], [0], [0], [3]) }), focus), onQuestion(SOUTH));
});

test('9. of the counts, the one that grew most shows, then the left one', () => {
  const before = known({ questions: questions([12], [2], [5], [0]) });
  assert.deepEqual(focusAfter(before, known({ questions: questions([15], [6], [8], [3]) }), START), onQuestion(SMALL));
  assert.deepEqual(focusAfter(before, known({ questions: questions([12], [5], [8], [3]) }), START), onQuestion(SMALL));
  assert.deepEqual(focusAfter(before, known({ questions: questions([12], [2], [5], [1]) }), START), onQuestion(SOUTH));
});

test('10. nothing new keeps the very same focus', () => {
  const state = { questions: questions([FULL, 'yes'], [4], [0], [0]), notes: [note('spots')], ruledOut: [31], gone: [30] };
  for (const focus of [START, onQuestion(WATER), onNote('spots'), onAnimal(30)]) {
    assert.equal(focusAfter(known(state), known(structuredClone(state)), focus), focus);
    assert.equal(focusAfter(NOTHING, NOTHING, focus), focus);
  }
  assert.equal(focusAfter(NOTHING, known(), START), START);
});

test('11. from nothing, a reloaded round is told in the same order', () => {
  const whole = known({ questions: questions([7], [FULL, 'no'], [FULL, 'yes'], [11]), notes: [note('spots'), note('flat_shell')], ruledOut: [31], gone: [30] });
  assert.deepEqual(focusAfter(NOTHING, whole, START), onQuestion(SMALL));
  const open = { ...whole, questions: questions([7], [0], [0], [11]) };
  assert.deepEqual(focusAfter(NOTHING, open, START), onNote('flat_shell'));
  assert.deepEqual(focusAfter(NOTHING, { ...open, notes: [] }, START), onAnimal(30));
  assert.deepEqual(focusAfter(NOTHING, { ...open, notes: [], ruledOut: [], gone: [] }, START), onQuestion(SOUTH));
});

test('12. questions are matched by tag, not by place', () => {
  const before = known({ questions: [question(WATER, FULL, 'yes'), question(SMALL, 9)] });
  const focus = onNote('spots');
  assert.equal(focusAfter(before, known({ questions: [question(SMALL, 9), question(WATER, FULL, 'yes')] }), focus), focus);
  assert.deepEqual(focusAfter(before, known({ questions: [question(SMALL, 10), question(WATER, FULL, 'yes')] }), focus), onQuestion(SMALL));
});

test('13. a full count without its answer yet is only a count', () => {
  const before = known({ questions: questions([0], [0], [18], [0]) });
  const inTheAir = questions([0], [0], [FULL], [0]);
  assert.deepEqual(focusAfter(before, known({ questions: inTheAir, notes: [note('spots')] }), START), onNote('spots'));
  assert.deepEqual(focusAfter(before, known({ questions: inTheAir }), START), onQuestion(WEST));
  // When it lands it is news, though the count stands still.
  assert.deepEqual(focusAfter(known({ questions: inTheAir }), known({ questions: questions([0], [0], [FULL, 'no'], [0]), ruledOut: [30] }), START), onQuestion(WEST));
});
