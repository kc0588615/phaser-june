// How a round's animals compare, for the review after its board: every animal's answer to each question, and the mystery
// in all five categories. Each yes, no and note comes with the cited page that shows it; what no page shows is left empty.
// Pure.
import { answerOf, lookAlikeFacts, oncePerUrl, type Proof } from '@/clueGame/chapterRules';
import type { Chapter, Round } from '@/clueGame/chapters';
import { animalNamed, isPlaceholderText, type CluePool } from '@/clueGame/pool';
import { isHandWrittenClue } from '@/clueGame/profiles';
import { CHARGE_CATEGORIES, COLUMN_LABEL, categoryOf, prefixOf, type Book, type ChargeCategory, type Source } from '@/clueGame/questionMatch';
import { EXCLUSIVE_PREFIXES } from '@/clueGame/traits';

/** A question and each row's answer; null: no record. */
export interface Column { tag: string; cells: ReadonlyArray<Proof | null> }
/** `animals`: the rows, the mystery first, else the chapter's order. `board`: as asked. `more`: 0 to 4. */
export interface Comparison { animals: readonly string[]; board: readonly Column[]; more: readonly Column[] }
/** `asked`: the board asked about this category. */
export interface ProfileCategory { category: ChargeCategory; asked: boolean; traits: ReadonlyArray<{ tag: string; proof: Proof }> }
export interface Note { text: string; source: Source }
/** `categories`: all five, in CHARGE_CATEGORIES order; no traits = no record. `notes`: 0 to 2. */
export interface Profile { animal: string; categories: readonly ProfileCategory[]; notes: readonly Note[] }

const MORE_COLUMNS = 4;
const MOST_GAPS = 1;
const NOTES = 2;
const NOTE_LENGTH = 120;
/** Fact and clue categories that are about danger and trade, not the animal. */
const NOT_NOTES: ReadonlySet<string> = new Set(['threat', 'conservation']);

/** Every tag a column can show, in the order that breaks ties. */
const TAGS = Object.keys(COLUMN_LABEL);
const isExclusive = (tag: string): boolean => EXCLUSIVE_PREFIXES.has(prefixOf(tag));

/**
 * The unasked traits that split the five best: at most one gap, a yes and a no; categories the board didn't ask first,
 * then the most even split. One column per trait, and only if that leaves room a second of a trait that holds several
 * (habitats, regions), because two values of an exclusive trait say one thing twice.
 */
function moreColumns(chapter: Chapter, pool: CluePool, book: Book, { animals, questions }: Round): Column[] {
  const asked = questions.map(({ tag }) => tag);
  const askedCategories = new Set(asked.map(categoryOf));
  const isAnswered = (tag: string): boolean => asked.some(other => other === tag || (isExclusive(tag) && prefixOf(other) === prefixOf(tag)));
  const ranked = TAGS.filter(tag => !isAnswered(tag)).flatMap(tag => {
    const cells = animals.map(animal => answerOf(chapter, pool, book, { tag }, animal));
    const count = (is?: Proof['is']): number => cells.filter(cell => cell?.is === is).length;
    const split = Math.min(count('yes'), count('no'));
    return count() <= MOST_GAPS && split > 0 ? [{ tag, cells, split, late: askedCategories.has(categoryOf(tag)) }] : [];
  }).sort((a, b) => Number(a.late) - Number(b.late) || b.split - a.split);
  const firsts = ranked.filter(({ tag }, i) => ranked.findIndex(other => prefixOf(other.tag) === prefixOf(tag)) === i);
  const further = ranked.filter(column => !firsts.includes(column) && !isExclusive(column.tag));
  return [...firsts, ...further].slice(0, MORE_COLUMNS).map(({ tag, cells }) => ({ tag, cells }));
}

/** The board's questions and up to four more, answered for its five animals. The columns don't depend on the mystery. */
export function compareRound(chapter: Chapter, pool: CluePool, book: Book, round: Round, mystery?: string): Comparison {
  const { questions } = round;
  const animals = mystery ? [mystery, ...round.animals.filter(animal => animal !== mystery)] : round.animals;
  return {
    animals,
    board: questions.map(question => ({ tag: question.tag, cells: animals.map(animal => answerOf(chapter, pool, book, question, animal)) })),
    more: moreColumns(chapter, pool, book, { ...round, animals }),
  };
}

/** The words the review's other lines about this animal rest on; a note that holds one would say it again. */
function wordsBeside(chapter: Chapter, round: Round, animal: string): string[] {
  const { signature } = chapter.animals[animal];
  const claimed = signature.claims.flatMap(({ yes = [] }) => yes.flatMap(sign => chapter.shared[sign]?.words ?? []));
  return [...signature.words, ...claimed, ...lookAlikeFacts(chapter, round, animal).words, ...(round.note?.words ?? [])].map(word => word.toLowerCase());
}

/** The first fact and the first hand-written clue that say something new, in the profile's order (by id); two of one kind where the other has none. */
function notesOf(chapter: Chapter, pool: CluePool, round: Round, animal: string): Note[] {
  const id = animalNamed(pool, animal)?.id;
  const taken = wordsBeside(chapter, round, animal);
  const fitting = (rows: ReadonlyArray<{ id?: number; category: string; text: string; source?: Source | null }>): Note[] =>
    [...rows].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)).flatMap(({ category, text, source }) => {
      const isCited = source?.url && pool.citations[source.url];
      const says = text.toLowerCase();
      return isCited && !NOT_NOTES.has(category) && text.length <= NOTE_LENGTH && !isPlaceholderText(text) && !taken.some(word => says.includes(word)) ? [{ text, source }] : [];
    });
  const facts = fitting(pool.facts.filter(fact => fact.speciesId === id));
  // A clue with tags is mostly a standard sentence many animals share.
  const clues = fitting(pool.clues.filter(clue => clue.speciesId === id && !clue.compareTags.length).map(clue => ({ ...clue, text: clue.label }))
    .filter(clue => isHandWrittenClue({ ...clue, tags: [] })));
  const lines = [...facts.slice(0, 1), ...clues.slice(0, 1), ...facts.slice(1), ...clues.slice(1)];
  return lines.filter(({ text }, i) => lines.findIndex(other => other.text === text) === i).slice(0, NOTES);
}

/** One animal of the round in all five categories: every trait it provably has, and up to two notes. */
export function profileOf(chapter: Chapter, pool: CluePool, book: Book, round: Round, animal: string): Profile {
  return {
    animal,
    categories: CHARGE_CATEGORIES.map(category => ({
      category,
      asked: round.questions.some(({ tag }) => categoryOf(tag) === category),
      traits: TAGS.filter(tag => categoryOf(tag) === category).flatMap(tag => {
        const proof = answerOf(chapter, pool, book, round.questions.find(question => question.tag === tag) ?? { tag }, animal);
        return proof?.is === 'yes' ? [{ tag, proof }] : [];
      }),
    })),
    notes: notesOf(chapter, pool, round, animal),
  };
}

/** Every page these rest on, each once. */
export function shownSources(compared: readonly Comparison[], profile?: Profile): Source[] {
  const cells = compared.flatMap(({ board, more }) => [...board, ...more].flatMap(column => column.cells));
  const traits = profile?.categories.flatMap(category => category.traits.map(({ proof }) => proof)) ?? [];
  return oncePerUrl([...[...cells, ...traits].flatMap(proof => proof?.sources ?? []), ...(profile?.notes.map(({ source }) => source) ?? [])]);
}
