// The words of a chapter: which lines its screens show, where, how long each may be, which slots it has and what a
// factual one rests on. The lines themselves are the chapter's `copy`, one flat file (turtles.copy.json) that can be
// swapped whole. `textOf` is the one way a screen reads a line. Pure.
import type { Chapter, Facts } from '@/clueGame/chapters';
import { lookAlikeFacts } from '@/clueGame/chapterRules';
import { animalNamed, type CluePool } from '@/clueGame/pool';

export interface CopyLine {
  id: string;
  /** Where it shows and what it is for, for whoever writes it. */
  place: string;
  /** The most characters, whatever fills its slots. */
  limit: number;
  /** `{slot}` in the text → every value it can take. */
  slots: Readonly<Record<string, readonly string[]>>;
  /** A factual line: the words it rests on, and the key words of which it holds at least one. */
  basis: { says: readonly string[]; words: readonly string[] } | null;
}

/** Ids of the lines about one animal or one round. Rounds count from 0, as everywhere in the code. */
export const copyId = {
  signature: (animal: string): string => `signature:${animal}`,
  photo: (animal: string): string => `photo:${animal}`,
  theme: (round: number): string => `theme:${round + 1}`,
  note: (round: number): string => `note:${round + 1}`,
  lookAlike: (round: number, animal: string): string => `look-alike:${round + 1}:${animal}`,
};

const SLOT = /\{([^{}]*)\}/g;

/** A line with its slots filled. Throws on an unknown id or an open slot: a player would read the holes. */
export function textOf({ key, copy }: Chapter, id: string, fill: Readonly<Record<string, string | number>> = {}): string {
  if (!Object.hasOwn(copy, id)) throw new Error(`Chapter ${key} has no line "${id}"`);
  return copy[id].replace(SLOT, (_, slot: string) => {
    if (!Object.hasOwn(fill, slot)) throw new Error(`Chapter ${key}, line "${id}": nothing for {${slot}}`);
    return String(fill[slot]);
  });
}

const BUTTON = 24, TITLE = 40, HEADLINE = 60, SENTENCE = 90, SPOKEN = 120;
const NO_SLOTS: CopyLine['slots'] = {};

const numbers = (from: number, to: number): string[] => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
const line = (id: string, limit: number, place: string, slots = NO_SLOTS): CopyLine => ({ id, place, limit, slots, basis: null });

