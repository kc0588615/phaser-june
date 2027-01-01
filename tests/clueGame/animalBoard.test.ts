// Plan 044 round rules on the real content: what a playtest can't see. Written down first, the ways they could break:
//  1. A clear that releases the mystery and every look-alike counts as a find.
//  2. An unmarked tile is released.
//  3. The deck or the board depends on which suspect is the mystery, so it hints at it.
//  4. A dealt deck lacks a record for some suspect, or two suspects answer every clue alike.
//  5. Two look-alikes no full question can tell apart end up in one set.
//  6. A witness note's count disagrees with the suspects' tags, or a note fits only the mystery.
//     (Per-sign witness notes, W1-W8, and the save guard R1-R5: further down, plan 2026-11-24-witness-signs.)
//  7. A finished round changes after more phases (a second heart, a find after an escape).
//  8. Out of moves, a right name saves the round.
//  9. An order answers before it's full, or answers wrongly.
// Plan 2026-11-23-sign-audit §1.4-1.5 (A7-A9), further down: one fit predicate, and how animals leave the board.
// Plan 2026-12-25-cc-turtle-badge, list A (Q1-Q3), at the end: a board whose questions are given, not dealt.
//  Q1. A question for which a suspect has no record is dealt as a no; it must throw.
//  Q2. The questions come in another order, or an answer lands on the wrong animal once the suspects are sorted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMAL_RULES, CLUE_GEMS, animalFitsNote, applyPhase, bestDecks, endOfMove, fullTable, mark, nameIt, newAnimalRound, newTrail, pickSuspectSet,
  questionGroups, roundStillFits, scoreRound, starsFor, stillPossible, tellsApart, tileCells, trailAfter, trailFinished, travelOf,
  witnessNotes, type AnimalRound, type Clue,
} from '@/clueGame/animalBoard';
import { clueFace } from '@/clueGame/clueFaces';
import { boardSeedOf, dealRound, dealerFor, drawQuestions, type Dealer } from '@/clueGame/dealer';
import { PREFIX_CATEGORY, makeBook, poolFor, type Animal, type Book } from '@/clueGame/questionMatch';
import { animalsFromProfiles } from '@/clueGame/questionMatchContent';
import { animalDebugSummary, animalSessionReducer } from '@/clueGame/animalSession';
import { SIGNS, heldSigns, signsOf, witnessSentence, type SignEntry } from '@/clueGame/signs';
import { REGIONS, type ContinentKey } from '@/clueGame/regions';
import { neverAsked } from '@/clueGame/traits';
import { hash32, mulberry32 } from '@/lib/seededRng';
import { CHAPTERS } from '@/clueGame/chapters';
import { profiles, sources } from './contentPool';

const animals = animalsFromProfiles(profiles, sources, () => undefined);
const book = makeBook(animals);
const id = (name: string) => animals.find(animal => animal.name === name)!.id;
const PLACES: Array<ContinentKey | null> = ['africa', 'asia', 'north-america', 'south-america', 'oceania', null];

/** Every set the place's seeds make (once per place: the tests share them). */
const setsByPlace = new Map<ContinentKey | null, number[][]>();
function sets(place: ContinentKey | null): number[][] {
  if (!setsByPlace.has(place)) {
    const pool = poolFor(animals, place);
    setsByPlace.set(place, pool.map(seed => pickSuspectSet(book, pool, seed, ANIMAL_RULES, place)).filter((set): set is number[] => set !== null));
  }
  return setsByPlace.get(place)!;
}

type RoundSetup = { suspects: readonly number[]; mysteryId: number; place: ContinentKey | null };
/** A round that asks the set's first best deck: for tests that need a round, whichever questions it asks. */
const firstDeckRound = (caseBook: Book, setup: RoundSetup): AnimalRound => {
  const [deck] = bestDecks(caseBook, setup.suspects, setup.place, ANIMAL_RULES.clues);
  return newAnimalRound(caseBook, ANIMAL_RULES, { ...setup, questions: deck.map(clue => clue.tag) });
};

const africa = ['Okapi', 'Aardvark', 'Giant Pangolin', 'Black Rhinoceros', 'Hirola'].map(id);
const round = (mystery: string) => firstDeckRound(book, { suspects: africa, mysteryId: id(mystery), place: 'africa' });
const touch = (state: AnimalRound, touched: number[], cascade = false) => applyPhase(book, state, { collected: {}, witness: 0, touched }, cascade);

test('every set has a deck with a full table that tells all five apart, and no inseparable pair', () => {
  for (const place of PLACES) {
    const all = sets(place);
    assert.ok(all.length > 0, `${place}: some set`);
    for (const set of all) {
      assert.equal(set.length, 5);
      const decks = bestDecks(book, set, place, 4);
      assert.ok(decks.length > 0, `${place}: a deck for ${set}`);
      for (const deck of decks) {
        assert.equal(deck.length, 4);
        assert.ok(tellsApart(deck, 5), `${place}: deck tells ${set} apart`);
        for (const clue of deck) for (const suspect of set) assert.ok(book.traits.get(suspect)!.get(clue.tag.split(':')[0]), `${suspect} has a record for ${clue.tag}`);
      }
    }
  }
  // No North America question tells the two sloths apart (since Farms & towns left 54), so they never share a set
  // there. (Saola and Sumatran Orangutan were such a pair until `trees`; the poison frogs until 9 got `young: few`.)
  const pair = ['Pygmy Three-toed Sloth', 'Brown-throated Sloth'].map(id);
  for (const set of sets('north-america')) assert.ok(!pair.every(animal => set.includes(animal)));
});

test('tile cells are at least 3 apart and never in a corner', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const cells = tileCells(7, 7, 5, mulberry32(seed))!;
    assert.equal(cells.length, 5);
    for (const [x, y] of cells) assert.ok(!((x === 0 || x === 6) && (y === 0 || y === 6)));
    for (const a of cells) for (const b of cells) if (a !== b) assert.ok(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) >= 3);
  }
});

test('witness notes fit 2 to 4 suspects, counted from their tags', () => {
  const notes = witnessNotes(book, africa, id('Aardvark'));
  const claws = notes.find(note => note.sign === 'digging_claws');
  assert.equal(claws?.fits, 2); // the Aardvark and the Giant Pangolin
  for (const note of notes) {
    const fits = africa.filter(suspect => animalFitsNote(book.byId.get(suspect)!, { tags: [note.sign] })).length;
    assert.equal(note.fits, fits);
    assert.ok(fits >= 2 && fits <= 4);
  }
});

test('an order answers only when full, and answers the truth', () => {
  let state = round('Aardvark');
  const first = state.orders[0];
  state = applyPhase(book, state, { collected: { [first.gem]: ANIMAL_RULES.orderSize - 1 }, witness: 0, touched: [] }, false);
  assert.equal(state.orders[0].answer, null);
  state = applyPhase(book, state, { collected: { [first.gem]: 1 }, witness: 0, touched: [] }, true);
  const truth = first.row[state.suspects.indexOf(id('Aardvark'))] ? 'yes' : 'no';
  assert.equal(state.orders[0].answer, truth);
  // What's still possible to a player who knows every answer: every suspect whose own answer matches the mystery's.
  // Knowing none (all hidden, nothing scouted), nobody is ruled out yet.
  const knowsAll = () => true;
  assert.deepEqual(stillPossible(book, state, knowsAll), state.suspects.filter((_suspect, i) => first.row[i] === (truth === 'yes')));
  assert.ok(stillPossible(book, state, knowsAll).includes(id('Aardvark')));
  assert.deepEqual(stillPossible(book, state), state.suspects);
});

