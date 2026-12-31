// How a round's animals compare (src/clueGame/chapterCompare.ts, answerOf in chapterRules.ts): a wrong yes or no in the
// review looks like any other. Written before the code, the ways it can fail (plans/2026-12-26-cc-review-compare.md, D19):
//  V1  a yes or no that no cited page proves, in a cell or on the card: a `Proof` with no source, or one without a
//      citation; a blank or missing sign read as no.
//  V2  a region where list and record disagree shown as yes or no; one for an animal with no countries on record
//      read as no; one whose Red List page is missing or uncited (8).
//  V3  an asked cell that ignores `pages`, or loses that page; a page that counts though the animal has no record, the
//      record says otherwise, or the page has no citation.
//  V4  asked columns out of order; the mystery not first; cells that don't follow their row.
//  V5  an extra column that was asked, mirrors an asked exclusive trait, repeats an exclusive trait, is constant, has two
//      gaps, or is the fifth; a second habitat or region before another trait's first, or missing when there is room.
//  V6  an asked category before an unasked one; columns or notes that change with the mystery or the pool's row order.
//  V7  nothing qualifies: a crash instead of an empty list.
//  V8  the card lists an unproved trait, drops a proved one, or marks the wrong category.
//  V9  a note that is uncited, too long, a threat, a placeholder, there twice, or holds a key word; two facts though a
//      clue qualifies; none left: a crash.
//  V10 a shown page missing from `shownSources`, listed twice, or without a citation.
//  V11 rows kept from one pool answer for another.
//  V12 is in chapters.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareRound, profileOf, shownSources, type Column, type Comparison, type Profile } from '@/clueGame/chapterCompare';
import { answerOf, type Proof } from '@/clueGame/chapterRules';
import type { Chapter, Round } from '@/clueGame/chapters';
import type { CluePool, PoolClue, PoolFact } from '@/clueGame/pool';
import { CHARGE_CATEGORIES, COLUMN_LABEL, categoryOf, prefixOf } from '@/clueGame/questionMatch';
import { EXCLUSIVE_PREFIXES } from '@/clueGame/traits';
import {
  BIG_HEADED, BLANDINGS, FLOREANA, HILL, PANCAKE, PIG_NOSED, RADIATED, SOFTSHELL, SPURRED, YANGTZE,
  book, bookOf, idOf, swapTag, turtles, uncite, withAnimal, withQuestion, withSpecies,
} from './chapterFixtures';
import { contentPool } from './contentPool';

const TAGS = Object.keys(COLUMN_LABEL);
const TAILED_FROG = 'Ascaphus truei', FLYING_FOX = 'Pteropus livingstonii', SOLENODON = 'Solenodon paradoxus';
const [round1, round2, round3] = turtles.rounds;
const SMALL = round1.questions[1];

const compare = (round: Round, mystery?: string, pool: CluePool = contentPool): Comparison => compareRound(turtles, pool, bookOf(pool), round, mystery);
const profile = (round: Round, animal: string, pool: CluePool = contentPool): Profile => profileOf(turtles, pool, bookOf(pool), round, animal);
const letters = ({ cells }: Pick<Column, 'cells'>): string => cells.map(cell => cell?.is[0] ?? '.').join('').toUpperCase();
const tagsOf = (columns: readonly Column[]): string[] => columns.map(({ tag }) => tag);
const columnsOf = ({ board, more }: Comparison): Column[] => [...board, ...more];
const cellsOf = (compared: Comparison): Proof[] => columnsOf(compared).flatMap(({ cells }) => cells.filter(cell => cell !== null));
const traitsOf = ({ categories }: Profile): string[] => categories.flatMap(({ traits }) => traits.map(({ tag }) => tag));
const withoutCitations = (urls: readonly string[]): CluePool =>
  ({ ...contentPool, citations: Object.fromEntries(Object.entries(contentPool.citations).filter(([url]) => !urls.includes(url))) });
const eachCase = (check: (round: Round, animal: string) => void) => { for (const round of turtles.rounds) for (const animal of round.animals) check(round, animal); };

/** Any five animals as a round of a chapter: their countries as on record, no names to leave out of the notes. */
const landsOf = (id: number): string[] =>
  [...new Set(contentPool.clues.filter(clue => clue.speciesId === id).flatMap(clue => clue.compareTags).filter(tag => tag.startsWith('country:')).map(tag => tag.slice(8).toUpperCase()))];
