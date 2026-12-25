// What a chapter (chapters.ts) needs to be true, and the sets it deals. `proofOf` is the one answer to "is this true of
// that animal, and who says so": the check, the chart and the Sources lists all read it. Pure.
import { ANIMAL_RULES, dealClues, pickSuspectSet } from '@/clueGame/animalBoard';
import type { Chapter, Claim, Decider, Line, QuizQuestion } from '@/clueGame/oldChapters';
import { tagOutcome } from '@/clueGame/deduction';
import type { Journal } from '@/clueGame/journal';
import type { CluePool } from '@/clueGame/pool';
import type { Book, Source } from '@/clueGame/questionMatch';
import { SIGNS, heldSigns, isKnownSign, signProblems } from '@/clueGame/signs';
import { clueTags, prefixOf } from '@/clueGame/traits';
import { hash32, mulberry32, shuffled } from '@/lib/seededRng';

/** `sources`: the cited pages that show it, one entry per row. */
export interface Proof { is: 'yes' | 'no'; sources: Source[] }

const isTrait = (tag: string): boolean => tag.includes(':');
const NO_RECORD: ReadonlySet<string> = new Set();
/** Whether holding one sign rules the other out. No record is passed, so only the two signs' own rules count. */
const signsClash = (held: string, sign: string): boolean => signProblems([{ tags: [held] }, { tags: [sign] }], NO_RECORD).length > 0;

/**
 * Whether cited rows prove that the animal holds the tag, or that it doesn't; null when they prove neither. A missing
 * sign alone proves nothing. A no takes a record that rules the tag out (another value of an exclusive or complete
 * trait, a sign that denies it) or a page's word on the animal's group (`groupNoes`), and no row, cited or not, may hold
 * the tag.
 */
export function proofOf(chapter: Chapter, pool: CluePool, animal: string, tag: string): Proof | null {
  const id = pool.species.find(row => row.scientificName === animal)?.id;
  const rows = pool.clues.filter(clue => clue.speciesId === id).map(clue => {
    const own = clueTags(clue).filter(other => isTrait(other) || isKnownSign(other));
    return { tags: [...new Set([...own, ...heldSigns(own)])], source: clue.source ?? null };
  });
  const held = new Set(rows.flatMap(row => row.tags));
  const citedRows = (shows: (other: string) => boolean): Source[] =>
    rows.flatMap(({ tags, source }) => (source?.url && pool.citations[source.url] && tags.some(shows) ? [source] : []));
  const proof = (is: Proof['is'], sources: Source[]): Proof | null => (sources.length ? { is, sources } : null);

  if (held.has(tag)) return proof('yes', citedRows(other => other === tag));
  if (isTrait(tag)) return tagOutcome(tag, held) === 'unknown' ? null : proof('no', citedRows(other => prefixOf(other) === prefixOf(tag)));
  // signProblems complains about a misspelt or retired sign too, and that is no proof.
  if (!isKnownSign(tag) || SIGNS[tag].retired) return null;
  const denied = proof('no', citedRows(other => !isTrait(other) && !SIGNS[other].retired && signsClash(other, tag)));
  if (denied) return denied;
  const group = chapter.groupNoes.find(no => no.tag === tag && held.has(no.group));
  const members = group ? citedRows(other => other === group.group) : [];
  return group && members.length && pool.citations[group.page] ? { is: 'no', sources: [pageSource(chapter, group.page), ...members] } : null;
}

/** A chapter page as a source. Its name is never shown: a chapter opens only when all its pages have a citation. */
const pageSource = (chapter: Chapter, url: string): Source => ({ name: chapter.sources.find(source => source.url === url)?.source ?? url, url });

// ---- The check ----

const claimOf = (of: readonly string[], { tag, is }: Decider): Claim => (is === 'yes' ? { of, yes: [tag] } : { of, no: [tag] });
/** Every option, the right one first: for proofs. Screens use questionOrder. */
export const optionsOf = (question: QuizQuestion): string[] => [question.right, ...question.wrong];

/** All a question says or implies, as lines to prove. */
function questionLines(question: QuizQuestion): Array<Pick<Line, 'claims' | 'pages'> & { what: string }> {
  const { right, wrong, answer, premise, reasons, why } = question;
  const options = optionsOf(question);
  const decides = (decider: Decider): Claim[] => [claimOf([right], decider), claimOf(wrong, { tag: decider.tag, is: decider.is === 'yes' ? 'no' : 'yes' })];
  return [
    { what: 'premise', claims: [{ of: options, yes: premise }], pages: [] },
    { what: 'answer', claims: decides(answer), pages: [] },
    ...(reasons ? [
      { what: 'right reason', claims: decides(reasons.right), pages: reasons.right.pages },
      { what: 'wrong reason', claims: [{ of: options, yes: reasons.wrong.map(reason => reason.tag) }], pages: [] },
    ] : []),
    { what: 'why', claims: why.claims, pages: why.pages },
  ];
}

