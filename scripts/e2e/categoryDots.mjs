// The right guesses the device keeps for the category dots (src/components/clueGame/useRightGuesses.ts), and the dots as they
// are drawn (src/components/animalBoard/CategoryDots.tsx), for the parts that look at them.

/** Written out, not imported: a renamed key would lose what players have, so it must fail here. */
export const GUESS_PREFIX = 'critter-connect:guess:v1:';
/** Right guesses that fill a dot, written out too: a new number changes what every player has. */
export const PER_DOT = 2;
/** The dots in their order, with their words. */
export const DOTS = { body: 'Body', habits: 'Habits', habitat: 'Habitat', range: 'Range', life: 'Life cycle' };
const CATEGORY = { size: 'body', covering: 'body', diet: 'habits', activity: 'habits', social: 'habits', trees: 'habits', system: 'habitat', habitat: 'habitat', region: 'range', birth: 'life', young: 'life', lifespan: 'life' };

/** What is kept: when each counted, as the text it is, by `boardSeed:mysteryId:animal id:tag`. */
export const keptGuesses = ({ evaluate }) => evaluate(prefix => Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith(prefix)).sort().map(key => [key.slice(prefix.length), localStorage.getItem(key)])), GUESS_PREFIX);

/** Takes them all away. */
export const forgetGuesses = ({ evaluate }) => evaluate(prefix => { for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key); }, GUESS_PREFIX);

/** Puts these on the device, `[guess, text]` in this order, and no others. They show at the next load. */
export const plantGuesses = async (tab, guesses) => {
  await forgetGuesses(tab);
  await tab.evaluate((prefix, guesses) => { for (const [guess, text] of guesses) localStorage.setItem(prefix + guess, text); }, GUESS_PREFIX, guesses);
};

/** The test's own fold of what is kept: `level` of each dot, and the full `sets`. By time, then the whole key as plain text. */
export function foldKept(kept) {
  const level = Object.fromEntries(Object.keys(DOTS).map(category => [category, 0]));
  let sets = 0;
  const inOrder = Object.entries(kept).toSorted(([a, atA], [b, atB]) => atA - atB || (a < b ? -1 : 1));
  for (const [guess] of inOrder) {
    const category = CATEGORY[guess.split(':')[3]];
    if (level[category] === PER_DOT) continue;
    level[category]++;
    if (Object.values(level).some(steps => steps < PER_DOT)) continue;
    sets++;
    for (const each of Object.keys(level)) level[each] = 0;
  }
  return { level, sets };
}

/** The dots' spoken words at these levels. */
export const dotsWords = level => `Category dots: ${Object.entries(DOTS).map(([category, word]) => `${word} ${level[category]} of ${PER_DOT}`).join(', ')}`;

/** The dots in the grid's corner as drawn: each one's level, from how much of its disc shows, their words, and where they are; null when they aren't shown. */
export const cornerDots = ({ evaluate }) => evaluate(perDot => {
  const box = el => { const { left, top, right, bottom } = el.getBoundingClientRect(); return { left, top, right, bottom }; };
  const moves = document.querySelector('[data-moves]'), corner = moves?.closest('td');
  const root = corner?.querySelector('[data-category-dots]');
  if (!root?.getClientRects().length) return null;
  const dots = [...root.querySelectorAll('[data-category-dot]')];
  return {
    level: Object.fromEntries(dots.map(dot => {
      const hidden = /^inset\(([\d.]+)%/.exec(getComputedStyle(dot.querySelector('[data-fill]')).clipPath)?.[1];
      return [dot.dataset.categoryDot, hidden === undefined ? null : (1 - hidden / 100) * perDot];
    })),
    words: root.getAttribute('aria-label'), role: root.getAttribute('role'), text: root.textContent,
    dots: dots.map(box), corner: box(corner), moves: box(moves),
  };
}, PER_DOT);

/** The corner shows these levels, and says them. */
export const showsLevel = (seen, level) => seen !== null && seen.role === 'img' && seen.words === dotsWords(level) && JSON.stringify(seen.level) === JSON.stringify(level);