const everyone: Chapter = {
  ...turtles,
  animals: Object.fromEntries(contentPool.species.map(({ id, scientificName }) => [scientificName, { ...turtles.animals[PANCAKE], lands: landsOf(id) }])),
};
const NAMES = [...contentPool.species].sort((a, b) => `${a.className} ${a.taxonOrder} ${a.family}`.localeCompare(`${b.className} ${b.taxonOrder} ${b.family}`)).map(row => row.scientificName);
const ASKED: readonly string[][] = turtles.rounds.map(round => round.questions.map(({ tag }) => tag));
/** Every fifth board of five neighbours in the family tree, asked what one of the chapter's boards asks. */
const boards: Round[] = NAMES.slice(0, -4).map((_, i) => ({ ...round2, animals: NAMES.slice(i, i + 5), questions: ASKED[i % ASKED.length].map(tag => ({ tag, yes: [] })) }))
  .filter((_, i) => i % 5 === 0);

test('V1: every yes and no has a source, and every source a citation', () => {
  // Also with every third citation gone.
  const pools = [contentPool, withoutCitations(Object.keys(contentPool.citations).filter((_, i) => i % 3 === 0))];
  for (const pool of pools) eachCase((round, animal) => {
    const proofs = [...cellsOf(compare(round, animal, pool)), ...profile(round, animal, pool).categories.flatMap(({ traits }) => traits.map(({ proof }) => proof))];
    assert.ok(proofs.length > 0);
    for (const { sources } of proofs) {
      assert.ok(sources.length > 0);
      for (const { url } of sources) assert.ok(url && pool.citations[url], `${url}`);
    }
  });
});

test('V1: a blank or an uncited row is no record, never a no', () => {
  assert.equal(answerOf(turtles, contentPool, book, SMALL, RADIATED)?.is, 'no');
  for (const pool of [swapTag(RADIATED, 'size:medium', []), uncite(RADIATED, 'size:medium')]) {
    assert.equal(answerOf(turtles, pool, bookOf(pool), SMALL, RADIATED), null);
    assert.equal(letters(compare(round1, undefined, pool).board[1]), 'YN.NN');
  }
  for (const tag of TAGS.filter(other => prefixOf(other) === 'young')) assert.equal(answerOf(turtles, contentPool, book, { tag }, FLOREANA), null, tag);
});

test('V2: a region needs the country list and the record to agree', () => {
  assert.equal(answerOf(turtles, contentPool, book, { tag: 'region:east-asia' }, YANGTZE), null);
  assert.equal(answerOf(turtles, contentPool, book, { tag: 'region:west-asia' }, SPURRED), null);
  assert.equal(answerOf(turtles, contentPool, book, { tag: 'region:west-africa' }, SPURRED)?.is, 'yes');
  assert.equal(answerOf(withAnimal(SPURRED, { lands: ['TCD'] }), contentPool, book, { tag: 'region:west-africa' }, SPURRED), null);
  assert.deepEqual(answerOf(turtles, contentPool, book, { tag: 'region:south-america' }, SPURRED), {
    is: 'no', sources: [{ name: 'IUCN Red List', url: contentPool.species.find(row => row.scientificName === SPURRED)!.redlistUrl }],
  });
});

test('V2: no countries on record, or no cited Red List page, is no record', () => {
  const regions = TAGS.filter(tag => tag.startsWith('region:'));
  assert.equal(regions.length, 22);
  // A country list of its own doesn't stand in for the record.
  const listed: Chapter = { ...everyone, animals: { ...everyone.animals, [FLYING_FOX]: { ...everyone.animals[FLYING_FOX], lands: ['MDG'] } } };
  const unplaced: CluePool = { ...contentPool, clues: contentPool.clues.filter(clue => !clue.compareTags.some(tag => tag.startsWith('country:'))) };
  for (const [animal, pool] of [[FLYING_FOX, unplaced], [SOLENODON, unplaced], [TAILED_FROG, contentPool]] as const) {
    for (const tag of regions) assert.equal(answerOf(listed, pool, bookOf(pool), { tag }, animal), null, `${animal} ${tag}`);
  }
  const page = contentPool.species.find(row => row.scientificName === BLANDINGS)!.redlistUrl!;
  for (const pool of [withSpecies(BLANDINGS, { redlistUrl: null }), withoutCitations([page])]) assert.equal(answerOf(turtles, pool, bookOf(pool), { tag: 'region:usa-canada' }, BLANDINGS), null);
});

