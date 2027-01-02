// The right guesses the device keeps for the category dots (src/components/clueGame/useRightGuesses.ts), and the dots as they
// are drawn (src/components/animalBoard/CategoryDots.tsx), for the parts that look at them.

/** Written out, not imported: a renamed key would lose what players have, so it must fail here. */
export const GUESS_PREFIX = 'critter-connect:guess:v1:';
/** Right guesses that fill a dot, written out too: a new number changes what every player has. */
export const PER_DOT = 2;
/** The dots in their order, with their words. */
export const DOTS = { body: 'Body', habits: 'Habits', habitat: 'Habitat', range: 'Range', life: 'Life cycle' };
/** A question's category, by its tag's kind. */
export const CATEGORY = { size: 'body', covering: 'body', diet: 'habits', activity: 'habits', social: 'habits', trees: 'habits', system: 'habitat', habitat: 'habitat', region: 'range', birth: 'life', young: 'life', lifespan: 'life' };
/** One tag of each category. */
export const TAG = { body: 'size:small', habits: 'diet:meat', habitat: 'system:land', range: 'region:south-asia', life: 'birth:eggs' };

/** What is kept: when each counted, as the text it is, by `boardSeed:mysteryId:animal id:tag`. */
export const keptGuesses = ({ evaluate }) => evaluate(prefix => Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith(prefix)).sort().map(key => [key.slice(prefix.length), localStorage.getItem(key)])), GUESS_PREFIX);

/** Takes them all away. */
export const forgetGuesses = ({ evaluate }) => evaluate(prefix => { for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key); }, GUESS_PREFIX);

/** Puts these on the device, `[guess, text]` in this order, and no others. They show at the next load. */
export const plantGuesses = async (tab, guesses) => {
  await forgetGuesses(tab);
  await tab.evaluate((prefix, guesses) => { for (const [guess, text] of guesses) localStorage.setItem(prefix + guess, text); }, GUESS_PREFIX, guesses);
};

const noSteps = () => Object.fromEntries(Object.keys(DOTS).map(category => [category, 0]));
/** By time, then the whole key as plain text. */
function fold(kept, isMine = () => false) {
  const level = noSteps(), filled = noSteps();
  let sets = 0, fullSet = null;
  const inOrder = Object.entries(kept).toSorted(([a, atA], [b, atB]) => atA - atB || (a < b ? -1 : 1));
  for (const [guess] of inOrder) {
    const category = CATEGORY[guess.split(':')[3]];
    if (level[category] === PER_DOT) continue;
    level[category]++;
    if (isMine(guess)) filled[category]++;
    if (Object.values(level).some(steps => steps < PER_DOT)) continue;
    sets++;
    if (isMine(guess)) fullSet = sets;
    Object.assign(level, noSteps());
  }
  return { dots: { level, sets }, gain: { filled, fullSet } };
}
/** The test's own fold of what is kept: `level` of each dot, and the full `sets`. */
export const foldKept = kept => fold(kept).dots;
/** What the guesses `isMine(guess)` picks did themselves: the steps they `filled`, and the number of the last set one of them completed (`fullSet`), or null. */
export const gainOf = (kept, isMine) => fold(kept, isMine).gain;

/** The dots' spoken words at these levels; on the round-end card with what the round `filled`. */
export const dotsWords = (level, filled) => `Category dots: ${Object.entries(DOTS).map(([category, word]) => `${word} ${level[category]} of ${PER_DOT}${filled?.[category] ? ` (${filled[category]} this round)` : ''}`).join(', ')}`;

/** The dots inside `scope` as they stand at rest (how they get there: `dotsWatch.mjs`): each one's level, from how much of its disc shows, their words, what is printed, and where they are (in the grid's corner, that and the moves left too); null when they aren't shown. */
export const dotsIn = ({ evaluate }, scope) => evaluate((scope, perDot) => {
  const box = el => { if (!el) return null; const { left, top, right, bottom } = el.getBoundingClientRect(); return { left, top, right, bottom }; };
  const root = document.querySelector(`${scope} [data-category-dots]`);
  if (!root?.getClientRects().length) return null;
  const dots = [...root.querySelectorAll('[data-category-dot]')], corner = root.closest('td');
  return {
    level: Object.fromEntries(dots.map(dot => {
      const hidden = /^inset\(([\d.]+)%/.exec(dot.querySelector('[data-fill]').style.clipPath)?.[1];
      return [dot.dataset.categoryDot, hidden === undefined ? null : (1 - hidden / 100) * perDot];
    })),
    words: root.getAttribute('aria-label'), role: root.getAttribute('role'), text: root.textContent,
    under: dots.map(dot => dot.nextElementSibling?.textContent ?? ''),
    dots: dots.map(box), corner: box(corner), moves: box(corner?.querySelector('[data-moves]')),
  };
}, scope, PER_DOT);
/** Those in the grid's corner. */
export const cornerDots = tab => dotsIn(tab, 'td:has([data-moves])');

/** They show these levels, and say them. */
export const showsLevel = (seen, level, filled) => seen !== null && seen.role === 'img' && seen.words === dotsWords(level, filled) && JSON.stringify(seen.level) === JSON.stringify(level);
