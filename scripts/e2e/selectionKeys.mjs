// Selecting hidden answers by keyboard (plan 2027-01-01-cc-guess-dots, Design 9): what the keys light up and set, where the focus stands,
// what is said aloud, and everything but a press that ends a selection: Enter, Escape, the focus landing elsewhere, a sheet, its last cell gone.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { keysOf } from './keys.mjs';
import { DESKTOP, PHONE, STEADY, gridIn, sorted } from './selectionGrid.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const GUIDE = '[data-guide-card]';

/** In the page: where the focus is (a cell by row and column, a name by its row, else the element), and what the selection's line says. */
const readFocus = () => {
  const at = document.activeElement, rows = [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')];
  const row = rows.indexOf(at.closest('tr[data-suspect]')), cell = at.closest('td[data-tag]');
  return {
    focus: cell ? `${row}${[...cell.parentElement.querySelectorAll('td[data-tag]')].indexOf(cell)}` : row >= 0 ? `name ${row}` : at.getAttribute('aria-label') ?? at.tagName,
    ring: at.matches(':focus-visible'), line: document.querySelector('[data-selection-live]').textContent,
  };
};

/** `lap(name)` notes the seconds since the last one. */
export async function checkSelectionKeys({ tab, base, seed, lap, check, screenshot }) {
  const { evaluate, waitFor } = tab;
  const { press } = keysOf(tab);
  const { game, read, setSize, stroke, press: pressButton, shoot, brief, sameGuesses, ended } = gridIn(tab, { base, seed, screenshot });
  const frames = () => evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
  const look = async () => { await frames(); return { ...await read(), ...await evaluate(readFocus) }; };
  const seen = ({ focus, line, ...grid }) => ({ ...brief(grid), focus, line });
  /** Presses each key in turn: a name, or `[name, { shift, ctrl }]`. */
  const keys = async (...list) => {
    for (const key of list) await press(...[key].flat());
    return look();
  };
  const SHIFT = { shift: true };
  const [LEFT, RIGHT, UP, DOWN] = ['Left', 'Right', 'Up', 'Down'].map(way => [`Arrow${way}`, SHIFT]);
  const focusCell = place => evaluate(([row, col]) => { document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')[row].querySelectorAll('td[data-tag]')[col].querySelector('button').focus(); }, [...place].map(Number));
  /** Each thing the selection's line has said since the last call, an emptied line left out. */
  const heard = () => evaluate(() => window.__heard.splice(0));
  const listen = () => evaluate(() => {
    window.__heard = [];
    window.__refocused = 0;
    new MutationObserver(() => { const text = document.querySelector('[data-selection-live]')?.textContent; if (text) window.__heard.push(text); }).observe(document.querySelector('[data-selection-live]'), { childList: true, subtree: true, characterData: true });
    document.addEventListener('focusin', () => { window.__refocused++; });
  });
  /** What the cells' buttons say of being selected, by place; and whether any cell tells more than the player's own guess. */
  const labels = () => evaluate(() => {
    const cells = [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')].flatMap((row, r) => [...row.querySelectorAll('td[data-tag]')].map((td, c) => ({ place: `${r}${c}`, td })));
    return { selected: cells.filter(({ td }) => /, selected\b/.test(td.querySelector('button')?.getAttribute('aria-label') ?? '')).map(({ place }) => place), tells: cells.filter(({ td }) => td.hasAttribute('data-hidden') && window.__cellWords(td).tells).map(({ place }) => place) };
  });

  // The second row's third answer is scouted, the last row's animal is ruled out. The tab is at the phone's size.
  await game.deal();
  const ids = (await read()).rows.map(({ id }) => id);
  await game.resumeWith(({ session }) => {
    const { suspects, orders } = session.round;
    orders[2].seen[suspects.indexOf(ids[1])] = true;
    session.round.marked = [ids[4]];
    session.pencil = { [`${ids[0]}:${orders[0].tag}`]: 'yes' };
  });
  await listen();

  // ---- Selecting ----

  const start = await look();
  {
    await focusCell('10');
    const out = await keys(RIGHT, RIGHT), named = await labels(), said = await heard();
    check('guesses: keys: Shift with the right arrow selects on from the focused answer, past a scouted one, and takes the focus along', sorted(out.lit) === '10 11 13' && out.focus === '13' && out.bar?.name === '3 answers selected' && sameGuesses(out, start), JSON.stringify(seen(out)));
    check('guesses: keys: it says how many are selected, each time', same(said, ['2 selected', '3 selected']) && out.line === '3 selected', JSON.stringify(said));
    check('guesses: keys: each selected answer says so in its name, and no answer\'s words or names tell more', sorted(named.selected) === '10 11 13' && named.tells.length === 0, JSON.stringify(named));
    const back = await keys(LEFT);
    check('guesses: keys: going back takes the last one out', sorted(back.lit) === '10 11' && back.focus === '11' && same(await heard(), ['2 selected']), JSON.stringify(seen(back)));
    const around = await keys(DOWN, LEFT, UP);
    check('guesses: keys: down, across and up, round to where it began', sorted(around.lit) === '10 11 20 21' && around.focus === '10', JSON.stringify(seen(around)));
    const plain = await keys('ArrowRight', 'ArrowDown', 'h');
    check('guesses: keys: plain arrows do nothing, and H highlights; both leave the selection', sorted(plain.lit) === '10 11 20 21' && plain.focus === '10' && plain.cells['10'].highlighted && sameGuesses(plain, start), JSON.stringify(seen(plain)));
    await keys('h', 'Escape');
    await focusCell('31');
    const atEdge = await keys(DOWN);
    await focusCell('30');
    const atSide = await keys(LEFT);
    check('guesses: keys: at a ruled-out animal\'s row and at the grid\'s edge Shift with an arrow goes nowhere', [atEdge, atSide].every(ended) && atEdge.focus === '31' && atSide.focus === '30', JSON.stringify([atEdge, atSide].map(seen)));
    await heard();
  }

  // ---- Setting ----

  for (const [key, value, words] of [['y', 'yes', '3 set to yes'], ['N', 'no', '3 set to no'], ['Delete', null, '3 cleared'], ['y', 'yes', '3 set to yes'], ['Backspace', null, '3 cleared']]) {
    await focusCell('20');
    const before = await keys(RIGHT, DOWN);
    await heard();
    const after = await keys(key);
    const expected = { ...before.guesses, ...Object.fromEntries(['20', '21', '31'].map(place => [place, value])) };
    const wanted = Object.entries(expected).filter(([, guess]) => guess).sort();
    check(`guesses: keys: ${key} on three selected answers: "${words}", the selection over, the focus where it was`, sorted(before.lit) === '20 21 31' && same(Object.entries(after.guesses).sort(), wanted) && ended(after) && after.focus === '31' && after.line === words && same(await heard(), [words]), JSON.stringify([before, after].map(seen)));
  }
  {
    await focusCell('02');
    const first = await keys('y');
    await focusCell('03');
    const second = await keys('y'), said = await heard();
    check('guesses: keys: with none selected Y sets the focused answer alone, and the same words are said again for the next', first.guesses['02'] === 'yes' && !first.guesses['03'] && second.guesses['03'] === 'yes' && same(said, ['1 set to yes', '1 set to yes']), JSON.stringify([said, ...[first, second].map(seen)]));
  }
  {
    await focusCell('20');
    const open = await keys(RIGHT);
    await evaluate(() => { window.__taken = []; window.addEventListener('keydown', event => { if (event.key !== 'Control') window.__taken.push([event.key, event.defaultPrevented]); }); });
    const after = await keys(['n', { ctrl: true }], ['y', { ctrl: true }]), taken = await evaluate(() => window.__taken);
    check('guesses: keys: Ctrl+N and Ctrl+Y stay the browser\'s', same(taken, [['n', false], ['y', false]]) && sameGuesses(after, open) && sorted(after.lit) === '20 21', JSON.stringify({ taken, after: seen(after) }));
    await keys('Escape');
  }
  lap('keys');

  // ---- What ends it ----

  for (const key of ['Enter', ' ']) {
    await focusCell('20');
    const open = await keys(RIGHT), after = await keys(key), again = await keys(key);
    check(`guesses: keys: ${key === ' ' ? 'Space' : key} on a selected answer only ends the selection; the next one pencils`, open.lit.length === 2 && ended(after) && sameGuesses(after, open) && after.line === '' && again.guesses['21'] === (key === ' ' ? 'no' : 'yes'), JSON.stringify([open, after, again].map(seen)));
  }
  {
    await focusCell('10');
    const open = await keys(RIGHT), within = await keys(['Tab', SHIFT]), onName = await keys(['Tab', SHIFT]);
    check('guesses: keys: Tab onto another selected answer keeps the selection, and onto a name ends it', open.focus === '11' && sorted(within.lit) === '10 11' && within.focus === '10' && ended(onName) && onName.focus === 'name 1' && sameGuesses(onName, open), JSON.stringify([open, within, onName].map(seen)));
    await keys(['Enter', SHIFT]);
    await waitFor(guide => Boolean(document.querySelector(guide)), 'the guide', 5000, GUIDE);
    await keys('Escape');
    const closed = await waitFor(guide => !document.querySelector(guide), 'the guide to close', 3000, GUIDE).catch(() => false);
    check('guesses: keys: Shift and Enter there opens the field guide, and one Escape closes it', closed);
  }
  {
    await focusCell('10');
    const open = await keys(RIGHT, LEFT), onward = await keys('Tab'), set = await keys('y');
    check('guesses: keys: Tab onto the answer that going back took out ends the selection, and Y there sets that answer alone', sorted(open.lit) === '10' && open.focus === '10' && ended(onward) && onward.focus === '11' && sameGuesses(onward, open) && same(Object.entries(set.guesses).sort(), Object.entries({ ...open.guesses, 11: 'yes' }).sort()), JSON.stringify([open, onward, set].map(seen)));
    await keys('Delete');
  }
  {
    await focusCell('10');
    const open = await keys(RIGHT);
    await evaluate(() => document.querySelector('main [data-notes]').focus());
    const onPanel = await look();
    check('guesses: keys: the focus landing in the panel ends it', open.lit.length === 2 && ended(onPanel) && /note/.test(onPanel.focus), JSON.stringify(seen(onPanel)));
  }
  for (const [name, button] of [['the menu', 'button[aria-label="Menu"]'], ['the witness notes', 'main [data-notes]']]) {
    // By a bare click, as assistive technology sends it: no press, and the focus stays on the answer.
    await focusCell('10');
    const open = await keys(RIGHT);
    await heard();
    await evaluate(button => document.querySelector(button).click(), button);
    await waitFor(() => Boolean(document.querySelector('[role="dialog"]')), name, 5000);
    const under = await look(), typed = await keys(RIGHT, DOWN, 'y', 'n');
    check(`guesses: keys: ${name} opening ends it, and under it the keys select and set nothing`, open.lit.length === 2 && under.focus === '11' && [under, typed].every(now => ended(now) && now.line === '' && sameGuesses(now, open)), JSON.stringify([open, under, typed].map(seen)));
    await keys('Escape');
    const closed = await waitFor(() => !document.querySelector('[role="dialog"]'), `${name} to close`, 3000).catch(() => false);
    const after = await look(), said = await heard();
    check(`guesses: keys: one Escape closes ${name}; nothing is lit again or said again`, closed && ended(after) && said.length === 0, JSON.stringify({ said, after: seen(after) }));
  }
  {
    // The field guide under the grid, with the focus on the name it was opened from.
    await evaluate(id => window.__pill(id).focus(), ids[2]);
    await keys(['Enter', SHIFT]);
    await waitFor(guide => Boolean(document.querySelector(guide)), 'the guide', 5000, GUIDE);
    await evaluate(guide => document.querySelector(`${guide} [data-guide-stop]`).click(), GUIDE);
    await waitFor(guide => document.querySelector(guide).dataset.guideCard === 'half' && document.querySelector(guide).getAnimations({ subtree: true }).length === 0, 'the guide under the grid', 5000, GUIDE);
    const { up: open } = await stroke(['00', '02']);
    const first = await keys('Escape'), stays = await evaluate(() => document.querySelector('section[aria-label="Game board"]').inert); // as long as the guide is open: one that closes is still in the page for a while
    check('guesses: keys: with a field guide open under the grid, Escape ends the selection and the guide stays', sorted(open.lit) === '00 01 02' && ended(first) && stays && sameGuesses(first, open), JSON.stringify({ stays, seen: [open, first].map(now => brief(now)) }));
    await keys('Escape');
    check('guesses: keys: the next Escape closes the guide', await waitFor(guide => !document.querySelector(guide), 'the guide to close', 3000, GUIDE).catch(() => false));
  }
  lap('what ends it, keys');

  // ---- Rows that re-order ----

  /** Rules the first row's animal out, or back in: the rows move, and the element with the focus is put in the page again. */
  const mark = async (id, ruledOut) => {
    const before = await evaluate(() => { window.__refocused = 0; return window.__rows().join(); });
    await evaluate((id, ruledOut) => window.__keyMark(id, ruledOut), id, ruledOut);
    await waitFor(before => window.__rows().join() !== before && document.getAnimations().every(({ effect }) => !effect?.target?.matches?.('tr[data-suspect]')), 'the rows to move', 5000, before);
    return { now: await look(), refocused: await evaluate(() => window.__refocused) };
  };
  const keysOfLit = ({ lit, cells }) => lit.map(place => cells[place].key).sort();
  const nameOfFocus = () => evaluate(() => document.activeElement.closest('tr[data-suspect]')?.dataset.suspect);
  {
    await focusCell('10');
    const open = await keys(RIGHT), out = await mark(ids[0], true), back = await mark(ids[0], false);
    check('guesses: keys: rows that re-order keep the selection on its animals\' answers, with the focus', open.lit.length === 2 && [out, back].every(({ now }) => same(keysOfLit(now), keysOfLit(open)) && now.cells[now.focus]?.key === open.cells['11'].key) && out.now.focus === '01' && out.refocused + back.refocused > 0, JSON.stringify([open, out.now, back.now].map(seen).concat(out.refocused, back.refocused)));
    await keys('Escape');
  }
  {
    await evaluate(id => window.__pill(id).focus(), ids[1]);
    const { up: open } = await stroke(['20', '21']);
    const out = await mark(ids[0], true), back = await mark(ids[0], false), focused = await nameOfFocus();
    check('guesses: keys: after a finger\'s drag, with the focus on a name, they keep it too', open.lit.length === 2 && [out, back].every(({ now }) => same(keysOfLit(now), keysOfLit(open))) && Number(focused) === ids[1] && out.refocused + back.refocused > 0, JSON.stringify([brief(open), seen(out.now), seen(back.now), out.refocused, back.refocused, focused]));
    const gone = await mark(ids[2], true), again = await mark(ids[2], false);
    check('guesses: keys: its animal ruled out ends it, and bringing that back lights nothing', [gone, again].every(({ now }) => ended(now)) && sameGuesses(again.now, open), JSON.stringify([gone.now, again.now].map(seen)));
  }
  lap('rows that move');

  // ---- The buttons ----

  {
    await stroke(['20', '22']);
    const buttons = await evaluate(() => [...document.querySelectorAll('[data-selection-bar] button')].map(button => [button.textContent, button.tabIndex, button.getAttribute('aria-keyshortcuts')]));
    await pressButton('No');
    const after = await look();
    check('guesses: the buttons name their keys and stay out of the Tab order', same(buttons, [['Yes', -1, 'Y'], ['No', -1, 'N'], ['Clear', -1, 'Delete']]), JSON.stringify(buttons));
    check('guesses: after a tap on No it is said, and the focus is on the selection\'s last answer, with no ring for a finger', ended(after) && after.focus === '22' && !after.ring && after.line === '3 set to no' && after.guesses['22'] === 'no', JSON.stringify({ ring: after.ring, ...seen(after) }));
  }

  // ---- A mouse and the keys; axe ----

  await setSize(DESKTOP);
  {
    await stroke(['00', '02'], { ...STEADY, way: 'mouse' });
    const on = await keys(DOWN);
    check('guesses: keys: after a mouse\'s drag the keys go on from its end, past a scouted answer', sorted(on.lit) === '00 01 02 22' && on.focus === '22', JSON.stringify(seen(on)));
    const set = await keys('y');
    check('guesses: keys: and Y sets them all', ended(set) && on.lit.every(place => set.guesses[place] === 'yes'), JSON.stringify(seen(set)));
  }
  await setSize(PHONE);
  await focusCell('20');
  const shown = await keys(RIGHT, DOWN);
  await shoot('by-keyboard');
  await inBothThemes(tab, async theme => {
    const axe = await runAxe(tab, AXE_TAGS);
    check(`guesses: a selection open, ${theme}: axe finds no WCAG 2.2 AA violations on the page`, shown.lit.length === 3 && axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
  });
  await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  lap('axe, keys');
}