/** The lines every chapter's screens share. */
function screenLines(chapter: Chapter, names: readonly string[]): CopyLine[] {
  const { rounds, match, badges } = chapter;
  const round = numbers(1, rounds.length);
  const total = [String(Object.keys(chapter.animals).length)];
  const onScreen = Math.max(...match.map(screen => screen.length));
  const trait = numbers(1, onScreen);
  return [
    line('chapter.name', TITLE, "The chapter's name: heading of its home page until a match is handed in, in the game's menu and in the browser tab"),
    line('chapter.loading', TITLE, 'Shown and spoken while the animals load'),
    line('chapter.updating', SENTENCE, 'The whole screen, above a button to the globe, when the chapter is closed because its facts changed'),
    line('nav.globe', BUTTON, 'Link at the top of each screen, to the globe where a player picks a continent'),
    line('credits.open', BUTTON, 'Closed line at the end of each screen; a tap opens the photo credits and the sources'),
    line('photo.none', TITLE, 'In the place of the photo, on the cards of an animal without one'),

    line('title.primer', TITLE, "Browser tab, on the screen before a round's board", { n: round }),
    line('title.review', TITLE, "Browser tab, on a round's review", { n: round }),
    line('title.match', TITLE, 'Browser tab, during the final match'),
    line('title.result', TITLE, 'Browser tab, on the result of the final match'),

    line('round.name', 14, "A round's name, before its title in the list of reviews", { n: round }),
    line('round.progress', 14, "Which round it is: above the title before and after a board, and in the board's narrow corner", { n: round, total: [String(rounds.length)] }),

    line('primer.intro', SENTENCE, 'Under the title before a board, above its five animals. It must not hint which one is the mystery'),
    line('primer.twins', TITLE, 'Over a framed pair of animals that never share a board, because their answers would be too alike'),
    line('primer.offBoard', BUTTON, 'Mark on the one of that pair that is not on the next board'),
    line('primer.start', BUTTON, 'The button that opens the board', { n: round }),

    line('board.lost', SENTENCE, 'On the card that ends a lost round, after the name of the mystery; also spoken'),
    line('board.outOfMoves', SENTENCE, 'When the moves run out, after "Which one was it? Name it right and you find it": what a wrong name or a skip means'),
    line('board.next', BUTTON, "Button on the card that ends a round, won or lost, to the round's review"),

    line('review.mystery', HEADLINE, "Heading of a round's review, the same after a win and a loss", { name: names }),
    line('review.lookAlike', TITLE, 'Over the card beside the mystery: the animal it is easiest to confuse with'),
    line('review.others', TITLE, "Heading over the round's other cards"),
    line('review.next', BUTTON, 'Button from a review to the next round', { n: round.slice(1) }),
    line('review.toMatch', BUTTON, 'Button from the last review to the final match'),

    line('compare.title', TITLE, "Heading over the table of a review: the round's five animals and their answer to each clue. Also shown on the home page, where no animal is the mystery"),
    line('compare.board', 16, 'Left of two buttons over the table: the four clues that board asked about'),
    line('compare.more', 16, 'Right of the two: up to four other traits that tell the five apart, which the board did not ask about'),
    line('compare.tap', 44, 'Hint by the table: a tap on a clue at the top opens its question in full and its sources'),
    line('compare.yes', 8, 'In the legend, and spoken in each cell: a source shows the animal has it'),
    line('compare.no', 8, 'In the legend, and spoken in each cell: a source rules it out'),
    line('compare.none', 14, "In the legend, spoken in each cell, and in an empty category of the mystery's card: our records hold nothing on it. Must not read as a no"),
    line('compare.mystery', 14, "Mark on the mystery's row, the first of the table, under or beside its name"),
    line('compare.countries', TITLE, "In the panel a clue about a region opens, over each animal's countries, as the game's map divides them. In some the animal is uncertain or gone, so not that it lives in them, and not that a source names them"),
    line('compare.sources', 24, 'In that panel, over the pages the answers rest on'),
    line('profile.title', TITLE, "Heading of the card under the table: the mystery's traits in all five kinds of clue, and a note or two"),
    line('profile.asked', 14, 'Mark on a kind of clue the board asked about, whatever the answer was'),
    line('profile.notes', 24, 'Over one or two sentences about the mystery'),

    line('home.intro', SENTENCE, "Under the heading of the chapter's home page: study the animals, then prove it in the match", { total }),
    line('home.noBadge', SENTENCE, 'On the home page, in the place of the badge, before one is earned', { least: [String(badges[0].least)], total }),
    line('home.reviews', TITLE, 'Heading over the closed reviews of the rounds'),
    line('home.play', BUTTON, 'Button that starts the rounds from the first one'),
    line('home.resume', BUTTON, 'The same button while a run is open: back to where it was', { n: round }),
    line('home.match', BUTTON, 'Button that starts the final match'),
    line('home.lastMatch', TITLE, 'Small line over the score of the last match, on the home page'),

    line('match.title', TITLE, 'Heading of the final match'),
    line('match.progress', 14, 'Which screen of the match it is, over the heading', { n: numbers(1, match.length), total: [String(match.length)] }),
    line('match.how', SENTENCE, 'How to play the match, under the heading until the first tap: tap a trait, then its animal; tap an animal that has a trait to take it back'),
    line('match.animals', BUTTON, 'Name of the group of photos, for screen readers'),
    line('match.traits', BUTTON, 'Name of the list of traits, for screen readers'),
    line('match.trait', BUTTON, 'Spoken for a filled animal, after its name', { trait }),
    line('match.noTrait', BUTTON, 'Spoken for an animal without a trait, after its name'),
    line('match.goesTo', HEADLINE, 'Spoken for a trait that is placed, after it', { name: names }),
    line('match.picked', SPOKEN, 'Shown and spoken when a trait is picked', { trait }),
    line('match.unpicked', SPOKEN, 'Shown and spoken when a picked trait is let go without being placed', { trait }),
    line('match.placed', SPOKEN, 'Shown and spoken when a trait is placed; {left} is how many traits are still to place', { trait, name: names, left: numbers(1, onScreen - 1) }),
    line('match.full', SPOKEN, 'Shown and spoken when the last trait is placed', { trait, name: names }),
    line('match.takenBack', SPOKEN, 'Shown and spoken when a trait is taken back; {left} as above', { trait, name: names, left: numbers(1, onScreen) }),
    line('match.handIn', BUTTON, 'Button that hands in the screen, once every animal has a trait'),
    line('match.final', HEADLINE, 'Beside that button: it cannot be undone'),
    line('match.stop', BUTTON, 'Button that leaves the match without a score'),

    line('result.score', TITLE, 'Heading of the home page after a match', { right: numbers(0, Number(total[0])), total }),
    line('result.noBadge', TITLE, 'Under the score, below the first badge'),
    line('result.allRight', SENTENCE, 'Under the score when every one is right'),
    line('result.misses', TITLE, 'Heading over the animals that got a wrong trait'),
    line('result.own', BUTTON, "On a miss, before the animal's own trait"),
    line('result.chose', BUTTON, 'On a miss, before the trait the player gave it'),
    line('result.retry', BUTTON, 'Button that starts the match again, shuffled'),

    line('journal.met', BUTTON, 'In the field journal, on an animal met in a review but not yet found in the game'),
  ];
}

/** Whole lines for each badge, so none is put together from parts. */
function badgeLines({ badges }: Chapter): CopyLine[] {
  return badges.flatMap(({ level, least }, i) => [
    line(`badge:${level}`, TITLE, 'The badge by its full name, on the home page. The word tells the level, never colour alone'),
    line(`earned:${level}`, HEADLINE, 'Under the score, when this attempt earned it'),
    line(`next:${level}`, HEADLINE, 'Under the score: how many more right answers it takes. {n} can be 1', { n: numbers(1, least - (badges[i - 1]?.least ?? 0)) }),
    line(`kept:${level}`, HEADLINE, 'Under the score, when an earlier attempt was better: that badge stays'),
  ]);
}

