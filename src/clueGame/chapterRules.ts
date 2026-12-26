// What a chapter (chapters.ts) needs to be true before it opens. `proofOf` is the one answer to "is this true of that
// animal, and who says so": the check and the Sources lists both read it. Pure.
import { ANIMAL_RULES, tellsApart } from '@/clueGame/animalBoard';
import type { Chapter, ChapterAnimal, Claim, Facts, Question, Round } from '@/clueGame/chapters';
import { clueFace } from '@/clueGame/clueFaces';
import { tagOutcome } from '@/clueGame/deduction';
import { animalNamed, type CluePool, type SpeciesPhoto } from '@/clueGame/pool';
import { COLUMN_LABEL, PREFIX_CATEGORY, type Book, type Source } from '@/clueGame/questionMatch';
import { regionOfCountry } from '@/clueGame/regions';
import { SIGNS, heldSigns, isKnownSign, signProblems } from '@/clueGame/signs';
import { clueTags, neverAsked, prefixOf } from '@/clueGame/traits';

/** `sources`: the cited pages that show it, each once. */
export interface Proof { is: 'yes' | 'no'; sources: Source[] }

const isTrait = (tag: string): boolean => tag.includes(':');
const NO_RECORD: ReadonlySet<string> = new Set();
/** Whether holding one sign rules the other out. No record is passed, so only the two signs' own rules count. */
const signsClash = (held: string, sign: string): boolean => signProblems([{ tags: [held] }, { tags: [sign] }], NO_RECORD).length > 0;
const oncePerUrl = (sources: readonly Source[]): Source[] => sources.filter((source, i) => sources.findIndex(other => other.url === source.url) === i);

/** An animal's rows, cited or not: each one's traits and signs, with the broader signs those imply. */
function rowsOf(pool: CluePool, animal: string): Array<{ tags: string[]; source: Source | null }> {
  const id = animalNamed(pool, animal)?.id;
  return pool.clues.filter(clue => clue.speciesId === id).map(clue => {
    const own = clueTags(clue).filter(tag => isTrait(tag) || isKnownSign(tag));
    return { tags: [...new Set([...own, ...heldSigns(own)])], source: clue.source ?? null };
  });
}

/**
 * Whether cited rows prove that the animal holds the tag, or that it doesn't; null when they prove neither. A missing
 * sign alone proves nothing. A no takes a record that rules the tag out (another value of an exclusive or complete
 * trait, a sign that denies it), and no row, cited or not, may hold the tag. A region is no tag of a row: a chapter's
 * country lists decide those (`lands`).
 */
export function proofOf(pool: CluePool, animal: string, tag: string): Proof | null {
  // An old row may still hold a retired sign, which has no meaning left to prove.
  if (!isTrait(tag) && (!isKnownSign(tag) || SIGNS[tag].retired)) return null;
  const rows = rowsOf(pool, animal);
  const held = new Set(rows.flatMap(row => row.tags));
  const proof = (is: Proof['is'], shows: (other: string) => boolean): Proof | null => {
    const sources = oncePerUrl(rows.flatMap(({ tags, source }) => (source?.url && pool.citations[source.url] && tags.some(shows) ? [source] : [])));
    return sources.length ? { is, sources } : null;
  };
  if (held.has(tag)) return proof('yes', other => other === tag);
  if (isTrait(tag)) return tagOutcome(tag, held) === 'unknown' ? null : proof('no', other => prefixOf(other) === prefixOf(tag));
  return proof('no', other => !isTrait(other) && !SIGNS[other].retired && signsClash(other, tag));
}

/** The listed pages, then the cited pages behind every claim, each page once. */
export function lineSources(chapter: Chapter, pool: CluePool, claims: readonly Claim[], pages: readonly string[]): Source[] {
  // A page's name is never shown: a chapter opens only when all its pages have a citation.
  const listed = pages.map(url => ({ name: chapter.sources.find(source => source.url === url)?.source ?? url, url }));
  const proofs = claims.flatMap(({ of, yes = [], no = [] }) => of.flatMap(animal => [...yes, ...no].flatMap(tag => proofOf(pool, animal, tag)?.sources ?? [])));
  return oncePerUrl([...listed, ...proofs]);
}

/** What a round says of an animal and its look-alike: both hold the signs they share, each on its own page. */
export function lookAlikeFacts({ shared: signs }: Chapter, { lookAlikes }: Round, animal: string): Facts {
  const { like, shared } = lookAlikes[animal];
  const both = [animal, like];
  return {
    claims: [{ of: both, yes: shared }],
    pages: [...new Set(shared.flatMap(sign => both.flatMap(one => signs[sign]?.pages[one] ?? [])))],
    words: shared.flatMap(sign => signs[sign]?.words ?? []),
  };
}

/** What a round's review says besides the signatures: each look-alike, and the note. */
export const reviewFacts = (chapter: Chapter, round: Round): Facts[] =>
  [...Object.keys(round.lookAlikes).map(animal => lookAlikeFacts(chapter, round, animal)), ...(round.note ? [round.note] : [])];

