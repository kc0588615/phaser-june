// Chapters (src/clueGame/oldChapters.ts, oldChapterRules.ts): a review page or quiz that says something the records don't
// prove, and sets that miss the lesson, look fine in a playtest. Written before the code, the ways it can fail
// (plans/2026-12-25-cc-chapter-turtles.md, Failure modes). checkChapter must report:
//  F1  a premise false of one option.
//  F2  a premise whose record is gone.
//  F3  the wrong option given as right.
//  F4  two right options.
//  F5  a wrong reason that isn't true of every option.
//  F6  a missing sign taken as a no.
//  F7  `webbed_feet: no` without its group page.
//  F8  a claim proved only by an uncited row (`birth:eggs` of 19 and 22).
//  F9  an uncited row that contradicts a proved no.
//  F10 a chapter page without a rendered citation, not in `sources`, or with empty `says`.
//  F11 a photo that isn't the one described, or none.
//  F12 an animal gone from the pool.
//  F13 options that repeat or aren't in the chapter; two reasons with one tag.
//  F14 a chart cell with nothing to show.
// The sets (chapterSets):
//  F15 miss an animal, or have it in fewer than 3.
//  F16 don't ask the lesson, or ask two map questions.
//  F17 count only the first tag of a two-tag lesson; or a chapter that can't reach the goal gives a short list, not null.
// The saved review (savedReview.ts); what doesn't fit starts at *Read*:
//  F18 a review of another chapter, version or shape is taken.
//  F19 a step out of range, or not a whole number, is taken.
//  F20 picks that don't match the step are taken: one missing, one too many, an option of another question, an unknown
//      reason, a reason where none is asked, an earlier question without its reason.
// The rest:
//  F21 chapterByKey('constructor') or ('') finds a chapter.
//  F22 the round's line has the wrong count or word when new, again or lost, or counts animals outside the chapter.
//  F23 a misspelt or retired sign "proved" missing, because signProblems complains about it for another reason.
//  F24 a proof credits a page that doesn't show it: a row without the tag, a page listed twice, or one with no citation.
//  F25 a chapter's page has no citation in the pool though its entry exists, or an unknown source key breaks the pool.
//  F26 a reload shows an attempt's options or reasons in another order, loses one, or the right one has a fixed place.
//  F27 a question's Sources leave out a page behind its premise, answer or reasons, or list one without a citation.
//  F28 "lives only on land" said of an animal whose records add the sea.
//  F29 a quiz photo with no credit, licence or page, which its licence asks for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIMAL_RULES, dealClues } from '@/clueGame/animalBoard';
import { CHAPTERS, chapterByKey, type Chapter, type Line, type QuizQuestion } from '@/clueGame/oldChapters';
import { chapterSets, chartCell, checkChapter, foundIn, lineSources, proofOf, questionOrder, questionSources, roundLine } from '@/clueGame/oldChapterRules';
import { recordSolve, type Journal } from '@/clueGame/journal';
import { poolFromRows, type CluePool, type ContentRows } from '@/clueGame/pool';
import { contentRowsFromProfiles } from '@/clueGame/profiles';
import { makeBook } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { fitReview, type Review } from '@/components/chapter/savedReview';
import { citationData } from '@/lib/contentCitations';
import { citedPages, contentPool, profiles, sources } from './contentPool';

const turtles = CHAPTERS.find(chapter => chapter.key === 'turtles')!;
const bookOf = (pool: CluePool) => makeBook(animalsFromPool(pool));
const book = bookOf(contentPool);
const speciesOf = (name: string) => contentPool.species.find(row => row.scientificName === name)!;
const problemsOf = (chapter: Chapter, pool: CluePool = contentPool) => checkChapter(chapter, pool, pool === contentPool ? book : bookOf(pool)).problems;
const reported = (problems: readonly string[], ...patterns: RegExp[]) => {
  for (const pattern of patterns) assert.ok(problems.some(problem => pattern.test(problem)), `${pattern} not reported in:\n${problems.join('\n') || '(nothing)'}`);
};

