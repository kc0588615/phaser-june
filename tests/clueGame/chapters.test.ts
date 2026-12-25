// Chapters (src/clueGame/chapters.ts, chapterRules.ts): an unfair deck, a wrong answer or a line nothing proves looks fine
// in a playtest. Written before the code, the ways the check can fail (plans/2026-12-25-cc-turtle-badge.md, Failure modes).
// checkChapter must report, and never throw:
//  C1  a round with four or six animals, three or five questions, or one of them twice.
//  C2  two questions of a round with the same picture on their gems.
//  C3  a question the grid can't show: no category, no column label, or one the game never asks.
//  C4  a record's answer that differs from the authored one, in either direction.
//  C5  `yes` that names an animal off the board.
//  C6  an animal without a record for a question, whose blank passes as a no.
//  C7  a map answer the animal's own country list contradicts; an empty list; an unknown country code.
//  C8  an answer with no proof: no cited row and no named page, or a missing sign taken as a no.
//  C9  four questions that leave two animals alike.
//  C10 an `apart` pair on one board; twins both on it, or both off it.
//  C11 a signature, note or shared sign that isn't proved, or only by a row without a citation.
//  C12 an `own` sign that another animal beside it holds, directly or because another sign implies it.
//  C13 a board animal without a look-alike; or one that is itself, or neither on the board nor its twin.
//  C14 rounds with twins that leave an animal out or add one; match screens that miss or repeat one.
//  C15 badge thresholds that don't rise, or gold that isn't every animal.
//  C16 a page that isn't in `sources`, has no quote, or has no citation in the pool.
//  C17 a photo that isn't the one described; without credit, licence or page; or there on one side only.
//  C18 an animal gone from the pool: reported, not a crash.
// proofOf and lineSources:
//  C19 count a misspelt or retired sign as proved, or as proved missing.
//  C20 name a page that doesn't show it, one page twice, or one without a citation.
// The rest:
//  C21 chapterByKey('constructor') or ('') finds a chapter.
//  C22 a chapter page has no citation in the pool though its entry exists, or an unknown source breaks the pool.
// Steps and mysteries (chapterRun.ts):
//  R1  a saved run of another version, chapter or shape is taken; or a step below 0, past the last or not whole; or a seed that is no whole number.
//  R2  `advance` skips a step, repeats one, or goes past the last review.
//  R3  two rounds with the same mystery, or one that isn't on its board, for any seed; or an animal that can never come up.
//  R4  the same seed gives other mysteries after a reload.
// Match and badge (chapterMatch.ts):
//  M1  a saved match of another version, chapter or shape is taken: an unknown animal, a trait twice, screen 2 begun before
//      screen 1 is handed in, `handedIn` out of range, or a screen handed in with gaps.
//  M2  a trait placed again stays in both places; one pushed off a turtle is lost; taking one back does nothing.
//  M3  a screen that isn't full can be handed in, or one that was can still be changed.
//  M4  an order changes on reload, stays the same on a retake, or puts traits and photos in the same order (the answers).
//  M5  the score counts a screen that isn't handed in, or the misses name the wrong pair.
//  M6  the badge is wrong at 6, 7, 8, 9 or 11, or its thresholds sit in the code instead of the chapter.
//  M7  the best badge is wrong for some mix: bronze earned after gold, gold alone, or an unknown value.
// The words (chapterCopy.ts, turtles.copy.json):
//  W1  an id is missing, unknown, or written twice in the file (JSON quietly keeps the last one).
//  W2  a line is empty or over its limit, also with its longest name filled in.
//  W3  a slot is missing, added or misspelt.
//  W4  a line holds markup, a line break or a link.
//  W5  a factual line has none of its key words, as when two signatures are swapped.
//  W6  a factual line has no quoted source; a photo description has no `photo.shows`, or belongs to an animal without a photo.
//  W7  a screen asks for a line that isn't there, or leaves a slot open: the player would read "{name}".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS, chapterByKey, type Chapter, type ChapterAnimal, type Facts, type Question, type Round } from '@/clueGame/chapters';
import { copyId, copyLines, copyProblems, textOf } from '@/clueGame/chapterCopy';
import { badgeFor, bestBadge, fitMatch, handIn, isFull, isOver, matchOrder, misses, newMatch, place, score, type Match } from '@/clueGame/chapterMatch';
import { checkChapter, lineSources, proofOf } from '@/clueGame/chapterRules';
import { advance, fitRun, mysteriesOf, newRun, stepOf, type Run } from '@/clueGame/chapterRun';
import { poolFromRows, type CluePool, type ContentRows, type PoolClue } from '@/clueGame/pool';
import { contentRowsFromProfiles } from '@/clueGame/profiles';
import { makeBook } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { citationData } from '@/lib/contentCitations';
import { citedPages, contentPool, profiles, sources } from './contentPool';

const turtles = CHAPTERS[0];
const PANCAKE = 'Malacochersus tornieri';
const SPURRED = 'Centrochelys sulcata';
const RADIATED = 'Astrochelys radiata';
const FLOREANA = 'Chelonoidis niger';
const PINTA = 'Chelonoidis abingdonii';
const BLANDINGS = 'Emydoidea blandingii';
const SOFTSHELL = 'Apalone spinifera';
const HILL = 'Heosemys spinosa';
const BIG_HEADED = 'Platysternon megacephalum';
const PIG_NOSED = 'Carettochelys insculpta';
const YANGTZE = 'Rafetus swinhoei';
const AARDVARK = 'Orycteropus afer';
const PANCAKE_RED_LIST = 'https://www.iucnredlist.org/species/12696/508210';
const SPURRED_ADW = 'https://animaldiversity.org/accounts/Geochelone_sulcata/';

const bookOf = (pool: CluePool) => makeBook(animalsFromPool(pool));
const book = bookOf(contentPool);
const problemsOf = (chapter: Chapter, pool: CluePool = contentPool) => checkChapter(chapter, pool, pool === contentPool ? book : bookOf(pool));
/** Every pattern matches a problem. */
const reported = (problems: readonly string[], ...patterns: RegExp[]) => {
  for (const pattern of patterns) assert.ok(problems.some(problem => pattern.test(problem)), `${pattern} not reported in:\n${problems.join('\n') || '(nothing)'}`);
};
/** That, and no problem of another kind: the check names what is wrong and nothing else. */
const onlyReported = (problems: readonly string[], ...patterns: RegExp[]) => {
  reported(problems, ...patterns);
  assert.deepEqual(problems.filter(problem => !patterns.some(pattern => pattern.test(problem))), []);
};