test("V3: a question's own page proves an answer the record gives", () => {
  for (const animal of [FLOREANA, YANGTZE]) {
    const page = SMALL.pages![animal];
    const proof = answerOf(turtles, contentPool, book, SMALL, animal);
    assert.deepEqual([proof?.is, proof?.sources.map(({ url }) => url)], ['no', [page]]);
    assert.equal(answerOf(turtles, contentPool, book, { tag: SMALL.tag }, animal), null, 'without the page');
    assert.equal(answerOf(turtles, withoutCitations([page]), book, SMALL, animal), null, 'an uncited page');
    assert.equal(answerOf(turtles, contentPool, book, { ...SMALL, yes: [...SMALL.yes, animal] }, animal), null, 'the record says otherwise');
  }
  const blank = swapTag(FLOREANA, 'size:large', []);
  assert.equal(answerOf(turtles, blank, bookOf(blank), SMALL, FLOREANA), null, 'no record');
  const pages = shownSources([compare(round1)]).map(({ url }) => url);
  for (const page of Object.values(SMALL.pages!)) assert.ok(pages.includes(page));
});

test('V4: the columns as asked, the mystery first, each cell in its row', () => {
  eachCase((round, mystery) => {
    const { animals, board, more } = compare(round, mystery);
    assert.deepEqual(animals, [mystery, ...round.animals.filter(animal => animal !== mystery)]);
    assert.deepEqual(tagsOf(board), round.questions.map(({ tag }) => tag));
    board.forEach(({ cells }, i) => assert.deepEqual(cells.map(cell => cell?.is), animals.map(animal => (round.questions[i].yes.includes(animal) ? 'yes' : 'no'))));
    for (const { tag, cells } of more) assert.deepEqual(cells, animals.map(animal => answerOf(turtles, contentPool, book, { tag }, animal)), tag);
  });
  assert.deepEqual(compare(round3).animals, round3.animals);
});

/** What an extra column may be, and how many there must be, counted apart from the picker. */
function qualifying(chapter: Chapter, { animals, questions }: Round): string[] {
  const asked = questions.map(({ tag }) => tag);
  return TAGS.filter(tag => {
    const states = animals.map(animal => answerOf(chapter, contentPool, book, { tag }, animal)?.is);
    const mirrors = EXCLUSIVE_PREFIXES.has(prefixOf(tag)) && asked.some(other => prefixOf(other) === prefixOf(tag));
    return !asked.includes(tag) && !mirrors && states.includes('yes') && states.includes('no') && states.filter(state => !state).length <= 1;
  });
}

test('V5, V6: the extra columns on any board', () => {
  const lengths = new Set<number>();
  let furthers = 0;
  for (const [chapter, round] of [...turtles.rounds.map(each => [turtles, each] as const), ...boards.map(each => [everyone, each] as const)]) {
    const { more } = compareRound(chapter, contentPool, book, round);
    const tags = tagsOf(more), fit = qualifying(chapter, round), where = `${round.animals.join()}: ${tags.join()}`;
    for (const tag of tags) assert.ok(fit.includes(tag), `${tag} in ${where}`);
    assert.equal(new Set(tags).size, tags.length, where);
    const firsts = new Set(fit.map(prefixOf)).size;
    const several = fit.filter(tag => !EXCLUSIVE_PREFIXES.has(prefixOf(tag)));
    assert.equal(tags.length, Math.min(4, firsts + several.length - new Set(several.map(prefixOf)).size), where);
    const isFirst = tags.map((tag, i) => tags.findIndex(other => prefixOf(other) === prefixOf(tag)) === i);
    assert.equal(isFirst.lastIndexOf(true) + 1, Math.min(4, firsts), `every trait once before any twice: ${where}`);
    // Within each part: unasked categories first, then the evener split.
    const asked = new Set(round.questions.map(({ tag }) => categoryOf(tag)));
    const rank = ({ tag, cells }: Column): number => (asked.has(categoryOf(tag)) ? 10 : 0) - Math.min(...['yes', 'no'].map(is => cells.filter(cell => cell?.is === is).length));
    for (const part of [more.filter((_, i) => isFirst[i]), more.filter((_, i) => !isFirst[i])]) assert.deepEqual(part.map(rank), part.map(rank).sort((a, b) => a - b), where);
    lengths.add(tags.length);
    furthers += isFirst.filter(first => !first).length;
  }
  assert.ok(lengths.has(4) && furthers > 0, 'the boards must reach the second half of the picker');
});

test("V5: this chapter's extra columns", () => {
  // Written out by hand from the records (the plan's D4): an exclusive trait asked in round 1 (size) and 3 (young) stays out.
  assert.deepEqual(turtles.rounds.map(round => compare(round).more.map(column => `${column.tag} ${letters(column)}`)), [
    ['diet:plants NNYNY', 'young:many NYNY.', 'habitat:forest NNYNY', 'region:east-africa YYYNN'],
    ['diet:insects YNNYN', 'habitat:forest NYNNY', 'region:southeast-asia NYNNY', 'system:marine NNYNN'],
    ['diet:mixed YNNYY', 'activity:day .YYNY', 'habitat:forest NYNYN', 'region:east-africa NYNNY'],
  ]);
});

