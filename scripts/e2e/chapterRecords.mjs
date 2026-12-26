// What a chapter's round review must show, read straight from the raw records: the rows GET /api/clue-game/pool/ sends, the
// chapter's hand-written data and the region map. The E2E holds the screen to it.
// It deliberately shares no code with the app's own rule for the grid, the card and the notes, and was written from the plan
// without looking at that rule: a mistake there must not repeat itself here. Don't replace anything below with an import of it.
// Pure, no imports: the caller passes the `src/` modules it bundled (labels, regions, tag vocabulary).

const MAX_MORE = 4;
const MAX_GAPS = 1;
const MAX_NOTES = 2;
const NOTE_MAX_CHARS = 120;
/** Not trivia: what threatens the animal and its Red List lines. */
const NOTE_CATEGORIES_OUT = ['threat', 'conservation'];
const REGION = 'region:';
const COUNTRY = 'country:';

const once = list => [...new Set(list)];
const count = (cells, answer) => cells.filter(cell => cell?.is === answer).length;

/** Reads one animal's answers. `cell`: from the records alone, null = no record. `askedCell`: by the question's hand-written `yes`. */
function answerReader({ chapter, pool, regions, traits }) {
  const speciesOf = animal => pool.species.find(({ scientificName }) => scientificName === animal);
  const isCited = url => Boolean(url) && Object.hasOwn(pool.citations, url);
  const rowsOf = animal => {
    const { id } = speciesOf(animal);
    return pool.clues.filter(clue => clue.speciesId === id)
      .map(clue => ({ tags: clue.compareTags.map(traits.normalizeTag), url: clue.source?.url }));
  };

  /** The Red List page is where both an animal's countries and the chapter's `lands` come from; the country rows cite only a map. */
  const redListPages = animal => [speciesOf(animal).redlistUrl].filter(isCited);

  /** The cited pages that show this answer: rows holding the tag for a yes, rows holding another value of its trait for a no. */
  const pagesShowing = (tag, is, animal) => {
    if (tag.startsWith(REGION)) return redListPages(animal);
    const trait = tag.slice(0, tag.indexOf(':') + 1);
    const shows = is === 'yes' ? held => held === tag : held => held !== tag && held.startsWith(trait);
    return once(rowsOf(animal).filter(({ tags, url }) => isCited(url) && tags.some(shows)).map(({ url }) => url));
  };

  /** The country tags leave countries out, so a region counts only where the hand-copied list says the same. */
  const regionAnswer = (tag, animal) => {
    const region = tag.slice(REGION.length);
    const recorded = rowsOf(animal).flatMap(({ tags }) => tags).filter(held => held.startsWith(COUNTRY)).map(held => held.slice(COUNTRY.length));
    const lands = chapter.animals[animal]?.lands;
    if (recorded.length === 0 || !lands) return null;
    const [byRecord, byHand] = [recorded, lands].map(codes => codes.some(code => regions.regionOfCountry(code) === region));
    if (byRecord !== byHand) return null;
    return byRecord ? 'yes' : 'no';
  };

  /** Any row with the tag rules a no out, cited or not. Whether a page shows the answer is `cell`'s to check. */
  const traitAnswer = (tag, animal) => (rowsOf(animal).some(({ tags }) => tags.includes(tag)) ? 'yes' : 'no');

  const cell = (tag, animal) => {
    const is = tag.startsWith(REGION) ? regionAnswer(tag, animal) : traitAnswer(tag, animal);
    const pages = is ? pagesShowing(tag, is, animal) : [];
    return pages.length > 0 ? { is, pages } : null;
  };

  const askedCell = (question, animal) => {
    const is = question.yes.includes(animal) ? 'yes' : 'no';
    const pages = pagesShowing(question.tag, is, animal);
    const named = question.pages?.[animal];
    return { is, pages: pages.length === 0 && named ? [named] : pages };
  };

  return { cell, askedCell };
}

/** The columns nobody asked, best first, at most four. They depend on the board, never on the mystery or the row order. */
function moreColumns({ round, animals, cell, questionMatch, traits }) {
  const { COLUMN_LABEL, categoryOf, prefixOf } = questionMatch;
  const isExclusive = tag => traits.EXCLUSIVE_PREFIXES.has(prefixOf(tag));
  const askedTags = round.questions.map(({ tag }) => tag);
  const askedCategories = new Set(askedTags.map(categoryOf));
  // Another value of an exclusive trait would only mirror the question asked.
  const isAsked = tag => askedTags.includes(tag) || (isExclusive(tag) && askedTags.some(asked => prefixOf(asked) === prefixOf(tag)));

  const columns = Object.keys(COLUMN_LABEL).filter(tag => !isAsked(tag))
    .map(tag => ({ tag, cells: animals.map(animal => cell(tag, animal)) }))
    .map(column => ({ ...column, yes: count(column.cells, 'yes'), no: count(column.cells, 'no') }))
    .filter(({ cells, yes, no }) => yes > 0 && no > 0 && cells.length - yes - no <= MAX_GAPS)
    // Array sort is stable, so ties stay in COLUMN_LABEL's order.
    .sort((a, b) => askedCategories.has(categoryOf(a.tag)) - askedCategories.has(categoryOf(b.tag)) || Math.min(b.yes, b.no) - Math.min(a.yes, a.no));

  const isFirstOfTrait = ({ tag }, i) => columns.findIndex(other => prefixOf(other.tag) === prefixOf(tag)) === i;
  const firsts = columns.filter(isFirstOfTrait);
  const further = columns.filter(column => !firsts.includes(column) && !isExclusive(column.tag));
  return [...firsts, ...further].slice(0, MAX_MORE).map(({ tag, cells }) => ({ tag, cells }));
}