const withRound = (index: number, change: Partial<Round>): Chapter =>
  ({ ...turtles, rounds: turtles.rounds.map((round, i) => (i === index ? { ...round, ...change } : round)) });
const withQuestion = (round: number, index: number, change: Partial<Question>): Chapter =>
  withRound(round, { questions: turtles.rounds[round].questions.map((question, i) => (i === index ? { ...question, ...change } : question)) });
const withAnimal = (name: string, change: Partial<ChapterAnimal>): Chapter =>
  ({ ...turtles, animals: { ...turtles.animals, [name]: { ...turtles.animals[name], ...change } } });
const withSignature = (name: string, change: Partial<Facts>): Chapter => withAnimal(name, { signature: { ...turtles.animals[name].signature, ...change } });
const withLookAlike = (round: number, name: string, change: Partial<{ like: string; shared: string[] }>): Chapter => {
  const { lookAlikes } = turtles.rounds[round];
  return withRound(round, { lookAlikes: { ...lookAlikes, [name]: { ...lookAlikes[name], ...change } } });
};

const idOf = (name: string) => contentPool.species.find(row => row.scientificName === name)!.id;
/** The pool with one animal's rows changed. */
const withClues = (name: string, change: (row: PoolClue) => PoolClue): CluePool =>
  ({ ...contentPool, clues: contentPool.clues.map(row => (row.speciesId === idOf(name) ? change(row) : row)) });
const swapTag = (name: string, from: string, to: string[]) => withClues(name, row => ({ ...row, compareTags: row.compareTags.flatMap(tag => (tag === from ? to : [tag])) }));
const uncite = (name: string, tag: string) => withClues(name, row => (row.compareTags.includes(tag) ? { ...row, source: null } : row));
/** The pool with one more note on an animal. */
const withNote = (name: string, tag: string, source: PoolClue['source'] = { name: 'ADW', url: SPURRED_ADW }): CluePool =>
  ({ ...contentPool, clues: [...contentPool.clues, { ...contentPool.clues[0], id: 9e6, speciesId: idOf(name), compareTags: [tag], source }] });
const withPhoto = (name: string, photo: CluePool['species'][number]['photo']): CluePool =>
  ({ ...contentPool, species: contentPool.species.map(row => (row.scientificName === name ? { ...row, photo } : row)) });

test('the committed content proves every chapter', () => {
  assert.ok(CHAPTERS.length > 0);
  for (const chapter of CHAPTERS) assert.deepEqual(problemsOf(chapter), [], chapter.key);
});

test('C1: a round has the rules\' number of animals and questions, each once', () => {
  const { animals, questions } = turtles.rounds[1];
  reported(problemsOf(withRound(1, { animals: animals.slice(1) })), /round 2: .*5 different animals/);
  reported(problemsOf(withRound(1, { animals: [...animals, RADIATED] })), /round 2: .*5 different animals/);
  reported(problemsOf(withRound(1, { animals: [...animals.slice(1), animals[1]] })), /round 2: .*5 different animals/);
  reported(problemsOf(withRound(1, { questions: questions.slice(1) })), /round 2: .*4 different questions/);
  reported(problemsOf(withRound(1, { questions: [...questions, { tag: 'diet:mixed', yes: [BIG_HEADED, PIG_NOSED, HILL] }] })), /round 2: .*4 different questions/);
  reported(problemsOf(withRound(1, { questions: [...questions.slice(1), questions[1]] })), /round 2: .*4 different questions/);
});

test('C2: two questions share a picture', () => {
  // West Asia and West Africa both point left.
  reported(problemsOf(withQuestion(0, 0, { tag: 'region:west-asia', yes: [] })), /round 1: two questions show the same picture/);
});

test("C3: a question the grid can't show", () => {
  for (const tag of ['realm:afrotropical', 'flat_shell', 'size:gigantic', 'region:atlantis', 'trees:no', '']) {
    reported(problemsOf(withQuestion(0, 0, { tag, yes: [] })), new RegExp(`round 1: "${tag}" can't be asked`));
  }
});

test('C4: a record that answers otherwise', () => {
  // The content changes under the chapter: a new yes, and a yes gone.
  onlyReported(problemsOf(turtles, swapTag(RADIATED, 'system:terrestrial', ['system:terrestrial', 'system:freshwater'])),
    /round [13]: system:freshwater: the record of Astrochelys radiata says yes, the chapter no/, /round [13]: system:freshwater: Astrochelys radiata is proved yes, not no/);
  reported(problemsOf(turtles, swapTag(YANGTZE, 'system:freshwater', [])), /round 1: system:freshwater: the record of Rafetus swinhoei says no, the chapter yes/, /round 3: system:freshwater: .*Rafetus/);
  reported(problemsOf(turtles, swapTag(SPURRED, 'country:sen', ['country:ecu'])), /round 1: region:south-america: the record of Centrochelys sulcata says yes, the chapter no/);
  // The chapter is wrong.
  reported(problemsOf(withQuestion(0, 1, { yes: [PANCAKE, SPURRED] })), /round 1: size:small: the record of Centrochelys sulcata says no, the chapter yes/);
  reported(problemsOf(withQuestion(0, 1, { yes: [] })), /round 1: size:small: the record of Malacochersus tornieri says yes, the chapter no/);
});

