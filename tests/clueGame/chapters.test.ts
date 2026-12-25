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
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, chapterByKey, type Chapter, type ChapterAnimal, type Facts, type Question, type Round } from '@/clueGame/chapters';
import { checkChapter, lineSources, proofOf } from '@/clueGame/chapterRules';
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