test('only marked tiles are released; the last look-alike released is a find', () => {
  let state = round('Aardvark');
  state = touch(state, africa); // nothing marked: nothing leaves
  assert.deepEqual(state.released, []);
  for (const name of ['Okapi', 'Black Rhinoceros', 'Hirola', 'Giant Pangolin']) state = mark(state, id(name), true);
  state = touch(state, [id('Okapi'), id('Aardvark')]); // the Aardvark isn't marked
  assert.deepEqual(state.released, [id('Okapi')]);
  state = touch(state, [id('Black Rhinoceros'), id('Hirola'), id('Giant Pangolin')], true);
  assert.equal(state.status, 'playing'); // plan 047: decided once the move (and its steps) settle
  assert.equal(endOfMove(state).status, 'found');
});

test('releasing the mystery loses the round, even in the clear that releases every look-alike, and nothing changes after', () => {
  let state = round('Aardvark');
  for (const suspect of africa) state = mark(state, suspect, true);
  state = touch(state, africa);
  assert.equal(state.status, 'playing'); // plan 047: decided once the move (and its steps) settle
  state = endOfMove(state);
  assert.equal(state.status, 'lost');
  assert.equal(state.lostBy, 'escaped');
  const after = touch(state, africa, true);
  assert.equal(after, state);
  let trail = trailAfter(ANIMAL_RULES, newTrail(ANIMAL_RULES), state);
  assert.equal(trail.hearts, ANIMAL_RULES.hearts - 1);
  trail = trailAfter(ANIMAL_RULES, trail, state);
  trail = trailAfter(ANIMAL_RULES, trail, state);
  assert.ok(trail.over && !trailFinished(ANIMAL_RULES, trail));
});

test('out of moves, a right name finds it with one star', () => {
  let state = { ...round('Aardvark'), movesLeft: 1 };
  state = touch(state, []);
  state = endOfMove(state);
  assert.equal(state.status, 'out-of-moves');
  state = nameIt(state, id('Aardvark'));
  assert.equal(state.status, 'found');
  assert.deepEqual(state.named, { id: id('Aardvark'), correct: true });
  assert.equal(starsFor(state), 1);
});

test('one name any time: right finds (one star, no points for moves left), wrong loses, and a second name changes nothing', () => {
  const right = nameIt(round('Aardvark'), id('Aardvark'));
  assert.equal(right.status, 'found');
  assert.equal(starsFor(right), 1);
  assert.equal(scoreRound(right, 0), ANIMAL_RULES.points.star);
  const wrong = nameIt(round('Aardvark'), id('Okapi'));
  assert.equal(wrong.status, 'lost');
  assert.equal(wrong.lostBy, 'wrong-name');
  assert.equal(nameIt(wrong, id('Aardvark')), wrong);
  assert.equal(nameIt(round('Aardvark'), null).status, 'playing');
});

test('every place has full-table questions for its sets', () => {
  for (const place of PLACES) for (const set of sets(place)) assert.ok(fullTable(book, set, place).length >= 4);
});

// ---- Rules 055-1: the dealer (plan 2026-11-20-clue-data-dealer, Goal 4). Written down first, the ways it could break:
//  10. A birth question with the same split as a covering question is never dealt (only the split's first question stands).
//  11. A 2-region deck is dealt where a 1-region deck also tells all five apart.
//  12. A set that needs 2 regions gets no deck.
//  13. A deck holds two questions with one split.
//  14. Two region questions in a deck share a face, or a set loses its deck because a split's first region collides.
//  15. The deck changes with the order of the ids or with the mystery (now D2).
//  16. A deck is dealt from fewer splits than clues (askable questions counted, not splits).
//  17. fullTable isn't questionGroups' first questions, or a group misses a question of its split or mixes splits.
//  18. A saved continent round resumes after a suspect leaves that continent, or with an id the book lacks (or throws).
//  19. The dealer's cut-off skips a split combination holding the winning deck (its bound too tight; now D1).
// The draw (plan 2026-12-31-cc-question-variety, §1): a set has many best decks, and a round asks one drawn from them. The ways it could break:
//  D1. A best deck isn't listed, one is listed twice, or a listed one ranks lower or isn't valid.
//  D2. The questions depend on the mystery, or on the order of the ids.
//  D3. The questions depend on the browser's language (a sort by its rules), so one seed deals two rounds.
//  D4. A deck comes twice in a row though the set has another, in whatever order `last` names it; or a set with one deck
//      deals none; or `last` of another set changes the draw.
//  D5. Rarely askable questions aren't likelier by their weight; a question the dealer didn't count, or a set without a
//      deck, is dealt or skipped in silence.
//  D6. The board's seed changes its text or sorts the ids (every turtle board and every seeded board would change), or a
//      deal reads the session's rng more than twice a try (a seed's later animals would change).
// Small hand-built books, so these don't move with content edits.

const rank = (latin: string) => ({ latin, plain: null });
const NOTE = { text: 'Seen in a large group.', category: 'behavior', source: { name: 'Test', url: null }, tags: ['size:large'] };

/** A synthetic book of five suspects (ids 1-5): per prefix, each suspect's value(s), tagged `prefix:value`. */
function synth(columns: Record<string, Array<string | string[]>>, continents: ContinentKey[] = ['africa']): { book: Book; set: number[] } {
  const list: Animal[] = [1, 2, 3, 4, 5].map((animalId, i) => {
    const traits = Object.fromEntries(Object.entries(columns).map(([prefix, values]) => [prefix, [values[i]].flat().map(value => `${prefix}:${value}`)]));
    return {
      id: animalId, name: `Synth ${animalId}`, scientificName: `Synthus ${animalId}`, photo: null, continents: [...continents], traits,
      familyTree: { class: rank('C'), order: rank('O'), family: rank('F'), genus: 'G', species: `s${animalId}` },
      notes: [NOTE], signs: [],
      tags: Object.values(traits).flat(),
    };
  });
  return { book: makeBook(list), set: list.map(animal => animal.id) };
}

const tags = (deck: readonly Clue[]) => deck.map(clue => clue.tag);
const regionCount = (deck: readonly Clue[]) => deck.filter(clue => clue.tag.startsWith('region:')).length;
const split = (clue: Clue) => clue.row.map(answer => (answer === clue.row[0] ? 0 : 1)).join('');

// Birth (eggs/live) splits the set exactly as covering (fur/scales) does; size already stands for body.
const shadowedBirth = synth({
  size: ['small', 'large', 'small', 'large', 'large'],
  covering: ['fur', 'fur', 'scales', 'scales', 'scales'],
  birth: ['live', 'live', 'eggs', 'eggs', 'eggs'],
  diet: ['plants', 'meat', 'meat', 'plants', 'meat'],
  social: ['groups', 'groups', 'groups', 'groups', 'alone'],
});
// Three habits questions, each picking out one suspect (1, 2, 3), and two Range questions: {4} and {4, 5}.
const singles = { social: ['alone', 'groups', 'groups', 'groups', 'groups'], diet: ['plants', 'meat', 'plants', 'plants', 'plants'] };
const twoRegions = [['central-africa'], ['central-africa'], ['central-africa'], ['central-africa', 'east-africa', 'west-africa'], ['central-africa', 'west-africa']];
const oneRegionWins = synth({ ...singles, activity: ['day', 'day', 'night', 'day', 'day'], region: twoRegions });
// As above, but activity splits {1, 2}: no deck with one region tells 3 from 5.
const forcedTwo = synth({ ...singles, activity: ['night', 'night', 'day', 'day', 'day'], region: twoRegions });
// Anywhere, forced 2 regions: split {4} is Melanesia (⬆️); split {4, 5} is North Africa (⬆️, sorts first) and West Africa (⬅️).
const collidingFirst = synth({ ...singles, activity: ['night', 'night', 'day', 'day', 'day'],
  region: [['usa-canada'], ['usa-canada'], ['usa-canada'], ['usa-canada', 'melanesia', 'north-africa', 'west-africa'], ['usa-canada', 'north-africa', 'west-africa']] });