/** Every category, with the traits proved of the animal. */
function cardCategories({ round, animal, cell, askedCell, questionMatch }) {
  const { CHARGE_CATEGORIES, COLUMN_LABEL, categoryOf } = questionMatch;
  const answer = tag => {
    const question = round.questions.find(asked => asked.tag === tag);
    return question ? askedCell(question, animal) : cell(tag, animal);
  };
  const held = Object.keys(COLUMN_LABEL).map(tag => ({ tag, answer: answer(tag) })).filter(trait => trait.answer?.is === 'yes');
  return CHARGE_CATEGORIES.map(category => ({
    category,
    asked: round.questions.some(({ tag }) => categoryOf(tag) === category),
    traits: held.filter(({ tag }) => categoryOf(tag) === category).map(({ tag, answer: { pages } }) => ({ tag, pages })),
  }));
}

/** The key words of the lines the review already shows about this animal: a note with one of them would say it twice. */
function wordsTold({ chapter, round, animal }) {
  const signature = chapter.animals[animal]?.signature;
  const claimed = signature?.claims.flatMap(({ yes = [] }) => yes) ?? [];
  const alike = round.lookAlikes[animal]?.shared ?? [];
  return [
    ...(signature?.words ?? []),
    ...[...claimed, ...alike].flatMap(sign => chapter.shared[sign]?.words ?? []),
    ...(round.note?.words ?? []),
  ].map(word => word.toLowerCase());
}

/** The first fact and the first clue that qualify, then the rest in order: each text once, two at most. */
function cardNotes({ chapter, pool, round, animal, isPlaceholderText, isHandWrittenClue }) {
  const { id: speciesId } = pool.species.find(({ scientificName }) => scientificName === animal);
  const told = wordsTold({ chapter, round, animal });
  const qualifies = ({ category, text, page }) => !NOTE_CATEGORIES_OUT.includes(category)
    && Boolean(page) && Object.hasOwn(pool.citations, page)
    && text.length <= NOTE_MAX_CHARS && !isPlaceholderText(text)
    && !told.some(word => text.toLowerCase().includes(word));
  // Ids follow the profile's order; the pool itself is sorted by category.
  const notesFrom = (rows, textOf) => rows.filter(row => row.speciesId === speciesId).sort((a, b) => a.id - b.id)
    .map(row => ({ category: row.category, text: textOf(row), page: row.source?.url })).filter(qualifies);

  const facts = notesFrom(pool.facts, fact => fact.text);
  const untagged = pool.clues.filter(({ category, label, compareTags }) => compareTags.length === 0 && isHandWrittenClue({ category, text: label, tags: compareTags }));
  const clues = notesFrom(untagged, clue => clue.label);

  const [firstFact, ...otherFacts] = facts, [firstClue, ...otherClues] = clues;
  const inTurn = [firstFact, firstClue, ...otherFacts, ...otherClues].filter(Boolean);
  // A repeated text goes before the two are picked, so the next line takes its place.
  return inTurn.filter(({ text }, i) => inTurn.findIndex(other => other.text === text) === i).slice(0, MAX_NOTES).map(({ text, page }) => ({ text, page }));
}

/** Every page the grid and the card rest on, each once. */
function pagesBehind(columns, profile) {
  return once([
    ...columns.flatMap(({ cells }) => cells.flatMap(cell => cell?.pages ?? [])),
    ...(profile?.categories ?? []).flatMap(({ traits }) => traits.flatMap(({ pages }) => pages)),
    ...(profile?.notes ?? []).map(({ page }) => page),
  ]);
}

/** `mystery`: the round's answer, whose row comes first and who gets the card; null: the grid alone, in the chapter's order. */
export function reviewRecords({ chapter, pool, round, mystery = null, src: { questionMatch, regions, traits, pool: poolModule, profiles } }) {
  const animals = mystery ? [mystery, ...round.animals.filter(animal => animal !== mystery)] : [...round.animals];
  const { cell, askedCell } = answerReader({ chapter, pool, regions, traits });

  const board = round.questions.map(question => ({ tag: question.tag, cells: animals.map(animal => askedCell(question, animal)) }));
  const more = moreColumns({ round, animals, cell, questionMatch, traits });
  const profile = mystery && {
    categories: cardCategories({ round, animal: mystery, cell, askedCell, questionMatch }),
    notes: cardNotes({ chapter, pool, round, animal: mystery, isPlaceholderText: poolModule.isPlaceholderText, isHandWrittenClue: profiles.isHandWrittenClue }),
  };
  return { animals, board, more, profile, pages: pagesBehind([...board, ...more], profile) };
}
