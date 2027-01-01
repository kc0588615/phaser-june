// Dragging over the grid's hidden answers under real touches and a mouse (plan 2027-01-01-cc-guess-dots, Design 9): what lights up while
// the finger is down, what Yes, No and Clear set, what ends a selection, and that a tap, a hold and a slide still do what they did.
// A cell is named by its row and column as drawn: '03' is the first row's last answer. Each path's cells are written out by hand.
import { inBothThemes } from '../axe.mjs';
import { dragAlong } from './drag.mjs';
import { SIZES } from './panel.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { savedRounds } from './savedRounds.mjs';

const PHONE = [390, 844], DESKTOP = [1280, 800];
/** A finger's pace; one that crosses the grid in two or three events; and a tap. */
const STEADY = { px: 12, ms: 16 }, FAST = { px: 130, ms: 16 }, TAP = { px: 1, ms: 1, rest: 60 };
/** Longer than the hold that highlights a cell (1 s). */
const HOLD_MS = 1300;
/** What a lift sets off (its click, the rows' order) has come by then. */
const AFTER_LIFT_MS = 300;
const MIN_TARGET = { width: 56, height: 44 };
const ALL = [0, 1, 2, 3, 4].flatMap(row => [0, 1, 2, 3].map(col => `${row}${col}`));
/** Every cell in one stroke. */
const SNAKE = ['00', '03', '13', '10', '20', '23', '33', '30', '40', '43'];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const sorted = cells => [...cells].sort().join(' ');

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