/** Every line of the chapter, in the order the screens come. The pool gives the animals' names. */
export function copyLines(chapter: Chapter, pool: CluePool): CopyLine[] {
  const nameOf = (animal: string): string => animalNamed(pool, animal)?.commonName ?? animal;
  const factual = (id: string, limit: number, place: string, { pages, words }: Facts, slots = NO_SLOTS): CopyLine =>
    ({ id, place, limit, slots, basis: { says: chapter.sources.filter(({ url }) => pages.includes(url)).flatMap(({ says }) => says), words } });
  const animals = Object.entries(chapter.animals);
  return [
    ...screenLines(chapter, animals.map(([animal]) => nameOf(animal))),
    ...badgeLines(chapter),
    ...animals.map(([animal, { signature }]) =>
      factual(copyId.signature(animal), HEADLINE, `The one difference of the ${nameOf(animal)}: under its name before a board, in the reviews and as its trait in the match`, signature)),
    ...animals.flatMap(([animal, { photo }]) => (photo
      ? [{ ...line(copyId.photo(animal), 120, `What the photo of the ${nameOf(animal)} shows, for who can't see it`), basis: { says: photo.shows, words: photo.words } }]
      : [])),
    ...chapter.rounds.flatMap((round, i) => [
      factual(copyId.theme(i), TITLE, `The title of round ${i + 1}: ${round.animals.map(nameOf).join(', ')}`, round.theme),
      ...(round.note ? [factual(copyId.note(i), SPOKEN, `In the review of round ${i + 1}: explains one answer that may surprise`, round.note)] : []),
      ...Object.keys(round.lookAlikes).map(animal => factual(copyId.lookAlike(i, animal), 110,
        `On the card of the ${nameOf(animal)} in the review of round ${i + 1}: what it shares with the one it is easy to confuse with`,
        lookAlikeFacts(chapter, round, animal), { name: [nameOf(round.lookAlikes[animal].like)] })),
    ]),
  ];
}

// ---- The check ----

/** Markup, a link, an entity, a line break, or spaces that shouldn't be there. */
const NOT_PLAIN = /[<>`*_#[\]\\]|https?:|www\.|&\w+;|[^\S ]| {2}|^ | $/;

function textProblems({ limit, slots, basis }: CopyLine, text: string): string[] {
  if (!text.trim()) return ['empty'];
  const wanted = Object.keys(slots).map(slot => `{${slot}}`);
  const found = text.match(SLOT) ?? [];
  const isIntact = [...found].sort().join() === [...wanted].sort().join() && !/[{}]/.test(text.replace(SLOT, ''));
  const longest = (slot: string): string => slots[slot].reduce((long, value) => (value.length > long.length ? value : long), '');
  const { length } = text.replace(SLOT, (holder, slot: string) => (Object.hasOwn(slots, slot) ? longest(slot) : holder));
  const lower = text.toLowerCase();
  return [
    ...(isIntact ? [] : [`slots must be ${wanted.join(' and ') || 'none'}, each once`]),
    ...(length > limit ? [`${length} characters, at most ${limit}`] : []),
    ...(NOT_PLAIN.test(text) ? ['not plain text'] : []),
    ...(!basis?.words.length || basis.words.some(word => lower.includes(word.toLowerCase())) ? [] : [`none of its key words: ${basis.words.join(', ')}`]),
  ];
}

/** Look-alikes whose shared sign lacks a page for one of the two. */
function pageProblems({ rounds, shared: signs }: Chapter): string[] {
  return rounds.flatMap(({ lookAlikes }, i) => Object.entries(lookAlikes).flatMap(([animal, { like, shared }]) =>
    shared.flatMap(sign => [animal, like].filter(one => !signs[sign]?.pages[one]).map(one => `${copyId.lookAlike(i, animal)}: no page says ${sign} of ${one}`))));
}

/** All that is wrong with the chapter's words, one line each. For the tests and whoever swaps the file, not for the screens: the file is static. */
export function copyProblems(chapter: Chapter, pool: CluePool): string[] {
  const { copy } = chapter;
  const lines = copyLines(chapter, pool);
  const ids = new Set(lines.map(({ id }) => id));
  return [
    ...lines.flatMap(one => [
      ...(Object.hasOwn(copy, one.id) ? textProblems(one, copy[one.id]) : ['missing']),
      ...(one.basis && !one.basis.says.length ? ['rests on no quote'] : []),
      ...(one.basis && !one.basis.words.length ? ['has no key words'] : []),
    ].map(problem => `${one.id}: ${problem}`)),
    ...pageProblems(chapter),
    ...Object.keys(copy).filter(id => !ids.has(id)).map(id => `${id}: no such line`),
  ];
}