const PANCAKE = 'Malacochersus tornieri';
const SPURRED = 'Centrochelys sulcata';
const RADIATED = 'Astrochelys radiata';
const PIG_NOSED = 'Carettochelys insculpta';
const SOFTSHELL = 'Apalone spinifera';
const HILL = 'Heosemys spinosa';
const BIG_HEADED = 'Platysternon megacephalum';
const AARDVARK = 'Orycteropus afer';
const ADW_TORTOISES = 'https://animaldiversity.org/accounts/Testudinidae/';

const withQuestion = (index: number, change: Partial<QuizQuestion>): Chapter =>
  ({ ...turtles, quiz: turtles.quiz.map((question, i) => (i === index ? { ...question, ...change } : question)) });
const withClaim = (claim: Line['claims'][number]): Chapter => ({ ...turtles, points: [{ text: 'X.', claims: [claim], pages: [] }] });
const withoutTag = (name: string, tag: string): CluePool => ({
  ...contentPool,
  clues: contentPool.clues.map(row => (row.speciesId === speciesOf(name).id ? { ...row, compareTags: row.compareTags.filter(other => other !== tag) } : row)),
});
const withPhoto = (name: string, photo: CluePool['species'][number]['photo']): CluePool =>
  ({ ...contentPool, species: contentPool.species.map(row => (row.scientificName === name ? { ...row, photo } : row)) });

test('the committed content proves every chapter', () => {
  for (const chapter of CHAPTERS) assert.deepEqual(problemsOf(chapter), [], chapter.key);
});

test('the turtle chart reads as designed', () => {
  const cells = turtles.chart.rows.map(row => turtles.chart.columns.map(column => chartCell(turtles, contentPool, row.animals, column.tag)));
  assert.deepEqual(cells[0], ['no', 'no', [PANCAKE]]);
  assert.deepEqual(cells[1].slice(0, 2), ['yes', 'yes']);
  assert.deepEqual([...cells[1][2]!].sort(), [SOFTSHELL, BIG_HEADED, 'Rafetus swinhoei'].sort());
});

test('F1: a premise false of one option', () => {
  reported(problemsOf(withQuestion(2, { wrong: [BIG_HEADED, HILL] })), /question 3 premise: Heosemys spinosa flat_shell/);
});

test("F2: a premise's record gone", () => {
  reported(problemsOf(turtles, withoutTag(BIG_HEADED, 'flat_shell')), /question 3 premise: Platysternon megacephalum flat_shell/);
});

test('F3: the wrong option given as right', () => {
  reported(problemsOf(withQuestion(1, { right: RADIATED, wrong: [HILL, SPURRED] })), /question 2 answer: Astrochelys radiata/, /question 2 answer: Heosemys spinosa/);
});

test('F4: two right options', () => {
  reported(problemsOf(withQuestion(1, { wrong: [PIG_NOSED, SPURRED] })), /question 2 answer: Carettochelys insculpta/);
});

test("F5: a wrong reason that isn't true of every option", () => {
  const reasons = turtles.quiz[0].reasons!;
  reported(problemsOf(withQuestion(0, { reasons: { ...reasons, wrong: [{ text: 'X.', tag: 'flat_shell' }] } })), /question 1 wrong reason: Centrochelys sulcata flat_shell/);
});

test('F6: a missing sign is no proof, either way', () => {
  assert.equal(proofOf(turtles, contentPool, SPURRED, 'flat_shell'), null);
  reported(problemsOf(withClaim({ of: [SPURRED], no: ['flat_shell'] })), /point 1: Centrochelys sulcata flat_shell should be no/);
});

test('F7: "no webbed feet" needs its group page, cited', () => {
  reported(problemsOf({ ...turtles, groupNoes: [] }), /point 2: Malacochersus tornieri webbed_feet should be no/);
  const { [ADW_TORTOISES]: _page, ...citations } = contentPool.citations;
  assert.equal(proofOf(turtles, { ...contentPool, citations }, PANCAKE, 'webbed_feet'), null);
});