// The same without West Africa: the only separating pair shares a face.
const collidingOnly = synth({ ...singles, activity: ['night', 'night', 'day', 'day', 'day'],
  region: [['usa-canada'], ['usa-canada'], ['usa-canada'], ['usa-canada', 'melanesia', 'north-africa'], ['usa-canada', 'north-africa']] });
// Three splits (eight askable questions) that tell all five apart.
const threeSplits = synth({
  covering: ['fur', 'fur', 'scales', 'scales', 'scales'],
  birth: ['live', 'live', 'eggs', 'eggs', 'eggs'],
  diet: ['meat', 'plants', 'meat', 'plants', 'plants'],
  social: ['alone', 'groups', 'groups', 'alone', 'groups'],
});
const SYNTH: Array<{ book: Book; set: number[]; place: ContinentKey | null }> = [
  { ...shadowedBirth, place: 'africa' }, { ...oneRegionWins, place: 'africa' }, { ...forcedTwo, place: 'africa' }, { ...collidingFirst, place: null },
];

test('055-1: a birth question with the same split as covering is dealt when it adds a category', () => {
  const decks = bestDecks(shadowedBirth.book, shadowedBirth.set, 'africa', 4);
  assert.ok(decks.length > 0);
  for (const deck of decks) {
    assert.ok(tellsApart(deck, 5));
    assert.ok(tags(deck).some(tag => tag.startsWith('birth:')), `deck ${tags(deck)}`);
    assert.ok(!tags(deck).some(tag => tag.startsWith('covering:')), `deck ${tags(deck)}`);
  }
  for (const tag of ['birth:eggs', 'birth:live']) assert.ok(decks.some(deck => tags(deck).includes(tag)), `${tag} is in a deck`);
});

test('055-1: a deck with one region beats one with two when both tell all five apart', () => {
  const decks = bestDecks(oneRegionWins.book, oneRegionWins.set, 'africa', 4);
  assert.ok(decks.length > 0);
  for (const deck of decks) assert.equal(regionCount(deck), 1, `deck ${tags(deck)}`);
});

test('055-1: a set that needs two regions still gets a deck', () => {
  const decks = bestDecks(forcedTwo.book, forcedTwo.set, 'africa', 4);
  assert.ok(decks.length > 0);
  for (const deck of decks) assert.equal(regionCount(deck), 2, `deck ${tags(deck)}`);
});

test('055-1: no deck holds two questions with one split', () => {
  const cases = [...SYNTH, ...PLACES.flatMap(place => sets(place).map(set => ({ book, set, place })))];
  for (const { book: caseBook, set, place } of cases) {
    for (const deck of bestDecks(caseBook, set, place, 4)) assert.equal(new Set(deck.map(split)).size, deck.length, `deck ${tags(deck)}`);
  }
});

test('055-1: a split whose first region collides keeps its other regions; colliding faces are never dealt', () => {
  const decks = bestDecks(collidingFirst.book, collidingFirst.set, null, 4);
  assert.ok(decks.length > 0);
  for (const deck of decks) {
    assert.ok(tags(deck).includes('region:melanesia') && tags(deck).includes('region:west-africa'), `deck ${tags(deck)}`);
    assert.equal(new Set(deck.map(clue => clueFace(clue.tag))).size, 4);
  }
  assert.deepEqual(bestDecks(collidingOnly.book, collidingOnly.set, null, 4), []);
});

test('055-1: no deck when the set has fewer splits than clues, however many questions it has', () => {
  assert.ok(bestDecks(threeSplits.book, threeSplits.set, 'africa', 3).length > 0);
  assert.deepEqual(bestDecks(threeSplits.book, threeSplits.set, 'africa', 4), []);
});

/** The made-up sets, two without a deck of four among them, and every set of every place. */
const everySet = () => [...SYNTH, { ...collidingOnly, place: null }, { ...threeSplits, place: 'africa' as const },
  ...PLACES.flatMap(place => sets(place).map(set => ({ book, set, place })))];

test('055-1: fullTable is each split group\'s first question; a group holds every question of its split', () => {
  for (const { book: caseBook, set, place } of everySet()) {
    const groups = questionGroups(caseBook, set, place);
    assert.deepEqual(fullTable(caseBook, set, place), groups.map(group => group[0]));
    for (const group of groups) assert.equal(new Set(group.map(split)).size, 1, `one split in ${tags(group)}`);
    assert.equal(new Set(groups.map(group => split(group[0]))).size, groups.length, 'one group per split');
    // Read off the traits: everyone has a record, not all answer alike, and a region is one of the place's own.
    const askable = [...new Set(set.flatMap(animalId => [...caseBook.traits.get(animalId)!.values()].flatMap(values => [...values])))].filter(tag => {
      const [prefix, value] = tag.split(':');
      if (!PREFIX_CATEGORY[prefix] || neverAsked(tag) || (prefix === 'region' && place && REGIONS[value]?.continent !== place)) return false;
      const answers = set.map(animalId => caseBook.traits.get(animalId)!.get(prefix)?.has(tag));
      return !answers.includes(undefined) && new Set(answers).size === 2;
    });
    assert.deepEqual(groups.flatMap(tags).sort(), askable.sort(), `${place}: every question of ${set}`);
  }
  assert.ok(questionGroups(collidingFirst.book, collidingFirst.set, null).some(group => tags(group).join() === 'region:north-africa,region:west-africa'));
  assert.ok(questionGroups(shadowedBirth.book, shadowedBirth.set, 'africa').some(group => tags(group).join() === 'covering:fur,covering:scales,birth:eggs,birth:live'));
});

/** The dealer's rule by brute force, no cut-off: every deck of one question from each of `count` groups, and all that share the lowest key. */
function bestByBruteForce(caseBook: Book, set: readonly number[], place: ContinentKey | null, count: number): string[][] {
  const sorted = [...set].sort((a, b) => a - b);
  const groups = questionGroups(caseBook, sorted, place);
  const key = (deck: Clue[]) => {
    const regions = regionCount(deck);
    const minor = deck.map(clue => { const yes = clue.row.filter(Boolean).length; return Math.min(yes, sorted.length - yes); });
    const score = (minor.some(n => n >= 2) ? 4 : 0) + (minor.some(n => n === 1) ? 4 : 0)
      + new Set(deck.map(clue => PREFIX_CATEGORY[clue.tag.split(':')[0]])).size;
    return [Math.max(0, regions - 1), -score, regions];
  };
  let lowest: number[] | null = null;
  let best: string[][] = [];
  const visit = (start: number, deck: Clue[]) => {
    if (deck.length < count) for (let g = start; g < groups.length; g++) for (const clue of groups[g]) visit(g + 1, [...deck, clue]);
    else if (tellsApart(deck, sorted.length) && new Set(deck.map(clue => clueFace(clue.tag))).size === count) {
      const mine = key(deck);
      const i = lowest ? mine.findIndex((value, j) => value !== lowest![j]) : 0;
      if (lowest && i >= 0 && mine[i] > lowest[i]) return;
      if (i >= 0) { lowest = mine; best = []; }
      best.push(tags(deck));
    }
  };
  visit(0, []);
  return best;
}