const repeats = (items: readonly string[]): boolean => new Set(items).size !== items.length;

function chapterProblems(chapter: Chapter, pool: CluePool): string[] {
  const photoOf = new Map(pool.species.map(row => [row.scientificName, row.photo ?? null]));
  const claimProblems = ({ of, yes = [], no = [] }: Claim) => of.flatMap(animal => ([['yes', yes], ['no', no]] as const).flatMap(([is, tags]) => tags.flatMap(tag => {
    const proved = proofOf(chapter, pool, animal, tag)?.is;
    return proved === is ? [] : [`${animal} ${tag} should be ${is}, but cited records say ${proved ?? 'nothing'}`];
  })));
  const pageProblems = (url: string) => {
    const source = chapter.sources.find(listed => listed.url === url);
    if (!source) return [`${url} isn't in the chapter's sources`];
    return [...(source.says.trim() ? [] : [`${url} has no quote`]), ...(pool.citations[url] ? [] : [`no citation for ${url}`])];
  };
  const lineProblems = (where: string, { claims, pages }: Pick<Line, 'claims' | 'pages'>) =>
    [...claims.flatMap(claimProblems), ...pages.flatMap(pageProblems)].map(problem => `${where}: ${problem}`);
  const questionProblems = (question: QuizQuestion, where: string) => {
    const options = optionsOf(question);
    const { reasons, photosOnly } = question;
    return [
      ...(repeats(options) || options.some(option => !chapter.animals.includes(option)) ? [`${where}: options must be different animals of the chapter`] : []),
      ...(reasons && repeats([reasons.right.tag, ...reasons.wrong.map(reason => reason.tag)]) ? [`${where}: two reasons have one tag`] : []),
      ...options.flatMap(option => {
        const photo = photoOf.get(option);
        if (!photo) return [`${where}: ${option} has no photo`];
        // The licence asks for all three. poolFromRows puts the file's own address where a row has no page.
        const page = photo.page === photo.url ? '' : photo.page;
        const missing = Object.entries({ credit: photo.credit, license: photo.license, page }).filter(([, value]) => !value.trim());
        return [
          ...missing.map(([part]) => `${where}: ${option}'s photo has no ${part}`),
          ...(photosOnly && photosOnly[option]?.page !== photo.page ? [`${where}: ${option}'s photo isn't the one described`] : []),
        ];
      }),
      ...questionLines(question).flatMap(({ what, ...line }) => lineProblems(`${where} ${what}`, line)),
    ];
  };
  return [...new Set([
    ...chapter.animals.filter(animal => !photoOf.has(animal)).map(animal => `${animal} isn't in the pool`),
    ...chapter.points.flatMap((point, i) => lineProblems(`point ${i + 1}`, point)),
    ...chapter.chart.rows.flatMap(row => chapter.chart.columns
      .filter(column => chartCell(chapter, pool, row.animals, column.tag) === null)
      .map(column => `chart: ${row.label} × ${column.label} has nothing to show`)),
    ...chapter.quiz.flatMap((question, i) => questionProblems(question, `question ${i + 1}`)),
    ...chapter.groupNoes.flatMap(({ group, tag, page }) => lineProblems(`group ${group} without ${tag}`, { claims: [], pages: [page] })),
  ])];
}

/** All a chapter needs to open: its words proved, and its sets. A chapter with any problem isn't shown. */
export function checkChapter(chapter: Chapter, pool: CluePool, book: Book): { problems: string[]; sets: number[][] } {
  const sets = chapterSets(chapter, book);
  return { problems: [...chapterProblems(chapter, pool), ...(sets ? [] : ["can't deal enough sets that ask its lesson"])], sets: sets ?? [] };
}

// ---- Dealing ----

/** Each set is picked from a random part of the chapter (`share` of it, at least `least`), so the closest relatives
 *  don't always come together. Done after the pass that has `sets` sets with every animal in `each` of them. */
const CHAPTER_DEAL = { least: 6, share: 0.6, sets: 8, each: 3, passes: 20 };