test("V6: the mystery and the order of the pool's rows change nothing", () => {
  const turned: CluePool = { ...contentPool, clues: [...contentPool.clues].reverse(), facts: [...contentPool.facts].reverse() };
  eachCase((round, mystery) => {
    assert.deepEqual(tagsOf(compare(round, mystery).more), tagsOf(compare(round).more));
    assert.deepEqual(columnsOf(compare(round, mystery, turned)).map(letters), columnsOf(compare(round, mystery)).map(letters));
    assert.deepEqual(tagsOf(compare(round, mystery, turned).more), tagsOf(compare(round, mystery).more));
    assert.deepEqual(profile(round, mystery, turned).notes, profile(round, mystery).notes);
  });
});

test('V7: nothing qualifies', () => {
  const bare: CluePool = { ...contentPool, citations: {} };
  const compared = compare(round1, FLOREANA, bare), { categories, notes } = profile(round1, FLOREANA, bare);
  assert.deepEqual(compared.more, []);
  assert.deepEqual(compared.board.map(letters), ['.....', '.....', '.....', '.....']);
  assert.deepEqual([categories.length, categories.flatMap(({ traits }) => traits), notes], [5, [], []]);
  assert.deepEqual(shownSources([compared], profile(round1, FLOREANA, bare)), []);
  // Five that answer alike.
  assert.deepEqual(compare({ ...round1, animals: Array(5).fill(PANCAKE) }).more, []);
});

test('V8: the card has all five categories, each with every proved trait', () => {
  eachCase((round, animal) => {
    const { categories, animal: named } = profile(round, animal);
    assert.equal(named, animal);
    assert.deepEqual(categories.map(({ category }) => category), [...CHARGE_CATEGORIES]);
    const asked = round.questions.map(({ tag }) => categoryOf(tag));
    for (const { category, asked: marked, traits } of categories) {
      assert.equal(marked, asked.includes(category));
      const proved = TAGS.filter(tag => categoryOf(tag) === category && answerOf(turtles, contentPool, book, round.questions.find(question => question.tag === tag) ?? { tag }, animal)?.is === 'yes');
      assert.deepEqual(traits.map(({ tag }) => tag), proved);
    }
  });
  // By hand, from the Pancake Tortoise's file.
  assert.deepEqual(traitsOf(profile(round1, PANCAKE)), [
    'size:small', 'covering:shell', 'diet:mixed', 'activity:day', 'system:terrestrial',
    'habitat:savanna', 'habitat:shrubland', 'habitat:grassland', 'habitat:rocky', 'region:east-africa', 'birth:eggs', 'young:one', 'lifespan:long',
  ]);
  assert.deepEqual(profile(round1, FLOREANA).categories.at(-1)!.traits, []);
  assert.ok(!traitsOf(profile(round1, PANCAKE, uncite(PANCAKE, 'diet:mixed'))).includes('diet:mixed'));
  // A yes that only the question's own page proves is on the card too.
  const pool = uncite(PANCAKE, 'size:small'), page = SMALL.pages![FLOREANA];
  const paged = withQuestion(0, 1, { pages: { [PANCAKE]: page } });
  assert.deepEqual(profileOf(paged, pool, bookOf(pool), paged.rounds[0], PANCAKE).categories[0].traits.find(({ tag }) => tag === 'size:small')?.proof.sources.map(({ url }) => url), [page]);
});

const CITED = { name: 'ADW', url: 'https://animaldiversity.org/accounts/Geochelone_sulcata/' };
type Line = string | { text: string; category?: string; tags?: string[]; source?: PoolFact['source'] };
/** The notes of the Pancake Tortoise in round 1, had its file only these facts and untagged clues. */
function notes(facts: Line[], clues: Line[], chapter: Chapter = turtles): string[] {
  const id = idOf(PANCAKE);
  const rows = (lines: Line[]) => lines.map((line, i) => ({ id: id * 100 + i, speciesId: id, category: 'behavior', tags: [], source: CITED, ...(typeof line === 'string' ? { text: line } : line) }));
  const pool: CluePool = {
    ...contentPool,
    facts: [...contentPool.facts.filter(row => row.speciesId !== id), ...rows(facts).map((row, i) => ({ ...row, sortOrder: i }))],
    clues: [...contentPool.clues.filter(row => row.speciesId !== id), ...rows(clues).map(({ text, tags, category, ...row }, i): PoolClue =>
      ({ ...row, category: category as PoolClue['category'], label: text, compareTags: tags, revealOrder: i, isFiltering: false }))],
  };
  return profileOf(chapter, pool, bookOf(pool), chapter.rounds[0], PANCAKE).notes.map(({ text }) => text);
}