/** Every animal a round shows before and after its board: the board's, and the twin beside it. */
export const metIn = ({ animals, twins }: Round): string[] => [...animals, ...(twins?.slice(1) ?? [])];

// ---- The check ----

type Answer = 'yes' | 'no';
const answer = (is: boolean): Answer => (is ? 'yes' : 'no');
const areDistinct = (items: readonly string[], count: number): boolean => items.length === count && new Set(items).size === count;

function claimProblems(pool: CluePool, { of, yes = [], no = [] }: Claim): string[] {
  const wanted = [...yes.map(tag => ({ tag, is: 'yes' })), ...no.map(tag => ({ tag, is: 'no' }))];
  return of.flatMap(animal => wanted.flatMap(({ tag, is }) => {
    const proved = proofOf(pool, animal, tag)?.is;
    return proved === is ? [] : [`${animal} ${tag} should be ${is}, but cited records say ${proved ?? 'nothing'}`];
  }));
}

/** Every page a line or an answer names must be among the chapter's `sources`, which sourceProblems checks. */
const unlisted = (chapter: Chapter, pages: readonly string[]): string[] =>
  pages.filter(url => !chapter.sources.some(source => source.url === url)).map(url => `${url} isn't in the chapter's sources`);

const factProblems = (chapter: Chapter, pool: CluePool, { claims, pages }: Facts): string[] => [
  ...(claims.length || pages.length ? [] : ['rests on nothing']),
  ...claims.flatMap(claim => claimProblems(pool, claim)),
  ...unlisted(chapter, pages),
];

function sourceProblems(chapter: Chapter, pool: CluePool): string[] {
  return chapter.sources.flatMap(({ url, says }) => [
    ...(says.length && says.every(quote => quote.trim()) ? [] : [`${url} has no quote`]),
    ...(pool.citations[url] ? [] : [`no citation for ${url}`]),
  ]);
}

function photoProblems(animal: string, described: ChapterAnimal['photo'], photo: SpeciesPhoto | null): string[] {
  if (!described) return photo ? [`${animal} has a photo the chapter doesn't describe`] : [];
  if (!photo) return [`${animal} has no photo, but the chapter describes one`];
  // The licence asks for all three. poolFromRows puts the file's own address where a row has no page.
  const needed = { credit: photo.credit, license: photo.license, page: photo.page === photo.url ? '' : photo.page };
  return [
    ...(photo.page === described.page ? [] : [`the photo of ${animal} isn't the one described`]),
    ...Object.entries(needed).filter(([, value]) => !value.trim()).map(([part]) => `the photo of ${animal} has no ${part}`),
  ];
}

/** The animals shown together with this one: on its boards, as a twin beside them, or on its match screen. */
function besides(chapter: Chapter, animal: string): string[] {
  const groups = [...chapter.rounds.map(round => [...round.animals, ...(round.twins ?? [])]), ...chapter.match];
  return [...new Set(groups.filter(group => group.includes(animal)).flat())].filter(other => other !== animal);
}

function animalProblems(chapter: Chapter, pool: CluePool, animal: string): string[] {
  const species = animalNamed(pool, animal);
  if (!species) return [`${animal} isn't in the pool`];
  const { signature, own, lands, photo } = chapter.animals[animal];
  return [
    ...(signature.claims.some(claim => claim.of.includes(animal)) ? [] : [`signature of ${animal}: says nothing about it`]),
    ...factProblems(chapter, pool, signature).map(problem => `signature of ${animal}: ${problem}`),
    ...[
      ...claimProblems(pool, { of: [animal], yes: [own] }),
      ...besides(chapter, animal).filter(other => rowsOf(pool, other).some(row => row.tags.includes(own))).map(other => `${other} holds ${own} too`),
    ].map(problem => `own sign of ${animal}: ${problem}`),
    ...(lands.length ? [] : [`${animal} has no countries`]),
    ...lands.filter(code => !regionOfCountry(code)).map(code => `${animal}: the map has no country ${code}`),
    ...photoProblems(animal, photo, species.photo ?? null),
  ];
}

/** An authored answer against the record the game plays by, and against its proof: the country list for a region, else cited rows or the page named for it. */
function answerProblems(chapter: Chapter, pool: CluePool, book: Book, { tag, yes, pages = {} }: Question, animal: string): string[] {
  const id = animalNamed(pool, animal)?.id;
  if (id === undefined || !Object.hasOwn(chapter.animals, animal)) return []; // reported once, not for every answer
  const authored = answer(yes.includes(animal));
  const record = book.traits.get(id)?.get(prefixOf(tag)!);
  const recorded = record && answer(record.has(tag));
  const problems = recorded === authored ? [] : [recorded ? `the record of ${animal} says ${recorded}, the chapter ${authored}` : `${animal} has no record`];
  if (prefixOf(tag) === 'region') {
    const listed = answer(chapter.animals[animal].lands.some(code => `region:${regionOfCountry(code)}` === tag));
    return listed === authored ? problems : [...problems, `the countries of ${animal} say ${listed}, the chapter ${authored}`];
  }
  const proved = proofOf(pool, animal, tag)?.is ?? (Object.hasOwn(pages, animal) ? authored : null);
  if (proved === authored) return problems;
  return [...problems, proved ? `${animal} is proved ${proved}, not ${authored}` : `nothing proves the ${authored} of ${animal}`];
}