const deckKey = (questions: readonly string[]) => [...questions].sort().join('|');

test('D1: the best decks are those a search of every deck finds', () => {
  for (const { book: caseBook, set, place } of everySet()) {
    const found = bestDecks(caseBook, set, place, 4).map(deck => deckKey(tags(deck)));
    assert.equal(new Set(found).size, found.length, `${place}: a deck of ${set} is listed twice`);
    assert.deepEqual([...found].sort(), bestByBruteForce(caseBook, set, place, 4).map(deckKey).sort(), `${place}: decks for ${set}`);
  }
});

const dealers = new Map<ContinentKey | null, Dealer>();
/** A real place's dealer (once per place: the tests share them). */
function dealerOf(place: ContinentKey | null): Dealer {
  if (!dealers.has(place)) dealers.set(place, dealerFor(book, poolFor(animals, place), place, ANIMAL_RULES));
  return dealers.get(place)!;
}

test('D2: a set and a board seed ask the same questions whatever the order of the ids and whoever is the mystery', () => {
  for (const place of PLACES) {
    const dealer = dealerOf(place);
    assert.deepEqual(dealer.sets, sets(place));
    dealer.sets.slice(0, 5).forEach((set, at) => {
      const drawn = drawQuestions(book, ANIMAL_RULES, dealer, set, 9, []);
      for (const order of [[...set].reverse(), [...set.slice(2), ...set.slice(0, 2)]]) assert.deepEqual(drawQuestions(book, ANIMAL_RULES, dealer, order, 9, []), drawn);
      // An rng that picks this set and then each of its animals in turn.
      const rounds = set.map((mysteryId, i) => {
        const picks = [(at + 0.5) / dealer.sets.length, (i + 0.5) / set.length];
        const dealt = dealRound(book, ANIMAL_RULES, dealer, { seed: 7, roundNo: 2, recent: [], last: [] }, () => picks.shift()!);
        assert.deepEqual([dealt.round.suspects, dealt.round.mysteryId], [set, mysteryId]);
        return dealt;
      });
      for (const { round: dealt, boardSeed } of rounds) {
        assert.equal(boardSeed, rounds[0].boardSeed);
        assert.deepEqual(tags(dealt.orders), tags(rounds[0].round.orders));
      }
      assert.deepEqual(tags(rounds[0].round.orders), drawQuestions(book, ANIMAL_RULES, dealer, set, boardSeedOf(7, 2, set), []));
    });
  }
});

test('D3: the questions don\'t follow the browser\'s language', () => {
  const draws = () => PLACES.map(place => dealerOf(place).sets.map(set => [1, 2, 3].map(boardSeed => drawQuestions(book, ANIMAL_RULES, dealerOf(place), set, boardSeed, []))));
  const usual = draws();
  const { localeCompare } = String.prototype;
  // A language that sorts everything the other way round.
  String.prototype.localeCompare = function (this: string, other: string) { return -localeCompare.call(this, other); };
  try { assert.deepEqual(draws(), usual); } finally { String.prototype.localeCompare = localeCompare; }
  for (const { book: caseBook, set, place } of everySet()) for (const group of questionGroups(caseBook, set, place)) {
    for (const prefix of new Set(tags(group).map(tag => tag.split(':')[0]))) {
      const same = tags(group).filter(tag => tag.startsWith(`${prefix}:`));
      assert.deepEqual(same, [...same].sort(), 'by code units');
    }
  }
});

/** A dealer for one made-up set, each question counted as `count` says (1 unless given). */
const madeUpDealer = ({ book: caseBook, set, place }: (typeof SYNTH)[number], count: Record<string, number> = {}): Dealer =>
  ({ place, sets: [set], askable: new Map(questionGroups(caseBook, set, place).flat().map(({ tag }) => [tag, count[tag] ?? 1])) });
// One deck only: four questions, each the only one of its split.
const oneDeck = synth({
  size: [['large', 'small'], 'large', ['large', 'small'], 'large', 'large'], social: [['alone', 'groups'], 'groups', 'groups', 'groups', 'groups'],
  region: [['central-africa', 'east-africa'], 'central-africa', 'central-africa', 'central-africa', ['central-africa', 'east-africa']],
  habitat: [['forest', 'savanna'], ['forest', 'savanna'], 'forest', 'forest', 'forest'],
});

test('D4: a deck never comes twice in a row when the set has another', () => {
  for (const place of PLACES) for (const set of dealerOf(place).sets) {
    assert.ok(bestDecks(book, set, place, 4).length > 1, `${place}: ${set} has another deck`);
    for (let boardSeed = 1; boardSeed <= 5; boardSeed++) {
      const first = drawQuestions(book, ANIMAL_RULES, dealerOf(place), set, boardSeed, []);
      // The same draw again would give the same deck; told so, in any order, it gives another.
      for (const last of [first, [...first].reverse()]) assert.notEqual(deckKey(drawQuestions(book, ANIMAL_RULES, dealerOf(place), set, boardSeed, last)), deckKey(first));
      const elsewhere = ['size:tiny', 'system:marine', 'social:alone', 'lifespan:short'];
      assert.deepEqual(drawQuestions(book, ANIMAL_RULES, dealerOf(place), set, boardSeed, elsewhere), first, 'another set\'s questions change nothing');
    }
  }
  const alone = { ...oneDeck, place: 'africa' as const };
  const decks = bestDecks(alone.book, alone.set, alone.place, 4);
  assert.deepEqual(decks.map(tags).length, 1);
  assert.deepEqual(drawQuestions(alone.book, ANIMAL_RULES, madeUpDealer(alone), alone.set, 1, tags(decks[0])), tags(decks[0]));
});

test('D5: a deck comes up by its weight, the sum of 1/n² over its questions', () => {
  const [made] = SYNTH;
  const count = { 'birth:eggs': 5, 'birth:live': 1, 'diet:meat': 2, 'diet:plants': 4, 'size:small': 3, 'size:large': 3 };
  const dealer = madeUpDealer(made, count);
  const decks = bestDecks(made.book, made.set, made.place, 4).map(tags);
  assert.ok(decks.length > 1);
  const weights = decks.map(deck => deck.reduce((sum, tag) => sum + 1 / dealer.askable.get(tag)! ** 2, 0));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  assert.ok(Math.max(...weights) > 1.5 * Math.min(...weights), 'the weights differ enough to tell');
  const draws = 20_000;
  const drawn = new Map<string, number>();
  for (let boardSeed = 1; boardSeed <= draws; boardSeed++) {
    const key = deckKey(drawQuestions(made.book, ANIMAL_RULES, dealer, made.set, boardSeed, []));
    drawn.set(key, (drawn.get(key) ?? 0) + 1);
  }
  decks.forEach((deck, i) => {
    const share = (drawn.get(deckKey(deck)) ?? 0) / draws;
    assert.ok(Math.abs(share - weights[i] / total) < 0.015, `${deck}: ${share} of the draws, weight ${weights[i] / total}`);
  });
});

test('D5: a question the dealer never counted throws, and so does a set without a deck', () => {
  const [made] = SYNTH;
  const { askable, ...rest } = madeUpDealer(made);
  const missing = new Map(askable);
  missing.delete('birth:live');
  assert.throws(() => drawQuestions(made.book, ANIMAL_RULES, { ...rest, askable: missing }, made.set, 1, []), /birth:live/);
  const none = { ...collidingOnly, place: null };
  assert.throws(() => drawQuestions(none.book, ANIMAL_RULES, madeUpDealer(none), none.set, 1, []), /deck/);
});