/** The chapter's suspect sets, the same every time: each asks its lesson and at most one map question. Null when it can't reach the goal. */
export function chapterSets(chapter: Chapter, book: Book): number[][] | null {
  const names = new Set(chapter.animals);
  const ids = [...book.byId.values()].filter(animal => names.has(animal.scientificName)).map(animal => animal.id).sort((a, b) => a - b);
  if (ids.length < names.size) return null;
  const partSize = Math.max(CHAPTER_DEAL.least, Math.ceil(ids.length * CHAPTER_DEAL.share));
  const sets = new Map<string, number[]>();
  const enough = () => sets.size >= CHAPTER_DEAL.sets && ids.every(id => [...sets.values()].filter(set => set.includes(id)).length >= CHAPTER_DEAL.each);
  for (let pass = 0; pass < CHAPTER_DEAL.passes && !enough(); pass++) {
    for (const id of ids) {
      const rng = mulberry32(hash32(`${chapter.key}:${id}:${pass}`));
      const rest = ids.filter(other => other !== id);
      const part = [id];
      while (part.length < partSize && rest.length) part.push(...rest.splice(Math.floor(rng() * rest.length), 1));
      const set = pickSuspectSet(book, part, id, ANIMAL_RULES, null);
      if (!set || sets.has(set.join())) continue;
      const tags = dealClues(book, set, null, ANIMAL_RULES.clues)!.map(clue => clue.tag); // pickSuspectSet returns only sets that deal
      if (tags.some(tag => chapter.lesson.includes(tag)) && tags.filter(tag => prefixOf(tag) === 'region').length <= 1) sets.set(set.join(), set);
    }
  }
  return enough() ? [...sets.values()] : null;
}

// ---- What the screens show ----

/** A chart cell: yes or no when proved of every animal, else the animals proved yes; null when there is nothing to show. */
export function chartCell(chapter: Chapter, pool: CluePool, animals: readonly string[], tag: string): 'yes' | 'no' | string[] | null {
  const proved = animals.map(animal => proofOf(chapter, pool, animal, tag)?.is);
  if (proved.every(is => is === 'yes')) return 'yes';
  if (proved.every(is => is === 'no')) return 'no';
  const names = animals.filter((_, i) => proved[i] === 'yes');
  return names.length ? names : null;
}

/** The listed pages, then the cited pages behind every claim, each page once. */
export function lineSources(chapter: Chapter, pool: CluePool, claims: readonly Claim[], pages: readonly string[]): Source[] {
  const proofs = claims.flatMap(({ of, yes = [], no = [] }) => of.flatMap(animal => [...yes, ...no].flatMap(tag => proofOf(chapter, pool, animal, tag)?.sources ?? [])));
  const all = [...pages.map(url => pageSource(chapter, url)), ...proofs];
  return all.filter((source, i) => all.findIndex(other => other.url === source.url) === i);
}

/** The sources of *Read*: behind its points, and behind every cell of its chart. */
export function readSources(chapter: Chapter, pool: CluePool): Source[] {
  const cellClaims = chapter.chart.rows.flatMap(({ animals }) => chapter.chart.columns.map(({ tag }): Claim => {
    const cell = chartCell(chapter, pool, animals, tag);
    return cell === 'no' ? { of: animals, no: [tag] } : { of: cell === 'yes' ? animals : cell ?? [], yes: [tag] };
  }));
  return lineSources(chapter, pool, [...chapter.points.flatMap(point => point.claims), ...cellClaims], chapter.points.flatMap(point => point.pages));
}

/** The sources of a question: behind what it asks, its answer, its reasons and its explanation. */
export function questionSources(chapter: Chapter, pool: CluePool, question: QuizQuestion): Source[] {
  const lines = questionLines(question);
  return lineSources(chapter, pool, lines.flatMap(line => line.claims), lines.flatMap(line => line.pages));
}

/** The animals the quiz shows, in the chapter's order. */
export function quizAnimals(chapter: Chapter): string[] {
  const shown = new Set(chapter.quiz.flatMap(optionsOf));
  return chapter.animals.filter(animal => shown.has(animal));
}

/** Question `index`'s options and reasons in the order an attempt shows them: always the same for its `seed`, and the right one in no fixed place. */
export function questionOrder(question: QuizQuestion, seed: number, index: number): { options: string[]; reasons: Array<{ tag: string; text: string }> } {
  const { reasons } = question;
  const order = <T>(items: readonly T[], what: string): T[] => shuffled(items, mulberry32(hash32(`${seed}:${index}:${what}`)));
  return { options: order(optionsOf(question), 'options'), reasons: order(reasons ? [reasons.right, ...reasons.wrong] : [], 'reasons') };
}

/** How many of the chapter's animals the journal holds, wherever they were found. */
export function foundIn(chapter: Chapter, journal: Journal): number {
  return chapter.animals.filter(animal => Object.hasOwn(journal, animal)).length;
}

/** The line after a round. `journal` already holds this round's find. */
export function roundLine(chapter: Chapter, { scientificName, commonName }: { scientificName: string; commonName: string }, found: boolean, journal: Journal): string {
  const count = `${foundIn(chapter, journal)} of ${chapter.animals.length} found.`;
  if (!found) return `The ${commonName} got away. Still ${count}`;
  return (journal[scientificName]?.timesSolved ?? 0) > 1 ? `${commonName} again. ${count}` : `New in ${chapter.name}: ${commonName}. ${count}`;
}
