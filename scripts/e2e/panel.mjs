// The evidence table and a chapter's picture panel up close (plan 2026-12-27-cc-picture-grid). On a continent's board: the
// table's sizes on every phone and window, a question filling up to its answer, the answer cells in play and at the review,
// and the mystery's row rising when a round ends. On the chapter's: the panel's sizes and whether everything in it fits,
// what can be used when, and its messages. The quick loop for both; the game part plays whole rounds. It starts from boards of its own: a game saved in the tab, changed where a case needs it, then reloaded.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD, CHAPTER, EXPLORE_PATH as CHAPTER_PATH, RUN_KEY } from './chapterKeys.mjs';

const EXPLORE_KEY = 'cc:explore:game';
const CONTINENT = 'africa';
const EXPLORE_PATH = `/explore/?place=continent:${CONTINENT}`;
/** What the layout gives each phone (plan, Design 2), in px. The board's size wins; a changed number is a changed design. */
const PHONES = [
  { size: [390, 844], head: 64, row: 56, photo: 44, status: 56, board: 390 },
  { size: [360, 800], head: 64, row: 56, photo: 44, status: 56, board: 360 },
  { size: [375, 667], head: 53, row: 34, photo: 30, status: 56, board: 368 },
  { size: [360, 640], head: 53, row: 34, photo: 30, status: 56, board: 341 },
  { size: [320, 720], head: 74, row: 52, photo: 44, status: 56, board: 310 },
  { size: [375, 548], head: 53, row: 34, photo: 30, status: 40, board: 265 },
];
/** And each window: `room` is what is left under the first witness note, null where the notes are a drawer. */
const WINDOWS = [
  { size: [1024, 400], row: 40, photo: 36, room: null },
  { size: [1024, 520], row: 45, photo: 41, room: null },
  { size: [1024, 538], row: 48, photo: 44, room: 0 },
  { size: [1280, 600], row: 52, photo: 48, room: 44 },
  { size: [1280, 720], row: 52, photo: 48, room: 164 },
  { size: [1280, 800], row: 52, photo: 48, room: 244 },
  { size: [1280, 1080], row: 52, photo: 48, room: 524 },
];
/** The same for a chapter's board, whose panel stands above the table in place of the status row. */
const CHAPTER_SIZES = [
  { size: [390, 844], panel: 150, row: 44, board: 390 },
  { size: [360, 800], panel: 136, row: 44, board: 360 },
  { size: [375, 667], panel: 98, row: 34, board: 326 },
  { size: [360, 640], panel: 98, row: 34, board: 299 },
  { size: [320, 720], panel: 98, row: 43.6, board: 310 },
  { size: [375, 548], panel: 42, row: 34, board: 263 },
  { size: [1024, 400], panel: 98, row: 40, photo: 36, room: null },
  { size: [1024, 520], panel: 98, row: 40, photo: 36, room: null },
  { size: [1024, 538], panel: 98, row: 40, photo: 36, room: 0 },
  { size: [1280, 600], panel: 98, row: 52, photo: 48, room: 2 },
  { size: [1280, 720], panel: 98, row: 52, photo: 48, room: 122 },
  { size: [1280, 800], panel: 150, row: 52, photo: 48, room: 150 },
  { size: [1280, 1080], panel: 150, row: 52, photo: 48, room: 430 },
  { size: [768, 1024], panel: 150, row: 34 },
  { size: [900, 600], panel: 98, row: 34 },
  { size: [1024, 540], panel: 98, row: 40.4 },
];
/** The strip's height, and the smallest panel's. The lines the status line has room for: three from this height on, else two. */
const STRIP = 28, COMPACT_STRIP = 24, COMPACT_PANEL = 42, TALL_PANEL = 136;
const LONGEST_NAME = 'Yangtze Giant Softshell Turtle';
const LANDSCAPE = [844, 390];
/** Notes put in the saved round: more than one row of the panel holds. */
const NOTES = 5;
/** Longer than a hint and the witness intro take to be read, one after the other. */
const INTRO_MS = 20_000;
const RISE_MS = 800;
/** Tries at one swipe: on a busy machine a scripted one can fall within a single long frame, and the board sees none. */
const SWIPES = 3;
/** The phones the screenshots are taken on. */
const SHOT_SIZES = [[390, 844], [375, 667]];