test('D6: a board seed keeps its text and the order of the ids, and a deal reads the rng twice a try', () => {
  assert.equal(boardSeedOf(7, 2, [15, 20, 21, 18, 19]), hash32('044:7:2:15,20,21,18,19'));
  const dealer = dealerOf('africa');
  const reads = (recent: number[]) => {
    const rng = mulberry32(3);
    let count = 0;
    const { round: dealt } = dealRound(book, ANIMAL_RULES, dealer, { seed: 3, roundNo: 1, recent, last: [] }, () => { count++; return rng(); });
    return { count, mysteryId: dealt.mysteryId };
  };
  const first = reads([]);
  assert.equal(first.count, 2);
  const next = reads([first.mysteryId]);
  assert.ok(next.count > 2 && next.count % 2 === 0 && next.mysteryId !== first.mysteryId);
});

// A continent round on five Asian suspects, and the same suspects Anywhere.
const asia = synth({ size: ['small', 'large', 'small', 'large', 'large'], covering: ['fur', 'fur', 'scales', 'scales', 'scales'],
  diet: ['plants', 'meat', 'meat', 'plants', 'meat'], social: ['groups', 'groups', 'groups', 'groups', 'alone'] }, ['asia']);
const asiaAnimals = () => [...asia.book.byId.values()];
const asiaRound = (place: ContinentKey | null) => firstDeckRound(asia.book, { suspects: asia.set, mysteryId: 1, place });

test('055-1: a saved continent round stops fitting once a suspect leaves that continent', () => {
  assert.equal(roundStillFits(asia.book, asiaRound('asia')), true);
  assert.equal(roundStillFits(asia.book, asiaRound(null)), true);
  // Suspect 3 moved to Africa; its rows and the notes still match.
  const moved = makeBook(asiaAnimals().map(animal => (animal.id === 3 ? { ...animal, continents: ['africa' as const] } : animal)));
  assert.equal(roundStillFits(moved, asiaRound(null)), true);
  assert.equal(roundStillFits(moved, asiaRound('asia')), false);
});

test('055-1: a saved round with a suspect the book lacks doesn\'t fit, and doesn\'t throw', () => {
  const without = (gone: number) => makeBook(asiaAnimals().filter(animal => animal.id !== gone));
  for (const gone of [3, 1]) for (const round of [asiaRound('asia'), asiaRound(null)]) {
    assert.equal(roundStillFits(without(gone), round), false, `missing ${gone}`);
    assert.equal(roundStillFits(without(gone), { ...round, orders: [] }), false, `missing ${gone}, no orders`);
  }
});

// ---- Plan 2026-11-23-sign-audit: a narrower sign states its broader one (§1.4), and travel reads raw tags (§1.5).
// Written down first, the ways they could break:
//  A7 animalFitsNote: a narrower holder doesn't fit a broader note; a broader holder fits a narrower note; a note with
//     several tags fits when only one is held; a transitive narrower sign (narrow -> mid -> broad) doesn't fit a broad
//     note; trait tags get a closure, or don't match raw; a suspect with no tags throws.
//  A8 witnessNotes / stillPossible (a small book around one wired edge read from SIGNS): a note tagged with the broader
//     sign doesn't count the narrower holder; stillPossible rules the narrower holder out, or keeps a suspect holding
//     neither; on real content, witnessNotes' fits differ from animalFitsNote.
//  A9 travelOf: a land-only swimmer swims; a swimmer in fresh or salt water walks; fully_aquatic without a system tag
//     walks; a glider or a bat doesn't fly; a burrower doesn't dig; the order changes (fly, then swim, then dig); a
//     sign implied through an edge changes travel. S1/S2 split none of the four travel signs, so no successor tag exists.

const TRAVEL_SIGNS = ['glider', 'fully_aquatic', 'swimmer', 'burrower'];
const openImplies = (entry: SignEntry): string[] => (entry.retired ? [] : (entry.implies ?? []).filter(target => !target.includes(':')));
/** A wired open-tag edge from SIGNS: [narrower, broader]. */
const wired = (): [string, string] => {
  const edge = Object.entries(SIGNS).flatMap(([tag, entry]) => openImplies(entry).map(broader => [tag, broader] as [string, string]))[0];
  assert.ok(edge, 'SIGNS wires at least one open-tag edge');
  return edge;
};
const TABLE: Record<string, SignEntry> = {
  broad: { category: 'body', meaning: 'Broad.', witness: null },
  mid: { category: 'body', meaning: 'Mid.', witness: null, implies: ['broad'] },
  narrow: { category: 'body', meaning: 'Narrow.', witness: null, implies: ['mid'] },
};

test('A7: a narrower sign fits a note of its broader one, never the reverse', () => {
  const [narrower, broader] = wired();
  assert.equal(animalFitsNote({ tags: ['size:large', narrower] }, { tags: [broader] }), true);
  assert.equal(animalFitsNote({ tags: ['size:large', broader] }, { tags: [narrower] }), false);
  assert.equal(animalFitsNote({ tags: ['narrow'] }, { tags: ['broad'] }, TABLE), true); // narrow -> mid -> broad
  assert.equal(animalFitsNote({ tags: ['broad'] }, { tags: ['narrow'] }, TABLE), false);
});

test('A7: a note with several tags fits only a suspect holding every one', () => {
  const [narrower, broader] = wired();
  assert.equal(animalFitsNote({ tags: [narrower, 'size:large'] }, { tags: [broader, 'size:large'] }), true);
  assert.equal(animalFitsNote({ tags: [narrower, 'size:large'] }, { tags: [broader, 'size:huge'] }), false);
  assert.equal(animalFitsNote({ tags: ['size:large'] }, { tags: [broader, 'size:large'] }), false);
});

test('A7: trait tags match as written, with no closure; no tags fit only an untagged note', () => {
  assert.equal(animalFitsNote({ tags: ['trees:yes'] }, { tags: ['trees:yes'] }), true);
  assert.ok((SIGNS.seldom_on_ground.retired ? [] : SIGNS.seldom_on_ground.implies ?? []).includes('trees:yes'));
  assert.equal(animalFitsNote({ tags: ['seldom_on_ground'] }, { tags: ['trees:yes'] }), false);
  assert.equal(animalFitsNote({ tags: [] }, { tags: ['burrower'] }), false);
  assert.equal(animalFitsNote({ tags: [] }, { tags: [] }), true);
  assert.equal(animalFitsNote({ tags: ['burrower'] }, { tags: undefined }), true);
});

test('A8: a broader note counts the narrower holder as a fit, and keeps it possible', () => {
  // A wired edge whose broader sign has a standard sentence, so the dealer can deal it.
  const [narrower, broader] = Object.entries(SIGNS)
    .flatMap(([tag, entry]) => openImplies(entry).map(target => [tag, target] as [string, string]))
    .find(([, target]) => witnessSentence(target) !== null)!;
  const text = witnessSentence(broader)!;
  const note = { text: 'Says the broader thing.', category: 'behavior', source: { name: 'Test', url: null }, tags: [broader] };
  const held: Record<number, string[]> = { 1: [broader], 2: [narrower], 3: [broader], 4: [], 5: [] };
  const fixture = makeBook(asiaAnimals().map(animal => {
    const tags = [...animal.tags, ...held[animal.id]];
    return { ...animal, notes: [note], tags, signs: signsOf(tags) };
  }));
  assert.deepEqual(witnessNotes(fixture, asia.set, 1).filter(witness => witness.sign === broader), [{ sign: broader, text, fits: 3, also: [narrower] }]);
  const state = { ...firstDeckRound(fixture, { suspects: asia.set, mysteryId: 1, place: 'asia' }), notes: [{ sign: broader, text, fits: 3, also: [narrower] }] };
  assert.deepEqual(stillPossible(fixture, state), [1, 2, 3]);
});