test('F8: an uncited row proves nothing', () => {
  const problems = problemsOf(withClaim({ of: turtles.animals, yes: ['birth:eggs'] }));
  assert.equal(problems.length, 2);
  reported(problems, /Chelonoidis niger birth:eggs/, /Chelonoidis abingdonii birth:eggs/);
});

test('F9: an uncited row still contradicts a no', () => {
  const row = { ...contentPool.clues[0], id: 9e6, speciesId: speciesOf(SPURRED).id, compareTags: ['system:freshwater'], source: null };
  reported(problemsOf(turtles, { ...contentPool, clues: [...contentPool.clues, row] }), /point 2: Centrochelys sulcata system:freshwater should be no/);
});

test('F10: every page used is listed, says something, and has a citation', () => {
  const { [ADW_TORTOISES]: _page, ...citations } = contentPool.citations;
  reported(problemsOf(turtles, { ...contentPool, citations }), /point 2: no citation for .*Testudinidae/, /question 1 right reason: no citation for/);
  const without = turtles.sources.filter(source => source.url !== ADW_TORTOISES);
  reported(problemsOf({ ...turtles, sources: without }), /point 2: .*Testudinidae\/ isn't in the chapter's sources/, /question 1 right reason: .*sources/, /group/);
  reported(problemsOf({ ...turtles, sources: [...without, { source: 'adw', url: ADW_TORTOISES, says: ' ' }] }), /Testudinidae\/ has no quote/);
});

test('F11: every option has a photo, and the one described', () => {
  const photo = speciesOf(SOFTSHELL).photo!;
  reported(problemsOf(turtles, withPhoto(SOFTSHELL, { ...photo, page: 'https://commons.wikimedia.org/wiki/File:Other.jpg' })), /question 1: Apalone spinifera's photo isn't the one described/);
  reported(problemsOf(turtles, withPhoto(HILL, null)), /question 2: Heosemys spinosa has no photo/);
  const { [SOFTSHELL]: _alt, ...photosOnly } = turtles.quiz[0].photosOnly!;
  reported(problemsOf(withQuestion(0, { photosOnly })), /question 1: Apalone spinifera's photo isn't the one described/);
});