test('V9: one fact and one clue, else two of a kind, in the order of the profile', () => {
  assert.deepEqual(notes(['Fact A.', 'Fact B.'], ['Clue A.', 'Clue B.']), ['Fact A.', 'Clue A.']);
  assert.deepEqual(notes(['Fact A.', 'Fact B.', 'Fact C.'], []), ['Fact A.', 'Fact B.']);
  assert.deepEqual(notes([], ['Clue A.', 'Clue B.', 'Clue C.']), ['Clue A.', 'Clue B.']);
  assert.deepEqual(notes(['Fact A.'], []), ['Fact A.']);
  assert.deepEqual(notes([], []), []);
  assert.deepEqual(notes(['Same.', 'Fact B.'], ['Same.', 'Clue B.']), ['Same.', 'Fact B.']);
});

test('V9: what is never a note', () => {
  const word = turtles.animals[PANCAKE].signature.words[0].toUpperCase();
  const shared = turtles.shared[round1.lookAlikes[PANCAKE].shared[0]].words[0], noted = round1.note!.words[0];
  const bad: Line[] = [
    { text: 'Uncited.', source: null }, { text: 'No page.', source: { name: 'ADW', url: null } }, { text: 'Page without a citation.', source: { name: 'ADW', url: 'https://example.org/' } },
    'x'.repeat(121), 'None.', 'N/A', `About ${word} here.`, `About ${shared} here.`, `About ${noted} here.`,
    { text: 'A threat.', category: 'threat' }, { text: 'Trade is controlled.', category: 'conservation' },
  ];
  for (const line of bad) assert.deepEqual(notes([line, 'Fact B.'], [line, 'Clue B.']), ['Fact B.', 'Clue B.'], JSON.stringify(line));
  assert.deepEqual(notes(['x'.repeat(120)], []), ['x'.repeat(120)]);
  // A clue with a sign is a standard sentence many animals share, and one with a trait or an elevation is generated.
  assert.deepEqual(notes([], [{ text: 'Signed.', tags: ['camouflage'] }, { text: 'Trait.', tags: ['size:small'] }, 'It is found at about 1,000 m above sea level.', 'Clue B.']), ['Clue B.']);
});

test('V9: the committed notes cite their page and repeat no line beside them', () => {
  eachCase((round, animal) => {
    const lines = profile(round, animal).notes, { signature } = turtles.animals[animal];
    assert.ok(lines.length > 0 && lines.length <= 2, animal);
    const words = [...signature.words, ...round.lookAlikes[animal].shared.flatMap(sign => turtles.shared[sign].words), ...(round.note?.words ?? [])];
    for (const { text, source } of lines) {
      assert.ok(contentPool.citations[source.url!] && text.length <= 120, text);
      assert.deepEqual(words.filter(word => text.toLowerCase().includes(word.toLowerCase())), [], text);
    }
  });
});

test('V10: the credits hold every page shown, once', () => {
  eachCase((round, animal) => {
    const compared = compare(round, animal), card = profile(round, animal);
    const urls = shownSources([compared], card).map(({ url }) => url!);
    assert.equal(new Set(urls).size, urls.length);
    for (const url of urls) assert.ok(contentPool.citations[url], url);
    const shown = [...cellsOf(compared), ...card.categories.flatMap(({ traits }) => traits.map(({ proof }) => proof))].flatMap(({ sources }) => sources);
    assert.deepEqual([...urls].sort(), [...new Set([...shown, ...card.notes.map(({ source }) => source)].map(({ url }) => url!))].sort());
  });
  const all = shownSources(turtles.rounds.map(round => compare(round))).map(({ url }) => url);
  assert.equal(new Set(all).size, all.length);
  for (const round of turtles.rounds) for (const { url } of shownSources([compare(round)])) assert.ok(all.includes(url));
});

test('V11: two pools never answer for each other', () => {
  const grown = swapTag(SOFTSHELL, 'diet:insects', ['diet:plants']), grownBook = bookOf(grown);
  const answers = (pool: CluePool, from = book) => [BIG_HEADED, HILL, PIG_NOSED, SOFTSHELL].map(animal => answerOf(turtles, pool, from, { tag: 'diet:insects' }, animal)?.is);
  const before = answers(contentPool);
  assert.equal(before.at(-1), 'yes');
  assert.equal(answers(grown, grownBook).at(-1), 'no');
  assert.deepEqual(answers(contentPool), before);
});