test('A8: on real content, every witness note\'s count is the suspects animalFitsNote fits', () => {
  for (const place of PLACES) for (const set of sets(place)) for (const mysteryId of set) {
    for (const note of witnessNotes(book, set, mysteryId)) {
      const fits = set.filter(suspect => animalFitsNote(book.byId.get(suspect)!, { tags: [note.sign] }));
      assert.equal(note.fits, fits.length);
      assert.ok(fits.includes(mysteryId));
    }
  }
});

const traveler = (tags: string[], order = 'Carnivora') => ({
  tags, familyTree: { class: rank('Mammalia'), order: rank(order), family: rank('F'), genus: 'G', species: 's' },
});

test('A9: a swimmer swims only from fresh or salt water; fully_aquatic always swims', () => {
  assert.equal(travelOf(traveler(['swimmer', 'system:terrestrial'])), 'walk');
  assert.equal(travelOf(traveler(['swimmer'])), 'walk');
  assert.equal(travelOf(traveler(['swimmer', 'system:terrestrial', 'system:freshwater'])), 'swim');
  assert.equal(travelOf(traveler(['swimmer', 'system:marine'])), 'swim');
  assert.equal(travelOf(traveler(['fully_aquatic'])), 'swim');
  assert.equal(travelOf(traveler(['system:freshwater'])), 'walk');
});

test('A9: gliders and bats fly, burrowers dig; fly before swim before dig', () => {
  assert.equal(travelOf(traveler(['glider'])), 'fly');
  assert.equal(travelOf(traveler([], 'Chiroptera')), 'fly');
  assert.equal(travelOf(traveler(['burrower'])), 'dig');
  assert.equal(travelOf(traveler(['burrower', 'fully_aquatic', 'glider'])), 'fly');
  assert.equal(travelOf(traveler(['swimmer', 'system:freshwater'], 'Chiroptera')), 'fly');
  assert.equal(travelOf(traveler(['burrower', 'swimmer', 'system:marine'])), 'swim');
  assert.equal(travelOf(traveler(['burrower', 'swimmer', 'system:terrestrial'])), 'dig');
  assert.equal(travelOf(traveler([])), 'walk');
});

test('A9: no wired edge reaches a travel sign, and each travel sign is still active', () => {
  for (const [tag, entry] of Object.entries(SIGNS)) {
    for (const broader of openImplies(entry)) assert.ok(!TRAVEL_SIGNS.includes(broader), `${tag} -> ${broader}`);
  }
  for (const tag of TRAVEL_SIGNS) assert.ok(SIGNS[tag] && !SIGNS[tag].retired, tag);
});

// ---- Plan 2026-11-23-sign-audit S25b (Astra SC1): the five deals the final review found, pinned on real content.
// Ways they could break: a sign's holder loses or never gets its tag (9 climber, 7 town_dweller, 4 and 49
// crevice_hider), a wrong holder keeps it (1 yellow_legs), or witnessNotes counts fits differently from animalFitsNote.
const PINNED: Array<{ place: ContinentKey | null; set: number[]; mystery: number; sign: string; fits: number[] }> = [
  { place: null, set: [5, 6, 8, 9, 13], mystery: 5, sign: 'climber', fits: [5, 6, 9] },
  { place: 'africa', set: [7, 11, 13, 14, 41], mystery: 13, sign: 'town_dweller', fits: [7, 13, 41] },
  { place: null, set: [1, 2, 4, 12, 15], mystery: 15, sign: 'crevice_hider', fits: [4, 15] },
  { place: null, set: [37, 42, 45, 49, 61], mystery: 42, sign: 'crevice_hider', fits: [42, 49] },
  { place: null, set: [1, 2, 17, 18, 20], mystery: 20, sign: 'yellow_legs', fits: [20] },
];

for (const { place, set, mystery, sign, fits } of PINNED) {
  const label = `${place ?? 'world'} ${set} mystery ${mystery} ${sign}`;
  test(`S25b: ${label} fits exactly ${fits}`, () => {
    for (const suspect of set) assert.ok(book.byId.has(suspect) && (place === null || book.byId.get(suspect)!.continents.includes(place)), `${label}: ${suspect}`);
    assert.ok(heldSigns(book.byId.get(mystery)!.tags).has(sign), `${label}: the mystery holds ${sign}`);
    assert.deepEqual(set.filter(suspect => animalFitsNote(book.byId.get(suspect)!, { tags: [sign] })), fits, label);
    const dealt = witnessNotes(book, set, mystery).filter(witness => witness.sign === sign);
    if (fits.length >= 2) assert.deepEqual(dealt.map(witness => witness.fits), [fits.length], label);
    else assert.deepEqual(dealt, [], label);
  });
}

// ---- Plan 2026-11-24-witness-signs: witness gems deal the mystery's signs as standard sentences, and the save guard.
// Written down first, the ways they could break:
//  W1 A sign repeats in a round's dealt witness notes.
//  W2 A note's `text` isn't `witnessSentence(sign)`, or is null.
//  W3 `fits` isn't the count of suspects holding `sign` (heldSigns / animalFitsNote), or isn't between 2 and
//     suspects.length - 1, or the mystery isn't among the fitters.
//  W4 A dealt sign is implied by another dealt sign (`other !== sign && heldSigns([other]).has(sign)`).
//  W5 `also` isn't sorted, or I4 fails: a fitter's `signs` shows neither `sign` nor any `also` chip, or a non-fitter's
//     `signs` shows `sign` or an `also` chip.
//  W6 A held sign of the mystery that fits 2 to n - 1 suspects has a null sentence and isn't in HELD_BACK; or one with a
//     sentence is neither dealt nor implied by a dealt sign (a dealer that deals nothing passes W1-W5).
//  W7 The dealt notes' signs aren't a subsequence of `[...heldSigns(mystery.tags)]`.
//  W8 A fixture mystery holding retired `tree_dweller`, shared by 2+ suspects, gets a note for it, or throws.
//  W9 A dealt sign has no mystery note in `mystery.notes` whose `heldSigns(note.tags)` holds it (so `behind` would be
//     empty), or a `behind` text contains `____`, or `animalDebugSummary(...).witness` disagrees with `round.notes` /
//     `mystery.notes` (or `notes` stops being a count).
//  R1 roundStillFits is true for a saved note that differs only in `sign`.
//  R2 roundStillFits is true for a saved note that differs only in `also`: incl. `also: ['']` against a fresh `[]`, or
//     one delimiter-colliding string (`[`${a}|${b}`]` against `[a, b]`), which a `join('|')` compare lets through.
//  R3 roundStillFits is true, or throws, for a note in `notes` (or `notesLeft`) with `also` missing or not an array.
//  R4 roundStillFits is true, or throws, for a `{ kind: 'note' }` entry in `round.log` that is missing, extra, out of
//     order or malformed (no `note`, or a note without `also`); or is true, or throws, for any `round.log` entry that
//     isn't a plain object with a string `kind` (`null`, `'note'`, `42`, `[]`, `{}`, `{ kind: 123 }`).
//  R5 A valid round stops fitting (the 055-1 cases above, and a round with collected notes and their log entries).