test('C5: a yes for an animal off the board', () => {
  onlyReported(problemsOf(withQuestion(1, 0, { yes: [BLANDINGS, PANCAKE] })), /round 2: habitat:grassland: Malacochersus tornieri isn't on the board/);
  onlyReported(problemsOf(withQuestion(0, 1, { pages: { ...turtles.rounds[0].questions[1].pages, [HILL]: PANCAKE_RED_LIST } })), /round 1: size:small: Heosemys spinosa isn't on the board/);
});

test("C6: a blank isn't a no", () => {
  onlyReported(problemsOf(turtles, swapTag(RADIATED, 'size:medium', [])), /round 1: size:small: Astrochelys radiata has no record/, /round 1: size:small: nothing proves the no of Astrochelys radiata/);
  // No clutch size on record for the pig-nosed turtle, even with a page that says it.
  reported(problemsOf(withQuestion(1, 0, { tag: 'young:one', yes: [BIG_HEADED, HILL], pages: { [PIG_NOSED]: PANCAKE_RED_LIST } })), /round 2: young:one: Carettochelys insculpta has no record/);
  reported(problemsOf(turtles, swapTag(RADIATED, 'country:mdg', [])), /round 1: region:west-africa: Astrochelys radiata has no record/);
});

test('C7: the country list decides a map answer', () => {
  onlyReported(problemsOf(withAnimal(SPURRED, { lands: ['TCD', 'ECU', 'NGA'] })), /round 1: region:south-america: the countries of Centrochelys sulcata say yes, the chapter no/);
  onlyReported(problemsOf(withAnimal(SPURRED, { lands: ['TCD', 'SDN'] })), /round 1: region:west-africa: the countries of Centrochelys sulcata say no, the chapter yes/);
  reported(problemsOf(withAnimal(BLANDINGS, { lands: [] })), /Emydoidea blandingii has no countries/);
  // On no board, so no answer needs it; its list is still copied by hand.
  onlyReported(problemsOf(withAnimal(PINTA, { lands: [] })), /Chelonoidis abingdonii has no countries/);
  onlyReported(problemsOf(withAnimal(HILL, { lands: [...turtles.animals[HILL].lands, 'XQZ'] })), /Heosemys spinosa: the map has no country XQZ/);
});

test('C8: an answer nothing proves', () => {
  onlyReported(problemsOf(turtles, uncite(PANCAKE, 'size:small')), /round 1: size:small: nothing proves the yes of Malacochersus tornieri/);
  onlyReported(problemsOf(turtles, uncite(RADIATED, 'size:medium')), /round 1: size:small: nothing proves the no of Astrochelys radiata/);
  // Two sizes rest on named pages: their records' own pages have no citation.
  onlyReported(problemsOf(withQuestion(0, 1, { pages: {} })), /round 1: size:small: nothing proves the no of Chelonoidis niger/, /round 1: size:small: nothing proves the no of Rafetus swinhoei/);
  // A sign that isn't there proves no "no".
  assert.equal(proofOf(contentPool, SPURRED, 'flat_shell'), null);
  onlyReported(problemsOf(withSignature(SPURRED, { claims: [{ of: [SPURRED], yes: ['leg_spurs'], no: ['flat_shell'] }] })), /signature of Centrochelys sulcata: Centrochelys sulcata flat_shell should be no/);
});

test('C9: every animal has its own row of answers', () => {
  // Every answer is true, but Big-headed and Spiny Hill answer alike.
  const questions: Question[] = [...turtles.rounds[1].questions.slice(0, 3), { tag: 'habitat:forest', yes: [BIG_HEADED, HILL] }];
  onlyReported(problemsOf(withRound(1, { questions })), /round 2: the questions don't tell every animal apart/);
});

test('C10: a pair that is never on one board, and twins', () => {
  reported(problemsOf(withRound(0, { animals: [PANCAKE, SPURRED, RADIATED, FLOREANA, PINTA] })), /round 1: Chelonoidis niger and Chelonoidis abingdonii share a board/, /round 1: the twins must be one on the board and one off it/);
  reported(problemsOf(withRound(0, { twins: [PINTA, FLOREANA] })), /round 1: the twins/);
  reported(problemsOf(withRound(0, { twins: [BLANDINGS, PINTA] })), /round 1: the twins/);
});

test('C11: a line that nothing proves', () => {
  onlyReported(problemsOf(withSignature(PANCAKE, { claims: [{ of: [PANCAKE], yes: ['flippers'] }] })), /signature of Malacochersus tornieri: Malacochersus tornieri flippers should be yes/);
  onlyReported(problemsOf(withSignature(PANCAKE, turtles.animals[SPURRED].signature)), /signature of Malacochersus tornieri: says nothing about it/);
  onlyReported(problemsOf(withSignature(PANCAKE, { claims: [] })), /signature of Malacochersus tornieri: says nothing about it/);
  onlyReported(problemsOf(withRound(0, { note: { ...turtles.rounds[0].note!, claims: [{ of: [FLOREANA], yes: ['pinta_island'] }] } })), /round 1: note: Chelonoidis niger pinta_island should be yes/);
  onlyReported(problemsOf(withRound(0, { note: { claims: [], pages: [], words: ['Ecuador'] } })), /round 1: note: rests on nothing/);
  onlyReported(problemsOf(withRound(1, { theme: { ...turtles.rounds[1].theme, claims: [{ of: [HILL], yes: ['system:marine'] }] } })), /round 2: theme: Heosemys spinosa system:marine should be yes/);
  onlyReported(problemsOf(withLookAlike(1, PIG_NOSED, { shared: ['snorkel_nose', 'spots'] })), /round 2: look-alikes: Carettochelys insculpta spots should be yes/);
  onlyReported(problemsOf(withLookAlike(1, PIG_NOSED, { shared: [] })), /round 2: Carettochelys insculpta and Apalone spinifera share no sign/);
  onlyReported(problemsOf(turtles, uncite(SPURRED, 'leg_spurs')), /signature of Centrochelys sulcata: .*leg_spurs should be yes, but cited records say nothing/, /own sign of Centrochelys sulcata: .*leg_spurs should be yes/);
  onlyReported(problemsOf(turtles, uncite(SOFTSHELL, 'snorkel_nose')), /round 2: look-alikes: Apalone spinifera snorkel_nose should be yes/);
});

test("C12: nobody beside an animal holds its own sign", () => {
  reported(problemsOf(withAnimal(PANCAKE, { own: 'flat_shell' })), /own sign of Malacochersus tornieri: Rafetus swinhoei holds flat_shell too/, /Apalone spinifera holds flat_shell too/);
  // Floreana's and Pinta's islands imply it.
  onlyReported(problemsOf(withAnimal(RADIATED, { own: 'one_island' })), /own sign of Astrochelys radiata: Chelonoidis niger holds one_island too/, /Chelonoidis abingdonii holds one_island too/);
  // Only its twin and its match screen have Pinta beside Floreana.
  onlyReported(problemsOf(withAnimal(FLOREANA, { own: 'saddleback_shell' })), /own sign of Chelonoidis niger: Chelonoidis abingdonii holds saddleback_shell too/);
  // A row without a citation proves nothing, but it still takes the sign away.
  onlyReported(problemsOf(turtles, withNote(RADIATED, 'crevice_hider', null)), /own sign of Malacochersus tornieri: Astrochelys radiata holds crevice_hider too/);
  // Big-headed hides in crevices too; it is on no board with the pancake tortoise.
  onlyReported(problemsOf({ ...turtles, match: [[...turtles.match[0], BIG_HEADED], turtles.match[1].filter(name => name !== BIG_HEADED)] }), /own sign of Malacochersus tornieri: Platysternon megacephalum holds crevice_hider too/);
});

test('C13: every board animal has a look-alike beside it', () => {
  const { [HILL]: _hill, ...others } = turtles.rounds[1].lookAlikes;
  onlyReported(problemsOf(withRound(1, { lookAlikes: others })), /round 2: Heosemys spinosa has no look-alike/);
  onlyReported(problemsOf(withLookAlike(1, HILL, { like: HILL })), /round 2: Heosemys spinosa can't be like Heosemys spinosa/);
  onlyReported(problemsOf(withLookAlike(1, HILL, { like: RADIATED, shared: ['star_pattern'] })), /round 2: Heosemys spinosa can't be like Astrochelys radiata/);
  // Pinta is beside the first round's board as Floreana's twin only.
  onlyReported(problemsOf(withLookAlike(0, SPURRED, { like: PINTA, shared: ['giant_tortoise'] })), /round 1: Centrochelys sulcata can't be like Chelonoidis abingdonii/);
});

test('C14: the rounds and the match cover every animal', () => {
  const { [PINTA]: _pinta, ...others } = turtles.animals;
  reported(problemsOf({ ...turtles, animals: others }), /the rounds: Chelonoidis abingdonii isn't in the chapter/, /the match: Chelonoidis abingdonii isn't in the chapter/);
  reported(problemsOf(withRound(0, { twins: undefined })), /Chelonoidis abingdonii is missing from the rounds/);
  const [land, water] = turtles.match;
  onlyReported(problemsOf({ ...turtles, match: [land, water.slice(1)] }), /Emydoidea blandingii is missing from the match/);
  onlyReported(problemsOf({ ...turtles, match: [land, [...water, PINTA]] }), /the match has Chelonoidis abingdonii twice/);
  reported(problemsOf({ ...turtles, match: [land, [...water, AARDVARK]] }), /the match: Orycteropus afer isn't in the chapter/);
});

test('C15: badges rise to gold, which takes every animal', () => {
  const badges = (bronze: number, silver: number, gold: number): Chapter =>
    ({ ...turtles, badges: [{ level: 'bronze', least: bronze }, { level: 'silver', least: silver }, { level: 'gold', least: gold }] });
  for (const chapter of [badges(7, 7, 11), badges(9, 7, 11), badges(0, 9, 11), badges(7, 11, 11), { ...turtles, badges: [...turtles.badges].reverse() }, { ...turtles, badges: turtles.badges.slice(1) }]) {
    reported(problemsOf(chapter), /badges must be bronze, silver and gold, each harder than the last/);
  }
  for (const gold of [10, 12]) onlyReported(problemsOf(badges(7, 9, gold)), /gold takes all 11/);
  reported(problemsOf({ ...turtles, badges: [] }), /badges must be/);
});

test('C16: every page used is listed, says something, and has a citation', () => {
  const without = turtles.sources.filter(source => source.url !== SPURRED_ADW);
  onlyReported(problemsOf({ ...turtles, sources: without }), /Geochelone_sulcata\/ isn't in the chapter's sources/);
  for (const says of [[], [' '], ['On the rear legs, there are spurs', '']]) {
    onlyReported(problemsOf({ ...turtles, sources: [...without, { source: 'adw', url: SPURRED_ADW, says }] }), /Geochelone_sulcata\/ has no quote/);
  }
  const { [SPURRED_ADW]: _page, ...citations } = contentPool.citations;
  reported(problemsOf(turtles, { ...contentPool, citations }), /no citation for .*Geochelone_sulcata/);
  // The page behind one answer, and the one behind a note.
  const zoo = turtles.rounds[0].questions[1].pages![FLOREANA];
  onlyReported(problemsOf({ ...turtles, sources: turtles.sources.filter(source => source.url !== zoo) }), /galapagos-giant-tortoise isn't in the chapter's sources/);
  onlyReported(problemsOf(withRound(0, { note: { ...turtles.rounds[0].note!, pages: ['https://example.org/'] } })), /example\.org\/ isn't in the chapter's sources/);
  // The one behind a sign that look-alikes share.
  onlyReported(problemsOf({ ...turtles, shared: { ...turtles.shared, spots: { ...turtles.shared.spots, pages: { ...turtles.shared.spots.pages, [SOFTSHELL]: 'https://example.org/' } } } }),
    /round 2: look-alikes: https:\/\/example\.org\/ isn't in the chapter's sources/);
});

test('C17: the photo is the one described, with all its licence asks for', () => {
  const photo = contentPool.species.find(row => row.scientificName === HILL)!.photo!;
  onlyReported(problemsOf(turtles, withPhoto(HILL, { ...photo, page: 'https://commons.wikimedia.org/wiki/File:Other.jpg' })), /the photo of Heosemys spinosa isn't the one described/);
  onlyReported(problemsOf(turtles, withPhoto(HILL, null)), /Heosemys spinosa has no photo, but the chapter describes one/);
  onlyReported(problemsOf(turtles, withPhoto(FLOREANA, photo)), /Chelonoidis niger has a photo the chapter doesn't describe/);
  onlyReported(problemsOf(withAnimal(HILL, { photo: null })), /Heosemys spinosa has a photo the chapter doesn't describe/);
  // Through the rows, because poolFromRows fills what a row lacks.
  const rows = contentRowsFromProfiles(profiles);
  const without = (part: 'photo_credit' | 'photo_license' | 'photo_page', value: string | null) =>
    poolFromRows({ ...rows, species: rows.species.map(row => (row.scientific_name === HILL ? { ...row, [part]: value } : row)) }, citationData);
  for (const value of [null, '', ' ']) {
    onlyReported(problemsOf(turtles, without('photo_credit', value)), /the photo of Heosemys spinosa has no credit/);
    onlyReported(problemsOf(turtles, without('photo_license', value)), /the photo of Heosemys spinosa has no license/);
    reported(problemsOf(turtles, without('photo_page', value)), /the photo of Heosemys spinosa has no page/);
  }
});

test('C18: an animal gone from the pool is reported, not a crash', () => {
  for (const name of Object.keys(turtles.animals)) {
    const id = idOf(name);
    const gone = { ...contentPool, species: contentPool.species.filter(row => row.id !== id), clues: contentPool.clues.filter(row => row.speciesId !== id) };
    reported(problemsOf(turtles, gone), new RegExp(`${name} isn't in the pool`));
  }
  reported(problemsOf(turtles, { ...contentPool, species: [], clues: [], facts: [] }), /isn't in the pool/);
  // Nor is one the chapter doesn't list.
  reported(problemsOf(withRound(1, { animals: [AARDVARK, ...turtles.rounds[1].animals.slice(1)] })), /the rounds: Orycteropus afer isn't in the chapter/);
});

test('C19: a sign no record could hold is proved neither way', () => {
  assert.equal(proofOf(contentPool, SPURRED, 'web_feet'), null);
  assert.equal(proofOf(contentPool, SPURRED, 'yellow_scales'), null);
  // Not even when an old row still has it, with a cited page.
  for (const tag of ['web_feet', 'yellow_scales']) {
    const pool = withNote(SPURRED, tag);
    assert.equal(proofOf(pool, SPURRED, tag), null, tag);
    onlyReported(problemsOf(withSignature(SPURRED, { claims: [{ of: [SPURRED], yes: [tag] }] }), pool), new RegExp(`${tag} should be yes, but cited records say nothing`));
    onlyReported(problemsOf(withAnimal(SPURRED, { own: tag }), pool), new RegExp(`own sign of Centrochelys sulcata: .*${tag} should be yes`));
  }
});

test('C20: a proof names only cited pages that show it, each once', () => {
  const urls = (name: string, tag: string) => proofOf(contentPool, name, tag)?.sources.map(source => source.url) ?? [];
  const rowsWith = (name: string, shows: (tag: string) => boolean) =>
    new Set(contentPool.clues.filter(row => row.speciesId === idOf(name) && row.compareTags.some(shows)).map(row => row.source?.url));
  assert.equal(proofOf(contentPool, SOFTSHELL, 'webbed_feet')?.is, 'yes');
  assert.ok(urls(SOFTSHELL, 'webbed_feet').every(url => rowsWith(SOFTSHELL, tag => tag === 'webbed_feet').has(url)));
  assert.equal(proofOf(contentPool, SPURRED, 'system:freshwater')?.is, 'no');
  assert.ok(urls(SPURRED, 'system:freshwater').every(url => rowsWith(SPURRED, tag => tag.startsWith('system:')).has(url)));
  // A sign another sign rules out (`denies`): the aardvark's peg teeth rule out "toothless".
  assert.equal(proofOf(contentPool, AARDVARK, 'toothless')?.is, 'no');
  assert.ok(urls(AARDVARK, 'toothless').every(url => rowsWith(AARDVARK, tag => tag.includes('teeth')).has(url)));
  // A record whose only page has no citation.
  assert.equal(proofOf(contentPool, YANGTZE, 'size:small'), null);
  // One page on two rows.
  const twice = proofOf(withNote(SPURRED, 'leg_spurs'), SPURRED, 'leg_spurs')!.sources.map(source => source.url);
  assert.ok(twice.includes(SPURRED_ADW));
  assert.equal(new Set(twice).size, twice.length);

  for (const { claims, pages } of Object.values(turtles.animals).map(animal => animal.signature)) {
    const listed = lineSources(turtles, contentPool, claims, pages).map(source => source.url!);
    assert.deepEqual(listed.slice(0, pages.length), [...pages]);
    assert.equal(new Set(listed).size, listed.length);
    assert.ok(listed.every(url => Object.hasOwn(contentPool.citations, url)));
    for (const { of, yes = [] } of claims) for (const animal of of) for (const tag of yes) for (const url of urls(animal, tag)) assert.ok(listed.includes(url!), `${animal} ${tag} ${url}`);
  }
});

test('C21: only a real key finds a chapter', () => {
  assert.equal(chapterByKey(turtles.key), turtles);
  for (const key of ['constructor', '', turtles.key.toUpperCase(), null]) assert.equal(chapterByKey(key), null, String(key));
});

test("C22: the pool cites a chapter's pages; one it can't cite is left out", () => {
  for (const { url } of turtles.sources) assert.ok(contentPool.citations[url], url);
  const rows: ContentRows = { species: [], clues: [], facts: [] };
  const extra = [{ source: 'adw', url: SPURRED_ADW }, { source: 'adw', url: 'https://example.org/no-entry' }, { source: 'nope', url: PANCAKE_RED_LIST }];
  const { citations } = poolFromRows(rows, { registry: sources, pages: citedPages, extra });
  assert.deepEqual(Object.keys(citations), [SPURRED_ADW]);
});

// ---- Steps and mysteries ----

const SEEDS = Array.from({ length: 2000 }, (_, i) => i + 1);
/** A value as a reload reads it back. */
const reloaded = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

test('R1: a run that does not fit starts afresh', () => {
  const run: Run = { v: 1, chapter: turtles.key, seed: 7, at: 4 };
  assert.deepEqual(newRun(turtles, 7), { ...run, at: 0 });
  for (const at of [0, 4, 8]) assert.deepEqual(fitRun(reloaded({ ...run, at }), turtles), { ...run, at });
  assert.deepEqual(fitRun({ ...run, extra: 'left out' }, turtles), run);
  const bad: unknown[] = [
    null, undefined, 'run', 7, [], [run], {},
    { ...run, v: 2 }, { ...run, v: '1' }, { ...run, chapter: 'frogs' }, { ...run, chapter: undefined },
    ...[-1, 9, 1.5, '4', null, undefined, NaN].map(at => ({ ...run, at })),
    ...[0, -7, 1.5, '7', null, undefined, 2 ** 32].map(seed => ({ ...run, seed })),
  ];
  for (const saved of bad) assert.equal(fitRun(saved, turtles), null, JSON.stringify(saved));
});

test('R2: advance takes every step once and ends after the last review', () => {
  const steps: string[] = [];
  let run: Run | null = newRun(turtles, 7);
  while (run && steps.length < 20) {
    const { round, stage } = stepOf(run);
    steps.push(`${stage} ${round}`);
    const next: Run | null = advance(run, turtles);
    if (next) assert.deepEqual({ ...next, at: run.at }, run);
    run = next;
  }
  assert.deepEqual(steps, [0, 1, 2].flatMap(round => ['primer', 'board', 'review'].map(stage => `${stage} ${round}`)));
});

test('R3: three different mysteries, each on its board, and each animal in turn', () => {
  const seen = turtles.rounds.map(() => new Set<string>());
  for (const seed of SEEDS) {
    const mysteries = mysteriesOf(turtles, seed);
    assert.equal(mysteries.length, turtles.rounds.length);
    assert.equal(new Set(mysteries).size, mysteries.length, `seed ${seed}`);
    mysteries.forEach((animal, i) => { assert.ok(turtles.rounds[i].animals.includes(animal), `seed ${seed}`); seen[i].add(animal); });
  }
  turtles.rounds.forEach((round, i) => assert.deepEqual([...seen[i]].sort(), [...round.animals].sort()));
});

test('R4: a seed keeps its mysteries', () => {
  for (const seed of SEEDS.slice(0, 50)) {
    const back = fitRun(reloaded({ ...newRun(turtles, seed), at: 5 }), turtles)!;
    assert.deepEqual(mysteriesOf(turtles, back.seed), mysteriesOf(turtles, seed));
  }
});

// ---- Match and badge ----

const TORTOISES = turtles.match[0];
/** The current screen filled: all right, but for a ring of `wrong` animals that each get the next one's trait. */
function filled(match: Match, wrong = 0): Match {
  const animals = turtles.match[match.handedIn];
  return animals.reduce((state, animal, i) => place(turtles, state, i < wrong ? animals[(i + 1) % wrong] : animal, animal), match);
}
/** A finished attempt with that many wrong on each screen (never 1: every trait is used once). */
const attempt = (first: number, second: number): Match => handIn(turtles, filled(handIn(turtles, filled(newMatch(turtles, 7), first)), second));

test('M1: a match that does not fit starts afresh', () => {
  const fresh = newMatch(turtles, 7);
  const begun = place(turtles, fresh, PINTA, PANCAKE);
  const second = handIn(turtles, filled(fresh, 2));
  const good = [fresh, begun, filled(fresh), second, place(turtles, second, HILL, YANGTZE), attempt(0, 0), attempt(2, 3)];
  for (const match of good) assert.deepEqual(fitMatch(reloaded(match), turtles), match);
  assert.deepEqual(fitMatch({ ...begun, extra: 'left out' }, turtles), begun);

  const [full] = filled(fresh).placed;
  const bad: unknown[] = [
    null, undefined, 'match', [], {},
    { ...begun, v: 2 }, { ...begun, chapter: 'frogs' }, { ...begun, seed: 1.5 }, { ...begun, seed: '7' }, { ...begun, seed: 0 },
    ...[-1, 3, 0.5, '0', null, undefined].map(handedIn => ({ ...begun, handedIn })),
    ...[null, {}, [], [{}], [{}, {}, {}], [null, {}], [[], {}], ['', {}]].map(placed => ({ ...fresh, placed })),
    ...[{ [AARDVARK]: PANCAKE }, { [PANCAKE]: AARDVARK }, { [PANCAKE]: HILL }, { [HILL]: PANCAKE }, { [PANCAKE]: null }, { [PANCAKE]: [PANCAKE] },
      { [PANCAKE]: PINTA, [PINTA]: PINTA }].map(first => ({ ...fresh, placed: [first, {}] })),
    { ...fresh, placed: [{}, { [HILL]: HILL }] },
    { ...fresh, placed: [full, { [HILL]: HILL }] },
    { ...begun, handedIn: 1 },
    { ...second, handedIn: 2 },
  ];
  for (const saved of bad) assert.equal(fitMatch(saved, turtles), null, JSON.stringify(saved));
});

test('M2: a trait is in one place at a time, and never lost', () => {
  const first = place(turtles, newMatch(turtles, 7), PINTA, PANCAKE);
  assert.deepEqual(first.placed, [{ [PANCAKE]: PINTA }, {}]);
  const moved = place(turtles, first, PINTA, SPURRED);
  assert.deepEqual(moved.placed[0], { [SPURRED]: PINTA });
  const pushed = place(turtles, moved, RADIATED, SPURRED);
  assert.deepEqual(pushed.placed[0], { [SPURRED]: RADIATED });
  assert.deepEqual(place(turtles, pushed, PINTA, PINTA).placed[0], { [SPURRED]: RADIATED, [PINTA]: PINTA });
  assert.deepEqual(place(turtles, pushed, null, SPURRED).placed[0], {});
  // Nothing to take back; a turtle or a trait of the other screen.
  assert.deepEqual(place(turtles, pushed, null, PANCAKE), pushed);
  assert.deepEqual(place(turtles, pushed, HILL, PANCAKE), pushed);
  assert.deepEqual(place(turtles, pushed, PANCAKE, HILL), pushed);
  // The match it was given is left as it was.
  assert.deepEqual(first.placed, [{ [PANCAKE]: PINTA }, {}]);
});

test('M3: only a full screen is handed in, and then it is final', () => {
  const fresh = newMatch(turtles, 7);
  const gap = place(turtles, filled(fresh), null, PINTA);
  for (const match of [fresh, gap]) {
    assert.equal(isFull(turtles, match), false);
    assert.deepEqual(handIn(turtles, match), match);
  }
  assert.equal(isFull(turtles, filled(fresh)), true);
  const second = handIn(turtles, filled(fresh));
  assert.equal(second.handedIn, 1);
  assert.equal(isFull(turtles, second), false);
  assert.equal(isOver(turtles, second), false);
  assert.deepEqual(handIn(turtles, second), second);
  assert.deepEqual(place(turtles, second, null, PANCAKE), second);
  assert.deepEqual(place(turtles, second, PINTA, PANCAKE), second);
  const over = attempt(0, 0);
  assert.equal(isOver(turtles, over), true);
  assert.equal(isFull(turtles, over), false);
  assert.deepEqual(handIn(turtles, over), over);
  assert.deepEqual(place(turtles, over, null, HILL), over);
});

test('M4: an order lasts for its attempt and gives nothing away', () => {
  turtles.match.forEach((screen, i) => {
    const orders = SEEDS.map(seed => matchOrder(turtles, newMatch(turtles, seed), i));
    for (const { animals, traits } of orders) {
      assert.deepEqual([...animals].sort(), [...screen].sort());
      assert.deepEqual([...traits].sort(), [...screen].sort());
      assert.notDeepEqual(animals, traits);
    }
    // Every animal and every trait gets to every place.
    for (const list of ['animals', 'traits'] as const) {
      screen.forEach((_, at) => assert.equal(new Set(orders.map(order => order[list][at])).size, screen.length, `${list} ${at}`));
    }
    const repeats = orders.filter((order, n) => n > 0 && JSON.stringify(order) === JSON.stringify(orders[n - 1]));
    assert.equal(repeats.length, 0);
  });
  const begun = place(turtles, newMatch(turtles, 7), PINTA, PANCAKE);
  assert.deepEqual(matchOrder(turtles, fitMatch(reloaded(begun), turtles)!, 0), matchOrder(turtles, newMatch(turtles, 7), 0));
});

test('M5: only what was handed in counts, and a miss names its pair', () => {
  const full = filled(newMatch(turtles, 7), 2);
  assert.equal(score(full), 0);
  assert.deepEqual(misses(turtles, full), []);
  const second = handIn(turtles, full);
  assert.equal(score(second), 3);
  assert.equal(score(filled(second)), 3);
  assert.deepEqual(misses(turtles, second), [{ animal: TORTOISES[0], chose: TORTOISES[1] }, { animal: TORTOISES[1], chose: TORTOISES[0] }]);
  for (const [first, last, right] of [[0, 0, 11], [2, 0, 9], [0, 3, 8], [2, 2, 7], [5, 0, 6], [5, 6, 0]]) {
    const over = attempt(first, last);
    assert.equal(score(over), right);
    assert.equal(misses(turtles, over).length, 11 - right);
    for (const { animal, chose } of misses(turtles, over)) assert.equal(over.placed.find(placed => Object.hasOwn(placed, animal))![animal], chose);
  }
});

test("M6: the badge by the chapter's own thresholds", () => {
  const levels = (chapter: Chapter) => [0, 6, 7, 8, 9, 11].map(right => badgeFor(chapter, right));
  assert.deepEqual(levels(turtles), [null, null, 'bronze', 'bronze', 'silver', 'gold']);
  assert.deepEqual(levels({ ...turtles, badges: [{ level: 'bronze', least: 6 }, { level: 'silver', least: 8 }, { level: 'gold', least: 9 }] }),
    [null, 'bronze', 'bronze', 'silver', 'gold', 'gold']);
});

test('M7: the best badge of any mix', () => {
  const cases: Array<[string[], string | null]> = [
    [[], null], [['bronze'], 'bronze'], [['gold'], 'gold'], [['gold', 'bronze'], 'gold'], [['silver', 'bronze'], 'silver'],
    [['bronze', 'silver', 'gold'], 'gold'], [['platinum'], null], [['platinum', '', 'bronze'], 'bronze'],
  ];
  for (const [earned, best] of cases) assert.equal(bestBadge(turtles, earned), best, earned.join());
});

// ---- The words ----

const wordProblems = (chapter: Chapter) => copyProblems(chapter, contentPool);
const lines = () => copyLines(turtles, contentPool);
const withCopy = (change: Record<string, string>): Chapter => ({ ...turtles, copy: { ...turtles.copy, ...change } });
/** The same edit made to one line. */
const edited = (id: string, edit: (text: string) => string): Chapter => withCopy({ [id]: edit(turtles.copy[id]) });
const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test("the committed words are all there, fit and hold", () => {
  for (const chapter of CHAPTERS) assert.deepEqual(wordProblems(chapter), [], chapter.key);
});

test('W1: every id once, and no other', () => {
  const ids = lines().map(line => line.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    const { [id]: _line, ...others } = turtles.copy;
    onlyReported(wordProblems({ ...turtles, copy: others }), new RegExp(`^${escaped(id)}: missing$`));
  }
  onlyReported(wordProblems(withCopy({ 'signature:Orycteropus afer': 'Digs with its claws' })), /^signature:Orycteropus afer: no such line$/);
  onlyReported(wordProblems(withCopy({ constructor: 'x' })), /^constructor: no such line$/);
  // An id written twice, which reading the file hides, wouldn't be printed back.
  const file = readFileSync('src/clueGame/turtles.copy.json', 'utf8');
  assert.equal(`${JSON.stringify(JSON.parse(file), null, 2)}\n`, file);
});

test('W2: every line says something and fits, with any name', () => {
  for (const empty of ['', '  ']) reported(wordProblems(withCopy({ [copyId.signature(HILL)]: empty })), /^signature:Heosemys spinosa: empty$/);
  for (const { id, limit, slots } of lines()) {
    const longest = Object.values(slots).reduce((sum, values) => sum + Math.max(...values.map(value => value.length)), 0);
    const holders = Object.keys(slots).reduce((sum, slot) => sum + slot.length + 2, 0);
    const padded = (extra: number) => edited(id, text => text.padEnd(limit - longest + holders + extra, 'x'));
    assert.deepEqual(wordProblems(padded(0)), [], id);
    onlyReported(wordProblems(padded(1)), new RegExp(`^${escaped(id)}: ${limit + 1} characters, at most ${limit}$`));
  }
});

test('W3: the slots stay as they are', () => {
  const slotted = lines().filter(line => Object.keys(line.slots).length > 0);
  assert.ok(slotted.length > 0);
  for (const { id, slots } of slotted) {
    const [slot] = Object.keys(slots);
    for (const wrong of ['', slot, `{${slot} }`, `{${slot}s}`, `{{${slot}}}`, `{${slot}} {${slot}}`, `{${slot}`]) {
      reported(wordProblems(edited(id, text => text.replace(`{${slot}}`, wrong))), new RegExp(`^${escaped(id)}: slots`));
    }
  }
  reported(wordProblems(edited(copyId.signature(HILL), text => `${text} {name}`)), /^signature:Heosemys spinosa: slots/);
});

test('W4: plain text only', () => {
  for (const bad of ['<b>x</b>', '**x**', '`x`', '[x](y)', 'a\nb', 'a\tb', 'https://x.org', 'www.x.org', 'x &amp; y', '# x']) {
    reported(wordProblems(edited(copyId.photo(HILL), text => `${text} ${bad}`)), /^photo:Heosemys spinosa: not plain text$/);
  }
  for (const space of [' x', 'x ', 'x  y']) reported(wordProblems(edited('primer.offBoard', () => space)), /^primer\.offBoard: not plain text$/);
});

test('W5: swapped lines are noticed', () => {
  const swapped = (one: string, other: string) => wordProblems(withCopy({ [one]: turtles.copy[other], [other]: turtles.copy[one] }));
  for (const [kind, idOfLine] of [['signature', copyId.signature], ['photo', copyId.photo]] as const) {
    const animals = Object.keys(turtles.animals).filter(animal => Object.hasOwn(turtles.copy, idOfLine(animal)));
    animals.forEach((one, i) => animals.slice(i + 1).forEach(other => {
      onlyReported(swapped(idOfLine(one), idOfLine(other)), new RegExp(`^${kind}:(${one}|${other}): none of its key words`));
    }));
  }
  // Every factual line, whatever it is about.
  const factual = lines().filter(line => line.basis);
  for (const { id, slots } of factual) {
    const text = `Zzz ${Object.keys(slots).map(slot => `{${slot}}`).join(' ')}`.trim();
    onlyReported(wordProblems(withCopy({ [id]: text })), new RegExp(`^${escaped(id)}: none of its key words`));
  }
  // A name filled in is no key word: "Spiny Softshell Turtle" doesn't make a line about flat shells right.
  const kinds = new Set(factual.map(line => line.id.split(':')[0]));
  assert.deepEqual([...kinds].sort(), ['look-alike', 'note', 'photo', 'signature', 'theme']);
});

test('W6: a factual line rests on quoted words, a description on what the photo shows', () => {
  for (const { id, basis } of lines()) if (basis) assert.ok(basis.says.length > 0 && basis.words.length > 0, id);
  onlyReported(wordProblems(withSignature(HILL, { pages: [] })), /^signature:Heosemys spinosa: rests on no quote$/);
  onlyReported(wordProblems(withSignature(HILL, { words: [] })), /^signature:Heosemys spinosa: has no key words$/);
  const unquoted = turtles.sources.map(source => (source.url === SPURRED_ADW ? { ...source, says: [] } : source));
  reported(wordProblems({ ...turtles, sources: unquoted }), /^signature:Centrochelys sulcata: rests on no quote$/);
  onlyReported(wordProblems(withAnimal(HILL, { photo: { ...turtles.animals[HILL].photo!, shows: [] } })), /^photo:Heosemys spinosa: rests on no quote$/);
  onlyReported(wordProblems(withAnimal(HILL, { photo: null })), /^photo:Heosemys spinosa: no such line$/);
  onlyReported(wordProblems(withCopy({ [copyId.photo(FLOREANA)]: 'A tortoise' })), /^photo:Chelonoidis niger: no such line$/);
  // Each of the two needs its own page for the sign they share.
  const { [SOFTSHELL]: _page, ...pages } = turtles.shared.snorkel_nose.pages;
  const shared = { ...turtles.shared, snorkel_nose: { ...turtles.shared.snorkel_nose, pages } };
  onlyReported(wordProblems({ ...turtles, shared }), /^look-alike:2:(Apalone spinifera|Carettochelys insculpta): no page says snorkel_nose of Apalone spinifera$/);
  onlyReported(wordProblems(withLookAlike(1, PIG_NOSED, { shared: ['webbed_feet'] })), /^look-alike:2:Carettochelys insculpta: /);
});

test('W7: a screen gets a whole line or an error', () => {
  assert.equal(textOf(withCopy({ 'primer.start': 'Round {n}!' }), 'primer.start', { n: 2 }), 'Round 2!');
  assert.equal(textOf(turtles, copyId.signature(HILL)), turtles.copy[copyId.signature(HILL)]);
  // A filled value is not read as a slot or a pattern again.
  assert.equal(textOf(withCopy({ 'review.mystery': 'It was {name}' }), 'review.mystery', { name: '$& {name}' }), 'It was $& {name}');
  assert.throws(() => textOf(turtles, 'no.such.line'), /no\.such\.line/);
  assert.throws(() => textOf(turtles, 'constructor'), /constructor/);
  assert.throws(() => textOf(turtles, 'primer.start'), /primer\.start.*n/);
  assert.throws(() => textOf(turtles, 'primer.start', { round: 2 }), /primer\.start.*n/);
  for (const { id, slots } of lines()) {
    const text = textOf(turtles, id, Object.fromEntries(Object.entries(slots).map(([slot, values]) => [slot, values[0]])));
    assert.doesNotMatch(text, /[{}]/, id);
  }
});