/** `watch(sessionId)` adds a tab to the run's console checks; `hints`: roundHint.ts, the status line's words. */
export async function checkPanel({ browser, base, seed, setUpPage, watch, hints, check, report, screenshot }) {
  const t0 = Date.now();
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  report.panel = { sizes: {} };
  try {
    const tab = await openPage(browser, browserContextId);
    const { page, evaluate, waitFor } = tab;
    watch(tab.sessionId);
    await setUpPage(page);

    // The mark on the old window stops the wait from matching the page before: a navigation resolves before it unloads.
    const load = async start => {
      await evaluate(() => { window.__ccOldPage = true; });
      await start();
      await waitFor(() => !window.__ccOldPage && document.readyState === 'complete' && window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the board', 60_000);
    };
    const saved = key => evaluate(key => JSON.parse(sessionStorage.getItem(key)), key);
    /** Round 1 of this seed, before any move, saved in the tab (a ?seed= game never is; the first one is kept for the next deals): a save that fits no round is dropped, its seed kept. */
    let firstDeal = null;
    const deal = async () => {
      if (firstDeal) { await resumeWith(() => {}, EXPLORE_KEY, firstDeal); return; }
      await load(() => page('Page.navigate', { url: `${base}${EXPLORE_PATH}` }));
      const stale = { v: 1, seed, requested: CONTINENT, session: { round: { place: null } }, board: null };
      await load(async () => {
        await evaluate((key, stale) => window.addEventListener('pagehide', () => sessionStorage.setItem(key, JSON.stringify(stale))), EXPLORE_KEY, stale);
        await page('Page.reload');
      });
      await waitFor((key, seed) => JSON.parse(sessionStorage.getItem(key))?.seed === seed, 'the seeded round', 10_000, EXPLORE_KEY, seed);
      firstDeal = await saved(EXPLORE_KEY);
    };
    /** The round saved under `key`, or the one given as `from`, with `change(save)` made to it. */
    const resumeWith = async (change, key = EXPLORE_KEY, from = null) => {
      const save = structuredClone(from ?? await saved(key));
      change(save);
      await load(async () => {
        await evaluate((key, save) => window.addEventListener('pagehide', () => sessionStorage.setItem(key, JSON.stringify(save))), key, save);
        await page('Page.reload');
      });
    };
    const setSize = ([width, height]) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width < 600 ? 2 : 1, mobile: width < 600 });

    /** Once ten frames in a row come on time (or after 10 s): a swipe within one long frame, as a page just loaded has, is no swipe. */
    const steadyFrames = () => evaluate(async () => {
      let last = performance.now();
      for (let good = 0, end = last + 10_000; good < 10 && last < end;) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        const now = performance.now();
        good = now - last < 50 ? good + 1 : 0;
        last = now;
      }
    });

    /** The table, the status row and the board as they stand, in px. */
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
        status: tenth(box(document.querySelector('[data-status-row]'))?.height ?? 0), board: tenth(box(document.querySelector('section[aria-label="Game board"]')).height),
        room: side ? Math.round(box(side).bottom - parseFloat(getComputedStyle(side).paddingBottom) - box(first).bottom) : null,
        notes: { count: notes.length, tag: notes[0]?.tagName ?? null, inView: notes.every(inView), clipped: notes.some(el => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight), size: notes.map(el => [box(el).width, box(el).height].map(tenth)) },
        gems: [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => { const gem = th.querySelector(`[data-flight-target="${th.dataset.tag}"]`); return Boolean(gem) && inView(gem); }),
      };
    });
    const near = (a, b, slack = 0.5) => Math.abs(a - b) <= slack;
    /** The layout once it is as wanted, or as it stands after 3 s. */
    const layoutWhen = async (size, ok) => {
      await setSize(size);
      for (const end = Date.now() + 3000; ;) {
        const seen = await layout();
        if ((seen.viewport.join() === size.join() && ok(seen)) || Date.now() > end) return seen;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    };
    const oneNotesButton = ({ notes }) => notes.count === 1 && notes.tag === 'BUTTON' && notes.inView && !notes.clipped && notes.size.every(side => Math.min(...side) >= 24);

    /** What the player sees now, on both phones, in light (`name`) and dark (`name`-dark). */
    const shoot = async name => {
      for (const size of SHOT_SIZES) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500)); // the board draws itself again
        await inBothThemes(tab, theme => screenshot(`${name}-${size.join('x')}${theme === 'dark' ? '-dark' : ''}.png`, tab));
      }
      await setSize(PHONES[0].size);
    };
    /** axe on the page as it stands, in both themes. */
    const checkAxe = label => inBothThemes(tab, async theme => {
      const axe = await runAxe(tab, AXE_TAGS);
      check(`panel: ${label}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
    });

    const checkSizes = async () => {
      for (const want of PHONES) {
        const at = want.size.join('x');
        const fits = seen => seen.heads.every(h => near(h, want.head)) && seen.rows.length === 5 && seen.rows.every(h => near(h, want.row)) && seen.photos.every(w => near(w, want.photo)) && near(seen.status, want.status) && near(seen.board, want.board);
        const seen = report.panel.sizes[at] = await layoutWhen(want.size, fits);
        check(`panel: at ${at} the table's head, rows and photos, the status row and the board have the design's sizes`, fits(seen), JSON.stringify({ want, seen }));
        check(`panel: at ${at} there is one notes button, whole, in view and at least 24 px, and each question's gem is in view`, oneNotesButton(seen) && seen.gems.length === 4 && seen.gems.every(Boolean), JSON.stringify(seen));
      }
      for (const want of WINDOWS) {
        const at = want.size.join('x');
        const fits = seen => seen.rows.length === 5 && seen.rows.every(h => near(h, want.row)) && seen.photos.every(w => near(w, want.photo)) && (want.room === null ? seen.room === null : seen.room !== null && near(seen.room, want.room, 1));
        const seen = report.panel.sizes[at] = await layoutWhen(want.size, fits);
        check(`panel: at ${at} the rows and photos have the design's sizes, and the first witness note ${want.room === null ? 'waits in a drawer' : 'fits under the table'}`, fits(seen), JSON.stringify({ want, seen }));
        check(`panel: at ${at} there is one notes button, whole, in view and at least 24 px`, oneNotesButton(seen), JSON.stringify(seen));
      }
      await setSize(PHONES[0].size);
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
      check(`panel: ${label}: the table's caption says one of the 5 is on camera and counts the ruled out`, /One of these 5 animals is the one on camera\. 1 ruled out\./.test(ruledOut.caption), ruledOut.caption);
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
    };

    // ---- A chapter's picture panel ----

    /** Round `n`'s board of this seed's run, from the deal. */
    const dealChapter = async n => {
      await load(async () => {
        await evaluate((runKey, boardKey, run) => window.addEventListener('pagehide', () => { sessionStorage.setItem(runKey, JSON.stringify(run)); sessionStorage.removeItem(boardKey); }), RUN_KEY, BOARD_KEY, { v: 1, chapter: CHAPTER, seed, at: (n - 1) * 3 + 1 });
        await page('Page.navigate', { url: `${base}${CHAPTER_PATH}` });
      });
      await waitFor((key, tags) => JSON.parse(sessionStorage.getItem(key))?.session.round.orders.map(order => order.tag).join() === tags, 'the chapter\'s round', 10_000, BOARD_KEY, (await evaluate(() => window.__cc.clue().orders.map(order => order.tag).join())));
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
      const [label, strip, rule] = [one('[data-panel-label]'), one('[data-panel-strip]'), one('[data-panel-rule]')];
      const chips = [...panel.querySelectorAll('[data-chip]')];
      const notes = [...document.querySelectorAll('[data-flight-target="notes"]')];
      const ticker = document.querySelector('button[aria-label="Pause the clue line"]');
      const lineShown = ticker?.checkVisibility() ?? false;
      const text = ticker?.querySelector('[data-line]');
      const facts = [...panel.querySelectorAll('[data-panel-stamp], [data-panel-count], [data-panel-caption]')];
      const inside = el => box(el).left >= box(panel).left - 0.5 && box(el).right <= box(panel).right + 0.5 && box(el).top >= box(panel).top - 0.5 && box(el).bottom <= box(panel).bottom + 0.5;
      const whole = el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
      const parts = [label, ...(lineShown ? [ticker] : []), strip];
      const misfits = [
        ...[label, rule, ...notes, ...chips, ...facts.filter(el => el.dataset.panelCaption !== undefined)].filter(el => el && !whole(el)).map(el => `cut: ${el.textContent}`),
        ...[label, rule, ...notes, ...facts, one('[data-panel-picture]'), ...(lineShown ? [ticker] : [])].filter(el => el && !inside(el)).map(el => `outside: ${el.textContent}`),
        ...parts.slice(1).filter((el, i) => box(el).top < box(parts[i]).bottom - 0.5).map(el => `overlaps: ${el.textContent.slice(0, 30)}`),
        ...[rule, ...notes, ...chips, ...(lineShown ? [ticker] : [])].filter(el => el && Math.min(box(el).width, box(el).height) < 24).map(el => `small: ${el.textContent.slice(0, 30)}`),
      ];
      return {
        viewport: [innerWidth, innerHeight], kind: panel.dataset.roundPanel, label: label.innerText, height: tenth(box(panel).height), top: box(panel).top, strip: tenth(box(strip).height),
        rows: [...document.querySelectorAll('tr[data-suspect]')].map(el => tenth(box(el).height)), board: tenth(box(document.querySelector('section[aria-label="Game board"]')).height),
        facts: facts.map(el => el.innerText), picture: one('[data-panel-picture] [role="img"], [data-panel-picture] img')?.getAttribute('aria-label') ?? one('[data-panel-picture] img')?.alt ?? null, crossed: Boolean(one('[data-panel-picture] .animal-card-x')),
        rule: rule && { words: rule.textContent, disabled: rule.disabled }, chips: chips.map(el => ({ sign: el.dataset.chip, disabled: el.disabled })),
        notes: { count: notes.length, inPanel: notes.every(el => panel.contains(el)), disabled: notes.every(el => el.disabled) }, statusRow: Boolean(document.querySelector('[data-status-row]')),
        line: lineShown ? { text: text.innerText, key: text.dataset.line, room: Math.floor((box(ticker).height + 0.5) / parseFloat(getComputedStyle(text).lineHeight)) } : null, ticker: Boolean(ticker), sameTicker: ticker?.__first ?? false,
        misfits,
      };
    });
    /** The panel once `ok(seen)`, or as it stands after 3 s. */
    const panelWhen = async ok => {
      for (const end = Date.now() + 3000; ;) {
        const seen = await panelNow();
        if (ok(seen) || Date.now() > end) return seen;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    };
    const isSize = size => seen => seen.viewport.join() === size.join();
    /** Marks the status line's element, so a later look tells whether it is still the same one. */
    const markTicker = () => evaluate(() => { document.querySelector('button[aria-label="Pause the clue line"]').__first = true; });

    const checkChapterSizes = async () => {
      await dealChapter(1);
      const id = await evaluate(name => window.__cc.clue().suspects.find(id => document.querySelector(`tr[data-suspect="${id}"] [data-name]`).textContent.includes(name)), LONGEST_NAME);
      const start = await panelNow();
      check('panel: a chapter\'s round starts with a question of its own and an empty notes button, and has no status row', start.kind === 'start' && Boolean(start.label) && start.notes.count === 1 && start.chips.length === 0 && start.statusRow === false, JSON.stringify(start));
      await click(pillOf(id));
      for (const want of CHAPTER_SIZES) {
        const at = want.size.join('x');
        const wide = 'room' in want;
        await setSize(want.size);
        const fits = seen => isSize(want.size)(seen) && near(seen.height, want.panel) && seen.top === 0 && seen.rows.length === 5 && seen.rows.every(h => near(h, want.row)) && (!want.board || near(seen.board, want.board)) && near(seen.strip, want.panel === COMPACT_PANEL ? COMPACT_STRIP : STRIP);
        const seen = await panelWhen(fits);
        const around = await layout();
        report.panel.sizes[`chapter ${at}`] = seen;
        check(`panel: at ${at} the panel, its strip, the rows${want.board ? ' and the board' : ''} have the design's sizes`, fits(seen), JSON.stringify({ want, seen }));
        if (wide) check(`panel: at ${at} the chapter's photos have the design's size, and the first witness note ${want.room === null ? 'waits in a drawer' : 'fits under the table'}`, around.photos.every(w => near(w, want.photo)) && (want.room === null ? around.room === null : around.room !== null && near(around.room, want.room, 1)), JSON.stringify({ want, around }));
      }
      // Everything in place: notes, the longest name, and the button in both its words.
      await setSize(PHONES[0].size);
      await resumeWith(({ session: { round } }) => collect(round, NOTES), BOARD_KEY);
      await click(pillOf(id));
      for (const { size, panel } of CHAPTER_SIZES) {
        await setSize(size);
        for (const words of ['Rule out', 'Bring back']) {
          const lines = panel === COMPACT_PANEL ? 0 : panel >= TALL_PANEL ? 3 : 2;
          const fits = seen => isSize(size)(seen) && seen.kind === 'animal' && seen.label === LONGEST_NAME && seen.rule?.words === words && seen.chips.length === NOTES && seen.misfits.length === 0 && (lines === 0 ? seen.line === null : seen.line?.room >= lines)
            && seen.notes.count === 1 && seen.notes.inPanel && seen.facts.join() === (words === 'Rule out' ? '' : 'Ruled out') && seen.crossed === (words === 'Bring back') && seen.picture === LONGEST_NAME;
          const seen = await panelWhen(fits);
          check(`panel: at ${size.join('x')} "${LONGEST_NAME}" with "${words}" fits whole: one notes button, controls of 24 px and up, ${lines || 'no'} lines of messages`, fits(seen), JSON.stringify(seen));
          await click('[data-panel-rule]'); // to the other word
        }
      }
      await setSize(PHONES[0].size);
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
    /** Tab, once round the page: the panel's buttons that got the focus. (The row of notes gets it too: Chrome lets the keys scroll it.) */
    const tabbed = async () => {
      const got = new Set();
      await evaluate(() => document.activeElement?.blur());
      for (let i = 0; i < 60; i++) {
        for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const at = await evaluate(() => { const el = document.activeElement; return el === document.body ? null : { button: el.closest('[data-panel-strip]') && el.matches('button') ? el.textContent : null }; });
        if (!at && i > 0) break;
        if (at?.button) got.add(at.button);
      }
      return [...got];
    };
    const notesOff = seen => seen.notes.disabled && seen.chips.every(chip => chip.disabled);

    const checkGates = async () => {
      const screens = { 'a phone': PHONES[0].size, 'a wide window': [1280, 800] };
      await dealChapter(1);
      const dealt = await saved(BOARD_KEY);
      const { suspects, mysteryId } = dealt.session.round;
      const [out, wrong] = suspects.filter(id => id !== mysteryId);
      for (const [label, size] of Object.entries(screens)) {
        await setSize(size);
        await resumeWith(({ session: { round } }) => { collect(round, NOTES); round.marked = [out]; }, BOARD_KEY, dealt);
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
          await resumeWith(({ session: { round } }) => { change(round); outOfMoves(round); }, BOARD_KEY, dealt);
          await waitFor(() => Boolean(document.querySelector('[role=dialog][aria-label="Out of moves"]')), 'the out-of-moves sheet', 10_000);
          const seen = await panelWhen(now => now.kind === told);
          const reached = await tabbed();
          if (told === 'animal') check(`panel: on ${label}, out of moves, an animal has no Rule out or Bring back, for the keyboard neither`, seen.kind === told && seen.rule === null && !reached.some(words => /rule out|bring back/i.test(words)), JSON.stringify({ seen, reached }));
          else check(`panel: on ${label}, out of moves, the notes are disabled, and the keyboard reaches none`, seen.kind === told && notesOff(seen) && seen.chips.length === NOTES && reached.length === 0, JSON.stringify({ seen, reached }));
        }
      }
      await setSize(PHONES[0].size);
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

    /** The round-end card and the field guide hang from the board's top, so the table and the panel stay in sight. */
    const checkDrawers = async () => {
      await setSize([375, 667]);
      await dealChapter(1);
      const mysteryId = await evaluate(() => window.__cc.clue().mysteryId);
      const tops = selector => evaluate(selector => {
        const [drawer, board] = [document.querySelector(selector), document.querySelector('section[aria-label="Game board"]')].map(el => el?.getBoundingClientRect());
        const button = [...document.querySelectorAll(`${selector} button`)].at(-1)?.getBoundingClientRect();
        return { drawer: drawer?.top, board: board.top, button: button && [button.top, button.bottom], screen: innerHeight };
      }, selector);
      await evaluate(id => window.__holdPill(id), mysteryId);
      await new Promise(resolve => setTimeout(resolve, 500));
      const guide = await tops('[role=dialog] > :last-child');
      check('panel: at 375x667 the field guide starts at the board\'s top', near(guide.drawer, guide.board, 1), JSON.stringify(guide));
      await evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find(button => /close/i.test(button.getAttribute('aria-label') ?? ''))?.click());
      await waitFor(() => !document.querySelector('[role=dialog]'), 'the guide to close', 5000);
      await evaluate(id => window.__nameIt(id), mysteryId);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      await new Promise(resolve => setTimeout(resolve, 800));
      const card = await tops(CARD);
      check('panel: at 375x667 the round-end card starts at the board\'s top, and its button is in view', near(card.drawer, card.board, 1) && card.button?.[0] >= card.drawer && card.button[1] <= card.screen, JSON.stringify(card));

      const boards = {};
      for (const [game, start] of [['chapter', () => dealChapter(1)], ['continent', deal]]) {
        await start();
        await setSize(LANDSCAPE);
        await new Promise(resolve => setTimeout(resolve, 400));
        boards[game] = (await layout()).board;
        await setSize(PHONES[0].size);
      }
      check('panel: held sideways, a chapter\'s board is as large as a continent\'s', boards.continent > 0 && boards.chapter >= boards.continent, JSON.stringify(boards));
    };

    const lines = { ...hints.HINT_TEXT, STAYS_OUT: hints.STAYS_OUT };
    const long = Object.entries(lines).filter(([, text]) => text.length > hints.HINT_MAX);
    check(`panel: no hint, nor why an animal stays out, is over ${hints.HINT_MAX} characters`, hints.HINT_MAX === 70 && Object.keys(lines).length === 6 && long.length === 0, JSON.stringify(long.map(([key, text]) => [key, text.length, text])));
    await deal();
    await checkSizes();
    await checkCells();
    await checkFilling();
    await checkWaiting();
    await checkRise(false);
    await checkRise(true);
    await page('Emulation.setEmulatedMedia', { features: [] });
    await checkChapterSizes();
    await checkGates();
    await checkMessages();
    await checkDrawers();
    check('panel: the checks ran to the end', true);
  } catch (error) {
    check('panel: the checks ran to the end', false, error.message);
  } finally {
    report.panel.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`panel part: ${report.panel.seconds} s`);
    await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
}
