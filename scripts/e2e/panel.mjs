// The evidence table and the picture panel up close (plans 2026-12-27-cc-picture-grid, 2026-12-31-cc-continent-panel), which
// are the same in a continent's rounds and a chapter's. On both: their sizes on every phone and window. On a continent's board:
// a question filling up to its answer, the answer cells in play and at the review, the mystery's row rising when a round ends,
// the room for the two cards, the panel starting anew with each round (a chapter loads a new board for each), and what only a
// continent or "Surprise me" deals: the longest name, the words of a sign that has no drawing, a drawn question in its three
// states, and four regions asked at once.
// On the chapter's: whether everything in the panel fits, what can be used when, its messages, and that it tells what each move
// brought, never early. Last, the page of every drawing (drawings.mjs). The quick loop for both; the game part plays whole
// rounds. It starts from boards of its own: a game saved in the tab, changed where a case needs it, then reloaded.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD, CHAPTER, EXPLORE_PATH as CHAPTER_PATH, RUN_KEY } from './chapterKeys.mjs';
import { checkDrawings } from './drawings.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { CONTINENTS, EXPLORE_KEY, savedRounds, seedFinder } from './savedRounds.mjs';

const CONTINENT = 'africa';
/** The phone most checks are made on. */
const PHONE = [390, 844];
/** What the layout gives each phone and window, in px, the same in every game. A changed number is a changed design. `room`: what
 *  is left under the first witness note, null where the notes are a drawer. */
export const SIZES = [
  { size: PHONE, panel: 150, head: 64, row: 44, photo: 40, board: 390 },
  { size: [360, 800], panel: 136, head: 64, row: 44, photo: 40, board: 360 },
  { size: [375, 667], panel: 98, head: 53, row: 34, photo: 30, board: 326 },
  { size: [360, 640], panel: 98, head: 53, row: 34, photo: 30, board: 299 },
  { size: [320, 720], panel: 98, head: 53, row: 43.6, photo: 39.6, board: 320 },
  { size: [320, 800], panel: 150, head: 64, row: 49.2, photo: 44, board: 320 },
  { size: [375, 548], panel: 42, head: 53, row: 34, photo: 30, board: 263 },
  { size: [375, 568], panel: 98, head: 53, row: 34, photo: 30, board: 227 },
  { size: [320, 568], panel: 98, head: 53, row: 34, photo: 30, board: 227 },
  { size: [844, 390], panel: 98, row: 34, photo: 30, board: 390 },
  { size: [768, 1024], panel: 150, row: 34, photo: 30 },
  { size: [900, 600], panel: 98, row: 34, photo: 30 },
  { size: [1024, 400], panel: 98, row: 40, photo: 36, room: null },
  { size: [1024, 520], panel: 98, row: 40, photo: 36, room: null },
  { size: [1024, 538], panel: 98, row: 40, photo: 36, room: 0 },
  { size: [1024, 540], panel: 98, row: 40.4, photo: 36.4 },
  { size: [1280, 600], panel: 98, row: 52, photo: 48, room: 2 },
  { size: [1280, 720], panel: 98, row: 52, photo: 48, room: 122 },
  { size: [1280, 800], panel: 150, row: 52, photo: 48, room: 150 },
  { size: [1280, 1080], panel: 150, row: 52, photo: 48, room: 430 },
];
/** The strip's height, and the smallest panel's. The lines the status line has room for: three from this height on, else two. */
const STRIP = 28, COMPACT_STRIP = 24, COMPACT_PANEL = 42, TALL_PANEL = 136;
const LONGEST_NAME = 'Yangtze Giant Softshell Turtle', LONGEST_ON_CONTINENTS = 'Southern Yellow-billed Hornbill';
/** Seeds tried for the round with four regions: one set of animals in 117 asks for as many. */
const FAR_SEEDS = 5000;
/** Notes put in the saved round: more than one row of the panel holds. */
const NOTES = 5;
/** What a region question's map shows once every region is answered (plan, Design 4): the regions on it, and those that
 *  are captions beside it instead. The smallest panel's map holds only the asked one. */
const MAPS = {
  2: { 'usa-canada': { on: ['usa-canada'], left: ['australia-nz', 'east-asia'] }, 'australia-nz': { on: ['australia-nz', 'east-asia'], left: ['usa-canada'] }, 'east-asia': { on: ['australia-nz', 'east-asia'], left: ['usa-canada'] } },
  3: { 'southeast-asia': { on: ['southeast-asia'], left: ['usa-canada'] }, 'usa-canada': { on: ['usa-canada'], left: ['southeast-asia'] } },
};
/** The phones that leave the least room beside the picture: it is large, or the screen is narrow. */
const NARROW = [[390, 844], [360, 800], [320, 720], [320, 800]];
/** How long after a move the panel must still show its news: a late mark comes well within it. */
const STAYS_MS = 2000;
const AUTO_KEY = 'critter-connect:auto-rule-out:v1';
/** Longer than a hint and the witness intro take to be read, one after the other. */
const INTRO_MS = 20_000;
const RISE_MS = 800;
/** A gem's flight to its question's head, and how long after the board settles the heads catch up (useShownOrders.ts). */
const FLIGHT_MS = 600;
/** Tries at one swipe: on a busy machine a scripted one can fall within a single long frame, and the board sees none. */
const SWIPES = 3;
/** The phones the screenshots are taken on. */
const SHOT_SIZES = [[390, 844], [375, 667]];