test('F12: an animal gone from the pool', () => {
  const { id } = speciesOf(PIG_NOSED);
  const gone = { ...contentPool, species: contentPool.species.filter(row => row.id !== id), clues: contentPool.clues.filter(row => row.speciesId !== id) };
  reported(problemsOf(turtles, gone), /Carettochelys insculpta isn't in the pool/);
  assert.deepEqual(checkChapter(turtles, gone, bookOf(gone)).sets, []);
});

test('F13: options and reasons are distinct, and options are the chapter\'s', () => {
  reported(problemsOf(withQuestion(1, { wrong: [RADIATED, RADIATED] })), /question 2: options/);
  reported(problemsOf(withQuestion(1, { wrong: [RADIATED, HILL] })), /question 2: options/);
  reported(problemsOf(withQuestion(1, { wrong: [RADIATED, AARDVARK] })), /question 2: options/);
  const reasons = turtles.quiz[0].reasons!;
  reported(problemsOf(withQuestion(0, { reasons: { ...reasons, wrong: [reasons.wrong[0], reasons.wrong[0]] } })), /question 1: two reasons/);
});

test('F14: a chart cell with nothing to show', () => {
  assert.equal(chartCell(turtles, contentPool, [SPURRED, RADIATED], 'flat_shell'), null);
  reported(problemsOf({ ...turtles, chart: { ...turtles.chart, rows: [{ label: 'Two', animals: [SPURRED, RADIATED] }] } }), /chart: Two × Flat shell has nothing to show/);
});

const asked = (set: readonly number[]) => dealClues(book, set, null, ANIMAL_RULES.clues)!.map(clue => clue.tag);

test('F15, F16: the turtle sets have everyone, ask the lesson, and at most one map question', () => {
  const sets = chapterSets(turtles, book)!;
  assert.deepEqual(checkChapter(turtles, contentPool, book).sets, sets);
  assert.equal(sets.length, 14);
  assert.equal(new Set(sets.map(set => set.join())).size, sets.length);
  const ids = turtles.animals.map(name => speciesOf(name).id);
  for (const id of ids) assert.ok(sets.filter(set => set.includes(id)).length >= 3, `${id} is in fewer than 3 sets`);
  for (const set of sets) {
    assert.equal(set.length, ANIMAL_RULES.suspects);
    assert.ok(set.every(id => ids.includes(id)), `${set} leaves the chapter`);
    assert.ok(asked(set).includes('system:freshwater'), `${set} doesn't ask the lesson`);
    assert.ok(asked(set).filter(tag => tag.startsWith('region:')).length <= 1, `${set} has two map questions`);
  }
});

test('F17: any tag of the lesson counts, and a chapter that falls short gives null', () => {
  const hoofed: Chapter = {
    ...turtles, key: 'hoofed', lesson: ['social:alone', 'social:groups'],
    animals: contentPool.species.filter(row => /^(artiodactyla|perissodactyla)$/i.test(row.taxonOrder ?? '')).map(row => row.scientificName),
  };
  const sets = chapterSets(hoofed, book)!;
  assert.ok(sets.length >= 8);
  const lessons = sets.map(set => asked(set).filter(tag => hoofed.lesson.includes(tag)));
  assert.ok(lessons.every(tags => tags.length > 0));
  for (const tag of hoofed.lesson) assert.ok(lessons.some(tags => tags.includes(tag)), `no set asks ${tag}`);
  // Every one of the eleven has a shell, so no set can ask it.
  const never: Chapter = { ...turtles, lesson: ['covering:shell'] };
  assert.equal(chapterSets(never, book), null);
  assert.deepEqual(checkChapter(never, contentPool, book).sets, []);
  reported(problemsOf(never), /can't deal/);
  assert.equal(chapterSets({ ...turtles, animals: turtles.animals.slice(0, 4) }, book), null);
});

test('F21: only a real key finds a chapter', () => {
  assert.equal(chapterByKey('turtles'), turtles);
  for (const key of ['constructor', '', 'Turtles', null]) assert.equal(chapterByKey(key), null, String(key));
});

test("F22: the round's line", () => {
  const find = (journal: Journal, name: string) => recordSolve(journal, speciesOf(name), 10, '2026-12-25T00:00:00Z');
  const three = [HILL, SOFTSHELL, SPURRED, AARDVARK].reduce(find, {});
  assert.equal(foundIn(turtles, {}), 0);
  assert.equal(foundIn(turtles, three), 3);
  const pancake = speciesOf(PANCAKE);
  assert.equal(roundLine(turtles, pancake, false, three), 'The Pancake Tortoise got away. Still 3 of 11 found.');
  const four = find(three, PANCAKE);
  assert.equal(roundLine(turtles, pancake, true, four), 'New in Turtles and tortoises: Pancake Tortoise. 4 of 11 found.');
  assert.equal(roundLine(turtles, pancake, true, find(four, PANCAKE)), 'Pancake Tortoise again. 4 of 11 found.');
  assert.equal(roundLine(turtles, pancake, false, four), 'The Pancake Tortoise got away. Still 4 of 11 found.');
});

test('F23: a sign no record could hold is never proved missing', () => {
  assert.equal(proofOf(turtles, contentPool, SPURRED, 'web_feet'), null);
  assert.equal(proofOf(turtles, contentPool, SPURRED, 'yellow_scales'), null);
});

test('F24: a proof credits only cited pages that show it', () => {
  const urls = (name: string, tag: string) => proofOf(turtles, contentPool, name, tag)?.sources.map(source => source.url) ?? [];
  const rowsWith = (name: string, shows: (tag: string) => boolean) =>
    new Set(contentPool.clues.filter(row => row.speciesId === speciesOf(name).id && row.compareTags.some(shows)).map(row => row.source?.url));
  const yes = urls(SOFTSHELL, 'webbed_feet');
  assert.ok(yes.length > 0 && yes.every(url => rowsWith(SOFTSHELL, tag => tag === 'webbed_feet').has(url)));
  const land = urls(SPURRED, 'system:freshwater');
  assert.ok(land.length > 0 && land.every(url => rowsWith(SPURRED, tag => tag.startsWith('system:')).has(url)));
  assert.ok(urls(SPURRED, 'webbed_feet').includes(ADW_TORTOISES));
  // A sign another sign rules out (`denies`): the aardvark's peg teeth rule out "toothless".
  assert.equal(proofOf(turtles, contentPool, AARDVARK, 'toothless')?.is, 'no');
  assert.ok(urls(AARDVARK, 'toothless').every(url => rowsWith(AARDVARK, tag => tag.includes('teeth')).has(url)));

  const { claims, pages } = turtles.points[2];
  const listed = lineSources(turtles, contentPool, claims, pages).map(source => source.url!);
  assert.deepEqual(listed.slice(0, pages.length), [...pages]);
  assert.ok(listed.length > pages.length);
  assert.equal(new Set(listed).size, listed.length);
  assert.ok(listed.every(url => Object.hasOwn(contentPool.citations, url)));
});

test("F25: the pool cites a chapter's pages; one it can't cite is left out", () => {
  for (const { url } of turtles.sources) assert.ok(contentPool.citations[url], url);
  const rows: ContentRows = { species: [], clues: [], facts: [] };
  const extra = [{ source: 'adw', url: ADW_TORTOISES }, { source: 'adw', url: 'https://example.org/no-entry' }, { source: 'nope', url: turtles.sources[1].url }];
  const { citations } = poolFromRows(rows, { registry: sources, pages: citedPages, extra });
  assert.deepEqual(Object.keys(citations), [ADW_TORTOISES]);
  assert.match(citations[ADW_TORTOISES].text, /^Pecor, K\. 2003\. "Testudinidae" \(On-line\), Animal Diversity Web\. Accessed 25 Dec 2026\.$/);
});

// ---- The saved review ----

const TORTOISE = turtles.quiz[0].reasons!.right.tag;
const PICKS: Review['picks'] = [{ option: PIG_NOSED, reason: TORTOISE }, { option: HILL }, { option: BIG_HEADED }];
const saved = (step: number, picks: Review['picks'] = PICKS.slice(0, step), change: object = {}) => ({ v: 1, chapter: 'turtles', seed: 7, step, picks, ...change });
const refused = (review: unknown, why: string) => assert.equal(fitReview(review, turtles), null, why);

test('a saved review that fits comes back as it was', () => {
  for (const review of [
    saved(0), saved(1, []), saved(1, [{ option: SPURRED }]), saved(1), saved(2, PICKS.slice(0, 1)), saved(2),
    saved(3, PICKS.slice(0, 2)), saved(3), saved(4),
  ]) assert.deepEqual(fitReview(review, turtles), review, `step ${review.step}, ${review.picks.length} picks`);
});

test('F18: a review of another chapter, version or shape', () => {
  for (const [why, review] of Object.entries({
    nothing: null, 'a text': 'turtles', 'a list': [], 'an empty object': {},
    'another chapter': saved(1, [], { chapter: 'frogs' }), 'another version': saved(1, [], { v: 2 }),
    'no seed': saved(1, [], { seed: undefined }), 'a text for a seed': saved(1, [], { seed: '7' }), 'no picks': saved(1, [], { picks: undefined }),
    'a pick that is null': saved(1, [], { picks: [null] }), 'a pick that is a name': saved(1, [], { picks: [SPURRED] }),
  })) refused(review, why);
});

test('F19: a step that is out of range or not a whole number', () => {
  for (const step of [-1, 5, 1.5, '1', null, undefined, NaN]) {
    refused(saved(1, [], { step }), `step ${step}, no picks`);
    refused(saved(1, PICKS, { step }), `step ${step}, all picks`);
  }
});

test("F20: picks that don't match the step", () => {
  refused(saved(0, PICKS.slice(0, 1)), 'a pick at Read');
  refused(saved(2, []), 'an earlier question unanswered');
  refused(saved(4, PICKS.slice(0, 2)), 'the end with a question unanswered');
  refused(saved(1, PICKS.slice(0, 2)), 'a later question answered');
  refused(saved(4, [...PICKS, PICKS[2]]), 'more picks than questions');
  refused(saved(1, [{ option: HILL }]), "another question's option");
  refused(saved(1, [{ option: SPURRED, reason: 'webbed_feet' }]), 'an unknown reason');
  refused(saved(2, [{ option: PIG_NOSED }]), 'an earlier question without its reason');
  refused(saved(2, [PICKS[0], { option: HILL, reason: TORTOISE }]), 'a reason where none is asked');
});

test('F26: an attempt keeps its orders, and the right one has no fixed place', () => {
  turtles.quiz.forEach((question, i) => {
    const seeds = Array.from({ length: 60 }, (_, seed) => seed);
    const orders = seeds.map(seed => questionOrder(question, seed, i));
    assert.deepEqual(seeds.map(seed => questionOrder(question, seed, i)), orders);
    const options = [question.right, ...question.wrong];
    for (const order of orders) assert.deepEqual([...order.options].sort(), [...options].sort());
    assert.equal(new Set(orders.map(order => order.options.indexOf(question.right))).size, options.length, `question ${i + 1}: the right option takes every place`);
    const reasons = question.reasons ? [question.reasons.right, ...question.reasons.wrong] : [];
    for (const order of orders) assert.deepEqual(order.reasons.map(reason => reason.text).sort(), reasons.map(reason => reason.text).sort());
    if (question.reasons) assert.equal(new Set(orders.map(order => order.reasons.findIndex(reason => reason.tag === question.reasons!.right.tag))).size, reasons.length, `question ${i + 1}: the right reason takes every place`);
  });
});

test('F27: a question lists the pages behind all it says, each cited', () => {
  for (const question of turtles.quiz) {
    const urls = questionSources(turtles, contentPool, question).map(source => source.url!);
    assert.ok(urls.every(url => contentPool.citations[url]) && new Set(urls).size === urls.length, urls.join(' '));
    for (const url of question.why.pages) assert.ok(urls.includes(url), url);
    for (const option of [question.right, ...question.wrong]) for (const tag of [question.answer.tag, ...question.premise, ...(question.reasons?.wrong.map(reason => reason.tag) ?? [])]) {
      for (const { url } of proofOf(turtles, contentPool, option, tag)!.sources) assert.ok(urls.includes(url!), `${option} ${tag} ${url}`);
    }
  }
});

test('F28: "only on land" rules out the sea too', () => {
  const { id } = speciesOf(PANCAKE);
  const atSea = { ...contentPool, clues: contentPool.clues.map(row =>
    (row.speciesId === id && row.compareTags.includes('system:terrestrial') ? { ...row, compareTags: [...row.compareTags, 'system:marine'] } : row)) };
  reported(problemsOf(turtles, atSea), /question 3 why: Malacochersus tornieri system:marine should be no/);
});

test('F29: a quiz photo has its credit, licence and page', () => {
  // Through the rows, because poolFromRows fills what a row lacks.
  const without = (part: 'photo_credit' | 'photo_license' | 'photo_page', value: string | null) => {
    const rows = contentRowsFromProfiles(profiles);
    return poolFromRows({ ...rows, species: rows.species.map(row => (row.scientific_name === HILL ? { ...row, [part]: value } : row)) }, citationData);
  };
  for (const value of [null, '', ' ']) {
    reported(problemsOf(turtles, without('photo_credit', value)), /question 2: Heosemys spinosa's photo has no credit/);
    reported(problemsOf(turtles, without('photo_license', value)), /question 2: Heosemys spinosa's photo has no license/);
    reported(problemsOf(turtles, without('photo_page', value)), /question 2: Heosemys spinosa's photo has no page/);
  }
});
