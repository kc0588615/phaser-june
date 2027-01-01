// The finished rounds the device keeps for the averages (src/components/clueGame/useFinishedRounds.ts), for the parts that
// look at them: what is kept, planting some, the test's own sums of them, and the journal's section as it reads.
import { JOURNAL } from './journalSheet.mjs';

/** Written out, not imported: a renamed key would lose what players have, so it must fail here. */
export const ROUND_PREFIX = 'critter-connect:round:v1:';
const REST_WORDS = 'The rest is back when this round ends.';
const CONTINENT_ROWS = [['africa', 'Africa'], ['asia', 'Asia'], ['europe', 'Europe'], ['north-america', 'North America'], ['south-america', 'South America'], ['oceania', 'Oceania']];
const GROUP_ROWS = [['mammalia', 'Mammals'], ['aves', 'Birds'], ['amphibia', 'Amphibians'], ['reptilia', 'Reptiles']];

/** In every page: keeps in the tab how each deal first ended, as the dev bridge says it. */
export const RECORD_ENDS = `setInterval(() => {
  try {
    const clue = window.__cc?.clue(), state = clue?.end && window.__cc.state();
    if (!state?.ready || state.boardSeed === null) return;
    const ends = JSON.parse(sessionStorage.getItem('e2e:ends') ?? '{}'), deal = state.boardSeed + ':' + clue.mysteryId;
    if (!(deal in ends)) sessionStorage.setItem('e2e:ends', JSON.stringify({ ...ends, [deal]: { found: clue.end.outcome === 'found', moves: clue.movesUsed } }));
  } catch { /* no board yet */ }
}, 50);`;
export const recordedEnds = ({ evaluate }) => evaluate(() => JSON.parse(sessionStorage.getItem('e2e:ends') ?? '{}'));

/** What is kept, by deal (`boardSeed:mysteryId`). A text that isn't JSON stays one. */
export const keptRounds = ({ evaluate }) => evaluate(prefix => Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => {
  const text = localStorage.getItem(key);
  try { return [key.slice(prefix.length), JSON.parse(text)]; } catch { return [key.slice(prefix.length), text]; }
})), ROUND_PREFIX);

/** Puts these on the device, by deal, and nothing else: what was kept is removed. A text goes in as it is. */
export const plantRounds = ({ evaluate }, rounds) => evaluate((prefix, rounds) => {
  for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
  for (const [deal, round] of Object.entries(rounds)) localStorage.setItem(prefix + deal, typeof round === 'string' ? round : JSON.stringify(round));
}, ROUND_PREFIX, rounds);

/** The deal on the board. */
export const dealNow = ({ evaluate }) => evaluate(() => `${window.__cc.state().boardSeed}:${window.__cc.clue().mysteryId}`);

/** What the section must say of these rounds. `kinds`: what a running round keeps back (`keptKinds`), none without one. */
export function averagesWanted(rounds, kinds = new Set()) {
  if (rounds.length === 0) return { sections: [], lines: ['Your next round is the first one counted.'] };
  const rowOf = (name, own) => {
    const finds = own.filter(({ found }) => found), moves = finds.reduce((sum, round) => sum + round.moves, 0);
    // One decimal, in whole numbers until the last step.
    return [name, finds.length ? String(Math.floor((20 * moves + finds.length) / (2 * finds.length)) / 10) : '–no finds yet', `${finds.length} of ${own.length}`];
  };
  const rowsOf = (names, keyOf) => names.flatMap(([key, name]) => { const own = rounds.filter(round => keyOf(round) === key); return own.length ? [rowOf(name, own)] : []; });
  const outside = rounds.filter(({ chapter }) => chapter === null);
  const held = [
    { title: null, rows: outside.length ? [rowOf('All rounds', outside)] : [] },
    { title: 'Continents', rows: rowsOf(CONTINENT_ROWS, ({ place }) => place), back: kinds.has('region') },
    { title: 'Animal groups', rows: rowsOf(GROUP_ROWS, ({ group }) => group), back: kinds.has('class') },
  ].filter(({ rows }) => rows.length);
  const first = new Date(Math.min(...rounds.map(({ at }) => Date.parse(at))));
  return {
    sections: held.filter(({ back }) => !back).map(({ title, rows }) => ({ title, rows })),
    lines: [
      ...(outside.length < rounds.length && !kinds.has('class') ? ['Chapter rounds count in their animal group only.'] : []),
      ...(held.some(({ back }) => back) ? [REST_WORDS] : []),
      `Rounds since ${first.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.`,
    ],
  };
}

/** The open journal's section, opened; null when there is none. In the form of `averagesWanted`. */
export const readAverages = ({ evaluate }) => evaluate(journal => {
  const root = document.querySelector(`${journal} details[data-averages]`);
  if (!root) return null;
  root.open = true;
  const words = el => el.textContent.replace(/\s+/g, ' ').trim();
  return {
    sections: [...root.querySelectorAll('tbody')].map(body => ({
      title: body.querySelector('th[scope="rowgroup"]') && words(body.querySelector('th[scope="rowgroup"]')),
      rows: [...body.querySelectorAll('tr:has(th[scope="row"])')].map(row => [...row.children].map(words)),
    })),
    lines: [...root.querySelectorAll('p')].map(words),
  };
}, JOURNAL);
