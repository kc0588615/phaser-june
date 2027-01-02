// Dragging over the grid's hidden answers under real touches and a mouse (plan 2027-01-01-cc-guess-dots, Design 9): what lights up while
// the finger is down, what Yes, No and Clear set, what a press that ends a selection does, and that a tap, a hold and a slide still do what they did.
// By keyboard: selectionKeys.mjs. Each path's cells are written out by hand.
import { dragAlong } from './drag.mjs';
import { SIZES } from './panel.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { AFTER_LIFT_MS, DESKTOP, FAST, PHONE, STEADY, TAP, gridIn, sleep, sorted } from './selectionGrid.mjs';

/** Longer than the hold that highlights a cell (1 s). */
const HOLD_MS = 1300;
const MIN_TARGET = { width: 56, height: 44 };
const ALL = [0, 1, 2, 3, 4].flatMap(row => [0, 1, 2, 3].map(col => `${row}${col}`));
/** Every cell in one stroke. */
const SNAKE = ['00', '03', '13', '10', '20', '23', '33', '30', '40', '43'];

/** `lap(name)` notes the seconds since the last one. */
export async function checkSelection({ tab, base, seed, lap, check, report, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const { game, read, clueNow, setSize, stroke, tap, press, shoot, brief, sameGuesses, ended } = gridIn(tab, { base, seed, screenshot });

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
    // Were it a tap too, the focus it gives the name would end the selection.
    ...[12, 20].map(px => [`${px} px over a border, onto a name`, [{ x: start.cells['20'].left + px / 2, y: nameOf(2).y }, { x: start.cells['20'].left - px / 2, y: nameOf(2).y }], ['20'], { px: 3 }]),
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
  // Chrome may still keep a tap's click back after a quick stroke, when the page is slow to answer. Here no click ever arrives, and the buttons must do without;
  // nor may one come late, when what the bar hid lies under the finger.
  await evaluate(() => {
    const keep = event => { event.stopImmediatePropagation(); window.__clicksKept.push(event.target.textContent); };
    window.__clicksKept = [];
    window.addEventListener('click', keep, true);
    window.__letClicks = () => window.removeEventListener('click', keep, true);
  });
  for (const [text, value] of [['Yes', 'yes'], ['No', 'no'], ['Clear', undefined]]) {
    const { up: open } = await stroke(['30', '32']), after = await press(text);
    check(`guesses: a tap on ${text} whose click never comes sets the lit cells`, sorted(open.lit) === '30 31 32' && ended(after) && ['30', '31', '32'].every(name => after.guesses[name] === value), JSON.stringify([open, after].map(brief)));
  }
  {
    const { up: open } = await stroke(['30', '32']), { x, y } = open.bar.buttons[0];
    const { up: away } = await stroke([{ x, y }, { x, y: y - 90 }], STEADY);
    check('guesses: a finger that slides off Yes before it lifts sets nothing', open.lit.length === 3 && sorted(away.lit) === sorted(open.lit) && sameGuesses(away, open), JSON.stringify([open, away].map(brief)));
    await press('Clear');
  }
  check('guesses: and no click comes after the lift', await evaluate(() => { window.__letClicks(); return window.__clicksKept.length === 0; }), JSON.stringify(await evaluate(() => window.__clicksKept)));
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
    // One that rests, as long as a hold, on an answer and then on a question.
    for (const [where, point] of [['an answer', at('00')], ['a question', heads]]) {
      await touch('touchStart', at('20'));
      await touch('touchMove', at('21'));
      await touch('touchMove', at('22'));
      await touch('touchStart', at('22'), point);
      await sleep(HOLD_MS);
      await touch('touchEnd');
      await sleep(AFTER_LIFT_MS);
      const rested = await read(), highlights = await evaluate(() => document.querySelectorAll('table[aria-label="Evidence"] [data-highlight]').length);
      check(`guesses: a second finger that rests on ${where} during a drag highlights nothing, and Yes, No and Clear come for the drag's cells`, highlights === 0 && sorted(rested.lit) === '20 21 22' && rested.bar !== null && sameGuesses(rested, before), JSON.stringify({ highlights, rested: brief(rested) }));
      const set = rested.bar ? await press('Yes') : rested;
      check(`guesses: and Yes then sets them, after a second finger on ${where}`, ended(set) && ['20', '21', '22'].every(name => set.guesses[name] === 'yes'), JSON.stringify(brief(set)));
      await stroke(['20', '22']);
      await press('Clear');
    }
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
    await evaluate(() => { window.__tapped = []; for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click']) window.addEventListener(type, ({ target }) => window.__tapped.push(`${type} ${target.textContent.slice(0, 8)}`), { capture: true, once: true }); });
    const cleared = await press('Clear');
    const isCleared = ended(cleared) && Object.keys(cleared.guesses).length === 0;
    // Failed once in some 250 taps, the cause unknown: whether its click came, and whether the selection ended after all, would tell.
    const why = isCleared ? null : { events: await evaluate(() => window.__tapped), secondLater: await sleep(1000).then(read).then(brief) };
    check(`${label}: a tap on Clear reaches it and ends the selection`, isCleared, JSON.stringify({ ...brief(cleared), ...why }));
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
