// What the chapter tests share: the turtles by name, and the chapter or the content with one thing changed.
import { CHAPTERS, type Chapter, type ChapterAnimal, type Question, type Round } from '@/clueGame/chapters';
import type { CluePool, PoolClue, PoolSpecies } from '@/clueGame/pool';
import { makeBook, type Book } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { contentPool } from './contentPool';

export const turtles = CHAPTERS[0];
export const PANCAKE = 'Malacochersus tornieri';
export const SPURRED = 'Centrochelys sulcata';
export const RADIATED = 'Astrochelys radiata';
export const FLOREANA = 'Chelonoidis niger';
export const PINTA = 'Chelonoidis abingdonii';
export const BLANDINGS = 'Emydoidea blandingii';
export const SOFTSHELL = 'Apalone spinifera';
export const HILL = 'Heosemys spinosa';
export const BIG_HEADED = 'Platysternon megacephalum';
export const PIG_NOSED = 'Carettochelys insculpta';
export const YANGTZE = 'Rafetus swinhoei';
export const AARDVARK = 'Orycteropus afer';

const books = new WeakMap<CluePool, Book>();
/** The pool's book, made once for each pool. */
export function bookOf(pool: CluePool): Book {
  const made = books.get(pool) ?? makeBook(animalsFromPool(pool));
  books.set(pool, made);
  return made;
}
export const book = bookOf(contentPool);

export const withRound = (index: number, change: Partial<Round>): Chapter =>
  ({ ...turtles, rounds: turtles.rounds.map((round, i) => (i === index ? { ...round, ...change } : round)) });
export const withQuestion = (round: number, index: number, change: Partial<Question>): Chapter =>
  withRound(round, { questions: turtles.rounds[round].questions.map((question, i) => (i === index ? { ...question, ...change } : question)) });
export const withAnimal = (name: string, change: Partial<ChapterAnimal>): Chapter =>
  ({ ...turtles, animals: { ...turtles.animals, [name]: { ...turtles.animals[name], ...change } } });

export const idOf = (name: string) => contentPool.species.find(row => row.scientificName === name)!.id;
/** The pool with one animal's rows changed. */
export const withClues = (name: string, change: (row: PoolClue) => PoolClue): CluePool =>
  ({ ...contentPool, clues: contentPool.clues.map(row => (row.speciesId === idOf(name) ? change(row) : row)) });
export const swapTag = (name: string, from: string, to: string[]) => withClues(name, row => ({ ...row, compareTags: row.compareTags.flatMap(tag => (tag === from ? to : [tag])) }));
export const uncite = (name: string, tag: string) => withClues(name, row => (row.compareTags.includes(tag) ? { ...row, source: null } : row));
export const withSpecies = (name: string, change: Partial<PoolSpecies>): CluePool =>
  ({ ...contentPool, species: contentPool.species.map(row => (row.scientificName === name ? { ...row, ...change } : row)) });
