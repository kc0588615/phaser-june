// How the dots in the grid's corner move, frame by frame, and what is said of a full set (plan 2027-01-01-cc-guess-dots, Design 8): what
// plays after a move, and that nothing does after anything else.
import { DOTS, PER_DOT } from './categoryDots.mjs';

/** In the page, from its first frame on: each change in how the corner's dots are drawn, in the full set's line and in the status line, with its time; and when something on them starts to play, which a page busy loading may draw no frame of. */
const watch = perDot => {
  const seen = window.__dotsSeen = { states: [], set: [], status: [], played: [] };
  const { animate } = Element.prototype;
  Element.prototype.animate = function (...how) { if (this.closest('[data-category-dots]')) seen.played.push(performance.now()); return animate.apply(this, how); };
  const note = (list, value) => { if (JSON.stringify(list.at(-1)?.value) !== JSON.stringify(value)) list.push({ at: performance.now(), value }); };
  (function tick() {
    const root = document.querySelector('td:has([data-moves]) [data-category-dots]');
    note(seen.states, root?.getClientRects().length ? [...root.querySelectorAll('[data-category-dot]')].map(dot => {
      const { transform, boxShadow, borderRadius } = getComputedStyle(dot);
      return {
        level: (1 - /^inset\((.+?)%/.exec(getComputedStyle(dot.querySelector('[data-fill]')).clipPath)[1] / 100) * perDot,
        scale: transform === 'none' ? 1 : new DOMMatrix(transform).a, ring: boxShadow === 'none' ? null : parseFloat(borderRadius) > 0 ? 'round' : 'square',
      };
    }) : null);
    note(seen.set, document.querySelector('[data-set-live]')?.textContent ?? '');
    note(seen.status, document.querySelector('[data-spoken] > :first-child')?.textContent ?? '');
    requestAnimationFrame(tick);
  })();
};

/** Starts with the tab's next load, and again with every one after it. */
export const watchDots = ({ page }) => page('Page.addScriptToEvaluateOnNewDocument', { source: `(${watch})(${PER_DOT});` });

/** The page's time now. */
export const markDots = ({ evaluate }) => evaluate(() => performance.now());

/** What was seen since `mark` (without one: since the load), once nothing plays: `states` of the dots while in sight, the first as it stood then; `set` and `status`, the words those two lines turned to; `played`, how many animations began on the dots. */
export const dotsSince = async ({ evaluate, waitFor }, mark = 0) => {
  await waitFor(() => [...document.querySelectorAll('td:has([data-moves]) [data-category-dots]')].every(root => root.getAnimations({ subtree: true }).length === 0), 'the dots at rest', 6000);
  return evaluate(async mark => {
    for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve));
    const { states, set, status, played } = window.__dotsSeen;
    const since = list => list.filter(({ at }, i) => at >= mark || (list[i + 1]?.at ?? Infinity) >= mark);
    const words = list => list.filter(({ at, value }) => at >= mark && value !== '').map(({ value }) => value);
    return { states: since(states).filter(({ value }) => value).map(({ at, value }) => ({ at: Math.round(at), dots: value })), set: words(set), status: words(status), played: played.filter(at => at >= mark).length };
  }, mark);
};

const isWhole = ({ dots }) => dots.every(({ level, scale, ring }) => Number.isInteger(level) && scale === 1 && !ring);
const isFull = ({ dots }) => dots.every(({ level }) => level === PER_DOT);
const levelsOf = ({ dots }) => dots.map(({ level }) => level).join('');

/** The levels they stood at one after another, when none moved in between; else null. */
export const jumps = ({ states }) => (states.every(isWhole) ? states.map(levelsOf) : null);
/** Nothing played and no full set was said. They may have changed at once. */
export const isQuiet = seen => seen.states.length > 0 && jumps(seen) !== null && seen.played === 0 && seen.set.length === 0;

/** How one dot filled while the others kept still: from and to which level, whether it only rose, its largest size, whether it had a ring. Null when another moved. */
export function riseOf({ states }, category) {
  const i = Object.keys(DOTS).indexOf(category);
  if (!states.every(({ dots }) => isWhole({ dots: dots.filter((_, other) => other !== i) }))) return null;
  const own = states.map(({ dots }) => dots[i]), moving = own.findIndex(({ level, scale }) => !Number.isInteger(level) || scale !== 1);
  // It may drop first, when the dots had started again meanwhile.
  const risen = own.slice(moving).map(({ level }) => level);
  return {
    from: moving < 0 ? null : Math.floor(own[moving].level), to: own.at(-1).level, between: new Set(risen.filter(level => !Number.isInteger(level))).size,
    onlyRose: risen.every((level, n) => n === 0 || level >= risen[n - 1]), largest: Math.max(...own.map(({ scale }) => scale)), ring: own.find(({ ring }) => ring)?.ring ?? null,
  };
}

/** A full set: how long all five stood full (ms), the levels before and after, in which order each was largest, and whether one came back full later. */
export function setOf({ states }) {
  const first = states.findIndex(isFull), after = states.findIndex((state, i) => i > first && !isFull(state));
  if (first < 0 || after < 0) return null;
  const peak = i => states.toSorted((a, b) => b.dots[i].scale - a.dots[i].scale)[0];
  return {
    ms: states[after].at - states[first].at, before: levelsOf(states[Math.max(0, first - 1)]), after: levelsOf(states.at(-1)), again: states.slice(after).some(isFull),
    wave: states[0].dots.map((_, i) => [peak(i).at - states[first].at, Math.round(peak(i).dots[i].scale * 100) / 100]),
  };
}