/** `lap(name)` notes the seconds since the last one. */
export async function checkSelection({ tab, base, seed, lap, check, report, screenshot }) {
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

  /** Strokes that must light exactly these cells while the finger is down and after, and change no guess. */
  const checkStrokes = async (label, strokes) => {
    for (const [name, places, cells, how] of strokes) {
      const before = await read();
      const { down, up } = await stroke(places, { ...STEADY, ...how, look: true });
      check(`guesses: ${label}: ${name} lights exactly the cells it crossed, while the finger is down and after`, sorted(down.lit) === sorted(cells) && sorted(up.lit) === sorted(cells), JSON.stringify({ expected: sorted(cells), down: brief(down), up: brief(up) }));
      check(`guesses: ${label}: ${name} changes no guess and picks no animal`, [down, up].every(now => sameGuesses(now, before) && now.picked === before.picked), JSON.stringify({ before: brief(before), up: brief(up) }));
      check(`guesses: ${label}: ${name}: Yes, No and Clear come once the finger lifts, if a cell is lit`, down.bar === null && (cells.length > 0 ? up.bar?.buttons.map(({ text }) => text).join() === 'Yes,No,Clear' && up.bar.name === `${cells.length} answer${cells.length === 1 ? '' : 's'} selected` : up.bar === null), JSON.stringify({ down: brief(down), up: brief(up), name: up.bar?.name }));
    }
  };
  /** Just over the border of a cell, `px` in all. */
  const over = async (name, px, across) => {
    const { [name]: cell } = (await read()).cells;
    const middle = { x: (cell.left + cell.right) / 2, y: (cell.top + cell.bottom) / 2 };
    return across ? [{ x: cell.right - px / 2, y: middle.y }, { x: cell.right + px / 2, y: middle.y }] : [{ x: middle.x, y: cell.bottom - px / 2 }, { x: middle.x, y: cell.bottom + px / 2 }];
  };
  /** Selects an L of three cells by `how`, then sets them by each button in turn: those three change, nothing else. */
  const checkButtons = async (label, how) => {
    for (const [text, value] of [['Yes', 'yes'], ['No', 'no'], ['Clear', null]]) {
      const before = await read();
      const { up } = await stroke(['20', '21', '31'], { ...STEADY, ...how });
      const after = await press(text, { ...TAP, ...how });
      const expected = Object.fromEntries(ALL.flatMap(name => { const guess = ['20', '21', '31'].includes(name) ? value : before.guesses[name]; return guess ? [[name, guess]] : []; }));
      check(`guesses: ${label}: ${text} sets all the lit cells and nothing else, and the selection is over`, sorted(up.lit) === '20 21 31' && JSON.stringify(after.guesses) === JSON.stringify(expected) && ended(after) && after.picked === before.picked, JSON.stringify({ before: brief(before), up: brief(up), after: brief(after), expected }));
    }
  };

  // ---- A finger on a phone ----

  // One answer scouted, in the second row, and the last row's animal ruled out; two guesses stand. No question is answered, so the rows keep their order.
  await game.deal();
  const dealtRows = (await read()).rows.map(({ id }) => id);
  await game.resumeWith(({ session }) => {
    const { suspects, orders } = session.round;
    orders[2].seen[suspects.indexOf(dealtRows[1])] = true;
    session.round.marked = [dealtRows[4]];
    session.pencil = { [`${dealtRows[0]}:${orders[1].tag}`]: 'yes', [`${dealtRows[4]}:${orders[0].tag}`]: 'no' };
  });
  const start = await read();
  check('guesses: the board made for this: the same rows, one answer scouted, the last animal ruled out, two guesses', start.rows.map(({ id }) => id).join() === dealtRows.join() && start.cells['12'].guess === null && sorted(Object.keys(start.guesses)) === '01 40', JSON.stringify(brief(start)));
  const below = { x: (start.cells['31'].left + start.cells['31'].right) / 2, y: start.board.bottom - 60 };
  const heads = { x: (start.cells['10'].left + start.cells['10'].right) / 2, y: start.rows[0].top - 20 };
  const nameOf = row => ({ x: start.cells[`${row}0`].left - 40, y: (start.rows[row].top + start.rows[row].bottom) / 2 });
  await checkStrokes('a finger', [
    ['across', ['00', '03'], ['00', '01', '02', '03']],
    ['down', ['00', '30'], ['00', '10', '20', '30']],
    ['across and back', ['20', '23', '21'], ['20', '21']],
    ['down and back to the first', ['03', '33', '03'], ['03']],
    ['an L', ['03', '23', '21'], ['03', '13', '23', '22', '21']],
    ['a loop', ['00', '01', '11', '10', '00'], ['00', '01', '11', '10']],
    ['a loop and its way back', ['00', '01', '11', '10', '00', '10', '11'], ['00', '01', '11']],
    ['down past a ruled-out animal and off the grid', ['31', below], ['31']],
    ['up onto the questions', ['10', heads], ['10', '00']],
    ['back onto a name', ['21', nameOf(2)], ['21', '20']],
    ['one cell, left for its name', ['30', nameOf(3)], ['30']],
    ['fast across', ['20', '23'], ['20', '21', '22', '23'], FAST],
    ['fast down', ['03', '33'], ['03', '13', '23', '33'], FAST],
    ['over a scouted answer', ['10', '13'], ['10', '11', '13']],
    ['down over a scouted answer', ['02', '32'], ['02', '22', '32']],
    ['from a scouted answer', ['12', '32'], []],
    ['from a ruled-out animal\'s cell', ['40', '00'], []],
    ...await Promise.all([12, 15, 20, 25].flatMap(px => [
      over('20', px, true).then(places => [`${px} px over a border, across`, places, ['20', '21'], { px: 3 }]),
      over('20', px, false).then(places => [`${px} px over a border, down`, places, ['20', '30'], { px: 3 }]),
    ])),
  ]);
  lap('strokes');

  await checkButtons('a finger', {});
  const afterButton = await tap('33');
  check('guesses: a tap right after a button pencils "yes" at once', afterButton.guesses['33'] === 'yes' && ended(afterButton), JSON.stringify(brief(afterButton)));

  // ---- What ends a selection, and what works right after one ----

  const selected = async () => (await stroke(['20', '23'])).up;
  const middleOf = ({ left, right, top, bottom }) => ({ x: (left + right) / 2, y: (top + bottom) / 2 });
  {
    // Yes at once after a flick: Chrome swallows a tap that comes soon after one it takes for a fling.
    const open = await selected(), yes = open.bar.buttons[0], [from, to] = ['30', '33'].map(name => middleOf(open.cells[name]));
    await dragAlong(page, from, [[to.x - from.x, 0]], { px: 30, ms: 16 });
    await sleep(100);
    const after = await stroke([{ x: yes.x, y: yes.y }], TAP).then(({ up }) => up);
    check('guesses: a tap on Yes 100 ms after a flick over four cells sets them', ended(after) && ['30', '31', '32', '33'].every(name => after.guesses[name] === 'yes') && after.guesses['20'] === open.guesses['20'], JSON.stringify([open, after].map(brief)));
    await stroke(['30', '32']);
    await press('Clear');
  }
  {
    const open = await selected(), tapped = await tap('00'), again = await tap('00');
    check('guesses: a tap on a cell only ends the selection: no guess changes', open.lit.length === 4 && ended(tapped) && sameGuesses(tapped, open), JSON.stringify({ open: brief(open), tapped: brief(tapped) }));
    check('guesses: the next tap pencils as ever', again.guesses['00'] === 'yes' && ended(again), JSON.stringify(brief(again)));
  }
  {
    const open = await selected(), tapped = await tap('21');
    check('guesses: so does a tap on a lit cell', open.lit.length === 4 && ended(tapped) && sameGuesses(tapped, open), JSON.stringify(brief(tapped)));
  }
  {
    const open = await selected(), named = await tap(nameOf(1)), dropped = await tap(nameOf(1));
    check('guesses: a tap on a name ends the selection and picks the animal, as ever', open.lit.length === 4 && ended(named) && sameGuesses(named, open) && named.picked === dealtRows[1] && dropped.picked === 0, JSON.stringify([open, named, dropped].map(brief)));
  }
  {
    const open = await selected(), { up } = await stroke(['00', '01']);
    check('guesses: a new drag starts a new selection', open.lit.length === 4 && sorted(up.lit) === '00 01' && sameGuesses(up, open), JSON.stringify(brief(up)));
    const off = await stroke(['31', below]).then(() => tap('00')), tapped = await tap('02');
    check('guesses: after a drag that ended off the grid, one tap ends it and the next pencils', ended(off) && sameGuesses(off, up) && tapped.guesses['02'] === 'yes', JSON.stringify([off, tapped].map(brief)));
  }
  {
    const before = await read(), { down, up } = await stroke(['20', '23'], { ...STEADY, end: 'cancel', look: true }), tapped = await tap('03');
    check('guesses: a drag the phone breaks off leaves nothing lit and no guess changed', down.lit.length === 4 && ended(up) && sameGuesses(up, before), JSON.stringify([down, up].map(brief)));
    check('guesses: a tap right after that pencils at once', tapped.guesses['03'] === 'yes', JSON.stringify(brief(tapped)));
  }
  {
    // A second finger comes down halfway, and moves too.
    const before = await read(), at = name => middleOf(before.cells[name]);
    const touch = async (type, ...points) => { await page('Input.dispatchTouchEvent', { type, touchPoints: points.map((point, i) => ({ ...point, id: i + 1 })) }); await sleep(30); };
    await touch('touchStart', at('20'));
    await touch('touchMove', at('21'));
    await touch('touchStart', at('21'), at('00'));
    await touch('touchMove', at('21'), at('03'));
    await touch('touchMove', at('22'), at('03'));
    await touch('touchEnd');
    await sleep(AFTER_LIFT_MS);
    const up = await read();
    check('guesses: a second finger that joins a drag adds no cell and changes no guess', sorted(up.lit) === '20 21 22' && sameGuesses(up, before), JSON.stringify(brief(up)));
    // Two fingers that come down together zoom the page.
    await touch('touchStart', at('11'));
    await touch('touchStart', at('11'), at('22'));
    for (let px = 8; px <= 48; px += 8) await touch('touchMove', { x: at('11').x - px, y: at('11').y - px }, { x: at('22').x + px, y: at('22').y + px });
    await touch('touchEnd');
    await sleep(AFTER_LIFT_MS);
    const pinched = await read(), zoom = await evaluate(() => visualViewport.scale);
    await page('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
    await waitFor(() => visualViewport.scale === 1, 'the page at its own size', 5000);
    check('guesses: two fingers on the grid zoom the page, select nothing and change no guess', zoom > 1.1 && ended(pinched) && sameGuesses(pinched, before), JSON.stringify({ zoom, pinched: brief(pinched) }));
    const tapped = await tap('13');
    check('guesses: and the grid takes taps again after it', tapped.guesses['13'] === 'yes', JSON.stringify(brief(tapped)));
  }
  {
    const open = await selected(), { up: held } = await stroke(['32'], { ...TAP, rest: HOLD_MS }), tapped = await tap('32');
    check('guesses: a hold right after a drag highlights the cell, ends the selection and changes no guess', open.lit.length === 4 && ended(held) && held.cells['32'].highlighted && sameGuesses(held, open), JSON.stringify(brief(held)));
    check('guesses: and a tap after that hold pencils', tapped.guesses['32'] === 'yes', JSON.stringify(brief(tapped)));
    const { down, up } = await stroke(['23', '20'], { ...STEADY, hold: HOLD_MS, look: true });
    check('guesses: a finger that moves after its hold was up selects nothing', down.lit.length === 0 && ended(up) && up.cells['23'].highlighted && sameGuesses(up, tapped), JSON.stringify(brief(up)));
  }
  {
    const open = await selected();
    await stroke([{ x: start.rows[3].left + 20, y: nameOf(3).y }, { x: start.rows[3].left + 90, y: nameOf(3).y }], { px: 6, ms: 16 });
    const { marked } = await clueNow(), slid = await read();
    check('guesses: a photo slid right after a drag rules its animal out, and the selection is over', open.lit.length === 4 && marked.includes(dealtRows[3]) && ended(slid) && sameGuesses({ guesses: Object.values(slid.guesses).sort() }, { guesses: Object.values(open.guesses).sort() }), JSON.stringify({ marked, slid: brief(slid) }));
  }
  lap('what ends it');

  // ---- An answer scouted while it is selected ----

  {
    const { session: { round: { orders, suspects } } } = game.firstDeal(), id = dealtRows[1];
    const key = col => `${id}:${orders[col].tag}`;
    const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: [orders[1].gem], beside: id }] });
    await game.resumeWith(save => { save.board = board; save.session.pencil = { [key(1)]: 'no' }; }, undefined, game.firstDeal());
    const { up } = await stroke(['10', '12']);
    const { counted } = await game.playAnd(swap, () => true);
    await evaluate(() => window.__gridRest());
    const after = await read(), seen = (await clueNow()).orders.map(order => order.seen[suspects.indexOf(id)]);
    check('guesses: a move scouts one of the three selected answers: that one goes dark, the others stay lit', sorted(up.lit) === '10 11 12' && counted && seen.join() === 'false,true,false,false' && sorted(after.lit) === '10 12' && after.bar?.name === '2 answers selected', JSON.stringify({ up: brief(up), after: brief(after), counted, seen }));
    await press('Yes');
    const { pencil } = await clueNow();
    check('guesses: Yes then sets those two, and the scouted one keeps the guess it was judged by', JSON.stringify(Object.entries(pencil).sort()) === JSON.stringify([[key(0), 'yes'], [key(1), 'no'], [key(2), 'yes']].sort()), JSON.stringify(pencil));
  }
  lap('scouted meanwhile');

  // ---- Every size, every cell ----

  await game.deal();
  const noted = report.guesses.sizes = {};
  for (const { size } of SIZES) {
    const label = `guesses: ${size.join('x')}`;
    await setSize(size);
    const before = await read();
    const { up } = await stroke(SNAKE, { px: 24, ms: 16 });
    const places = ({ rows, board }) => JSON.stringify([...rows, board].map(({ left, top, right, bottom }) => [left, top, right, bottom].map(Math.round)));
    const buttons = up.bar?.buttons ?? [];
    noted[size.join('x')] = { lit: up.lit.length, bar: up.bar && [up.bar.left, up.bar.top, up.bar.right, up.bar.bottom].map(Math.round), buttons: buttons.map(({ left, right, top, bottom }) => [right - left, bottom - top].map(Math.round)) };
    check(`${label}: one stroke lights all 20 answers`, sorted(up.lit) === sorted(ALL), JSON.stringify(brief(up)));
    check(`${label}: the three buttons are on screen, ${MIN_TARGET.height} px high, with nothing over them`, buttons.length === 3 && buttons.every(({ left, right, top, bottom, onTop, inView }) => bottom - top >= MIN_TARGET.height - 0.5 && right - left >= MIN_TARGET.width - 0.5 && onTop && inView), JSON.stringify(buttons));
    check(`${label}: they cover no answer`, up.bar !== null && Object.values(up.cells).every(cell => cell.left >= up.bar.right || cell.right <= up.bar.left || cell.top >= up.bar.bottom || cell.bottom <= up.bar.top), JSON.stringify(noted[size.join('x')]));
    check(`${label}: the rows and the board stand where they stood`, places(up) === places(before), JSON.stringify([places(before), places(up)]));
    if ([PHONE, [375, 548], DESKTOP].some(([width, height]) => width === size[0] && height === size[1])) await shoot(size.join('x'));
    const cleared = await press('Clear');
    check(`${label}: a tap on Clear reaches it and ends the selection`, ended(cleared) && Object.keys(cleared.guesses).length === 0, JSON.stringify(brief(cleared)));
  }
  lap('every size');

  // ---- A mouse ----

  await setSize(DESKTOP);
  const MOUSE = { way: 'mouse' };
  await checkStrokes('a mouse', [
    ['across', ['00', '03'], ['00', '01', '02', '03'], MOUSE],
    ['down and back', ['01', '41', '21'], ['01', '11', '21'], MOUSE],
    ['an L', ['03', '23', '21'], ['03', '13', '23', '22', '21'], MOUSE],
    ...await Promise.all([12, 25].flatMap(px => [
      over('20', px, true).then(places => [`${px} px over a border, across`, places, ['20', '21'], { px: 3, ...MOUSE }]),
      over('20', px, false).then(places => [`${px} px over a border, down`, places, ['20', '30'], { px: 3, ...MOUSE }]),
    ])),
  ]);
  await checkButtons('a mouse', MOUSE);
  {
    const open = (await stroke(['20', '23'], { ...STEADY, ...MOUSE })).up, clicked = (await stroke(['00'], { ...TAP, ...MOUSE })).up, again = (await stroke(['00'], { ...TAP, ...MOUSE })).up;
    check('guesses: a mouse: a click on a cell only ends the selection, the next one pencils', open.lit.length === 4 && ended(clicked) && sameGuesses(clicked, open) && again.guesses['00'] === 'yes', JSON.stringify([open, clicked, again].map(brief)));
    // Let go a few px outside the grid, too near to be a drag: the mouse coming back with no button down isn't one either.
    const { '33': cell, '30': far } = again.cells, y = (cell.top + cell.bottom) / 2;
    await stroke([{ x: cell.right - 2, y }, { x: cell.right + 6, y }], { px: 4, ms: 16, ...MOUSE });
    const mouse = (type, x, button, buttons) => page('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
    for (let x = cell.right - 2; x > far.left; x -= 12) await mouse('mouseMoved', x, 'none', 0);
    const hovered = await read();
    check('guesses: a mouse: with no button down it selects nothing', ended(hovered) && sameGuesses(hovered, again), JSON.stringify(brief(hovered)));
    await mouse('mousePressed', far.left + 20, 'right', 2);
    for (let x = far.left + 20; x < cell.right; x += 12) await mouse('mouseMoved', x, 'right', 2);
    await mouse('mouseReleased', cell.right - 10, 'right', 0);
    await sleep(AFTER_LIFT_MS);
    const right = await read();
    check('guesses: a mouse: its right button selects nothing', ended(right) && sameGuesses(right, again), JSON.stringify(brief(right)));
  }
  lap('mouse');

  // ---- A chapter's board ----

  await setSize(PHONE);
  await game.dealTurtles();
  const { up: turtles } = await stroke(['00', '03']);
  const set = await press('Yes');
  const said = await evaluate(() => document.querySelector('[data-spoken] > :first-child').textContent);
  check('guesses: the turtle board: a drag across lights its four answers, and Yes sets them', sorted(turtles.lit) === '00 01 02 03' && ended(set) && JSON.stringify(set.guesses) === JSON.stringify({ '00': 'yes', '01': 'yes', '02': 'yes', '03': 'yes' }), JSON.stringify([turtles, set].map(brief)));
  check('guesses: the first guesses of a round say what they are, and how many', said === 'Pencilled 4 guesses. Clear those colors next to their cards to see the real answers.', said);
  lap('turtles');
}