/** `watch(sessionId)` adds a tab to the run's console checks; `hints`: roundHint.ts, the status line's words; `importSrc`: a `src/` module's exports; `outDir`: the run's folder. */
export async function checkPanel({ browser, base, seed, setUpPage, watch, hints, importSrc, outDir, check, report, screenshot }) {
  const t0 = Date.now();
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  report.panel = { sizes: {} };
  try {
    const tab = await openPage(browser, browserContextId);
    const { page, evaluate, waitFor } = tab;
    watch(tab.sessionId);
    await setUpPage(page);

    const { load, saved, deal, firstDeal, resumeWith, steadyFrames } = savedRounds(tab, { base, seed, origin: CONTINENT });
    const setSize = ([width, height]) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width < 600 ? 2 : 1, mobile: width < 600 });

    /** The table, the notes and the board as they stand, in px. */
    const layout = () => evaluate(() => {
      const box = el => el?.getBoundingClientRect() ?? null;
      const tenth = n => Math.round(n * 10) / 10;
      const heights = selector => [...document.querySelectorAll(`table[aria-label="Evidence"] ${selector}`)].map(el => tenth(box(el).height));
      const inView = el => { const r = box(el); return r.width > 0 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
      const notes = [...document.querySelectorAll('[data-flight-target="notes"]')];
      const side = document.querySelector('section[aria-labelledby="side-notes"]');
      const first = side?.querySelector('ol > li, p');
      return {
        viewport: [innerWidth, innerHeight], heads: heights('thead th[data-tag]'), rows: heights('tr[data-suspect]'),
        photos: [...document.querySelectorAll('table[aria-label="Evidence"] [data-handle]')].map(el => tenth(box(el).width)),
        board: tenth(box(document.querySelector('section[aria-label="Game board"]')).height),
        room: side ? Math.round(box(side).bottom - parseFloat(getComputedStyle(side).paddingBottom) - box(first).bottom) : null,
        notes: { count: notes.length, tag: notes[0]?.tagName ?? null, inView: notes.every(inView), clipped: notes.some(el => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight), size: notes.map(el => [box(el).width, box(el).height].map(tenth)) },
        gems: [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => { const gem = th.querySelector(`[data-flight-target="${th.dataset.tag}"]`); return Boolean(gem) && inView(gem); }),
      };
    });
    const near = (a, b, slack = 0.5) => Math.abs(a - b) <= slack;
    const oneNotesButton = ({ notes }) => notes.count === 1 && notes.tag === 'BUTTON' && notes.inView && !notes.clipped && notes.size.every(side => Math.min(...side) >= 24);

    /** What the player sees now, on both phones, in light (`name`) and, unless `dark` is false, dark (`name`-dark). */
    const shoot = async (name, { dark = true } = {}) => {
      for (const size of SHOT_SIZES) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500)); // the board draws itself again
        const shot = theme => screenshot(`${name}-${size.join('x')}${theme === 'dark' ? '-dark' : ''}.png`, tab);
        if (dark) await inBothThemes(tab, shot);
        else await shot('light');
      }
      await setSize(PHONE);
    };
    /** axe on the page as it stands, or on `only` a part of it, in both themes; it is light again after. */
    const checkAxe = async (label, only) => {
      await inBothThemes(tab, async theme => {
        const axe = await runAxe(tab, AXE_TAGS, only);
        check(`panel: ${label}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
      });
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    };

    /** In the page: every question's head as it shows, whenever one changes, from here until `window.__stopHeads()`. */
    const watchHeads = () => evaluate(() => {
      const read = () => {
        const clue = window.__cc.clue();
        return [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => {
          const ring = th.querySelector('[data-count]');
          const arc = ring?.querySelector('circle:last-child');
          return {
            tag: th.dataset.tag, have: clue.orders.find(order => order.tag === th.dataset.tag).have, count: ring ? Number(ring.dataset.count) : null,
            arc: arc ? [arc.getAttribute('stroke-dasharray'), arc.getAttribute('pathLength')].join(' of ') : null,
            stamp: th.querySelector('[data-stamp]')?.dataset.stamp ?? null, word: th.querySelector('[data-stamp]')?.textContent ?? null, name: th.querySelector('button').getAttribute('aria-label'),
          };
        });
      };
      const seen = [read()];
      let on = true;
      const tick = () => {
        if (!on) return;
        const now = read();
        if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      window.__stopHeads = () => { on = false; return seen; };
    });
    /** Plays the move that clears most of these gem colors, and waits until the last gem has landed. */
    const playFor = async gems => {
      const played = await evaluate(async (gems, swipes) => {
        const cc = window.__cc;
        const wanted = move => move.colors.filter(color => gems.includes(color)).length;
        const move = cc.validMoves().reduce((best, other) => (!best || wanted(other) > wanted(best) ? other : best), null);
        for (let tries = 1; ; tries++) {
          const { counted, timedOut, blocked } = await cc.drag(move, { input: 'touch', timeoutMs: 30_000 });
          if (counted || timedOut || blocked || tries === swipes) return { counted, timedOut, blocked, tries };
        }
      }, gems, SWIPES);
      await evaluate(() => new Promise(resolve => setTimeout(resolve, 900))); // the flights, or the catch-up after them
      return played;
    };

    const checkFilling = async () => {
      // Two questions one gem short of their answer, a Yes and a No, so both stamps are seen. Auto rule-out stays off the rows' way.
      await deal();
      const { orders, suspects, mysteryId } = await evaluate(() => window.__cc.clue());
      const truth = order => order.row[suspects.indexOf(mysteryId)];
      const short = [true, false].map(yes => orders.find(order => truth(order) === yes)).filter(Boolean);
      check('panel: this deal has a question the camera answers Yes and one it answers No', short.length === 2, JSON.stringify(orders.map(order => [order.tag, truth(order)])));
      await resumeWith(save => { for (const order of save.session.round.orders) if (short.some(({ tag }) => tag === order.tag)) order.have = save.session.round.rules.orderSize - 1; });
      await waitFor(() => document.querySelectorAll('[data-count="19"]').length > 0, 'the rings at 19', 5000).catch(() => null);
      await steadyFrames();
      await watchHeads();
      const moves = [];
      for (let i = 0; i < 12 && await evaluate(tags => window.__cc.clue().orders.some(order => tags.includes(order.tag) && !order.answer), short.map(({ tag }) => tag)); i++) {
        const open = await evaluate(tags => window.__cc.clue().orders.filter(order => tags.includes(order.tag) && !order.answer).map(order => order.gem), short.map(({ tag }) => tag));
        moves.push(await playFor(open));
      }
      const seen = await evaluate(() => window.__stopHeads());
      const { orders: after } = await evaluate(() => window.__cc.clue());
      const last = seen.at(-1);
      const all = seen.flat();
      const size = after.length && 20;
      report.panel.filling = { moves, changes: seen.length, last };
      check('panel: every move played counts', moves.length > 0 && moves.every(move => move.counted && !move.timedOut && !move.blocked), JSON.stringify(moves));
      check('panel: a ring shows its question\'s gems once they land, never more, and its arc and spoken name say the same', all.filter(head => head.count !== null).length > 0
        && all.every(head => head.count === null || (head.count <= head.have && head.arc === `${head.count} ${size} of ${size}` && head.name.includes(`${head.count} of ${size} gems`)))
        && last.every(head => head.count === null || head.count === head.have), JSON.stringify(last));
      check('panel: a ring trails the rules while its gems are in the air, then grows', seen.some(heads => heads.some(head => head.count !== null && head.count < head.have)) && last.some((head, i) => head.count !== null && head.count > seen[0][i].count), JSON.stringify({ first: seen[0], last }));
      const early = all.filter(head => head.stamp !== null && head.have < size);
      check('panel: no answer shows before its question is full, and a head shows a ring or an answer, never both', early.length === 0 && all.every(head => (head.count === null) !== (head.stamp === null)), JSON.stringify(early.slice(0, 2)));
      for (const { tag } of short) {
        const order = after.find(other => other.tag === tag);
        const head = last.find(other => other.tag === tag);
        const word = truth(order) ? 'Yes' : 'No';
        check(`panel: a full question the camera answers ${word} is stamped ${word}, and its name says so`, order.answer === word.toLowerCase() && head.stamp === word.toLowerCase() && head.word === word && head.name.includes(`The camera says ${word}`), JSON.stringify({ order: { have: order.have, answer: order.answer }, head }));
      }
    };

    /** Every answer cell as it stands: its words and names (`__cellWords`), its box and its ground. */
    const cellsNow = () => evaluate(() => [...document.querySelectorAll('table tr[data-suspect] td[data-tag]')].map(td => {
      const [style, button, dot, word] = [getComputedStyle(td), td.querySelector('button'), td.querySelector('[data-dot]'), td.querySelector('[data-word]')];
      const box = el => { const r = el.getBoundingClientRect(); return [r.width, r.height].map(Math.round); };
      return {
        id: Number(td.closest('tr').dataset.suspect), tag: td.dataset.tag, hidden: td.hasAttribute('data-hidden'), ...window.__cellWords(td), text: td.textContent.trim(), name: button?.getAttribute('aria-label') ?? null,
        dot: dot ? box(dot) : null, size: box(td), button: button ? box(button) : null, edges: [td, button].some(el => el && getComputedStyle(el).outlineStyle !== 'none') || style.boxShadow !== 'none',
        ground: style.backgroundColor, ring: style.boxShadow, fits: !word || word.getBoundingClientRect().width <= td.getBoundingClientRect().width,
      };
    }));

    /** The table mid-round, then at the review: two questions answered, one of them scouted on all five animals, one half scouted. */
    const checkCells = async () => {
      await deal();
      const { orders, suspects, mysteryId } = await evaluate(() => window.__cc.clue());
      const at = suspects.indexOf(mysteryId);
      const yesOf = ({ id, tag }) => orders.find(order => order.tag === tag).row[suspects.indexOf(id)];
      // Both answers of the camera's, and both kinds of animals' answers, so every look is on screen.
      const answered = [true, false].map(yes => orders.find(order => order.row[at] === yes && order.row.some(other => other !== yes)));
      check('panel: this deal has a question answered Yes and one answered No, each with an animal that differs', answered.every(Boolean), JSON.stringify(orders.map(order => [order.tag, order.row])));
      const half = orders.find(order => !answered.includes(order));
      const out = suspects.find((_, i) => answered[0].row[i] !== answered[0].row[at]);
      await resumeWith(({ session: { round } }) => {
        for (const order of round.orders) {
          const i = answered.findIndex(({ tag }) => tag === order.tag);
          if (i >= 0) Object.assign(order, { have: round.rules.orderSize, answer: order.row[at] ? 'yes' : 'no' });
          if (i === 0) order.seen = order.seen.map(() => true);
          if (i === 1 || order.tag === half.tag) order.seen = order.seen.map((_, n) => n % 2 === 0);
        }
        round.marked = [out];
      });
      await waitFor(() => document.querySelectorAll('[data-stamp]').length === 2, 'the two answers', 5000);
      await new Promise(resolve => setTimeout(resolve, 1800)); // a landed column's flash
      const cells = await cellsNow();
      const [open, told] = [cells.filter(cell => cell.hidden), cells.filter(cell => !cell.hidden)];
      check('panel: an unknown answer is a 6 px dot in a named button that fills its cell', open.length > 0 && open.every(cell => cell.dot?.join() === '6,6' && cell.button.join() === cell.size.join() && Math.min(...cell.size) >= 24 && /not scouted/.test(cell.name ?? '')), JSON.stringify(open));
      check('panel: an unknown answer says neither yes nor no, in its words or its names', open.every(cell => !cell.tells), JSON.stringify(open.filter(cell => cell.tells)));
      check('panel: a scouted answer is the word Yes or No, as in the records, and fits its cell', told.length >= 8 && told.every(cell => cell.text === (yesOf(cell) ? 'Yes' : 'No') && cell.word === cell.text && cell.fits), JSON.stringify(told));
      check('panel: no cell has a box: no fill, no edge', cells.every(cell => cell.ground === 'rgba(0, 0, 0, 0)' && !cell.edges), JSON.stringify(cells.filter(cell => cell.ground !== 'rgba(0, 0, 0, 0)' || cell.edges)));
      const ink = await evaluate(() => Object.fromEntries([...document.querySelectorAll('table tr[data-suspect]')].map(row => [row.dataset.suspect, [...new Set([...row.querySelectorAll('[data-name], [data-word]')].map(el => getComputedStyle(el).color))]])));
      check('panel: a ruled-out animal\'s name and words are all one grey, and only its', ink[out].length === 1 && ink[mysteryId].length > 1, JSON.stringify(ink));
      // The player's own guess, by tapping a dot: yes?, no?, the dot again.
      const { id, tag } = open.find(cell => cell.id !== out);
      const guesses = [];
      for (let i = 0; i < 3; i++) {
        await evaluate((id, tag) => document.querySelector(`tr[data-suspect="${id}"] td[data-tag="${tag}"] button`).click(), id, tag);
        await new Promise(resolve => setTimeout(resolve, 150));
        const cell = (await cellsNow()).find(other => other.id === id && other.tag === tag);
        guesses.push({ text: cell.text, dot: Boolean(cell.dot), tells: cell.tells, named: /your guess (yes|no)/.exec(cell.name)?.[1] ?? null });
        if (i === 0) await shoot('31-table-mid');
      }
      check('panel: tapping a dot pencils "yes?", then "no?", then the dot is back, and the name says the guess', JSON.stringify(guesses) === JSON.stringify([['yes?', false, 'yes'], ['no?', false, 'no'], ['', true, null]].map(([text, dot, named]) => ({ text, dot, tells: false, named }))), JSON.stringify(guesses));
      await checkAxe('the table mid-round');

      await evaluate(id => window.__nameIt(id), mysteryId);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      await new Promise(resolve => setTimeout(resolve, 1800)); // the row's flash, the photo
      const review = await cellsNow();
      const isAnswered = cell => answered.some(order => order.tag === cell.tag);
      const same = cell => yesOf(cell) === orders.find(order => order.tag === cell.tag).row[at];
      const kinds = { same: review.filter(cell => isAnswered(cell) && same(cell)), other: review.filter(cell => isAnswered(cell) && !same(cell)), never: review.filter(cell => !isAnswered(cell)) };
      const error = await evaluate(() => { const probe = document.body.appendChild(document.createElement('i')); probe.style.color = 'var(--error)'; const color = getComputedStyle(probe).color; probe.remove(); return color; });
      const ringed = cell => cell.ring.includes(error) && /0px 0px 0px 2px inset/.test(cell.ring);
      const grounds = kind => [...new Set(kinds[kind].map(cell => cell.ground))];
      report.panel.review = { same: kinds.same.length, other: kinds.other.length, never: kinds.never.length, grounds: Object.fromEntries(Object.keys(kinds).map(kind => [kind, grounds(kind)])) };
      check('panel: at the review every cell says Yes or No, as in the records', review.length === 20 && review.every(cell => !cell.hidden && cell.text === (yesOf(cell) ? 'Yes' : 'No')), JSON.stringify(review.map(cell => [cell.id, cell.tag, cell.text])));
      check('panel: at the review an answer unlike the camera\'s stands on a ground of its own with a 2 px red ring, and no other has that ring', kinds.other.length >= 2 && kinds.other.every(ringed) && ![...kinds.same, ...kinds.never].some(ringed)
        && grounds('other').length === 1 && grounds('same').length === 1 && grounds('other')[0] !== grounds('same')[0], JSON.stringify(kinds));
      check('panel: at the review a question never answered has plain cells and a dash at its top', kinds.never.length === 10 && grounds('never').join() === 'rgba(0, 0, 0, 0)' && kinds.never.every(cell => !cell.edges)
        && (await evaluate(() => [...document.querySelectorAll('table thead [data-stamp="none"]')].map(stamp => stamp.closest('th').dataset.tag))).join() === orders.filter(order => !answered.includes(order)).map(order => order.tag).join(), JSON.stringify(kinds.never));
      const key = await evaluate(card => document.querySelector(`${card} [aria-labelledby="end-key"]`)?.innerText ?? null, CARD);
      check('panel: the round-end key explains the red ring and speaks of no stripes', /red ring/i.test(key ?? '') && !/stripe/i.test(key), key);
      await click(`${CARD} [data-end-stop]`); // the whole table in sight
      await new Promise(resolve => setTimeout(resolve, 500));
      await checkAxe('the table at the review');
      await shoot('31-table-end');
    };

    /** An animal ruled out just after the move, while its gems still fly to the heads: the row waits for them. */
    const checkWaiting = async () => {
      await deal();
      await steadyFrames();
      const seen = await evaluate(async swipes => {
        const cc = window.__cc;
        cc.speed(4);
        const gems = cc.clue().orders.map(order => order.gem);
        const move = cc.validMoves().find(other => other.colors.some(color => gems.includes(color)));
        const settled = () => cc.events(200).filter(event => event.name === 'clue-board-settled').length;
        const before = settled();
        window.__watchRows();
        let drag, tries = 0;
        do {
          tries++;
          let over = false;
          drag = cc.drag(move, { input: 'touch', timeoutMs: 30_000 }).finally(() => { over = true; });
          // Its flights slowed down, a gem is still in the air when the board settles, and the heads catch up 600 ms after that.
          while (settled() === before && !over) {
            for (const gem of document.querySelectorAll('.ev-fly')) for (const flight of gem.getAnimations()) flight.playbackRate = 0.1;
            await new Promise(resolve => requestAnimationFrame(resolve));
          }
        } while (settled() === before && tries < swipes);
        const id = window.__rows()[0];
        const flying = window.__gridFlying();
        window.__keyMark(id, true);
        await drag;
        await window.__gridRest();
        await new Promise(resolve => setTimeout(resolve, 500));
        return { id, flying, tries, changes: window.__stopWatchingRows(), rows: window.__rows() };
      }, SWIPES);
      report.panel.waiting = seen;
      check('panel: this move settles with a gem still in the air', seen.flying, JSON.stringify(seen));
      check('panel: a row moves only once every gem has landed', seen.changes.length > 0 && seen.changes.every(change => !change.flying) && seen.rows.at(-1) === seen.id, JSON.stringify(seen));
    };

    /** Ends the round by a wrong name with the mystery's row at the bottom, and watches the rows to the round-end card. */
    const checkRise = async still => {
      const label = still ? 'with reduced motion' : 'with motion';
      await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
      await deal();
      const { mysteryId, suspects } = await evaluate(() => window.__cc.clue());
      const ruledOut = await evaluate(async id => {
        window.__keyMark(id, true);
        await window.__until(() => window.__rows().at(-1) === id);
        await new Promise(resolve => setTimeout(resolve, 500)); // the slide down
        return { caption: document.querySelector('table[aria-label="Evidence"] caption').textContent, rows: window.__rows() };
      }, mysteryId);
      check(`panel: ${label}: the table's caption says one of the 5 is on camera and counts the ruled out`, /One of these 5 animals is on camera\. 1 ruled out\./.test(ruledOut.caption), ruledOut.caption);
      check(`panel: ${label}: a ruled-out animal's row goes to the bottom`, ruledOut.rows.at(-1) === mysteryId, JSON.stringify(ruledOut));
      await evaluate(id => {
        const all = () => [...document.querySelectorAll('table tr[data-suspect]')];
        const row = all().find(other => Number(other.dataset.suspect) === id);
        const photo = row.querySelector('img');
        const frames = [];
        let on = true;
        const tick = () => {
          if (!on) return;
          const now = document.querySelector(`table tr[data-suspect="${id}"]`);
          frames.push({
            at: performance.now(), top: now.getBoundingClientRect().top, rows: all().map(other => Number(other.dataset.suspect)), raised: now.classList.contains('z-30'), match: now.hasAttribute('data-match'),
            slides: all().some(other => other.getAnimations().length > 0), card: Boolean(document.querySelector('section[aria-labelledby="end-title"]')),
          });
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        window.__stopRise = () => {
          on = false;
          const now = document.querySelector(`table tr[data-suspect="${id}"]`);
          const notes = document.querySelectorAll('[data-flight-target="notes"]');
          return {
            frames, sameRow: now === row && now.querySelector('img') === photo, name: now.querySelector('button').getAttribute('aria-label'), matches: all().filter(other => other.hasAttribute('data-match')).length,
            firstTop: all()[0].getBoundingClientRect().top, notes: { count: notes.length, disabled: [...notes].every(button => button.disabled) }, stamps: [...document.querySelectorAll('table thead [data-stamp]')].map(stamp => stamp.dataset.stamp),
          };
        };
      }, mysteryId);
      await evaluate(id => window.__nameIt(id), suspects.find(id => id !== mysteryId));
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      const { frames, ...end } = await evaluate(() => new Promise(resolve => setTimeout(() => resolve(window.__stopRise()), 300)));
      const rising = frames.filter(frame => frame.raised);
      const others = rows => rows.filter(id => id !== mysteryId).join();
      const landed = frames.find(frame => frame.match);
      const brief = JSON.stringify({ ...end, before: ruledOut.rows, last: frames.at(-1), rising: rising.length, tops: rising.filter((_, i) => i % 6 === 0).map(frame => Math.round(frame.top)), ms: rising.length ? Math.round(rising.at(-1).at - rising[0].at) : 0 });
      report.panel[still ? 'still' : 'rise'] = JSON.parse(brief);
      check(`panel: ${label}: the round over, the mystery's row alone is outlined, first in the table, and its name starts "On camera"`, end.matches === 1 && frames.at(-1).match && frames.at(-1).rows[0] === mysteryId && end.name.startsWith('On camera: '), brief);
      check(`panel: ${label}: the other four keep their order, from the last move to the round-end card`, frames.every(frame => others(frame.rows) === others(ruledOut.rows)), brief);
      check(`panel: ${label}: the row is moved, not drawn anew, its photo too`, end.sameRow, brief);
      check(`panel: ${label}: the outline comes before the card, and the card after it`, Boolean(landed) && !landed.card && frames.at(-1).card, brief);
      if (still) check(`panel: ${label}: no row slides`, rising.length === 0 && !frames.some(frame => frame.slides), brief);
      else {
        check(`panel: ${label}: the row rises to the top in about ${RISE_MS} ms and never drops`, rising.length > 5 && near(rising.at(-1).at - rising[0].at, RISE_MS, 250) && rising.every((frame, i) => i === 0 || frame.top <= rising[i - 1].top + 1) && rising[0].top > landed.top + 100, brief);
      }
      check(`panel: ${label}: at the round-end card the notes button is still there, disabled, and questions never answered say so with a dash`, end.notes.count === 1 && end.notes.disabled && end.stamps.length === 4 && end.stamps.every(stamp => stamp === 'none'), brief);
      await page('Emulation.setEmulatedMedia', { features: [] });
    };

    // ---- The picture panel, played on the chapter's boards ----

    /** Round `n`'s board of this seed's run, from the deal. Kept in `dealt`, so a later case can start from it in one load. */
    const dealt = {};
    const dealChapter = async n => {
      await load(async () => {
        await evaluate((runKey, boardKey, run) => window.addEventListener('pagehide', () => { sessionStorage.setItem(runKey, JSON.stringify(run)); sessionStorage.removeItem(boardKey); }), RUN_KEY, BOARD_KEY, { v: 1, chapter: CHAPTER, seed, at: (n - 1) * 3 + 1 });
        await page('Page.navigate', { url: `${base}${CHAPTER_PATH}` });
      });
      await waitFor((key, tags) => JSON.parse(sessionStorage.getItem(key))?.session.round.orders.map(order => order.tag).join() === tags, 'the chapter\'s round', 10_000, BOARD_KEY, (await evaluate(() => window.__cc.clue().orders.map(order => order.tag).join())));
      dealt[n] = await saved(BOARD_KEY);
    };
    /** Collects the round's first `count` notes, as the rules write them down. */
    const collect = (round, count) => { for (const note of round.notesLeft.splice(0, count)) { round.notes.push(note); round.log.push({ kind: 'note', note }); } };
    const outOfMoves = round => Object.assign(round, { movesLeft: 0, movesUsed: round.rules.moves, status: 'out-of-moves', log: [...round.log, { kind: 'out-of-moves' }] });
    const click = selector => evaluate(selector => document.querySelector(selector).click(), selector);
    const pillOf = id => `tr[data-suspect="${id}"] [data-pill]`;

    /** The panel as it stands: its sizes, its words, what may be used, and what doesn't fit its place. */
    const panelNow = () => evaluate(() => {
      const tenth = n => Math.round(n * 10) / 10;
      const box = el => el.getBoundingClientRect();
      const one = selector => document.querySelector(`[data-round-panel] ${selector}`);
      const panel = document.querySelector('[data-round-panel]');
      if (!panel) return { viewport: [innerWidth, innerHeight], panel: null };
      const [label, strip, rule, words, also] = ['label', 'strip', 'rule', 'words', 'also'].map(name => one(`[data-panel-${name}]`));
      const chips = [...panel.querySelectorAll('[data-chip]')];
      const notes = [...document.querySelectorAll('[data-flight-target="notes"]')];
      const ticker = document.querySelector('button[aria-label="Pause the clue line"]');
      const lineShown = ticker?.checkVisibility() ?? false;
      const text = ticker?.querySelector('[data-line]');
      const facts = [...panel.querySelectorAll('[data-panel-stamp], [data-panel-caption]')];
      const inside = el => box(el).left >= box(panel).left - 0.5 && box(el).right <= box(panel).right + 0.5 && box(el).top >= box(panel).top - 0.5 && box(el).bottom <= box(panel).bottom + 0.5;
      const whole = el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
      const parts = [label, ...(lineShown ? [ticker] : []), strip];
      const menu = one('button[aria-label="Menu"]');
      const meets = (a, b) => box(a).left < box(b).right - 0.5 && box(b).left < box(a).right - 0.5 && box(a).top < box(b).bottom - 0.5 && box(b).top < box(a).bottom - 0.5;
      /** How much of an asked region lies under the menu button, in px. */
      const under = region => {
        const at = region.getScreenCTM().inverse(), { left, top, right, bottom } = box(menu);
        let hidden = 0;
        for (let x = left; x <= right; x++) for (let y = top; y <= bottom; y++) if (region.isPointInFill(new DOMPoint(x, y).matrixTransform(at))) hidden++;
        return hidden;
      };
      const misfits = [
        ...(document.querySelectorAll('button[aria-label="Menu"]').length === 1 && Boolean(menu) === lineShown ? [] : ['the menu button is not on the picture, or, in the smallest panel, not in the table\'s corner alone']),
        ...[label, rule, words, ...chips, ...facts, ...(lineShown ? [ticker] : []), ...panel.querySelectorAll('[data-panel-picture] [data-sign]')].filter(el => el && menu && meets(menu, el)).map(el => `under the menu button: ${el.dataset.sign ?? el.textContent}`),
        ...[...panel.querySelectorAll('[data-panel-picture] [data-region]')].filter(el => menu && under(el) > 0).map(el => `under the menu button: ${el.dataset.region}`),
        ...(/\d+ (of|\/) 20|\d+\/20/.test(panel.innerText) ? ['a gem count in the panel'] : []),
        ...[label, rule, words, ...notes, ...chips, ...facts.filter(el => el.dataset.panelCaption !== undefined)].filter(el => el && !whole(el)).map(el => `cut: ${el.textContent}`),
        ...[menu, label, rule, words, also, ...notes, ...facts, one('[data-panel-picture]'), ...(lineShown ? [ticker] : [])].filter(el => el && !inside(el)).map(el => `outside: ${el.textContent}`),
        // Each note stays reachable by Tab, so its small picture (as wide as the strip is high) must have room to show whole.
        ...(chips.length > 0 && chips[0].closest('ul').clientWidth < Math.floor(box(strip).height) ? [`no room for the notes: ${chips[0].closest('ul').clientWidth} px`] : []),
        ...parts.slice(1).filter((el, i) => box(el).top < box(parts[i]).bottom - 0.5).map(el => `overlaps: ${el.textContent.slice(0, 30)}`),
        ...[menu, rule, ...notes, ...chips, ...(lineShown ? [ticker] : [])].filter(el => el && Math.min(box(el).width, box(el).height) < 24).map(el => `small: ${el.textContent.slice(0, 30)}`),
      ];
      return {
        viewport: [innerWidth, innerHeight], kind: panel.dataset.roundPanel, label: label.textContent, height: tenth(box(panel).height), top: box(panel).top, strip: tenth(box(strip).height),
        rows: [...document.querySelectorAll('tr[data-suspect]')].map(el => tenth(box(el).height)), board: tenth(box(document.querySelector('section[aria-label="Game board"]')).height),
        facts: facts.map(el => el.innerText), words: words?.innerText ?? null, also: also && { text: also.textContent, whole: whole(also), alone: box(also).bottom <= box(label).top + 1 || box(label).bottom <= box(also).top + 1, first: box(also).top < box(label).top - 5 || box(also).right <= box(label).left }, picture: one('[data-panel-picture] [role="img"], [data-panel-picture] img')?.getAttribute('aria-label') ?? one('[data-panel-picture] img')?.alt ?? null, crossed: Boolean(one('[data-panel-picture] .animal-card-x')),
        rule: rule && { words: rule.textContent, disabled: rule.disabled }, chips: chips.map(el => ({ sign: el.dataset.chip, disabled: el.disabled })),
        notes: { count: notes.length, inPanel: notes.every(el => panel.contains(el)), disabled: notes.every(el => el.disabled) },
        line: lineShown ? { text: text.innerText, key: text.dataset.line, room: Math.floor((box(ticker).height + 0.5) / parseFloat(getComputedStyle(text).lineHeight)) } : null, ticker: Boolean(ticker) && panel.contains(ticker), sameTicker: ticker?.__first ?? false,
        misfits,
      };
    });
    /** The panel (or what `look` sees) once `ok(seen)`, or as it stands after 3 s. */
    const panelWhen = async (ok, look = panelNow) => {
      for (const end = Date.now() + 3000; ;) {
        const seen = await look();
        if (ok(seen) || Date.now() > end) return seen;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    };
    const isSize = size => seen => seen.viewport.join() === size.join();
    /** Marks the status line's element, so a later look tells whether it is still the same one. */
    const markTicker = () => evaluate(() => { document.querySelector('button[aria-label="Pause the clue line"]').__first = true; });

    /** Every size in turn, on the board as it is: what stands on it has the design's sizes. `game`: whose board. */
    const checkSizesOf = async game => {
      for (const want of SIZES) {
        const at = `${game}, at ${want.size.join('x')}`;
        await setSize(want.size);
        const isDesign = ({ around, ...seen }) => isSize(want.size)(seen) && near(seen.height, want.panel) && seen.top === 0 && near(seen.strip, want.panel === COMPACT_PANEL ? COMPACT_STRIP : STRIP) && seen.rows.length === 5 && seen.rows.every(h => near(h, want.row))
          && around.photos.length === 5 && around.photos.every(w => near(w, want.photo)) && (!want.head || around.heads.every(h => near(h, want.head))) && (!want.board || near(seen.board, want.board));
        const hasRoom = ({ around: { room } }) => !('room' in want) || (want.room === null ? room === null : room !== null && near(room, want.room, 1));
        const seen = report.panel.sizes[at] = await panelWhen(now => isDesign(now) && hasRoom(now), async () => ({ ...await panelNow(), around: await layout() }));
        check(`panel: ${at} the panel, its strip, the table's rows and photos${want.head ? ' and head' : ''}${want.board ? ' and the board' : ''} have the design's sizes`, isDesign(seen), JSON.stringify({ want, seen }));
        if ('room' in want) check(`panel: ${at} the first witness note ${want.room === null ? 'waits in a drawer' : 'fits under the table'}`, hasRoom(seen), JSON.stringify({ want, seen }));
        check(`panel: ${at} there is one notes button, in the panel, whole, in view and at least 24 px, and each question's gem is in view`, oneNotesButton(seen.around) && seen.notes.inPanel && seen.around.gems.length === 4 && seen.around.gems.every(Boolean), JSON.stringify(seen));
        check(`panel: ${at} everything in the panel fits`, seen.misfits.length === 0, JSON.stringify(seen.misfits));
      }
      await setSize(PHONE);
    };
    const isStart = seen => seen.kind === 'start' && seen.label === PANEL_TEXT.start && seen.notes.count === 1 && seen.notes.inPanel && seen.chips.length === 0 && seen.ticker;

    const checkSizes = async () => {
      const start = await panelNow();
      check('panel: a continent\'s round starts with a question of its own, an empty notes button and the status line, all in the panel', isStart(start), JSON.stringify(start));
      await shoot('31-panel-start', { dark: false });
      await checkSizesOf('a continent');
    };

    const checkChapterSizes = async () => {
      await dealChapter(1);
      const id = await evaluate(name => window.__cc.clue().suspects.find(id => document.querySelector(`tr[data-suspect="${id}"] [data-name]`).textContent.includes(name)), LONGEST_NAME);
      const start = await panelNow();
      check('panel: a chapter\'s round starts with a question of its own, an empty notes button and the status line, all in the panel', isStart(start), JSON.stringify(start));
      await checkAxe('a chapter\'s round at its start');
      await shoot('30-panel-start', { dark: false });
      await click(pillOf(id));
      await checkSizesOf('a chapter');
      await setSize(PHONE);
      await resumeWith(({ session: { round } }) => collect(round, NOTES), BOARD_KEY);
      await checkLongestName('a chapter', id, LONGEST_NAME);
    };

    /** Everything in place: the board's five notes, this longest name, and the button in both its words, at every size. */
    const checkLongestName = async (game, id, name) => {
      await click(pillOf(id));
      for (const { size, panel } of SIZES) {
        await setSize(size);
        for (const words of ['Rule out', 'Bring back']) {
          const lines = panel === COMPACT_PANEL ? 0 : panel >= TALL_PANEL ? 3 : 2;
          const fits = seen => isSize(size)(seen) && seen.kind === 'animal' && seen.label === name && seen.rule?.words === words && seen.chips.length === NOTES && seen.misfits.length === 0 && (lines === 0 ? seen.line === null : seen.line?.room >= lines)
            && seen.notes.count === 1 && seen.notes.inPanel && seen.facts.join() === (words === 'Rule out' ? '' : 'Ruled out') && seen.crossed === (words === 'Bring back') && seen.picture === name;
          const seen = await panelWhen(fits);
          check(`panel: ${game}, at ${size.join('x')} "${name}" with "${words}" fits whole: one notes button, controls of 24 px and up, ${lines || 'no'} lines of messages`, fits(seen), JSON.stringify(seen));
          await click('[data-panel-rule]'); // to the other word
        }
      }
      await setSize(PHONE);
    };

    /** The longest name on any continent, a letter longer than the longest turtle's. */
    const checkContinentName = async () => {
      const { id } = animals.find(({ name }) => name === LONGEST_ON_CONTINENTS);
      const game = savedRounds(tab, { base, origin: CONTINENT, seed: seedFor(CONTINENT, (_kinds, _mystery, { suspects, notesLeft }) => suspects.includes(id) && notesLeft.length >= NOTES) });
      await game.deal();
      await game.resumeWith(({ session: { round } }) => collect(round, NOTES));
      await checkLongestName('a continent', id, LONGEST_ON_CONTINENTS);
      await shoot('31-panel-longest-name');
    };

    /** A note whose sign has no drawing, its words on a card in the picture's place: the longest such sign Africa deals, and the one with the longest
     *  "or ...", whichever they are now. Then the words of every sign without a drawing, put in that card. */
    const checkWordsCard = async () => {
      const dealtNotes = new Map(); // by sign and its "or ...": the panel shows the same for each
      const keyOf = ({ sign, also }) => [sign, ...also].join();
      seedFor(CONTINENT, (_kinds, _mystery, { notesLeft }) => { for (const note of notesLeft) if (isUndrawn(note.sign)) dealtNotes.set(keyOf(note), note); return false; }, { orNull: true });
      const longest = lengthOf => [...dealtNotes.values()].reduce((best, note) => (lengthOf(note) > lengthOf(best) ? note : best));
      const undrawn = Object.keys(SIGNS).filter(sign => witnessSentence(sign) !== null && isUndrawn(sign)).map(signPhrase);
      report.panel.wordsCard = { undrawn: undrawn.length, shown: {} };
      for (const [name, wanted] of [['the longest', longest(({ sign }) => sign.length)], ['one with an "or"', longest(({ also }) => also.join(' or ').length)]]) {
        const isWanted = note => keyOf(note) === keyOf(wanted);
        const game = savedRounds(tab, { base, origin: CONTINENT, seed: seedFor(CONTINENT, (_kinds, _mystery, { notesLeft }) => notesLeft.some(isWanted)) });
        await game.deal();
        const { notesLeft } = game.firstDeal().session.round, last = notesLeft.findIndex(isWanted), note = notesLeft[last];
        await game.resumeWith(({ session: { round } }) => collect(round, last + 1)); // a saved round keeps its notes' order
        await click(chipOf(note.sign));
        const hasOr = note.also.length > 0;
        for (const { size, panel } of SIZES.filter(({ size: [width] }) => width < 600)) {
          const at = `a sign without a drawing, ${name}, at ${size.join('x')}`, compact = panel === COMPACT_PANEL;
          await setSize(size);
          // In a tall panel an "or ..." is cut only where a whole line is too short for it (the drawer has it whole).
          const fits = now => isSize(size)(now) && near(now.height, panel) && showsNote(now, note, { compact }) && (panel < TALL_PANEL || !hasOr || now.also.whole || now.also.alone);
          const seen = report.panel.wordsCard.shown[at] = await panelWhen(fits);
          check(`panel: ${at}: ${compact ? 'the smallest panel has its words in the line' : `its words are a card in the picture's place, whole and clear of the menu button, and beside it "${hasOr ? 'or ..., ' : ''}N of 5 animals"`}`, fits(seen) && seen.chips.length === last + 1, JSON.stringify({ note, seen }));
          await checkAxe(at, '[data-round-panel]');
          if (compact) continue;
          await inBothThemes(tab, theme => screenshot(`31-panel-words-${hasOr ? 'or' : 'longest'}-${size.join('x')}${theme === 'dark' ? '-dark' : ''}.png`, tab));
          if (hasOr) continue;
          // Put in and taken out within one task, so the app never sees it.
          const tight = await evaluate(all => {
            const [words, menu] = [document.querySelector('[data-panel-words]'), document.querySelector('[data-panel-picture] button[aria-label="Menu"]')], was = words.textContent;
            const cut = all.filter(phrase => {
              words.firstChild.data = phrase;
              return words.scrollWidth > words.clientWidth + 1 || words.scrollHeight > words.clientHeight + 1 || words.getBoundingClientRect().top < menu.getBoundingClientRect().bottom;
            });
            words.firstChild.data = was;
            return cut;
          }, undrawn);
          check(`panel: at ${size.join('x')} the words of every sign without a drawing fit on the card, clear of the menu button`, undrawn.length > 0 && tight.length === 0, JSON.stringify(tight));
        }
      }
      await setSize(PHONE);
    };

    /** The words beside a drawn sign's picture: a note Africa deals, then every drawn sign's words put in its place. */
    const checkDrawnNote = async () => {
      const isDrawnAlone = note => !isUndrawn(note.sign) && note.also.length === 0;
      const drawn = Object.keys(SIGNS).filter(sign => witnessSentence(sign) !== null && !isUndrawn(sign)).map(signPhrase);
      const game = savedRounds(tab, { base, origin: CONTINENT, seed: seedFor(CONTINENT, (_kinds, _mystery, { notesLeft }) => isDrawnAlone(notesLeft[0])) });
      await game.deal();
      const [note] = game.firstDeal().session.round.notesLeft;
      await game.resumeWith(({ session: { round } }) => collect(round, 1));
      await click(chipOf(note.sign));
      report.panel.drawnNote = { sign: note.sign, drawn: drawn.length, room: {} };
      for (const { size, panel } of SIZES.filter(({ size: [width] }) => width < 600)) {
        const at = size.join('x');
        await setSize(size);
        const fits = now => isSize(size)(now) && near(now.height, panel) && showsNote(now, note, { compact: panel === COMPACT_PANEL });
        const seen = await panelWhen(fits);
        // Put in and taken out within one task, so the app never sees it.
        const { room, cut } = await evaluate(all => {
          const label = document.querySelector('[data-panel-label]'), column = label.closest('p'), was = label.textContent;
          const cut = all.filter(phrase => {
            label.firstChild.data = phrase;
            return label.scrollWidth > label.clientWidth + 1 || label.getBoundingClientRect().right > column.getBoundingClientRect().right + 0.5;
          });
          label.firstChild.data = was;
          return { room: column.clientWidth, cut };
        }, drawn);
        report.panel.drawnNote.room[at] = room;
        check(`panel: at ${at} a drawn note fits, and so would the words of every other sign with a drawing`, fits(seen) && drawn.length > 0 && cut.length === 0, JSON.stringify({ room, cut, seen }));
      }
      await setSize(PHONE);
    };

    /** A question with a drawing, of each kind: a ground and a scene, which fill the card, and one in the round. Open, answered Yes and
     *  answered No, each on the first continent that deals it: Africa may not. */
    const checkDrawnQuestion = async () => {
      const yes = (tag, mystery, { orders, suspects }) => orders.find(order => order.tag === tag).row[suspects.indexOf(mystery)];
      const asked = new Map(); // every question Africa asks in these seeds, with its picture
      seedFor(CONTINENT, (_kinds, _mystery, { orders }) => { for (const { tag } of orders) asked.set(tag, pictureOfQuestion(tag)); return false; }, { orNull: true });
      report.panel.drawnQuestions = { continent: CONTINENT, asked: asked.size, undrawn: [...asked].filter(([, { kind }]) => kind === 'mark').map(([tag]) => tag).sort(), shown: {} };
      for (const kind of ['ground', 'scene', 'tag']) {
        for (const answer of ['yes', 'no']) {
          let tag, continent, seed = null;
          for (continent of CONTINENTS) {
            seed = seedFor(continent, (_kinds, mystery, round) => {
              tag = round.orders.map(order => order.tag).find(other => pictureOfQuestion(other).kind === kind && yes(other, mystery, round) === (answer === 'yes'));
              return tag !== undefined;
            }, { orNull: true });
            if (seed) break;
          }
          if (!seed) throw new Error(`no continent deals a question whose picture is a ${kind} and whose answer is ${answer}`);
          const game = savedRounds(tab, { base, origin: continent, seed });
          await game.deal();
          for (const state of ['open', answer]) {
            await game.resumeWith(({ session: { round } }) => { const order = round.orders.find(other => other.tag === tag); order.have = round.rules.orderSize - (state === 'open' ? 1 : 0); if (state !== 'open') order.answer = state; });
            await click(headOf(tag));
            for (const { size, panel } of SIZES.filter(({ size: [width] }) => width < 600)) {
              const at = `a drawn question (${tag}), ${state}, at ${size.join('x')}`;
              await setSize(size);
              const look = async () => ({ ...await panelNow(), drawing: await evaluate(() => { const svg = document.querySelector('[data-panel-picture] [data-picture]'); return svg && { kind: svg.dataset.picture, state: svg.dataset.state, signs: [...svg.querySelectorAll('[data-sign]')].map(el => el.dataset.sign).join() }; }) });
              const fits = seen => isSize(size)(seen) && near(seen.height, panel) && seen.kind === 'question' && seen.label === traitLabel(tag) && seen.picture === `${traitLabel(tag)}: ${PANEL_TEXT.state[state]}` && seen.misfits.length === 0
                && seen.facts.join() === { open: '', yes: 'Yes', no: 'No' }[state] && seen.drawing?.kind === kind && seen.drawing.state === state && seen.drawing.signs === (state === 'open' ? '' : state);
              const seen = await panelWhen(fits, look);
              report.panel.drawnQuestions.shown[at] = seen.drawing;
              check(`panel: ${at}: its drawing in that state, with ${state === 'open' ? 'no answer' : 'its ✓ or ✗'}, whole and clear of the menu button`, fits(seen), JSON.stringify(seen));
              if (size === PHONE) await checkAxe(at, '[data-round-panel]');
              if (size === PHONE || panel === COMPACT_PANEL) await inBothThemes(tab, theme => screenshot(`31-panel-drawn-${kind}-${state === 'open' ? `open-${answer}` : state}-${size.join('x')}${theme === 'dark' ? '-dark' : ''}.png`, tab));
            }
            await setSize(PHONE);
          }
        }
      }
    };

    /** In the page: the panel's controls, whenever they change, until `window.__stopGates()`. */
    const watchGates = () => evaluate(card => {
      const read = () => ({
        playing: window.__cc.clue().status === 'playing', card: Boolean(document.querySelector(card)), rule: Boolean(document.querySelector('[data-panel-rule]')),
        notes: [...document.querySelectorAll('[data-flight-target="notes"]')].map(el => el.disabled), chips: [...document.querySelectorAll('[data-chip]')].map(el => el.disabled), label: document.querySelector('[data-panel-label]').textContent,
      });
      const seen = [read()];
      let on = true;
      const tick = () => {
        if (!on) return;
        const now = read();
        if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      window.__stopGates = () => { on = false; return seen; };
    }, CARD);
    /** Tab, from just before the panel until the focus leaves it: the strip's buttons that got it. (The row of notes gets it too: Chrome lets the keys scroll it.) */
    const tabbed = async () => {
      const got = [];
      await evaluate(() => { const before = document.querySelector('main h1'); before.tabIndex = -1; before.focus(); });
      for (let i = 0; i < 30; i++) {
        for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const at = await evaluate(() => { const el = document.activeElement; return { panel: Boolean(el.closest('[data-round-panel]')), button: el.closest('[data-panel-strip]') && el.matches('button') ? el.textContent : null }; });
        if (!at.panel) break;
        if (at.button) got.push(at.button);
      }
      return got;
    };
    const notesOff = seen => seen.notes.disabled && seen.chips.every(chip => chip.disabled);

    const checkGates = async () => {
      const screens = { 'a phone': PHONE, 'a wide window': [1280, 800] };
      await dealChapter(1);
      const { suspects, mysteryId } = dealt[1].session.round;
      const [out, wrong] = suspects.filter(id => id !== mysteryId);
      for (const [label, size] of Object.entries(screens)) {
        await setSize(size);
        await resumeWith(({ session: { round } }) => { collect(round, NOTES); round.marked = [out]; }, BOARD_KEY, dealt[1]);
        await click(pillOf(out));
        const playing = await panelWhen(seen => seen.kind === 'animal');
        const reach = await tabbed();
        check(`panel: on ${label}, while playing, Bring back, the notes button and every note can be used, by keyboard too`, playing.rule?.words === 'Bring back' && !playing.rule.disabled && !playing.notes.disabled && playing.chips.length === NOTES && playing.chips.every(chip => !chip.disabled) && reach.length >= NOTES + 2, JSON.stringify({ playing, reach }));

        // The round over: named wrong, watched to the round-end card.
        await click(pillOf(out));
        await click(pillOf(out));
        await watchGates();
        await evaluate(id => window.__nameIt(id), wrong);
        await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
        await new Promise(resolve => setTimeout(resolve, 600)); // the card's rise
        const over = (await evaluate(() => window.__stopGates())).filter(seen => !seen.playing);
        check(`panel: on ${label}, once the round is over, no Rule out or Bring back is left, and the panel stays on its animal`, over.some(seen => !seen.card) && over.every(seen => !seen.rule && seen.label === over[0].label), JSON.stringify(over));
        check(`panel: on ${label}, once the round is over, the notes are there but disabled`, over.length > 0 && over.every(seen => [...seen.notes, ...seen.chips].every(Boolean) && seen.chips.length === NOTES), JSON.stringify(over));
        const review = await panelNow();
        check(`panel: on ${label}, at the review, an animal has no Rule out or Bring back`, review.kind === 'animal' && review.rule === null, JSON.stringify(review));
        check(`panel: on ${label}, at the review, the notes are disabled`, notesOff(review) && review.chips.length === NOTES, JSON.stringify(review));

        // Out of moves, from a reload: the panel tells an animal (its button is gone), then a note (the pictures are disabled).
        for (const [told, change] of [['animal', round => { round.marked = [out]; }], ['note', round => collect(round, NOTES)]]) {
          await resumeWith(({ session: { round } }) => { change(round); outOfMoves(round); }, BOARD_KEY, dealt[1]);
          await waitFor(() => Boolean(document.querySelector('[role=dialog][aria-label="Out of moves"]')), 'the out-of-moves sheet', 10_000);
          const seen = await panelWhen(now => now.kind === told);
          const reached = await tabbed();
          if (told === 'animal') check(`panel: on ${label}, out of moves, an animal has no Rule out or Bring back, for the keyboard neither`, seen.kind === told && seen.rule === null && !reached.some(words => /rule out|bring back/i.test(words)), JSON.stringify({ seen, reached }));
          else check(`panel: on ${label}, out of moves, the notes are disabled, and the keyboard reaches none`, seen.kind === told && notesOff(seen) && seen.chips.length === NOTES && reached.length === 0, JSON.stringify({ seen, reached }));
        }
      }
      await setSize(PHONE);
    };

    /** The status line in the panel: it stays while the picture changes, says why an animal stays out, and gives the witness intro once. */
    const checkMessages = async () => {
      await setSize([375, 667]);
      await dealChapter(1);
      const { orders, suspects, mysteryId } = await evaluate(() => window.__cc.clue());
      const at = suspects.indexOf(mysteryId);
      const order = orders.find(({ row }) => row.some(yes => yes !== row[at]));
      const unlike = suspects.find((_, i) => order.row[i] !== order.row[at]);
      await resumeWith(({ session: { round } }) => {
        const asked = round.orders.find(({ tag }) => tag === order.tag);
        Object.assign(asked, { have: round.rules.orderSize, answer: order.row[at] ? 'yes' : 'no', seen: asked.seen.map((_, i) => suspects[i] === unlike) });
        collect(round, 2);
      }, BOARD_KEY);
      await waitFor(id => window.__cc.clue().marked.includes(id), 'Auto rule-out', 5000, unlike);
      await markTicker();
      await click(pillOf(unlike));
      await panelWhen(seen => seen.rule?.words === 'Bring back');
      await click('[data-panel-rule]');
      const refused = await panelWhen(seen => seen.line?.text === hints.STAYS_OUT);
      check('panel: Bring back on an animal Auto rule-out holds says why in the panel, with the animal still up and out', refused.line?.text === hints.STAYS_OUT && refused.kind === 'animal' && refused.crossed && refused.rule?.words === 'Bring back' && refused.misfits.length === 0, JSON.stringify(refused));
      await click('[data-chip]');
      const note = await panelWhen(seen => seen.kind === 'note' && seen.line?.text !== hints.STAYS_OUT);
      check('panel: the player\'s next tap takes that line away', note.kind === 'note' && note.line?.text !== hints.STAYS_OUT, JSON.stringify(note));
      await click(`th[data-tag="${order.tag}"] button`);
      const question = await panelWhen(seen => seen.kind === 'question');
      check('panel: the status line is one element, through an animal, a note and a question', [refused, note, question].every(seen => seen.ticker && seen.sameTicker) && question.kind === 'question', JSON.stringify([refused, note, question].map(({ kind, ticker, sameTicker }) => ({ kind, ticker, sameTicker }))));

      // The witness intro: after the first hint is read, once, with an animal up all the while.
      await dealChapter(1);
      await click(pillOf(unlike));
      const lines = await evaluate(ms => new Promise(resolve => {
        const seen = [];
        const end = performance.now() + ms;
        const tick = () => {
          const [text, panel] = [document.querySelector('[data-round-panel] [data-line]'), document.querySelector('[data-round-panel]')];
          const now = `${panel.dataset.roundPanel} ${text?.dataset.line ?? 'none'}`;
          // The board's own tip ("Stuck?") may come between: it isn't a line of the panel's teaching.
          if (now !== seen.at(-1) && !now.includes(' event:')) seen.push(now);
          if (performance.now() < end) setTimeout(tick, 100); else resolve(seen);
        };
        tick();
      }), INTRO_MS);
      check('panel: with an animal up, the witness intro comes once, after the first hint, and the hint returns', JSON.stringify(lines) === JSON.stringify(['animal rest:stage-match', 'animal rest:witness', 'animal rest:stage-match']), JSON.stringify(lines));
    };

    /** The field guide's lower stop hangs from the board's top, so the table and the panel stay in sight. The round-end card's
     *  hangs from the table, which then stands in the panel's place. */
    const checkDrawers = async () => {
      await setSize([375, 667]);
      await dealChapter(1);
      const mysteryId = await evaluate(() => window.__cc.clue().mysteryId);
      const tops = selector => evaluate(selector => {
        const [drawer, board] = [document.querySelector(selector), document.querySelector('section[aria-label="Game board"]')].map(el => el?.getBoundingClientRect());
        const button = [...document.querySelectorAll(`${selector} button`)].at(-1)?.getBoundingClientRect();
        return { drawer: drawer?.top, board: board.top, button: button && [button.top, button.bottom], screen: innerHeight };
      }, selector);
      await evaluate(async id => { await window.__holdPill(id); await window.__toHalf(); }, mysteryId);
      const guide = await tops('[data-guide-card="half"]');
      check('panel: at 375x667 the field guide\'s lower stop starts at the board\'s top', near(guide.drawer, guide.board, 1), JSON.stringify(guide));
      await evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find(button => /close/i.test(button.getAttribute('aria-label') ?? ''))?.click());
      await waitFor(() => !document.querySelector('[role=dialog]'), 'the guide to close', 5000);
      await evaluate(id => window.__nameIt(id), mysteryId);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      await new Promise(resolve => setTimeout(resolve, 800));
      const room = await evaluate(() => document.querySelector('[data-round-panel]').getBoundingClientRect().height);
      await click(`${CARD} [data-end-stop]`);
      await new Promise(resolve => setTimeout(resolve, 500));
      const card = await tops(CARD);
      check('panel: at 375x667 the round-end card\'s lower stop is the board\'s top less the panel\'s height, and its button is in view', near(card.drawer, card.board - room, 1) && card.button?.[0] >= card.drawer && card.button[1] <= card.screen, JSON.stringify(card));
    };

    /** Each card's lower stop under a continent's grid, on phones about where the panel grows (560 px tall) and where a card has just
     *  room enough (240 px): the field guide's at the board's top, with the panel there; the round-end card's with the panel folded. */
    const checkRooms = async () => {
      report.panel.rooms = {};
      for (const [size, hasLower] of [[[375, 548], true], [[375, 568], false], [[375, 592], true]]) {
        const at = size.join('x');
        await setSize(size);
        await deal();
        const mysteryId = await evaluate(() => window.__cc.clue().mysteryId);
        const seen = await evaluate(async id => {
          const topOf = selector => { const top = document.querySelector(selector)?.getBoundingClientRect().top; return top === undefined ? null : Math.round(top); };
          const board = topOf('section[aria-label="Game board"]');
          await window.__holdPill(id);
          const button = Boolean(document.querySelector('[data-guide-card] [data-guide-stop]'));
          if (button) await window.__toHalf();
          return { screen: innerHeight, board, button, guide: topOf('[data-guide-card]') };
        }, mysteryId);
        check(`panel: at ${at} the field guide ${hasLower ? 'can stand under the grid, from the board\'s top' : 'has the whole screen only: under the grid it would have less than 240 px'}`,
          seen.button === hasLower && seen.guide === (hasLower ? seen.board : 0) && (seen.screen - seen.board >= 240) === hasLower, JSON.stringify(seen));
        await click('[data-guide-card] button[aria-label="Close"]');
        await waitFor(() => !document.querySelector('[role=dialog]'), 'the guide to close', 5000);
        await evaluate(id => window.__nameIt(id), mysteryId);
        await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
        await new Promise(resolve => setTimeout(resolve, 800));
        const end = await evaluate(async card => {
          const box = selector => document.querySelector(selector)?.getBoundingClientRect();
          const high = Math.round(box(card).top);
          document.querySelector(`${card} [data-end-stop]`)?.click();
          await new Promise(resolve => setTimeout(resolve, 600));
          const last = [...document.querySelectorAll('tr[data-suspect]')].at(-1).getBoundingClientRect();
          return { high, low: Math.round(box(card).top), board: Math.round(box('section[aria-label="Game board"]').top), panel: Math.round(box('[data-round-panel]').height), lastRow: Math.round(last.bottom), next: Math.round(box(`${card} .btn-primary`).bottom) };
        }, CARD);
        report.panel.rooms[at] = { seen, end };
        check(`panel: at ${at} the round-end card leaves the mystery's row in sight, and its lower stop, the board's top less the panel, the whole table`,
          end.high > 0 && end.low > end.high && near(end.low, end.board - end.panel, 1) && end.lastRow <= end.low + 1 && seen.screen - end.low >= 240 && end.next <= seen.screen, JSON.stringify({ seen, end }));
        await screenshot(`31-end-low-${at}.png`, tab);
      }
      await setSize(PHONE);
    };

    /** From a round's end to the next round, which a continent plays without loading anything again: the panel starts anew, in every frame. */
    const checkNextRound = async () => {
      report.panel.nextRound = {};
      for (const [button, size] of [['Next animal', [375, 568]], ['Next animal', [1280, 800]], ['New trail', [375, 568]], ['New trail', [1280, 800]]]) {
        const label = `from a round to the next by "${button}" at ${size.join('x')}`;
        await setSize(size);
        await deal();
        const { suspects, mysteryId } = await evaluate(() => window.__cc.clue());
        const wrong = suspects.find(id => id !== mysteryId);
        await resumeWith(({ session }) => { collect(session.round, 2); if (button === 'New trail') session.trail.hearts = 1; });
        await click(pillOf(wrong));
        const before = await panelWhen(seen => seen.kind === 'animal' && seen.rule !== null && seen.chips.length === 2);
        await evaluate(id => window.__nameIt(id), button === 'New trail' ? wrong : mysteryId);
        await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
        await new Promise(resolve => setTimeout(resolve, 800));
        const { words, frames } = await evaluate(card => new Promise(resolve => {
          const next = document.querySelector(`${card} .btn-primary`), words = next.textContent, frames = [];
          const read = () => {
            const panel = document.querySelector('[data-round-panel]'), menus = [...document.querySelectorAll('main button[aria-label="Menu"]')];
            return {
              kind: panel.dataset.roundPanel, label: panel.querySelector('[data-panel-label]').textContent, rule: Boolean(panel.querySelector('[data-panel-rule]')), chips: panel.querySelectorAll('[data-chip]').length, notes: panel.querySelector('[data-notes]').dataset.notes,
              visible: getComputedStyle(panel).visibility === 'visible', gridUnder: Math.round(document.querySelector('table[aria-label="Evidence"]').getBoundingClientRect().top - panel.getBoundingClientRect().bottom), menu: menus.length === 1 && Boolean(menus[0].closest('[data-panel-picture]')),
            };
          };
          const until = performance.now() + 1500;
          const tick = () => {
            const now = JSON.stringify(read());
            if (now !== frames.at(-1)) frames.push(now);
            if (performance.now() < until) requestAnimationFrame(tick); else resolve({ words, frames: frames.map(frame => JSON.parse(frame)) });
          };
          next.click();
          requestAnimationFrame(tick);
        }), CARD);
        const { roundNo, status } = await evaluate(() => window.__cc.clue());
        report.panel.nextRound[label] = frames;
        check(`panel: ${label}: an animal was up with its Rule out, and two notes`, before.kind === 'animal' && before.rule?.words === 'Rule out' && before.chips.length === 2 && words === button && roundNo === 2 && status === 'playing', JSON.stringify({ before, words, roundNo, status }));
        check(`panel: ${label}: no frame after the tap shows the last round's animal, its Rule out or its notes`, frames.length > 0 && frames.every(({ kind, label, rule, chips, notes }) => kind === 'start' && label === PANEL_TEXT.start && !rule && chips === 0 && notes === '0'), JSON.stringify(frames));
        check(`panel: ${label}: in every frame the panel is there, the menu button on its picture and the grid under it`, frames.every(({ visible, gridUnder, menu }) => visible && gridUnder >= 0 && menu), JSON.stringify(frames));
      }
      await setSize(PHONE);
    };

    // ---- What the panel tells ----

    /** The app's own words: what each question, sign and state is called. */
    const words = Object.assign({}, ...await Promise.all(['clueGame/roundPanel.ts', 'clueGame/questionMatch.ts', 'clueGame/signs.ts'].map(importSrc)));
    const { PANEL_TEXT, SIGNS, pictureOfQuestion, pictureOfSign, traitLabel, signPhrase, witnessSentence } = words;
    /** What the panel shows for a note (section 5 of the plan): its drawing beside its words, or, for a sign without one, a card with its words beside how many it fits. The
     *  smallest panel has no card. */
    const noteView = ({ sign, also, fits }, { compact = false } = {}) => {
      const [words, others, count] = [signPhrase(sign), also.map(other => `or ${signPhrase(other)}`).join(' '), PANEL_TEXT.fits(fits, 5)];
      const onCard = !compact && isUndrawn(sign);
      return { label: onCard ? count : words, facts: onCard ? '' : count, words: onCard ? words : null, picture: others ? `${words} ${others}` : words, also: others || null, alsoFirst: onCard && others !== '' };
    };
    const isUndrawn = sign => pictureOfSign(sign).kind === 'mark';
    const showsNote = (seen, note, size) => {
      const { label, facts, words, picture, also } = seen;
      return seen.kind === 'note' && seen.misfits.length === 0 && JSON.stringify({ label, facts: facts.join(), words, picture, also: also?.text ?? null, alsoFirst: also?.first ?? false }) === JSON.stringify(noteView(note, size));
    };
    const headOf = tag => `th[data-tag="${tag}"] button`;
    const chipOf = sign => `[data-chip="${sign}"]`;

    /** In the page: the panel and the questions' heads, whenever they change, from here until `window.__stopPanel()`. */
    const watchPanel = () => evaluate(() => {
      const read = () => {
        const panel = document.querySelector('[data-round-panel]');
        const picture = panel.querySelector('[data-panel-picture]');
        return {
          kind: panel.dataset.roundPanel, label: panel.querySelector('[data-panel-label]').textContent, stamp: panel.querySelector('[data-panel-stamp]')?.dataset.panelStamp ?? null,
          state: picture.querySelector('[data-picture]')?.dataset.state ?? null, regions: Object.fromEntries([...picture.querySelectorAll('[data-region]')].map(el => [el.dataset.region, el.dataset.state])), signs: [...picture.querySelectorAll('[data-sign]')].map(el => el.dataset.sign),
          captions: [...panel.querySelectorAll('[data-panel-caption]')].map(el => el.textContent), rule: panel.querySelector('[data-panel-rule]')?.dataset.panelRule ?? null, moves: picture.getAnimations({ subtree: true }).length,
          heads: Object.fromEntries([...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => [th.dataset.tag, { count: th.querySelector('[data-count]')?.dataset.count ?? null, stamp: th.querySelector('[data-stamp]')?.dataset.stamp ?? null }])),
          resolving: window.__cc.state().isResolvingMove,
        };
      };
      const seen = [read()];
      let on = true;
      const tick = () => {
        if (!on) return;
        const now = read();
        if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      window.__stopPanel = () => { on = false; return seen; };
    });
    /** Whether the panel says no more than the heads do in this frame: no gem count, and an answer (a stamp, a filled or hatched picture, a ✓ or ✗) only where one is stamped. */
    const saysNoMore = ({ kind, label, stamp, state, regions, signs, heads }) => {
      if (kind !== 'question') return true;
      const [tag] = Object.keys(heads).filter(other => traitLabel(other) === label);
      const head = heads[tag];
      const told = Object.entries(regions).filter(([, look]) => look !== 'open');
      return Boolean(head) && stamp === head.stamp && state === (head.stamp ?? 'open')
        && told.every(([region, look]) => heads[`region:${region}`]?.stamp === look) && signs.length === (state === 'open' || Object.keys(regions).length > 0 ? told.length : 1);
    };
    /** The views in the order they came. */
    const viewsOf = frames => frames.map(({ kind, label }) => `${kind} ${label}`).filter((view, i, all) => view !== all[i - 1]);

    /** Plays a planned swap to its end, gems landed; `tap`: what to tap once its first clear is in, and the panel's label two frames later. */
    const playSwap = async (swap, tap = null) => {
      await steadyFrames();
      const played = await evaluate(async (swap, tap, swipes) => {
        const cc = window.__cc;
        const cleared = () => cc.events(200).filter(event => event.name === 'gems-matched').length;
        const before = cleared();
        let result, tapped = null;
        for (let tries = 1; tries <= swipes; tries++) {
          const drag = cc.drag(swap, { input: 'touch', timeoutMs: 30_000 });
          if (tap && tries === 1) void (async () => {
            if (!await window.__until(() => cleared() > before, 5000)) return;
            document.querySelector(tap).click();
            for (let i = 0; i < 2; i++) await new Promise(resolve => requestAnimationFrame(resolve));
            tapped = { label: document.querySelector('[data-panel-label]').innerText, resolving: cc.state().isResolvingMove };
          })();
          result = await drag;
          if (result.counted || result.blocked || result.timedOut) break;
        }
        await window.__gridRest();
        await new Promise(resolve => setTimeout(resolve, 300));
        return { counted: result.counted, blocked: result.blocked, timedOut: result.timedOut, tapped };
      }, swap, tap, SWIPES);
      if (!played.counted) throw new Error(`a planned swap didn't count: ${JSON.stringify({ swap, played })}`);
      return played;
    };
    const clueNow = () => evaluate(() => { const { orders, marked, released, witness, status } = window.__cc.clue(); return { orders, marked, released, signs: witness.map(note => note.sign), status }; });
    /** What a move that brought no answer, no note and no animal out is about: the question that grew most, the left one of a tie. */
    const mostGrown = (before, after) => after.orders.map((order, i) => ({ tag: order.tag, more: order.have - before.orders[i].have })).reduce((best, other) => (other.more > best.more ? other : best));

    /** One move that brings two answers, a witness note, a release and (from Auto rule-out, a moment later) an animal ruled out. With reduced motion the same, for the same end. */
    const checkOneMove = async () => {
      const { orders, suspects, mysteryId } = dealt[1].session.round;
      const at = suspects.indexOf(mysteryId);
      const [left, right] = orders.filter(({ tag }) => tag.startsWith('region:'));
      const unlike = suspects.find((_, i) => left.row[i] !== left.row[at]);
      const leaving = suspects.find(id => id !== mysteryId && id !== unlike);
      const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: [left.gem, right.gem], witness: true, beside: unlike, above: leaving }] });
      const ends = {};
      for (const still of [false, true]) {
        const label = still ? 'with reduced motion' : 'with motion';
        await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
        await resumeWith(save => {
          const { round } = save.session;
          save.board = board;
          round.orders.find(({ tag }) => tag === left.tag).have = round.rules.orderSize - 1;
          round.orders.find(({ tag }) => tag === right.tag).have = round.rules.orderSize - 5;
          round.marked = [leaving];
          collect(round, 1);
        }, BOARD_KEY, dealt[1]);
        await click(headOf(right.tag));
        const open = await panelWhen(seen => seen.label === traitLabel(right.tag));
        if (!still) {
          check('panel: a question tapped shows open, without a gem count', open.kind === 'question' && open.facts.length === 0 && open.picture === `${traitLabel(right.tag)}: ${PANEL_TEXT.state.open}` && open.misfits.length === 0, JSON.stringify(open));
          await checkAxe('an open question in the panel', '[data-round-panel]');
          await shoot('30-panel-filling', { dark: false });
        }
        const before = await clueNow();
        await watchPanel();
        await playSwap(swap);
        const after = await clueNow();
        const told = await panelNow();
        await new Promise(resolve => setTimeout(resolve, STAYS_MS));
        const later = ends[label] = await panelNow();
        const frames = await evaluate(() => window.__stopPanel());
        const brief = JSON.stringify({ views: viewsOf(frames), told: told.label, later: later.label, after: { ...after, orders: after.orders.map(({ tag, have, answer }) => [tag, have, answer]) } });
        report.panel[`oneMove${still ? 'Still' : ''}`] = JSON.parse(brief);
        const answers = ({ orders }) => orders.filter(({ answer }) => answer).map(({ tag }) => tag).join();
        check(`panel: ${label}: this move brings two answers, a note, a release and an animal ruled out by Auto rule-out`, answers(before) === '' && answers(after) === [left.tag, right.tag].join() && after.signs.length === 2 && after.released.join() === String(leaving) && after.marked.includes(unlike) && !before.marked.includes(unlike), brief);
        check(`panel: ${label}: of all that, the panel shows the left answer, and nothing in between`, viewsOf(frames).join() === [right, left].map(({ tag }) => `question ${traitLabel(tag)}`).join() && told.label === traitLabel(left.tag) && told.facts[0] === (left.row[at] ? 'Yes' : 'No'), brief);
        check(`panel: ${label}: it still shows it 2 s later, the animal ruled out by then`, later.kind === 'question' && later.label === traitLabel(left.tag), brief);
        const early = frames.filter(frame => !saysNoMore(frame));
        check(`panel: ${label}: no answer, ✓ or ✗ in the panel before the question's own gems have landed`, frames.length > 1 && early.length === 0, JSON.stringify(early.slice(0, 2)));
        check(`panel: ${label}: the other answer keeps its mark on the map`, frames.at(-1).regions[right.tag.slice('region:'.length)] === (right.row[at] ? 'yes' : 'no') && frames.at(-1).signs.length === 2, JSON.stringify(frames.at(-1)));
        check(`panel: ${label}: a new map ${still ? 'is there at once' : 'fades in'}`, still ? frames.every(frame => frame.moves === 0) : frames.some(frame => frame.moves > 0), JSON.stringify(frames.map(({ label, moves }) => [label, moves])));
        if (still) continue;

        await checkAxe('an answered question in the panel', '[data-round-panel]');
        await shoot('30-panel-answer', { dark: false });
        check('panel: the notes stand newest first', later.chips.map(({ sign }) => sign).join() === after.signs.toReversed().join(), JSON.stringify([later.chips, after.signs]));
        const [oldest] = after.signs;
        await click(chipOf(oldest));
        const note = await panelWhen(seen => seen.kind === 'note');
        const chip = await evaluate(selector => { const el = document.querySelector(selector); return { current: el.getAttribute('aria-current'), name: el.getAttribute('aria-label'), text: el.innerText, pictures: el.querySelectorAll('svg').length }; }, chipOf(oldest));
        const first = dealt[1].session.round.notesLeft[0];
        check('panel: a tap on a note shows it big, with its word and how many animals it fits', first.sign === oldest && showsNote(note, first)
          && chip.current === 'true' && chip.name === `${signPhrase(oldest)}, ${PANEL_TEXT.fits(first.fits, 5)}` && chip.text === signPhrase(oldest) && chip.pictures > 0, JSON.stringify({ note, chip }));
        await checkAxe('a note in the panel', '[data-round-panel]');
        await shoot('30-panel-two-clues', { dark: false });
        await click('[data-flight-target="notes"]');
        const drawer = await waitFor(() => [...document.querySelectorAll('[role=dialog]')].find(dialog => /witness notes/i.test(dialog.textContent))?.querySelectorAll('ol > li').length, 'the notes drawer', 5000).catch(() => 0);
        check('panel: the notes button opens the drawer with both notes', drawer === 2, String(drawer));
        await evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]')?.click());
        await waitFor(() => !document.querySelector('[role=dialog]'), 'the drawer to close', 5000);

        // The player's own slide: the animal with its ✗, and no row picked.
        const slid = suspects.find(id => id !== unlike && id !== leaving && id !== mysteryId);
        await evaluate(id => window.__slidePill(id, 120), slid);
        const out = await panelWhen(seen => seen.kind === 'animal' && seen.crossed);
        const picked = await evaluate(() => [...document.querySelectorAll('[data-pill][aria-pressed="true"]')].map(pill => pill.getAttribute('aria-label')));
        const name = await evaluate(id => document.querySelector(`tr[data-suspect="${id}"] [data-handle]`).closest('button').getAttribute('aria-label'), slid);
        check('panel: a slide shows the animal with its ✗ and picks no row', out.kind === 'animal' && out.crossed && name.includes(out.label) && out.facts.join() === PANEL_TEXT.ruledOut && out.rule?.words === 'Bring back' && picked.length === 0 && (await clueNow()).marked.includes(slid), JSON.stringify({ out, name, picked }));
        await checkAxe('a ruled-out animal in the panel', '[data-round-panel]');
      }
      await page('Emulation.setEmulatedMedia', { features: [] });
      const endOf = ({ kind, label, facts, picture, chips, notes, rows }) => JSON.stringify({ kind, label, facts, picture, chips, notes, rows });
      check('panel: with and without motion a move ends the same', endOf(ends['with motion']) === endOf(ends['with reduced motion']), JSON.stringify(Object.values(ends)));
    };

    /** In the page: one question's head in every frame, with its gems in the air and how often its color has cleared, until `window.__stopLandings()`. */
    const watchLandings = (tag, gem) => evaluate((tag, gem) => {
      const since = Date.now();
      const events = name => window.__cc.events(200).filter(event => event.name === name && event.at >= since);
      const clears = () => events('gems-matched').filter(({ payload }) => payload.from.some(({ gemType }) => gemType === gem));
      const read = () => {
        const head = document.querySelector(`table[aria-label="Evidence"] thead th[data-tag="${tag}"]`);
        const count = head.querySelector('[data-count]')?.dataset.count;
        return {
          clears: clears().length,
          flying: document.querySelectorAll(`.ev-fly img[src$="/${gem}.svg"]`).length,
          have: Number(head.dataset.have), count: count === undefined ? null : Number(count), stamp: head.querySelector('[data-stamp]')?.dataset.stamp ?? null,
        };
      };
      const seen = [read()];
      let on = true;
      const tick = () => {
        if (!on) return;
        const now = read();
        if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      // `gap`: from the first clear, or the board settling after it, to the second clear.
      window.__stopLandings = () => {
        on = false;
        const [first, second] = clears().map(({ at }) => at);
        return { frames: seen, gap: second - Math.max(first, ...events('clue-board-settled').map(({ at }) => at).filter(at => at < second)) };
      };
    }, tag, gem);
    /** Once the board next settles, swaps at once, by the board's keys, for a match of this color: from the corner to its gem, then right or down. */
    const swapOnSettle = gem => evaluate(gem => {
      const cc = window.__cc;
      const board = document.querySelector('section[aria-label="Game board"]');
      const press = (key, times, shiftKey = false) => { for (let i = 0; i < times; i++) board.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })); };
      const settled = () => cc.events(200).findLast(event => event.name === 'clue-board-settled');
      const before = settled();
      const wait = () => {
        if (settled() === before) { requestAnimationFrame(wait); return; }
        const move = cc.validMoves().find(({ colors }) => colors.includes(gem)); // the refill may have moved the planned one
        if (!move) return;
        const { from: [x, y], to } = move;
        press('ArrowLeft', 7); press('ArrowUp', 7); press('ArrowRight', x); press('ArrowDown', y);
        press(to[0] > x ? 'ArrowRight' : 'ArrowDown', 1, true);
      };
      requestAnimationFrame(wait);
    }, gem);

    /**
     * One color clears twice, and the second clear, which fills its question, comes before the head has caught up with the
     * first: within one move (a cascade), and in a next move made as soon as the board settles. Judged by the rules' count after
     * each clear and the gems in the air, never by the panel, which has its count from the head.
     */
    const checkLandings = async () => {
      const { orders, suspects, mysteryId } = dealt[1].session.round;
      const [{ tag, gem, row }] = orders;
      const answer = row[suspects.indexOf(mysteryId)] ? 'yes' : 'no';
      for (const [label, moves] of [['a cascade', [{ gems: [gem], again: true }]], ['a quick next move', [{ gems: [gem] }, { gems: [gem] }]]]) {
        const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves });
        await resumeWith(save => {
          const { round } = save.session;
          save.board = board;
          round.orders.find(order => order.tag === tag).have = round.rules.orderSize - 6;
        }, BOARD_KEY, dealt[1]);
        await steadyFrames();
        await evaluate(() => window.__cc.speed(4)); // the board only: at its own speed a cascade's clears are 550 ms apart, too near a flight's 600 for a busy machine
        await watchLandings(tag, gem);
        if (moves[1]) await swapOnSettle(gem);
        await playSwap(swap);
        await evaluate(() => window.__cc.waitIdle(30_000));
        await evaluate(() => window.__gridRest());
        const { frames, gap } = await evaluate(() => window.__stopLandings());
        // The count after each clear: gems land in the order they left, so those not in the air are the first ones.
        const totals = frames.reduce((all, { clears, have }) => { all[clears] = Math.max(all[clears] ?? 0, have); return all; }, []);
        const landed = ({ clears, flying }) => clears - flying;
        const brief = JSON.stringify({ totals, gap, frames });
        report.panel.landings = { ...report.panel.landings, [label]: JSON.parse(brief) };
        check(`panel: ${label}: the same color clears twice within a gem's flight, and only the second clear fills the question`, gap < FLIGHT_MS && totals[0] === 14 && totals[1] < 20 && totals[2] === 20, brief);
        const early = frames.filter(frame => frame.stamp ? totals[landed(frame)] < 20 : frame.count > totals[landed(frame)]);
        check(`panel: ${label}: a landing shows the gems that have landed, and no answer before the last one`, early.length === 0, JSON.stringify({ totals, early }));
        check(`panel: ${label}: the first landing shows its own clear's count, and the last the answer`, frames.some(({ clears, flying, count }) => clears === 2 && flying === 1 && count === totals[1]) && frames.at(-1).stamp === answer && frames.at(-1).flying === 0, brief);
      }
    };

    /** A new note is the strip's first, and stands whole at its start, wherever the player had scrolled the older ones. */
    const checkStrip = async () => {
      const { orders, suspects, notesLeft } = dealt[1].session.round;
      const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: [orders[0].gem], witness: true }] });
      await resumeWith(save => { save.board = board; collect(save.session.round, 3); }, BOARD_KEY, dealt[1]);
      const strip = scrollTo => evaluate(scrollTo => {
        const list = document.querySelector('[data-panel-strip] ul'), first = list.querySelector('[data-chip]');
        if (scrollTo !== null) list.scrollLeft = scrollTo;
        return { left: list.scrollLeft, first: first.dataset.chip, whole: first.getBoundingClientRect().left >= list.getBoundingClientRect().left - 0.5 };
      }, scrollTo);
      const before = await strip(9999);
      await playSwap(swap);
      const after = await strip(null);
      check('panel: a new note stands whole at the start of the notes strip, though the player had scrolled it', before.left > 0 && !before.whole && after.first === notesLeft[3].sign && after.left === 0 && after.whole, JSON.stringify({ before, after }));
    };

    /** A new player's "Slide to rule out" plays once: left in the page, it would play again whenever its row moves. */
    const checkSlideHint = async () => {
      const { identifier } = await page('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.removeItem('critter-connect:slide-hint:v1'); } catch {}" });
      await deal();
      await page('Page.removeScriptToEvaluateOnNewDocument', { identifier });
      const came = await waitFor(() => document.querySelectorAll('.ev-hint').length, 'the slide hint', 5000).catch(() => 0);
      const went = await waitFor(() => !document.querySelector('.ev-hint, .ev-nudge'), 'the slide hint to end', 8000).catch(() => false);
      check('panel: a new player sees "Slide to rule out" on one animal, once', came === 1 && went, JSON.stringify({ came, went }));
    };

    /** A note, then only gems; taps during a move and after one. Auto rule-out starts off, so an animal that differs is still in. */
    const checkTaps = async () => {
      const { orders, suspects, mysteryId } = dealt[1].session.round;
      const at = suspects.indexOf(mysteryId);
      const [asked, tapped, first, second] = [2, 3, 0, 1].map(i => orders[i]);
      const unlike = suspects.find((_, i) => asked.row[i] !== asked.row[at]);
      const longest = Number(await evaluate(name => document.querySelector(`tr[data-suspect]:has([data-pill][aria-label*="${name}"])`).dataset.suspect, LONGEST_NAME));
      const other = suspects.find(id => id !== unlike && id !== longest); // not the picked one: a second tap on that drops it
      const { board, swaps } = plannedBoard({ animals: suspects, moves: [{ gems: [first.gem], witness: true }, { gems: [second.gem] }] });
      await evaluate(key => localStorage.setItem(key, 'off'), AUTO_KEY);
      await resumeWith(save => {
        const { round } = save.session;
        save.board = board;
        const order = round.orders.find(({ tag }) => tag === asked.tag);
        Object.assign(order, { have: round.rules.orderSize, answer: order.row[at] ? 'yes' : 'no', seen: suspects.map(id => id === unlike) });
        round.orders.find(({ tag }) => tag === second.tag).have = 9;
      }, BOARD_KEY, dealt[1]);
      const start = await panelWhen(seen => seen.kind === 'question');
      await click(pillOf(longest));
      await panelWhen(seen => seen.label === LONGEST_NAME);
      await shoot('30-panel-animal', { dark: false });
      const name = await evaluate(selector => document.querySelector(selector).getAttribute('aria-label'), pillOf(other));
      await click(headOf(tapped.tag));
      await watchPanel();
      const { tapped: during } = await playSwap(swaps[0], pillOf(other));
      const frames = await evaluate(() => window.__stopPanel());
      const after = await clueNow(), [told] = dealt[1].session.round.notesLeft;
      const brief = JSON.stringify({ start: start.label, views: viewsOf(frames), during, after: { signs: after.signs, orders: after.orders.map(({ tag, have }) => [tag, have]) } });
      check('panel: a tap during a move shows at once', Boolean(during?.resolving) && name.includes(during.label), brief);
      check('panel: a note from a move\'s first clear is told when the move is done, before its gems and in place of that tap', after.signs.join() === told.sign && after.orders.find(({ tag }) => tag === first.tag).have > 0 && viewsOf(frames).length === 3 && viewsOf(frames).at(-1) === `note ${noteView(told).label}` && showsNote(await panelNow(), told), brief);
      await shoot('30-panel-note', { dark: false });

      // An animal ruled out after the move and after a tap: the panel stays on the tap.
      await click(headOf(tapped.tag));
      await click('button[aria-label="Menu"]');
      await waitFor(() => { const row = [...document.querySelectorAll('[role=dialog] [role=switch]')].find(el => /auto rule-out/i.test(el.textContent)); row?.click(); return Boolean(row); }, 'the Auto rule-out switch', 5000);
      await waitFor(id => window.__cc.clue().marked.includes(id), 'Auto rule-out', 5000, unlike);
      await evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]').click());
      await waitFor(() => !document.querySelector('[role=dialog]'), 'the menu to close', 5000);
      const kept = await panelNow();
      check('panel: a tap after a move keeps the panel, also when Auto rule-out marks an animal later', kept.kind === 'question' && kept.label === traitLabel(tapped.tag), JSON.stringify(kept));

      const before = await clueNow();
      await playSwap(swaps[1]);
      const grown = await clueNow();
      const most = mostGrown(before, grown);
      const gems = await panelNow();
      check('panel: a move that brings only gems shows the question that got the most', grown.signs.length === before.signs.length && most.more >= 3 && gems.kind === 'question' && gems.label === traitLabel(most.tag) && gems.facts.length === 0, JSON.stringify({ most, gems }));
    };

    /** A tapped question's line: it stays until something happens to say, and nothing says a gem count. */
    const checkOldCount = async () => {
      const GEMS = 6;
      /** What the status line shows and the event it is on, whether the screen or a live region says a count, and the ring's. */
      const told = tag => evaluate(tag => ({
        line: document.querySelector('[data-line]').textContent, now: document.querySelector('[data-now]').dataset.now, counted: [document.querySelector('main').innerText, ...[...document.querySelectorAll('[aria-live]')].map(el => el.textContent)].some(text => /\d+ of 20/.test(text)),
        ring: document.querySelector(`th[data-tag="${tag}"] [data-count]`)?.dataset.count ?? null,
      }), tag);
      await dealChapter(1);
      const { orders: [asked, other], suspects } = dealt[1].session.round;
      const { board, swaps } = plannedBoard({ animals: suspects, moves: [{ gems: [other.gem] }, { gems: [asked.gem] }] });
      // Every question has gems already: a question's first ones bring a line of their own.
      await resumeWith(save => { save.board = board; for (const order of save.session.round.orders) order.have = GEMS; }, BOARD_KEY, dealt[1]);
      await waitFor((tag, gems) => document.querySelector(`th[data-tag="${tag}"] [data-count]`)?.dataset.count === String(gems), 'the ring', 5000, asked.tag, GEMS);
      await evaluate(() => window.__cc.speed(4)); // an event's line gives way after 6 s: the move must be over by then
      const seen = [];
      for (const swap of swaps) {
        await click(headOf(asked.tag));
        await waitFor(words => document.querySelector('[data-line]').textContent.includes(words), 'the tapped question\'s line', 5000, asked.question);
        const tapped = await told(asked.tag);
        const before = await clueNow();
        await playSwap(swap);
        const after = await clueNow();
        seen.push({ tapped, after: await told(asked.tag), got: after.orders.map((order, i) => order.have - before.orders[i].have) });
      }
      const [elsewhere, own] = seen;
      const brief = JSON.stringify(seen);
      check('panel: a chapter: a move that brings a tapped question nothing leaves its line', elsewhere.got[0] === 0 && elsewhere.got[1] >= 3 && elsewhere.after.now === elsewhere.tapped.now && elsewhere.after.line === elsewhere.tapped.line, brief);
      check('panel: a chapter: neither the screen nor a live region says a gem count, tapped or after the question\'s gems land', own.got[0] >= 3 && Number(own.after.ring) === GEMS + own.got[0] && seen.every(({ tapped, after }) => !tapped.counted && !after.counted), brief);
    };

    /** The last look-alike leaves in a move's first clear, and that wins the round. */
    const checkWinByRelease = async () => {
      const { orders, suspects, mysteryId } = dealt[1].session.round;
      const [last, ...gone] = suspects.filter(id => id !== mysteryId);
      const { board, swaps: [swap] } = plannedBoard({ animals: [last, mysteryId], moves: [{ gems: ['black'], beside: last }] });
      await resumeWith(save => {
        const { round } = save.session;
        save.board = board;
        Object.assign(round.orders[0], { have: round.rules.orderSize, answer: orders[0].row[suspects.indexOf(mysteryId)] ? 'yes' : 'no' });
        Object.assign(round, { released: gone, marked: [...gone, last], fewestIn: 1 });
        for (const id of gone) round.log.push({ kind: 'released', id });
      }, BOARD_KEY, dealt[1]);
      await click(pillOf(last));
      const up = await panelWhen(seen => seen.kind === 'animal' && seen.crossed);
      check('panel: a ruled-out animal still on the board can be brought back', up.facts.join() === PANEL_TEXT.ruledOut && up.rule?.words === 'Bring back', JSON.stringify(up));
      await evaluate((id, card) => {
        const [row, since] = [document.querySelector(`tr[data-suspect="${id}"]`), performance.now()];
        const photo = row.querySelector('img');
        const seen = { lit: 0, outlined: 0, firstMatch: null, card: null };
        let on = true;
        const tick = () => {
          if (!on) return;
          const cell = document.querySelector('tr[data-suspect][data-match] > th');
          if (cell) {
            seen.firstMatch ??= Math.round(performance.now() - since);
            if (getComputedStyle(cell).animationName === 'ev-lit') seen.lit++;
            if (getComputedStyle(cell).outlineStyle === 'solid') seen.outlined++;
          }
          if (document.querySelector(card)) seen.card ??= Math.round(performance.now() - since);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        window.__stopWin = () => {
          on = false;
          const now = document.querySelector('tr[data-suspect][data-match]');
          return {
            ...seen, matches: document.querySelectorAll('tr[data-suspect][data-match]').length, id: Number(now?.dataset.suspect), first: now === document.querySelector('tr[data-suspect]'), name: now?.querySelector('[data-pill]').getAttribute('aria-label'), samePhoto: Boolean(photo) && now === row && now.querySelector('img') === photo,
            photos: performance.getEntriesByType('resource').filter(entry => entry.startTime >= since && entry.initiatorType === 'img' && !entry.name.startsWith(location.origin)).map(entry => entry.name),
          };
        };
      }, mysteryId, CARD);
      await watchPanel();
      await playSwap(swap);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      const win = await evaluate(() => window.__stopWin());
      const frames = await evaluate(() => window.__stopPanel());
      const { status } = await clueNow();
      const brief = JSON.stringify({ status, win, views: viewsOf(frames), last: frames.at(-1) });
      report.panel.win = JSON.parse(brief);
      const left = frames.findIndex(({ captions }) => captions.join() === PANEL_TEXT.gone);
      check('panel: an animal released in a move\'s first clear is told in its own view: "Left the board", and no Bring back', viewsOf(frames).length === 1 && left > 0 && frames[left].resolving && frames.slice(left).every(({ captions, rule }) => captions.join() === PANEL_TEXT.gone && rule === null), brief);
      check('panel: a win by release: the mystery\'s row alone is outlined, first in the table, flashes before the card, and its name starts "On camera"', status === 'found' && win.matches === 1 && win.id === mysteryId && win.first && win.outlined > 0 && win.lit > 0 && win.card > win.firstMatch && win.name.startsWith('On camera: '), brief);
      check('panel: a win by release: the row\'s photo is the one that was there, and no photo is asked for', win.samePhoto && win.photos.length === 0, brief);

      await resumeWith(() => {}, BOARD_KEY);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card again', 10_000, CARD);
      const again = await panelWhen(seen => seen.kind === 'question');
      check('panel: reloaded on the round-end card, it tells the round so far, its answer first', again.kind === 'question' && again.label === traitLabel(orders[0].tag) && again.notes.disabled, JSON.stringify(again));
    };

    /** Every question of round `n` open, one gem short: its name fits beside the picture, and the menu button hides nothing of it. */
    const checkOpen = async n => {
      await resumeWith(({ session: { round } }) => { for (const order of round.orders) order.have = round.rules.orderSize - 1; }, BOARD_KEY, dealt[n]);
      for (const size of NARROW) {
        await setSize(size);
        const views = [];
        for (const { tag } of dealt[n].session.round.orders) {
          await click(headOf(tag));
          views.push(await panelWhen(seen => isSize(size)(seen) && seen.label === traitLabel(tag) && seen.misfits.length === 0));
        }
        check(`panel: round ${n} at ${size.join('x')}, every open question fits whole and clear of the menu button`, views.every(({ label, facts, misfits }, i) => label === traitLabel(dealt[n].session.round.orders[i].tag) && facts.length === 0 && misfits.length === 0), JSON.stringify(views.map(({ label, facts, misfits }) => ({ label, facts, misfits }))));
      }
      await setSize(PHONE);
    };

    /** The regions on the panel's map with how each is drawn, its ✓ and ✗, and the captions for those off it. */
    const mapNow = () => evaluate(() => ({
      regions: Object.fromEntries([...document.querySelectorAll('[data-panel-picture] [data-region]')].map(el => [el.dataset.region, el.dataset.state])), signs: [...document.querySelectorAll('[data-panel-picture] [data-sign]')].map(el => el.dataset.sign),
      captions: [...document.querySelectorAll('[data-panel-caption]')].map(el => el.textContent),
    }));
    /** The caption of a region that is off the map. */
    const captionOf = (region, answer) => `${answer === 'yes' ? '✓' : '✗'} ${traitLabel(`region:${region}`)}: ${PANEL_TEXT.state[answer]}`;
    /** Answers every region question of the round; the answers go in `answers`, by region. */
    const answerRegions = (round, answers) => {
      for (const order of round.orders) {
        if (!order.tag.startsWith('region:')) continue;
        const answer = answers[order.tag.slice('region:'.length)] = order.row[round.suspects.indexOf(round.mysteryId)] ? 'yes' : 'no';
        Object.assign(order, { have: round.rules.orderSize, answer });
      }
    };

    /** "Surprise me" can ask four regions too far apart for one map: up to three captions under it. A chapter has two at most. */
    const checkFourRegions = async () => {
      const game = savedRounds(tab, { base, origin: null, seed: seedFor(null, kinds => kinds.every(kind => kind === 'region'), { seeds: FAR_SEEDS }) });
      await game.deal();
      const answers = {};
      await game.resumeWith(({ session: { round } }) => { answerRegions(round, answers); collect(round, 2); });
      const regions = Object.keys(answers);
      for (const size of [[375, 667], [320, 720], [320, 800]]) {
        await setSize(size);
        const views = [];
        for (const region of regions) {
          await click(headOf(`region:${region}`));
          const seen = await panelWhen(now => isSize(size)(now) && now.label === traitLabel(`region:${region}`) && now.misfits.length === 0);
          views.push({ region, label: seen.label, misfits: seen.misfits, ...await mapNow() });
          if (views.at(-1).captions.length === 3) await inBothThemes(tab, theme => screenshot(`31-panel-three-captions-${size.join('x')}${theme === 'dark' ? '-dark' : ''}.png`, tab));
        }
        report.panel.fourRegions = { ...report.panel.fourRegions, [size.join('x')]: views };
        const at = `"Surprise me", at ${size.join('x')}, four regions answered`;
        check(`panel: ${at}: the asked one is on its map, and every other is on it too or a caption`, regions.length === 4 && views.every(({ region, label, regions: on, captions }) => label === traitLabel(`region:${region}`) && on[region] === answers[region]
          && Object.entries(on).every(([other, state]) => state === answers[other]) && captions.join() === regions.filter(other => !(other in on)).map(other => captionOf(other, answers[other])).join()), JSON.stringify({ answers, views }));
        check(`panel: ${at}: up to three captions, each whole and clear of the menu button`, Math.max(...views.map(({ captions }) => captions.length)) === 3 && views.every(({ misfits }) => misfits.length === 0), JSON.stringify(views));
      }
      await setSize(PHONE);
    };

    /** Every round's open questions; then rounds 2 and 3 with every region answered: the regions that share a map, and the captions for those that don't. */
    const checkMaps = async () => {
      await checkOpen(1);
      for (const [n, maps] of Object.entries(MAPS)) {
        await dealChapter(Number(n));
        await checkOpen(n);
        const answers = {};
        await resumeWith(({ session: { round } }) => { answerRegions(round, answers); collect(round, 2); }, BOARD_KEY, dealt[n]);
        const first = await panelWhen(seen => seen.kind === 'question');
        const [leftmost] = Object.keys(answers);
        check(`panel: round ${n} reloaded with notes and answers shows its left answer`, first.kind === 'question' && first.label === traitLabel(`region:${leftmost}`), JSON.stringify(first));
        for (const size of [[375, 667], [375, 548]]) {
          const compact = size[1] < 560;
          await setSize(size);
          for (const [region, want] of Object.entries(maps)) {
            await click(headOf(`region:${region}`));
            const label = traitLabel(`region:${region}`);
            const seen = await panelWhen(now => isSize(size)(now) && now.label === label && now.height < 120 && (now.height < 60) === compact);
            const map = await mapNow();
            const [on, left] = compact ? [[region], Object.keys(maps).filter(other => other !== region)] : [want.on, want.left];
            const captions = left.map(other => captionOf(other, answers[other]));
            check(`panel: round ${n} at ${size.join('x')}, "${label}" shows ${on.length === 1 ? 'its own map' : 'its map with the earlier answer on it'} and ${left.length} caption${left.length === 1 ? '' : 's'}, whole, with the notes`, seen.label === label && seen.misfits.length === 0 && seen.chips.length === 2
              && Object.keys(map.regions).sort().join() === [...on].sort().join() && on.every(other => map.regions[other] === answers[other]) && map.signs.length === on.length && map.captions.join() === captions.join(), JSON.stringify({ want, captions, map, seen }));
          }
        }
        await setSize(PHONE);
      }
    };

    /** The page of every drawing, in a tab of its own. */
    const checkPictures = async () => checkDrawings({ tab: await openPage(browser, browserContextId), seed, outDir, check, report, screenshot });

    const { animalsFromPool } = await importSrc('clueGame/questionMatchContent.ts');
    const animals = animalsFromPool(await (await fetch(`${base}/api/clue-game/pool/`)).json());
    const seedFor = await seedFinder(importSrc, animals);
    const lines = { ...hints.HINT_TEXT, STAYS_OUT: hints.STAYS_OUT };
    const long = Object.entries(lines).filter(([, text]) => text.length > hints.HINT_MAX);
    check(`panel: no hint, nor why an animal stays out, is over ${hints.HINT_MAX} characters`, hints.HINT_MAX === 70 && Object.keys(lines).length === 6 && long.length === 0, JSON.stringify(long.map(([key, text]) => [key, text.length, text])));
    report.panel.ms = {};
    for (const [name, run] of Object.entries({
      deal, checkSizes, checkCells, checkFilling, checkWaiting, checkRise: () => checkRise(false), checkRiseStill: () => checkRise(true), checkRooms, checkNextRound, checkContinentName, checkWordsCard, checkDrawnNote, checkDrawnQuestion, checkFourRegions, checkChapterSizes, checkGates, checkMessages, checkDrawers, checkOneMove, checkLandings, checkTaps, checkStrip, checkOldCount, checkWinByRelease, checkMaps, checkSlideHint, checkPictures,
    })) {
      const since = Date.now();
      await run();
      report.panel.ms[name] = Date.now() - since;
    }
    check('panel: the checks ran to the end', true);
  } catch (error) {
    check('panel: the checks ran to the end', false, error.message);
  } finally {
    report.panel.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`panel part: ${report.panel.seconds} s`);
    await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
}