function questionProblems(chapter: Chapter, pool: CluePool, book: Book, round: Round, question: Question): string[] {
  const { tag, yes, pages = {} } = question;
  if (!Object.hasOwn(PREFIX_CATEGORY, prefixOf(tag) ?? '') || !Object.hasOwn(COLUMN_LABEL, tag) || neverAsked(tag)) return [`"${tag}" can't be asked`];
  return [
    ...[...yes, ...Object.keys(pages)].filter(animal => !round.animals.includes(animal)).map(animal => `${animal} isn't on the board`),
    ...unlisted(chapter, Object.values(pages)),
    ...round.animals.flatMap(animal => answerProblems(chapter, pool, book, question, animal)),
  ].map(problem => `${tag}: ${problem}`);
}

function lookAlikeProblems(chapter: Chapter, pool: CluePool, round: Round, animal: string): string[] {
  const { animals, twins, lookAlikes } = round;
  if (!Object.hasOwn(lookAlikes, animal)) return [`${animal} has no look-alike`];
  const { like, shared } = lookAlikes[animal];
  const beside = animals.includes(like) || (twins?.[0] === animal && twins[1] === like);
  return [
    ...(like !== animal && beside ? [] : [`${animal} can't be like ${like}`]),
    ...(shared.length ? [] : [`${animal} and ${like} share no sign`]),
    ...factProblems(chapter, pool, lookAlikeFacts(chapter, round, animal)).map(problem => `look-alikes: ${problem}`),
  ];
}

function roundProblems(chapter: Chapter, pool: CluePool, book: Book, round: Round): string[] {
  const { animals, theme, questions, twins, note } = round;
  const { suspects, clues } = ANIMAL_RULES;
  const tags = questions.map(question => question.tag);
  const rows = questions.map(({ yes }) => ({ row: animals.map(animal => yes.includes(animal)) }));
  return [
    ...(areDistinct(animals, suspects) ? [] : [`needs ${suspects} different animals`]),
    ...(areDistinct(tags, clues) ? [] : [`needs ${clues} different questions`]),
    ...(new Set(tags.map(clueFace)).size === tags.length ? [] : ['two questions show the same picture']),
    ...(tellsApart(rows, animals.length) ? [] : ["the questions don't tell every animal apart"]),
    ...questions.flatMap(question => questionProblems(chapter, pool, book, round, question)),
    ...chapter.apart.filter(pair => pair.every(animal => animals.includes(animal))).map(pair => `${pair.join(' and ')} share a board`),
    ...(twins && !(animals.includes(twins[0]) && !animals.includes(twins[1])) ? ['the twins must be one on the board and one off it, in that order'] : []),
    ...animals.flatMap(animal => lookAlikeProblems(chapter, pool, round, animal)),
    ...factProblems(chapter, pool, theme).map(problem => `theme: ${problem}`),
    ...(note ? factProblems(chapter, pool, note).map(problem => `note: ${problem}`) : []),
  ];
}

/** Whether every animal of the chapter is met in the rounds, and matched once. */
function coverProblems(chapter: Chapter): string[] {
  const matched = chapter.match.flat();
  const shown = { rounds: chapter.rounds.flatMap(round => [...round.animals, ...(round.twins ?? [])]), match: matched };
  return [
    ...Object.entries(shown).flatMap(([where, animals]) => [
      ...animals.filter(animal => !Object.hasOwn(chapter.animals, animal)).map(animal => `the ${where}: ${animal} isn't in the chapter`),
      ...Object.keys(chapter.animals).filter(animal => !animals.includes(animal)).map(animal => `${animal} is missing from the ${where}`),
    ]),
    ...matched.filter((animal, i) => matched.indexOf(animal) !== i).map(animal => `the match has ${animal} twice`),
  ];
}

function badgeProblems({ badges, animals }: Chapter): string[] {
  const total = Object.keys(animals).length;
  const rising = badges.every(({ least }, i) => least > (badges[i - 1]?.least ?? 0));
  return [
    ...(badges.map(badge => badge.level).join() === 'bronze,silver,gold' && rising ? [] : ['badges must be bronze, silver and gold, each harder than the last']),
    ...(badges.at(-1)?.least === total ? [] : [`gold takes all ${total}`]),
  ];
}

/** All that keeps a chapter from opening, one line each; none for a sound one. */
export function checkChapter(chapter: Chapter, pool: CluePool, book: Book): string[] {
  return [...new Set([
    ...Object.keys(chapter.animals).flatMap(animal => animalProblems(chapter, pool, animal)),
    ...chapter.rounds.flatMap((round, i) => roundProblems(chapter, pool, book, round).map(problem => `round ${i + 1}: ${problem}`)),
    ...coverProblems(chapter),
    ...badgeProblems(chapter),
    ...sourceProblems(chapter, pool),
  ])];
}