/** Held signs that fit 2 to n - 1 suspects yet are never dealt (each needs a recorded Decision in the plan). */
const HELD_BACK: readonly string[] = [];

test('W1-W7: on real content, witness notes deal the mystery\'s signs as standard sentences', () => {
  let dealtAny = 0;
  for (const place of PLACES) for (const set of sets(place)) for (const mysteryId of set) {
    const label = `${place ?? 'world'} ${set} mystery ${mysteryId}`;
    const notes = witnessNotes(book, set, mysteryId);
    dealtAny += notes.length;
    const dealt = notes.map(note => note.sign);
    assert.equal(new Set(dealt).size, dealt.length, `W1 ${label}: ${dealt}`);
    const holders = (sign: string) => set.filter(suspect => heldSigns(book.byId.get(suspect)!.tags).has(sign));
    for (const note of notes) {
      const at = `${label} ${note.sign}`;
      assert.equal(typeof note.text, 'string', `W2 ${at}`);
      assert.equal(note.text, witnessSentence(note.sign), `W2 ${at}`);
      const fitters = holders(note.sign);
      assert.deepEqual(fitters, set.filter(suspect => animalFitsNote(book.byId.get(suspect)!, { tags: [note.sign] })), `W3 ${at}`);
      assert.equal(note.fits, fitters.length, `W3 ${at}`);
      assert.ok(note.fits >= 2 && note.fits < set.length, `W3 ${at}: fits ${note.fits}`);
      assert.ok(fitters.includes(mysteryId), `W3 ${at}`);
      for (const other of dealt) assert.ok(other === note.sign || !heldSigns([other]).has(note.sign), `W4 ${at} implied by ${other}`);
      assert.deepEqual(note.also, [...note.also].sort(), `W5 ${at}: also sorted`);
      for (const suspect of set) {
        const chips = book.byId.get(suspect)!.signs.map(chip => chip.tag);
        const shows = chips.includes(note.sign) || note.also.some(alt => chips.includes(alt));
        assert.equal(shows, fitters.includes(suspect), `W5 ${at}: suspect ${suspect} shows ${chips}`);
      }
    }
    const held = [...heldSigns(book.byId.get(mysteryId)!.tags)];
    for (const sign of held) {
      const fits = holders(sign).length;
      if (fits < 2 || fits >= set.length) continue;
      if (witnessSentence(sign) === null) assert.ok(HELD_BACK.includes(sign), `W6 ${label}: ${sign} fits ${fits} but has no sentence`);
      else assert.ok(dealt.some(other => heldSigns([other]).has(sign)), `W6 ${label}: ${sign} fits ${fits} but isn't dealt`);
    }
    let from = 0;
    for (const sign of dealt) {
      const at = held.indexOf(sign, from);
      assert.ok(at >= 0, `W7 ${label}: ${dealt} not in the order of ${held}`);
      from = at + 1;
    }
  }
  assert.ok(dealtAny > 0, 'some note is dealt');
});

test('W8: a retired sign shared by several suspects gets no witness note, and nothing throws', () => {
  assert.ok(SIGNS.tree_dweller?.retired, 'tree_dweller is retired');
  const note = { text: 'Sleeps high in the trees.', category: 'behavior', source: { name: 'Test', url: null }, tags: ['tree_dweller'] };
  const held: Record<number, string[]> = { 1: ['tree_dweller'], 2: ['tree_dweller'], 3: ['tree_dweller'], 4: [], 5: [] };
  const fixture = makeBook(asiaAnimals().map(animal => {
    const tags = [...animal.tags, ...held[animal.id]];
    return { ...animal, notes: [note], tags, signs: signsOf(tags) };
  }));
  assert.doesNotThrow(() => witnessNotes(fixture, asia.set, 1));
  assert.deepEqual(witnessNotes(fixture, asia.set, 1), []);
});

/** A real round with 2 notes collected through applyPhase and at least one still to come. */
function collectedRound(): AnimalRound {
  for (const place of PLACES) for (const set of sets(place)) for (const mysteryId of set) {
    if (witnessNotes(book, set, mysteryId).length < 3) continue;
    const fresh = firstDeckRound(book, { suspects: set, mysteryId, place });
    const played = applyPhase(book, fresh, { collected: {}, witness: 2, touched: [] }, false);
    assert.equal(played.notes.length, 2);
    assert.ok(played.notesLeft.length >= 1);
    assert.equal(played.log.filter(entry => entry.kind === 'note').length, 2);
    return played;
  }
  throw new Error('no real round deals 3 or more witness notes');
}
type LooseRound = Omit<AnimalRound, 'notes' | 'notesLeft' | 'log'> & { notes: unknown[]; notesLeft: unknown[]; log: unknown[] };
/** roundStillFits on a round edited past its types, as a corrupt save could be. */
const fitsLoose = (round: LooseRound): boolean => roundStillFits(book, round as AnimalRound);
/** The round with notes[i] replaced by `note`, in `notes` and in its log entry alike (so only the fresh check can fail). */
function withNote(round: AnimalRound, i: number, note: unknown): LooseRound {
  let seen = -1;
  const log = round.log.map(entry => (entry.kind === 'note' && ++seen === i ? { kind: 'note', note } : entry));
  return { ...round, notes: round.notes.map((old, j) => (j === i ? note : old)), log };
}
const noteEntries = (round: AnimalRound) => round.log.filter(entry => entry.kind === 'note');
const otherEntries = (round: AnimalRound) => round.log.filter(entry => entry.kind !== 'note');

test('R5: a valid round with collected notes and their log entries still fits', () => {
  const round = collectedRound();
  assert.equal(roundStillFits(book, round), true);
  assert.equal(roundStillFits(book, firstDeckRound(book, { suspects: round.suspects, mysteryId: round.mysteryId, place: round.place })), true);
});

test('R1-R2: a saved note that differs only in sign, or only in also, doesn\'t fit', () => {
  const round = collectedRound();
  const [first] = round.notes;
  const otherSign = round.notes[1].sign;
  assert.equal(fitsLoose(withNote(round, 0, { ...first, sign: otherSign })), false, 'R1 notes');
  assert.equal(fitsLoose({ ...round, notesLeft: [{ ...round.notesLeft[0], sign: otherSign }, ...round.notesLeft.slice(1)] }), false, 'R1 notesLeft');
  assert.equal(fitsLoose(withNote(round, 0, { ...first, also: [...first.also, 'zz_extra'] })), false, 'R2 notes');
  assert.equal(fitsLoose({ ...round, notesLeft: [{ ...round.notesLeft[0], also: ['zz_extra'] }, ...round.notesLeft.slice(1)] }), false, 'R2 notesLeft');
  if (first.also.length) assert.equal(fitsLoose(withNote(round, 0, { ...first, also: [] })), false, 'R2 notes, also dropped');
  const bare = round.notes.findIndex(note => note.also.length === 0);
  const bareLeft = round.notesLeft.findIndex(note => note.also.length === 0);
  assert.ok(bare >= 0 && bareLeft >= 0, 'a collected note and a note left with no also');
  assert.equal(fitsLoose(withNote(round, bare, { ...round.notes[bare], also: [''] })), false, "R2 notes, also ['']");
  const notesLeft = round.notesLeft.map((note, i) => (i === bareLeft ? { ...note, also: [''] } : note));
  assert.equal(fitsLoose({ ...round, notesLeft }), false, "R2 notesLeft, also ['']");
});

