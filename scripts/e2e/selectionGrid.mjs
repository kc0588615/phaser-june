// The evidence grid as a check sees and touches it: its cells by place, strokes, taps and the three buttons (selection.mjs, selectionKeys.mjs).
// A cell is named by its row and column as drawn: '03' is the first row's last answer.
import { inBothThemes } from '../axe.mjs';
import { dragAlong } from './drag.mjs';
import { savedRounds } from './savedRounds.mjs';

export const PHONE = [390, 844], DESKTOP = [1280, 800];
/** A finger's pace; one that crosses the grid in two or three events; and a tap. */
export const STEADY = { px: 12, ms: 16 }, FAST = { px: 130, ms: 16 }, TAP = { px: 1, ms: 1, rest: 60 };
/** What a lift sets off (its click, the rows' order) has come by then. */
export const AFTER_LIFT_MS = 300;

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
export const sorted = cells => [...cells].sort().join(' ');

/** In the page: the grid's cells by place, the bar and what stands still around them. */
const readGrid = () => {
  const box = el => { const { left, top, right, bottom } = el.getBoundingClientRect(); return { left, top, right, bottom }; };
  const rows = [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')];
  const bar = document.querySelector('[data-selection-bar]');
  const cells = Object.fromEntries(rows.flatMap((row, r) => [...row.querySelectorAll('td[data-tag]')].map((td, c) => [`${r}${c}`, {
    ...box(td), key: `${row.dataset.suspect}:${td.dataset.tag}`, selected: td.hasAttribute('data-selected'), guess: td.dataset.pencil ?? null, highlighted: td.hasAttribute('data-highlight'),
  }])));
  return {
    cells, rows: rows.map(row => ({ id: Number(row.dataset.suspect), ...box(row) })), board: box(document.querySelector('section[aria-label="Game board"]')),
    lit: Object.keys(cells).filter(name => cells[name].selected),
    guesses: Object.fromEntries(Object.entries(cells).filter(([, { guess }]) => guess).map(([name, { guess }]) => [name, guess])),
    picked: Number(rows.find(row => row.querySelector('[data-pill][aria-pressed="true"]'))?.dataset.suspect ?? 0),
    bar: bar && {
      name: bar.getAttribute('aria-label'), ...box(bar),
      buttons: [...bar.querySelectorAll('button')].map(button => {
        const at = box(button), x = (at.left + at.right) / 2, y = (at.top + at.bottom) / 2;
        return { text: button.textContent, x, y, ...at, onTop: button.contains(document.elementFromPoint(x, y)), inView: at.left >= 0 && at.top >= 0 && at.right <= innerWidth && at.bottom <= innerHeight };
      }),
    },
  };
};

/** The grid in one tab, with a game on Africa. */
export function gridIn(tab, { base, seed, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const game = savedRounds(tab, { base, seed, origin: 'africa' });
  const read = () => evaluate(readGrid);
  /** The grid once every move sent is in it: moves come with a frame and are drawn by the next, and two looks in a row agree. */
  const readDrawn = async () => {
    for (let last = null; ;) {
      await evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
      const now = await read();
      if (last && sorted(now.lit) === sorted(last.lit)) return now;
      last = now;
    }
  };
  const clueNow = () => evaluate(() => window.__cc.clue());
  const setSize = async ([width, height]) => {
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width < 600 ? 2 : 1, mobile: width < 600 });
    // Once the board and the rows have stood still for ten frames: the board draws itself again.
    await waitFor(async (width, height) => {
      const places = () => [...document.querySelectorAll('section[aria-label="Game board"], section[aria-label="Game board"] canvas, tr[data-suspect]')].flatMap(el => { const { top, width, height } = el.getBoundingClientRect(); return [top, width, height]; }).join();
      for (let still = 0, last = ''; still < 10;) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        const now = places();
        still = now === last ? still + 1 : 0;
        last = now;
      }
      return innerWidth === width && innerHeight === height;
    }, `the size ${width}x${height}`, 10_000, width, height);
  };
  /** One stroke through these places: cells by name (their middles), or points. `up`: the grid after all its lift set off; with `look`, `down`: just before the lift (it takes time, which makes a tap a hold). */
  const stroke = async (places, { look = false, ...how } = STEADY) => {
    const { cells } = await read();
    const points = places.map(place => (typeof place === 'string' ? { x: (cells[place].left + cells[place].right) / 2, y: (cells[place].top + cells[place].bottom) / 2 } : place));
    let down = null;
    await dragAlong(page, points[0], points.slice(1).map(({ x, y }, i) => [x - points[i].x, y - points[i].y]), { ...how, beforeEnd: look ? async () => { down = await readDrawn(); } : null });
    await sleep(AFTER_LIFT_MS);
    return { down, up: await read() };
  };
  const tap = place => stroke([place], TAP).then(({ up }) => up);
  const press = async (text, how = TAP) => {
    const { bar } = await read();
    const button = bar?.buttons.find(other => other.text === text);
    if (!button) throw new Error(`no ${text} to press`);
    return stroke([{ x: button.x, y: button.y }], how).then(({ up }) => up);
  };
  const shoot = name => inBothThemes(tab, async theme => { await sleep(150); await screenshot(`70-select-${name}-${theme}.png`, tab); }).then(() => evaluate(() => { document.documentElement.dataset.theme = 'light'; }));
  const brief = ({ lit, guesses, picked, bar }) => ({ lit: sorted(lit), guesses, picked, bar: bar?.buttons.map(({ text }) => text).join() ?? null });
  const sameGuesses = (a, b) => JSON.stringify(a.guesses) === JSON.stringify(b.guesses);
  const ended = ({ lit, bar }) => lit.length === 0 && bar === null;
  return { game, read, clueNow, setSize, stroke, tap, press, shoot, brief, sameGuesses, ended };
}