test('R2: a saved also joined into one string doesn\'t fit a fresh also of 2 or more chips', () => {
  for (const place of PLACES) for (const set of sets(place)) for (const mysteryId of set) {
    const notes = witnessNotes(book, set, mysteryId);
    const i = notes.findIndex(note => note.also.length >= 2);
    if (i < 0) continue;
    const fresh = firstDeckRound(book, { suspects: set, mysteryId, place });
    const collected = applyPhase(book, fresh, { collected: {}, witness: notes.length, touched: [] }, false);
    assert.equal(collected.notes.length, notes.length);
    assert.equal(roundStillFits(book, collected), true);
    const joined = { ...notes[i], also: [notes[i].also.join('|')] };
    assert.equal(fitsLoose(withNote(collected, i, joined)), false, 'R2 notes, also joined');
    const notesLeft = fresh.notesLeft.map((note, j) => (j === i ? joined : note));
    assert.equal(fitsLoose({ ...fresh, notesLeft }), false, 'R2 notesLeft, also joined');
    return;
  }
  throw new Error('no real witness note has 2 or more also chips');
});

test('R3: a saved note with also missing or not an array doesn\'t fit, and doesn\'t throw', () => {
  const round = collectedRound();
  const { also: _also, ...bare } = round.notes[0];
  const { also: _left, ...bareLeft } = round.notesLeft[0];
  const cases: Array<[string, LooseRound]> = [
    ['notes, also missing', withNote(round, 0, bare)],
    ['notes, also a string', withNote(round, 0, { ...bare, also: round.notes[0].also.join('|') })],
    ['notes, also null', withNote(round, 0, { ...bare, also: null })],
    ['notes, note null', withNote(round, 0, null)],
    ['notesLeft, also missing', { ...round, notesLeft: [bareLeft, ...round.notesLeft.slice(1)] }],
    ['notesLeft, also a string', { ...round, notesLeft: [{ ...bareLeft, also: 'x' }, ...round.notesLeft.slice(1)] }],
    ['notesLeft, note null', { ...round, notesLeft: [null, ...round.notesLeft.slice(1)] }],
  ];
  for (const [label, loose] of cases) {
    assert.doesNotThrow(() => fitsLoose(loose), label);
    assert.equal(fitsLoose(loose), false, label);
  }
});

test('R4: a note log entry missing, extra, out of order or malformed doesn\'t fit, and doesn\'t throw', () => {
  const round = collectedRound();
  const [a, b] = noteEntries(round);
  const { also: _also, ...bare } = round.notes[0];
  const cases: Array<[string, LooseRound]> = [
    ['missing', { ...round, log: [...otherEntries(round), a] }],
    ['none', { ...round, log: otherEntries(round) }],
    ['extra', { ...round, log: [...round.log, b] }],
    ['out of order', { ...round, log: [...otherEntries(round), b, a] }],
    ['no note', { ...round, log: [...otherEntries(round), { kind: 'note' }, b] }],
    ['note null', { ...round, log: [...otherEntries(round), { kind: 'note', note: null }, b] }],
    ['note without also', { ...round, log: [...otherEntries(round), { kind: 'note', note: bare }, b] }],
    ['log not an array', { ...round, log: null as unknown as unknown[] }],
  ];
  for (const [label, loose] of cases) {
    assert.doesNotThrow(() => fitsLoose(loose), label);
    assert.equal(fitsLoose(loose), false, label);
  }
  const junk: Array<[string, unknown[]]> = [
    ['null first', [null, ...round.log]],
    ['null last', [...round.log, null]],
    ['a string', ['note', ...round.log]],
    ['a number', [42, ...round.log]],
    ['an array', [[], ...round.log]],
    ['no kind', [{}, ...round.log]],
    ['kind not a string', [{ kind: 123 }, ...round.log]],
  ];
  for (const [label, log] of junk) {
    assert.doesNotThrow(() => fitsLoose({ ...round, log }), label);
    assert.equal(fitsLoose({ ...round, log }), false, label);
  }
});

/** The mystery's whole notes holding `sign`: what a witness note stands behind. */
const behindOf = (mysteryId: number, sign: string) =>
  book.byId.get(mysteryId)!.notes.filter(entry => heldSigns(entry.tags).has(sign)).map(entry => entry.text);

test('W9: every dealt sign stands behind a whole mystery note, and the debug summary shows it', () => {
  for (const place of PLACES) for (const set of sets(place)) for (const mysteryId of set) {
    for (const note of witnessNotes(book, set, mysteryId)) {
      const behind = behindOf(mysteryId, note.sign);
      const at = `${place ?? 'world'} ${set} mystery ${mysteryId} ${note.sign}`;
      assert.ok(behind.length > 0, `W9 ${at}: no mystery note holds it`);
      for (const text of behind) assert.ok(!text.includes('____'), `W9 ${at}: "${text}"`);
    }
  }
  const round = collectedRound();
  const session = animalSessionReducer(null, { type: 'load', book, round, boardSeed: 1, trail: newTrail(ANIMAL_RULES) })!;
  const summary = animalDebugSummary(session, 44);
  assert.equal(summary.notes, round.notes.length, 'W9 notes is a count');
  assert.deepEqual(summary.witness, round.notes.map(note => ({ sign: note.sign, text: note.text, also: note.also, behind: behindOf(round.mysteryId, note.sign) })));
  for (const entry of summary.witness) {
    assert.ok(entry.behind.length > 0, `W9 summary ${entry.sign}: behind empty`);
    for (const text of entry.behind) assert.ok(!text.includes('____'), `W9 summary ${entry.sign}: "${text}"`);
  }
});

// ---- Given questions (plan 2026-12-25-cc-turtle-badge, list A) ----

const idOf = (scientificName: string) => animals.find(animal => animal.scientificName === scientificName)!.id;
/** Every chapter's boards, as its data has them: the animals unsorted, each question with the animals it is a yes for. */
const givenBoards = CHAPTERS.flatMap(chapter => chapter.rounds.map(({ animals: suspects, questions }) => ({
  suspects: suspects.map(idOf), questions: questions.map(({ tag }) => tag), yes: questions.map(({ yes }) => yes.map(idOf)),
})));

test('Q1: a given question a suspect has no record for throws', () => {
  const [{ suspects, questions }] = givenBoards;
  const [prefix] = questions[2].split(':');
  for (const blank of suspects) {
    const records = new Map(book.traits.get(blank));
    assert.ok(records.delete(prefix));
    const holed: Book = { ...book, traits: new Map(book.traits).set(blank, records) };
    assert.throws(() => newAnimalRound(holed, ANIMAL_RULES, { suspects, mysteryId: suspects[0], place: null, questions }), new RegExp(questions[2]));
  }
});

test('Q2: given questions keep their order and gems, and each answer stays with its animal', () => {
  assert.ok(givenBoards.some(({ suspects }) => suspects.some((suspect, i) => i > 0 && suspect < suspects[i - 1])), 'some board lists its animals unsorted');
  for (const { suspects, questions, yes } of givenBoards) {
    for (const order of [questions, [...questions].reverse()]) {
      const dealt = newAnimalRound(book, ANIMAL_RULES, { suspects, mysteryId: suspects[0], place: null, questions: order });
      assert.deepEqual(dealt.orders.map(({ tag }) => tag), order);
      assert.deepEqual(dealt.orders.map(({ gem }) => gem), CLUE_GEMS.slice(0, order.length));
      for (const { tag, row } of dealt.orders) {
        assert.deepEqual(dealt.suspects.filter((_, i) => row[i]), [...yes[questions.indexOf(tag)]].sort((a, b) => a - b), tag);
      }
      assert.ok(roundStillFits(book, dealt), 'a saved one still fits');
    }
  }
});
