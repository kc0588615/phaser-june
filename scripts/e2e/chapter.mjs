// A chapter's run (plan 2026-12-25-cc-turtle-badge) on a phone: each round's primer, board and review on /explore/, in one
// go, then the way to the final match. Round 1 is lost and the others won, by naming (the continent game covers the gems).
// It reloads at every kind of step. Round 1 once more in pounds and feet. Then its screens in both widths and themes with the credits open, leaving in the middle,
// the chapter's home on /review/, the final match with its badges, a visit whose storage is refused, what both pages say
// when the chapter can't open, old links and what older code or a broken write left behind, and the times. The words are read from the chapter's copy file by id, so new words break nothing. Each part
// has a browser context of its own.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD, CHAPTER, EXPLORE_PATH, MATCH_KEY, MET_KEY, REVIEW_PATH, RUN_KEY, badgeKey } from './chapterKeys.mjs';
import { reviewRecords } from './chapterRecords.mjs';
import { averagesWanted, dealNow, keptRounds, readAverages } from './finishedRounds.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { UNITS_KEY, metricSeen, usIn, watchUnits } from './metricWords.mjs';

const EXPLORE_KEY = 'cc:explore:game';
const POOL_PATH = '/api/clue-game/pool/';
/** What only a trail has. "Trail camera" is the game's story, and an animal's field notes may speak of scent trails. */
const TRAIL_WORDS = /\b(hearts?|trails?|scores?|points?|streaks?)\b/i;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const MIN_TARGET_PX = 44;
/** A clue grid's open column. */
const SHEET = '[role="dialog"]:has([data-clue-sheet])';
/** The phones the comparison's screenshots are taken on, the narrow one tall enough for a whole grid. */
const SHOT_SIZES = [[390, 844], [320, 720]];
/** Between a double tap's two taps, and what a step it set off by mistake needs to show. */
const DOUBLE_TAP_MS = 100;
const DOUBLE_TAP_SETTLE_MS = 1000;
/** Personal bests no chapter round may touch. */
const BESTS = { bestScore: 5, bestStreak: 1 };
/** Attempts at the final match, in this order: how many are right, the lines the result shows (id, then what fills it), and the best badge after it. */
const ATTEMPTS = [
  [6, [['result.noBadge'], ['next:bronze', { n: 1 }]], null],
  [7, [['earned:bronze'], ['next:silver', { n: 2 }]], 'bronze'],
  [9, [['earned:silver'], ['next:gold', { n: 2 }]], 'silver'],
  [8, [['kept:silver']], 'silver'],
  [11, [['earned:gold'], ['result.allRight']], 'gold'],
  [9, [['kept:gold']], 'gold'],
];

/** `importSrc` loads a `src/` module; `bundleSrc(options)` bundles `src/` code to a `data:` address; `loadTimes(tab, label, url, options)`
 * times page loads; `watch(sessionId)` adds a tab to the run's console checks. */
export async function checkChapters({ browser, base, seed, setUpPage, watch, importSrc, bundleSrc, loadTimes, check, report, screenshot }) {
  const t0 = Date.now();
  report.chapter = { rounds: [] };
  const lap = part => { (report.chapter.laps ??= {})[part] = Math.round((Date.now() - t0) / 1000); };

  /** By session: what a CDP event of that tab does. */
  const handlers = new Map();
  browser.on(({ sessionId, method, params }) => handlers.get(sessionId)?.(method, params));

  /** Runs `run(tab, newTab)` on a new tab in a context of its own; `newTab()` opens another there. `watched`: their console errors count. */
  const inContext = async (run, { watched = true } = {}) => {
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    const opened = [];
    const newTab = async () => {
      const tab = await openPage(browser, browserContextId);
      opened.push(tab.sessionId);
      if (watched) watch(tab.sessionId);
      await setUpPage(tab.page);
      return tab;
    };
    try {
      return await run(await newTab(), newTab);
    } finally {
      for (const sessionId of opened) handlers.delete(sessionId);
      await browser.send('Target.disposeBrowserContext', { browserContextId });
    }
  };
  // The mark on the old window stops the wait from matching the page before: a navigation resolves before it unloads.
  const afterLoad = async ({ evaluate, waitFor }, what, start) => {
    await evaluate(() => { window.__ccOldPage = true; });
    await start();
    await waitFor(() => !window.__ccOldPage && document.readyState === 'complete', what, 60_000);
  };
  const open = (tab, path) => afterLoad(tab, `${path} to load`, () => tab.page('Page.navigate', { url: `${base}${path}` }));
  const reload = tab => afterLoad(tab, 'the reload', () => tab.page('Page.reload'));
  const inTab = ({ evaluate }, key) => evaluate(key => JSON.parse(sessionStorage.getItem(key)), key);
  const onDevice = ({ evaluate }, key) => evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const putInTab = ({ evaluate }, key, value) => evaluate((key, value) => sessionStorage.setItem(key, JSON.stringify(value)), key, value);

  /** The middle of the control, once a finger can reach it there. */
  const reach = ({ waitFor }, selector) => waitFor(selector => {
    const target = document.querySelector(selector);
    if (!target) return null;
    const { left, top, width, height } = target.getBoundingClientRect();
    const at = { x: left + width / 2, y: top + height / 2 };
    return target.contains(document.elementFromPoint(at.x, at.y)) && at;
  }, `${selector} to be in reach of a finger`, 10_000, selector);
  const touchAt = async ({ page }, point) => {
    await page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
    await page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  /** One tap of a finger on the control, where it stands on screen. */
  const tap = async (tab, selector) => touchAt(tab, await reach(tab, selector));
  /** Two taps on the same spot, the control's once it stands still: the second lands on whatever is there by then. */
  const doubleTap = async (tab, selector) => {
    let point = null;
    for (let last = null; !point || point.x !== last.x || point.y !== last.y;) {
      last = point ?? {};
      await sleep(DOUBLE_TAP_MS);
      point = await reach(tab, selector);
    }
    await touchAt(tab, point);
    await sleep(DOUBLE_TAP_MS);
    await touchAt(tab, point);
    await sleep(DOUBLE_TAP_SETTLE_MS);
  };
  /** A button by its words, first on screen. */
  const press = ({ waitFor }, scope, words) => waitFor((scope, words) => {
    const button = [...document.querySelectorAll(`${scope} button`)].find(other => other.textContent.trim() === words);
    button?.click();
    return Boolean(button);
  }, `the button "${words}"`, 10_000, scope, words);

  /** The primer or the review once it shows, photos and all: `cards` in reading order, `photo` how the picture stands. */
  const screenOn = async ({ evaluate, waitFor }, stage) => {
    await waitFor(stage => Boolean(document.querySelector(`main [data-screen="${stage}"]`)), `the ${stage}`, 30_000, stage);
    await waitFor(() => [...document.querySelectorAll('[data-card] img')].every(img => img.complete && img.naturalWidth) && !document.querySelector('[data-card] [role="img"]'), 'the photos', 20_000).catch(() => null);
    return evaluate(() => {
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const heading = document.querySelector('main h1');
      const button = document.querySelector('[data-next]').getBoundingClientRect();
      return {
        title: document.title, heading: words(heading), focused: document.activeElement === heading, text: words(document.querySelector('main')),
        board: Boolean(document.querySelector('canvas')), next: words(document.querySelector('[data-next]')),
        inReach: button.top >= 0 && button.bottom <= innerHeight, scrolled: document.querySelector('[data-scroller]').scrollTop,
        note: words(document.querySelector('[data-note]')) || null,
        cards: [...document.querySelectorAll('[data-card]')].map(card => {
          const { left, top } = card.getBoundingClientRect();
          return {
            animal: card.dataset.card, left: Math.round(left), top: Math.round(top), text: words(card), signature: words(card.querySelector('[data-signature]')),
            label: words(card.querySelector('[data-label]')) || null, lookAlike: words(card.querySelector('[data-look-alike]')) || null,
            alt: card.querySelector('img')?.alt ?? null, loaded: Boolean(card.querySelector('img')?.src.startsWith('blob:')), noPhoto: words(card.querySelector('[data-no-photo]')) || null,
            inTwins: Boolean(card.closest('[data-twins]')), onTop: Boolean(card.closest('[data-mystery-pair]')),
          };
        }),
      };
    });
  };
  /** The chapter's home once it shows: its badge, its button and each review as it stands. */
  const homeOn = async ({ evaluate, waitFor }) => {
    await waitFor(() => Boolean(document.querySelector('main [data-screen="home"]')), 'the home', 30_000);
    return evaluate(() => {
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const heading = document.querySelector('main h1');
      const button = document.querySelector('[data-next]').getBoundingClientRect();
      const badge = document.querySelector('[data-badge]');
      return {
        title: document.title, heading: words(heading), focused: document.activeElement === heading, intro: words(heading.nextElementSibling),
        badge: badge && { level: badge.dataset.badge, text: words(badge) }, next: words(document.querySelector('[data-next]')), inReach: button.top >= 0 && button.bottom <= innerHeight,
        reviews: [...document.querySelectorAll('[data-study]')].map(study => ({ open: study.open, name: words(study.querySelector('summary')), cards: study.querySelectorAll('[data-card]').length })),
      };
    });
  };
  /** The open screen of the final match, photos and all, as it stands: `over` is how far it scrolls. */
  const matchOn = async ({ evaluate, waitFor }, part) => {
    await waitFor(part => document.querySelector('main [data-screen="match"] h1')?.textContent.startsWith(part) && [...document.querySelectorAll('[data-animal] img')].every(img => img.naturalWidth) && !document.querySelector('[data-animal] [role="img"]'), `the match, ${part}`, 30_000, part);
    return evaluate(() => {
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const spoken = (el, by) => el.getAttribute(by).split(' ').map(id => document.getElementById(id)).map(part => part.querySelector('img')?.alt ?? part.textContent).join(' ');
      const heading = document.querySelector('main h1');
      const scroller = document.querySelector('[data-scroller]');
      const handIn = document.querySelector('[data-hand-in]');
      const { top, bottom } = handIn.getBoundingClientRect();
      return {
        title: document.title, heading: words(heading), focused: document.activeElement === heading, news: words(document.querySelector('[data-news][role="status"]')),
        over: scroller.scrollHeight - scroller.clientHeight, inReach: top >= 0 && bottom <= innerHeight, ready: !handIn.disabled,
        animals: [...document.querySelectorAll('[data-animal]')].map(el => ({ animal: el.dataset.animal, number: el.querySelector('[data-number]')?.textContent ?? null, says: spoken(el, 'aria-labelledby'), shows: spoken(el, 'aria-describedby') })),
        traits: [...document.querySelectorAll('[data-trait]')].map(el => ({ trait: el.dataset.trait, text: el.textContent, picked: el.getAttribute('aria-pressed') === 'true' })),
      };
    });
  };
  /** The home after a match: the score, what it says of it, and each miss. */
  const resultOn = async tab => {
    await tab.waitFor(() => Boolean(document.querySelector('[data-result]')), 'the result', 10_000);
    const home = await homeOn(tab);
    return { ...home, ...await tab.evaluate(() => ({
      right: Number(document.querySelector('[data-result]').dataset.result),
      verdict: [...document.querySelectorAll('[data-verdict]')].map(el => el.textContent),
      misses: [...document.querySelectorAll('[data-miss]')].map(el => ({ animal: el.dataset.miss, lines: [...el.querySelectorAll('[data-trait-line]')].map(line => line.textContent) })),
      again: document.querySelector('[data-match]').textContent,
    })) };
  };
  /** Waits, a frame at a time, for something a tap or a key does at once. */
  const atOnce = async ({ evaluate }, selector) => {
    const came = await evaluate(async selector => {
      for (let i = 0; i < 180 && !document.querySelector(selector); i++) await new Promise(resolve => requestAnimationFrame(resolve));
      return Boolean(document.querySelector(selector));
    }, selector);
    if (!came) throw new Error(`Nothing on screen matches ${selector}`);
  };
  const key = async ({ page }, name, code, modifiers = 0) => {
    for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: name, code: name, windowsVirtualKeyCode: code, modifiers, ...(name === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) });
  };
  /** Moves focus to the control by Tab, or Shift+Tab when it comes before, then presses Enter. */
  const enterOn = async (tab, selector) => {
    for (let i = 0; i < 60; i++) {
      const way = await tab.evaluate(selector => {
        const target = document.querySelector(selector);
        if (document.activeElement === target) return 'there';
        return target.compareDocumentPosition(document.activeElement) & Node.DOCUMENT_POSITION_FOLLOWING ? 'back' : 'on';
      }, selector);
      if (way === 'there') {
        await key(tab, 'Enter', 13);
        return;
      }
      await key(tab, 'Tab', 9, way === 'back' ? 8 : 0);
    }
    throw new Error(`Tab never reached ${selector}`);
  };
  const animalButton = animal => `[data-animal="${animal}"]`;
  const traitButton = trait => `[data-trait="${trait}"]`;
  /** Gives each animal a trait, picked and placed with `act(tab, selector)`. */
  const placeAll = async (tab, pairs, act) => {
    for (const [animal, trait] of pairs) {
      await act(tab, traitButton(trait));
      await atOnce(tab, `${traitButton(trait)}[aria-pressed="true"]`);
      await act(tab, animalButton(animal));
      await atOnce(tab, `${animalButton(animal)} [data-number]`);
    }
  };
  /** What a chapter that can't open says, with its way out. */
  const alertOn = ({ waitFor }) => waitFor(() => {
    const alert = document.querySelector('main [role="alert"]');
    return alert && { text: alert.textContent.trim(), link: document.querySelector('main a')?.getAttribute('href') ?? null, opened: Boolean(document.querySelector('canvas, [data-screen]')) };
  }, 'an alert', 20_000).catch(() => null);
  /** The round on screen once its board is ready, at four times the speed. */
  const boardOn = async ({ evaluate, waitFor }) => {
    await waitFor(() => window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the board', 60_000);
    return evaluate(() => {
      window.__cc.speed(4);
      const { suspects, mysteryId, orders, marked, status, seed } = window.__cc.clue();
      return { suspects, mysteryId, tags: orders.map(order => order.tag), marked, status, seed, corner: document.querySelector('table[aria-label="Evidence"] thead td')?.innerText.replace(/\s+/g, ' ').trim() ?? null, title: document.title };
    });
  };
  const cardUp = ({ waitFor }) => waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 20_000, CARD);
  const menuUp = async tab => {
    await tap(tab, 'button[aria-label="Menu"]');
    await tab.waitFor(() => Boolean(document.querySelector('[role=dialog] nav[aria-label="Go to"]')), 'the menu', 5000);
  };
  /** Whether the menu has hearts; opens and closes it. */
  const hasHearts = async tab => {
    await menuUp(tab);
    const hearts = await tab.evaluate(() => Boolean(document.querySelector('[role=dialog] [role=img][aria-label$=hearts]')));
    await tab.evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]').click());
    await tab.waitFor(() => !document.querySelector('[role=dialog]'), 'the menu to close', 5000);
    return hearts;
  };
  /** The field journal, opened from the menu: its count, and each animal's id with its mark when it is only met. */
  const journalOn = async tab => {
    await openJournal(tab);
    return tab.evaluate(selector => ({
      count: document.querySelector('#journal-title').nextElementSibling.textContent,
      rows: [...document.querySelectorAll(`${selector} [data-tile]`)].map(row => [Number(row.dataset.tile), row.querySelector('[data-met]')?.textContent ?? null]),
    }), JOURNAL);
  };
  const setSize = async ({ page, waitFor }, width, height) => {
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await waitFor(width => innerWidth === width, `a screen ${width} px wide`, 5000, width);
  };
  /** What reaches past the side, what a finger could miss, and how far the page could scroll behind its own scroller; an open column's sheet, which stands outside <main>, too. Links inside a credit or a citation are part of its text. */
  const misfits = ({ evaluate }) => evaluate((min, sheet) => {
    const shown = [...document.querySelectorAll(`main, main *, ${sheet}, ${sheet} *`)].filter(el => el.checkVisibility());
    const box = el => el.getBoundingClientRect();
    const name = el => `${el.tagName} ${el.textContent.trim().slice(0, 30)}`;
    return {
      sideways: shown.filter(el => box(el).right > innerWidth + 0.5 || box(el).left < -0.5 || (el.matches('main, [data-scroller], :has(> [data-clue-sheet])') && el.scrollWidth > el.clientWidth)).map(name),
      small: shown.filter(el => el.matches('a, button, summary') && !el.closest('[data-credits] li, [data-clue-sheet] li') && Math.min(box(el).width, box(el).height) < min).map(el => `${name(el)} ${Math.round(box(el).width)}x${Math.round(box(el).height)}`),
      behind: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    };
  }, MIN_TARGET_PX, SHEET);
  const intoView = ({ evaluate }, selector, block = 'center') => evaluate((selector, block) => document.querySelector(selector).scrollIntoView({ block }), selector, block);
  /** Switches the clue grid under `scope` to this view, by touch. */
  const showView = async (tab, scope, view) => {
    const button = `${scope} [data-view="${view}"]`;
    await intoView(tab, button);
    await tap(tab, button);
    await atOnce(tab, `${button}[aria-pressed="true"]`);
  };
  const columnButton = (scope, tag) => `${scope} [data-clue-grid] th[data-tag="${tag}"] button`;
  const openColumn = async (tab, scope, tag) => {
    await intoView(tab, columnButton(scope, tag));
    await tap(tab, columnButton(scope, tag));
  };
  /** The sheet of an open column once it stands still, as it reads. */
  const sheetOn = async ({ evaluate, waitFor }) => {
    await waitFor(sheet => {
      const [backdrop, drawer] = document.querySelector(sheet)?.children ?? [];
      return drawer && getComputedStyle(backdrop).opacity === '1' && Math.abs(drawer.getBoundingClientRect().bottom - innerHeight) < 0.5;
    }, 'the column\'s sheet', 5000, SHEET);
    return evaluate(sheet => {
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const dialog = document.querySelector(sheet);
      const title = dialog.querySelector('h2');
      return {
        tag: dialog.querySelector('[data-clue-sheet]').dataset.clueSheet, title: words(title), category: words(title.nextElementSibling), focused: title.contains(document.activeElement),
        headings: [...dialog.querySelectorAll('h3')].map(el => el.textContent), lands: [...dialog.querySelectorAll('[data-lands]')].map(el => [el.dataset.lands, words(el.querySelector('dt')), words(el.querySelector('dd'))]),
        pages: [...dialog.querySelectorAll('[data-source-entry]')].map(el => ({ text: el.textContent, url: el.querySelector('a')?.getAttribute('href') ?? null })),
        scrolled: document.querySelector('[data-scroller]').scrollTop,
      };
    }, SHEET);
  };
  /** Once the sheet is gone: whether its column's button has the focus back, what still can't be used, and where the page stands. */
  const sheetGone = async ({ evaluate, waitFor }, scope, tag) => {
    await waitFor(() => !document.querySelector('[role="dialog"]'), 'the sheet to close', 5000);
    return evaluate(button => ({ focused: document.activeElement === document.querySelector(button), inert: document.querySelectorAll('body > [inert]').length, scrolled: document.querySelector('[data-scroller]').scrollTop }), columnButton(scope, tag));
  };
  /** Tab, or Shift+Tab, until the sheet's first control has had the focus `visits` times. After each press, what has it: a control of the sheet by its number, the browser's own controls ("body"), or something behind the sheet. */
  const tabRound = async (tab, visits, back = false) => {
    const controls = await tab.evaluate(sheet => document.querySelectorAll(`${sheet} :is(a, button)`).length, SHEET);
    const seen = [];
    while (seen.filter(at => at === 0).length < visits && seen.length < (visits + 1) * (controls + 3)) {
      await key(tab, 'Tab', 9, back ? 8 : 0);
      seen.push(await tab.evaluate(sheet => {
        const { activeElement: active, body } = document;
        const at = [...document.querySelectorAll(`${sheet} :is(a, button)`)].indexOf(active);
        return at >= 0 ? at : active === body ? 'body' : `${active.closest(sheet) ? 'in the sheet' : 'behind'}: ${active.outerHTML.slice(0, 60)}`;
      }, SHEET));
    }
    return { controls, seen };
  };
  /** A review's clue grid under `scope`, in the view it shows. A cell's `mark` is the legend's word for the shape drawn in it; `cut`: names and labels that don't fit their place. */
  const gridOn = ({ evaluate }, scope) => evaluate(scope => {
    const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
    const grid = document.querySelector(`${scope} [data-clue-grid]`);
    const table = grid.querySelector('table');
    const all = selector => [...grid.querySelectorAll(selector)];
    const drawn = el => el.querySelector('[aria-hidden="true"]').innerHTML;
    const faceOf = th => th.querySelector('button > :first-child').textContent; // innerText would break the line between a face's two emoji
    const legend = all('[data-legend] li').map(el => ({ word: words(el), shape: drawn(el) }));
    return {
      heading: words(grid.querySelector('h2, h3')), tableName: words(document.getElementById(table.getAttribute('aria-labelledby'))),
      views: all('[role="group"] button[data-view]').map(button => ({ view: button.dataset.view, text: words(button), pressed: button.getAttribute('aria-pressed') })),
      columns: all('table thead th[scope="col"]').map(th => ({ tag: th.dataset.tag, text: `${faceOf(th)} ${words(th.querySelector('button > :last-child'))}` })),
      rows: all('table tbody tr').map(tr => ({
        animal: tr.dataset.row, head: [...tr.querySelector('th[scope="row"]').children].map(words),
        cells: [...tr.querySelectorAll('td')].map(td => ({ state: td.dataset.cell, word: words(td), mark: legend.find(({ shape }) => shape === drawn(td))?.word ?? null })),
      })),
      legend: legend.map(({ word }) => word), shapes: new Set(legend.map(({ shape }) => shape)).size,
      height: grid.getBoundingClientRect().height,
      cut: all('th[scope="row"], th[scope="col"] button > :last-child').filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(words),
    };
  }, scope);
  /** What is cut or reaches past the side when a reader sets the text spacing WCAG 1.4.12 allows them. */
  const spacedOn = async (tab, scope) => {
    await tab.evaluate(() => {
      const style = document.createElement('style');
      style.id = 'e2e-spacing';
      style.textContent = '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }';
      document.head.append(style);
    });
    const { cut } = await gridOn(tab, scope);
    const { sideways } = await misfits(tab);
    await tab.evaluate(() => document.getElementById('e2e-spacing').remove());
    return { cut, sideways };
  };
  /** How a review under `scope` compares its animals: the grid in both views, first the one it opens with, each also with wider text spacing (`spaced`), and the mystery's card, null without one. `narrow`: both views again at 320 px. */
  const compareOn = async (tab, scope) => {
    const read = async () => ({ ...await gridOn(tab, scope), spaced: await spacedOn(tab, scope) });
    const board = await read();
    await showView(tab, scope, 'more');
    const more = await read();
    await setSize(tab, 320, 568);
    const narrow = { more: await read() };
    await showView(tab, scope, 'board');
    narrow.board = await read();
    await setSize(tab, 390, 844);
    const card = await tab.evaluate(scope => {
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const card = document.querySelector(`${scope} [data-profile]`);
      return card && {
        heading: words(card.querySelector('h2')),
        categories: [...card.querySelectorAll('[data-category]')].map(el => ({
          category: el.dataset.category, asked: el.dataset.asked !== undefined, head: words(el.querySelector('dt')),
          traits: [...el.querySelectorAll('[data-trait-tag]')].map(trait => ({ tag: trait.dataset.traitTag, text: words(trait) })), empty: words(el.querySelector('[data-empty]')) || null,
        })),
        notesTitle: card.querySelector('h3')?.textContent ?? null, notes: [...card.querySelectorAll('[data-trivia]')].map(words),
      };
    }, scope);
    return { board, more, narrow, card };
  };
  /** The credits line as it stands: closed or open, the photo credits and the pages in it. */
  const creditsOn = ({ evaluate }) => evaluate(() => {
    const all = [...document.querySelectorAll('[data-credits]')];
    const [credits] = all;
    const links = el => [...el.querySelectorAll('a')].map(link => link.getAttribute('href'));
    return {
      count: all.length, open: credits.open, words: credits.querySelector('summary').textContent, last: credits.parentElement.lastElementChild === credits,
      photos: [...credits.querySelectorAll('[data-photo-credit]')].map(el => ({ animal: el.dataset.photoCredit, text: el.textContent, links: links(el) })),
      pages: [...credits.querySelectorAll('[data-source-entry]')].map(el => ({ text: el.textContent, links: links(el) })),
    };
  });
  /** The first trail word anywhere on the page, spoken labels included, with the words around it; null when there is none. */
  const trailWord = async ({ evaluate }) => {
    const text = await evaluate(() => {
      // Not the records' own sentences: an animal may live along hiking trails.
      const told = [...document.querySelectorAll('[data-fact], [data-field-note]')].map(el => el.innerText);
      const labels = [...document.querySelectorAll('[aria-label]')].map(el => el.getAttribute('aria-label'));
      return [told.reduce((text, fact) => text.replace(fact, ''), document.body.innerText), ...labels].join(' | ');
    });
    return text.replace(/trail camera/gi, '').match(new RegExp(`.{0,40}${TRAIL_WORDS.source}.{0,40}`, 'i'))?.[0] ?? null;
  };
  const checkNoTrail = async (tab, where) => { const word = await trailWord(tab); check(`chapter: ${where}: no hearts, trail, score or points`, word === null, word ?? ''); };

  try {
    const [{ chapterByKey }, { copyId, textOf }, { mysteriesOf }, { metIn }, { JOURNAL_STORAGE_KEY, RECORDS_STORAGE_KEY }, poolModule, questionMatch, regions, traits, profiles, { clueFace }] = await Promise.all(
      ['chapters', 'chapterCopy', 'chapterRun', 'chapterRules', 'journal', 'pool', 'questionMatch', 'regions', 'traits', 'profiles', 'clueFaces'].map(name => importSrc(`clueGame/${name}.ts`)));
    const { POOL_LOAD_ERROR } = poolModule;
    const [pool, { places }] = await Promise.all([POOL_PATH, '/api/places/'].map(async path => (await fetch(`${base}${path}`)).json()));
    const { species, citations, clues } = pool;
    const continents = places.filter(place => place.kind === 'continent');
    const chapter = chapterByKey(CHAPTER);
    const say = (id, fill) => textOf(chapter, id, fill);
    const animalOf = name => species.find(animal => animal.scientificName === name);
    const nameOf = name => animalOf(name).commonName;
    const total = chapter.rounds.length;
    const [twin, otherTwin] = chapter.rounds[0].twins;
    const sorted = list => [...list].sort();
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

    /** What any primer or review must show, and each card's own words and photo. */
    const checkScreen = (label, seen, title, note) => {
      check(`${label}: its own title, focus on its heading, from the top, and no board`, seen.title.startsWith(title) && seen.focused && seen.scrolled === 0 && !seen.board && seen.heading.startsWith(note), JSON.stringify({ title: seen.title, heading: seen.heading, focused: seen.focused, scrolled: seen.scrolled, board: seen.board }));
      check(`${label}: the button is on screen without scrolling`, seen.inReach);
      checkCards(label, seen.cards);
    };
    const checkCards = (label, cards) => {
      const wrong = cards.filter(({ animal, text, signature, alt, loaded, noPhoto }) => !text.includes(nameOf(animal)) || signature !== say(copyId.signature(animal))
        || (chapter.animals[animal].photo ? !loaded || alt !== say(copyId.photo(animal)) : noPhoto !== say('photo.none')));
      check(`${label}: every card has its name, its one difference and its photo, or says there is none`, wrong.length === 0, JSON.stringify(wrong));
    };
    const checkTwins = (label, { cards }) => {
      const pair = cards.filter(card => card.inTwins || card.onTop).filter(({ animal }) => [twin, otherTwin].includes(animal));
      check(`${label}: ${nameOf(twin)} and ${nameOf(otherTwin)} stand side by side`, pair.length === 2 && pair[0].top === pair[1].top && pair[0].left < pair[1].left, JSON.stringify(pair.map(({ animal, left, top }) => [animal, left, top])));
    };
    /** The cards with a line over the name, and that line. */
    const marksOn = cards => cards.filter(card => card.label !== null).map(({ animal, label }) => [animal, label]);
    /** The mark on a round's twin that isn't on its board. */
    const offBoardIn = ({ twins = [], animals }) => twins.filter(animal => !animals.includes(animal)).map(animal => [animal, say('primer.offBoard')]);
    const checkPrimer = (round, seen) => {
      const label = `chapter: primer ${round + 1}`;
      checkScreen(label, seen, say('title.primer', { n: round + 1 }), say('round.progress', { n: round + 1, total }));
      // Always the chapter's own order: any other could hint at the mystery.
      check(`${label}: the round's animals, in the chapter's order`, same(seen.cards.map(card => card.animal).filter(animal => animal !== otherTwin), chapter.rounds[round].animals), JSON.stringify(seen.cards.map(card => card.animal)));
      const marks = marksOn(seen.cards);
      check(`${label}: only the twin that isn't on the board is marked so, and nothing else is told`, same(marks, offBoardIn(chapter.rounds[round])) && seen.cards.every(card => card.lookAlike === null), JSON.stringify(marks));
      if (round === 0) checkTwins(label, seen);
    };
    const checkReview = (round, seen, mystery) => {
      const label = `chapter: review ${round + 1}${mystery === twin ? ` of the ${nameOf(twin)}` : ''}`;
      const { like } = chapter.rounds[round].lookAlikes[mystery];
      checkScreen(label, seen, say('title.review', { n: round + 1 }), say('round.progress', { n: round + 1, total }));
      check(`${label}: names the mystery`, seen.heading.endsWith(say('review.mystery', { name: nameOf(mystery) })), seen.heading);
      check(`${label}: each of the round's animals once`, same(sorted(seen.cards.map(card => card.animal)), sorted(metIn(chapter.rounds[round]))), JSON.stringify(seen.cards.map(card => card.animal)));
      const top = seen.cards.filter(card => card.onTop);
      check(`${label}: the mystery on top, beside the one it is easiest to confuse with`, same(top.map(card => card.animal), [mystery, like]) && top[0].top === top[1].top && top[1].label === say('review.lookAlike'), JSON.stringify(top.map(({ animal, top: at, label: mark }) => [animal, at, mark])));
      const marks = marksOn(seen.cards);
      check(`${label}: no other card is marked but the twin that wasn't on the board, unless it stands on top`, same(marks, [[like, say('review.lookAlike')], ...offBoardIn(chapter.rounds[round]).filter(([animal]) => animal !== like)]), JSON.stringify(marks));
      checkLookAlikes(label, round, seen);
      if (round === 0) checkTwins(label, seen);
    };

    const checkLookAlikes = (label, round, { cards, note: told }) => {
      const { lookAlikes, note } = chapter.rounds[round];
      const wrong = cards.filter(({ animal, lookAlike }) => lookAlike !== (lookAlikes[animal] ? say(copyId.lookAlike(round, animal), { name: nameOf(lookAlikes[animal].like) }) : null));
      check(`${label}: each card says what it is easy to confuse with`, wrong.length === 0, JSON.stringify(wrong));
      check(`${label}: ${note ? 'explains the surprising answer' : 'has no note'}`, told === (note ? say(copyId.note(round)) : null), String(told));
    };
    /** What the review of this round must show, read from the records as the API sends them. Without `mystery`: on the home. */
    const recordsOf = (index, mystery = null) => reviewRecords({ chapter, pool, round: chapter.rounds[index], mystery, src: { questionMatch, regions, traits, pool: poolModule, profiles } });
    /** The extra columns each round showed first. */
    const firstMore = new Map();
    /** The clue grid and the mystery's card of an open review, held to the records. Without `mystery`: the review on the home, which has neither mystery nor card. */
    const checkCompare = async (tab, label, index, mystery = null) => {
      const { CATEGORY_LABELS, categoryOf, columnLabel, traitLabel } = questionMatch;
      const records = recordsOf(index, mystery);
      const { card, narrow, ...views } = await compareOn(tab, mystery ? 'main' : `[data-study="${index + 1}"]`);
      const viewButtons = shown => ['board', 'more'].map(view => ({ view, text: say(`compare.${view}`), pressed: String(view === shown) }));
      const legend = ['yes', 'no', 'none'].map(state => say(`compare.${state}`));

      for (const [view, seen] of Object.entries(views)) {
        const at = `${label}: the ${view} clues`;
        const columns = records[view];
        check(`${at}: a table named by its heading, under a switch with this view alone pressed`, seen.heading === say('compare.title') && seen.tableName === seen.heading && same(seen.views, viewButtons(view)), JSON.stringify([seen.heading, seen.tableName, seen.views]));
        check(`${at}: the columns the records give, each with its picture, category and label`, same(seen.columns, columns.map(({ tag }) => ({ tag, text: `${clueFace(tag)} ${CATEGORY_LABELS[categoryOf(tag)]} ${columnLabel(tag)}` }))), JSON.stringify([seen.columns, columns.map(({ tag }) => tag)]));
        check(`${at}: a row for each animal of the board, ${mystery ? 'the mystery first and alone marked' : 'in the chapter\'s order, none marked'}`, same(seen.rows.map(({ animal, head }) => [animal, head]), records.animals.map(animal => [animal, [nameOf(animal), ...(animal === mystery ? [say('compare.mystery')] : [])]])), JSON.stringify(seen.rows.map(({ animal, head }) => [animal, head])));
        // By tag and animal, so a missing column or row is the checks' above to report.
        const wrong = seen.rows.flatMap(({ animal, cells }) => cells.map((cell, i) => {
          const { tag } = seen.columns[i] ?? {};
          const wanted = columns.find(column => column.tag === tag)?.cells[records.animals.indexOf(animal)]?.is ?? 'none';
          return { animal, tag, ...cell, wanted };
        })).filter(({ state, word, mark, wanted }) => state !== wanted || word !== say(`compare.${wanted}`) || mark !== word);
        check(`${at}: every cell says, in shape and in word, what the records say`, seen.rows.every(({ cells }) => cells.length === seen.columns.length) && wrong.length === 0, JSON.stringify(wrong));
        check(`${at}: the legend tells yes, no and no record apart by shape`, same(seen.legend, legend) && seen.shapes === legend.length, JSON.stringify([seen.legend, seen.shapes]));
      }
      const tags = views.more.columns.map(({ tag }) => tag);
      if (!firstMore.has(index)) firstMore.set(index, tags);
      check(`${label}: the same extra columns wherever the round shows`, same(tags, firstMore.get(index)), JSON.stringify([tags, firstMore.get(index)]));
      for (const [width, { board, more }] of [[390, views], [320, narrow]]) {
        check(`${label}, ${width} px: both views are equally tall, and no name or label is cut`, Math.abs(board.height - more.height) < 0.5 && board.cut.length + more.cut.length === 0, JSON.stringify([board.height, more.height, board.cut, more.cut]));
        const spaced = [board.spaced, more.spaced];
        check(`${label}, ${width} px, with WCAG 1.4.12 text spacing: no name or label is cut, nothing past the side`, spaced.every(({ cut, sideways }) => cut.length + sideways.length === 0), JSON.stringify(spaced));
      }

      if (mystery) {
        const { categories, notes } = records.profile;
        const wanted = categories.map(({ category, asked, traits: held }) => ({
          category, asked, head: `${CATEGORY_LABELS[category]}${asked ? ` ${say('profile.asked')}` : ''}`,
          traits: held.map(({ tag }) => ({ tag, text: traitLabel(tag) })), empty: held.length === 0 ? say('compare.none') : null,
        }));
        check(`${label}: the mystery's card has all five categories, which were asked, and exactly the traits on record`, card?.heading === say('profile.title') && wanted.length === 5 && same(card.categories, wanted), JSON.stringify([card?.heading, card?.categories, wanted]));
        check(`${label}: the card's notes are the records' own, word for word`, notes.length > 0 && card?.notesTitle === say('profile.notes') && same(card.notes, notes.map(({ text }) => text)), JSON.stringify([card?.notesTitle, card?.notes, notes]));
      } else {
        check(`${label}: no card of a mystery`, card === null, JSON.stringify(card));
      }
      const listed = (await creditsOn(tab)).pages.map(({ links }) => links[0]);
      const missing = records.pages.filter(url => !listed.includes(url));
      check(`${label}: the credits hold every page the grid${mystery ? ' and the card rest' : ' rests'} on`, records.pages.length > 0 && missing.length === 0, JSON.stringify(missing));
    };
    /** Every page a review's look-alikes and note rest on. */
    const reviewPages = ({ lookAlikes, note }) => [
      ...(note?.pages ?? []),
      ...Object.entries(lookAlikes).flatMap(([name, { like, shared }]) => shared.flatMap(sign => [name, like].map(one => chapter.shared[sign].pages[one]))),
    ];
    /** The one closed line at the end, opened by a tap: a credit for each photo of `animals`, and their pages and `pages`. */
    const checkCredits = async (tab, label, animals, pages) => {
      const closed = await creditsOn(tab);
      check(`${label}: one closed line for photos and sources ends the screen`, closed.count === 1 && !closed.open && closed.last && closed.words === say('credits.open'), JSON.stringify({ ...closed, photos: closed.photos.length, pages: closed.pages.length }));
      await tab.evaluate(() => document.querySelector('[data-credits] summary').scrollIntoView({ block: 'center' }));
      await tap(tab, '[data-credits] summary');
      await tab.waitFor(() => document.querySelector('[data-credits]').open, 'the credits to open', 3000);
      const opened = await creditsOn(tab);
      const owed = animals.filter(name => animalOf(name).photo);
      check(`${label}: a credit for each photo on screen`, same(opened.photos.map(({ animal }) => animal), owed) && opened.photos.every(({ animal, text, links }) => {
        const { photo } = animalOf(animal);
        return text.includes(nameOf(animal)) && text.includes(photo.credit) && text.includes(photo.license) && links.includes(photo.page);
      }), JSON.stringify(opened.photos));
      const listed = opened.pages.map(({ links }) => links[0]);
      const missing = [...animals.flatMap(name => chapter.animals[name].signature.pages), ...pages].filter(url => !listed.includes(url));
      const uncited = opened.pages.filter(({ text, links }) => !links.some(url => citations[url] && text.includes(citations[url].text)));
      check(`${label}: every page its lines rest on is there once, with its citation`, missing.length === 0 && uncited.length === 0 && new Set(listed).size === listed.length, JSON.stringify({ missing, uncited }));
    };
    /** An open column's sheet, held to the records: `animals` are the grid's rows. */
    const checkSheet = (label, seen, animals, { tag, cells }) => {
      const { CATEGORY_LABELS, categoryOf, questionText } = questionMatch;
      const answered = tag.startsWith('region:') ? animals.filter((_, row) => cells[row]) : [];
      const pages = [...new Set(cells.flatMap(cell => cell?.pages ?? []))];
      check(`${label}: the question in full, its category, and focus on it`, seen.tag === tag && seen.title === questionText(tag) && seen.category === CATEGORY_LABELS[categoryOf(tag)] && seen.focused, JSON.stringify([seen.tag, seen.title, seen.category, seen.focused]));
      check(`${label}: ${answered.length > 0 ? 'each animal with an answer, and all its countries' : 'no countries'}`, same(seen.lands, answered.map(animal => [animal, nameOf(animal), chapter.animals[animal].lands.map(regions.countryName).join(', ')]))
        && same(seen.headings, [...(answered.length > 0 ? [say('compare.countries')] : []), say('compare.sources')]), JSON.stringify([seen.headings, seen.lands]));
      check(`${label}: every page its answers rest on, once, with its citation`, pages.length > 0 && same(sorted(seen.pages.map(({ url }) => url)), sorted(pages)) && seen.pages.every(({ url, text }) => text.includes(citations[url]?.text)), JSON.stringify([seen.pages, pages]));
    };
    /** The screen as it stands, at both widths. */
    const checkFit = async (tab, label) => {
      for (const [width, height] of [[390, 844], [320, 568]]) {
        await setSize(tab, width, height);
        const { sideways, small, behind } = await misfits(tab);
        check(`${label}, ${width} px, credits open: nothing past the side`, sideways.length === 0, sideways.slice(0, 5).join('; '));
        check(`${label}, ${width} px: every control is at least ${MIN_TARGET_PX} px`, small.length === 0, small.join('; '));
        check(`${label}, ${width} px: only its own scroller scrolls, not the page behind it`, behind === 0, `${behind} px`);
      }
      await setSize(tab, 390, 844);
    };
    const checkAxe = async (tab, label) => {
      const axe = await runAxe(tab, AXE_TAGS);
      check(`${label}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
    };

    /** An open column's sheet: held to the records and the screen, `looks`: and to axe in both themes. Then closed by Escape. */
    const checkOpenSheet = async (tab, label, scope, animals, column, looks) => {
      const at = `${label}, the sheet of ${column.tag}`;
      await openColumn(tab, scope, column.tag);
      checkSheet(at, await sheetOn(tab), animals, column);
      await checkFit(tab, at);
      if (looks) await inBothThemes(tab, theme => checkAxe(tab, `${at}, ${theme}`));
      await key(tab, 'Escape', 27);
      await sheetGone(tab, scope, column.tag);
    };
    const isRegion = ({ tag }) => tag.startsWith('region:');
    /** A review's grid in its second view, and every column's sheet. The view it opens with is the screen's own checks'. */
    const checkCompareFit = async (tab, label, index, mystery) => {
      const { animals, board, more } = recordsOf(index, mystery);
      for (const column of board) await checkOpenSheet(tab, label, 'main', animals, column, column === board[0]);
      await showView(tab, 'main', 'more');
      await checkFit(tab, `${label}, the more clues`);
      await inBothThemes(tab, theme => checkAxe(tab, `${label}, the more clues, ${theme}`));
      for (const column of more) await checkOpenSheet(tab, label, 'main', animals, column, column === more.find(isRegion));
    };
    /** The grid of review `n`, both views at both widths, and the mystery's card, in both themes. */
    const shootCompare = (tab, n) => inBothThemes(tab, async theme => {
      for (const [width, height] of SHOT_SIZES) {
        await setSize(tab, width, height);
        for (const view of ['board', 'more']) {
          await showView(tab, 'main', view);
          await intoView(tab, 'main [data-clue-grid]', 'start');
          await screenshot(`23-chapter-compare-${n}-${view}-${width}-${theme}.png`, tab);
        }
      }
      await setSize(tab, 390, 844);
      await intoView(tab, 'main [data-profile]', 'start');
      await screenshot(`23-chapter-profile-${n}-${theme}.png`, tab);
    });

    /** A review's cards in the chapter's order: the off-board twin stands beside its twin. */
    const metInOrder = round => round.animals.flatMap(animal => (animal === round.twins?.[0] ? round.twins : [animal]));
    /** Whom the reviews of the first `n` rounds have shown. */
    const metAfter = n => sorted(new Set(chapter.rounds.slice(0, n).flatMap(metIn)));
    const metOn = async tab => sorted(await onDevice(tab, MET_KEY) ?? []);
    /** The line over the title of a match's screen, from 0. */
    const partOf = screen => say('match.progress', { n: screen + 1, total: chapter.match.length });
    /** Both screens' pairs, animal → trait, with `right` of all correct: the first ones of the second screen have each other's. */
    const pairsFor = right => {
      const [first, second] = chapter.match;
      const wrong = first.length + second.length - right;
      return [first.map(animal => [animal, animal]), second.map((animal, i) => [animal, i < wrong ? second[(i + 1) % wrong] : animal])];
    };
    const orderOf = ({ animals, traits }) => [animals.map(({ animal }) => animal), traits.map(({ trait }) => trait)];
    /** Plays the open match to its end, each control with `act`, the hand-ins with `handIn`; gives the orders it showed. */
    const playMatch = async (tab, right, act = tap, handIn = act) => {
      const orders = [];
      for (const [screen, pairs] of pairsFor(right).entries()) {
        orders.push(orderOf(await matchOn(tab, partOf(screen))));
        await placeAll(tab, pairs, act);
        await atOnce(tab, '[data-hand-in]:not(:disabled)');
        await handIn(tab, '[data-hand-in]');
      }
      return orders;
    };
    const checkResult = (label, seen, right, lines, best) => {
      const missed = pairsFor(right).flat().filter(([animal, trait]) => animal !== trait);
      const all = Object.keys(chapter.animals).length;
      check(`${label}: ${right} right, said in its heading, with focus on it`, seen.right === right && seen.heading.endsWith(say('result.score', { right, total: all })) && seen.focused && seen.title.startsWith(say('title.result')), JSON.stringify([seen.right, seen.heading, seen.focused, seen.title]));
      check(`${label}: says ${lines.map(([id]) => id).join(', ')}`, same(seen.verdict, lines.map(([id, fill]) => say(id, fill))), JSON.stringify(seen.verdict));
      check(`${label}: the best badge is ${best ?? 'none'}`, same(seen.badge, best && { level: best, text: say(`badge:${best}`) }), JSON.stringify(seen.badge));
      check(`${label}: each miss with its own trait and the one chosen`, same(seen.misses, missed.map(([animal, trait]) => ({ animal, lines: [`${say('result.own')} ${say(copyId.signature(animal))}`, `${say('result.chose')} ${say(copyId.signature(trait))}`] }))), JSON.stringify(seen.misses));
    };
    const badgesOn = tab => tab.evaluate(keys => keys.filter(key => localStorage.getItem(key) !== null), chapter.badges.map(({ level }) => badgeKey(level)));
    const runAt = (at, runSeed = seed) => ({ v: 1, chapter: CHAPTER, seed: runSeed, at });

    // 1. A run from start to end, named by its seed.
    await inContext(async tab => {
      const { page, evaluate, waitFor } = tab;
      const mysteries = mysteriesOf(chapter, seed);
      check('chapter: three rounds, three different mysteries', new Set(mysteries).size === 3 && total === 3, mysteries.join());
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http') && !localStorage.getItem('${RECORDS_STORAGE_KEY}')) localStorage.setItem('${RECORDS_STORAGE_KEY}', '${JSON.stringify(BESTS)}');` });
      await open(tab, `${EXPLORE_PATH}&seed=${seed}`);
      /** What the device must keep of the rounds ended so far. */
      const played = [];

      for (const [round, { animals, questions }] of chapter.rounds.entries()) {
        const n = round + 1;
        const mystery = mysteries[round];
        checkPrimer(round, await screenOn(tab, 'primer'));
        await screenshot(`20-chapter-primer-${n}.png`, tab);
        if (round === 0) {
          await reload(tab);
          checkPrimer(round, await screenOn(tab, 'primer'));
          check('chapter: a reload at a primer keeps the step', (await inTab(tab, RUN_KEY)).at === 0);
        }

        await tap(tab, '[data-next]');
        const dealt = await boardOn(tab);
        const wanted = { suspects: sorted(animals.map(name => animalOf(name).id)), mystery: animalOf(mystery).id, tags: questions.map(({ tag }) => tag) };
        const isDeal = board => same({ suspects: sorted(board.suspects), mystery: board.mysteryId, tags: board.tags }, wanted) && board.seed === seed;
        check(`chapter: board ${n}: the round's animals and questions, and the seed's mystery`, isDeal(dealt) && dealt.status === 'playing' && dealt.marked.length === 0, JSON.stringify({ dealt, wanted }));
        check(`chapter: board ${n}: the corner says the moves left and nothing else`, dealt.corner === '30 moves left' && dealt.title.startsWith(say('chapter.name')), JSON.stringify([dealt.corner, dealt.title]));
        report.chapter.rounds.push({ round: n, mystery, tags: dealt.tags });

        if (round > 0) {
          const { count, rows } = await journalOn(tab);
          const finds = mysteries.slice(1, round);
          const [metIds, findIds] = [metAfter(round), finds].map(names => names.map(name => animalOf(name).id));
          check(`chapter: board ${n}: the journal lists the ${metAfter(round).length} turtles met, marked, and counts ${finds.length} found`,
            count.startsWith(`${finds.length} of`) && same(sorted(rows.map(([id]) => id)), sorted(metIds)) && rows.every(([id, mark]) => mark === (findIds.includes(id) ? null : say('journal.met'))), JSON.stringify({ count, rows }));
          await screenshot(`20-chapter-journal-${n}.png`, tab);
          await closeJournal(tab);
        }
        if (round === 0) {
          await checkNoTrail(tab, 'the board');
          await screenshot('20-chapter-board.png', tab);
          await tap(tab, 'button[aria-label="Menu"]');
          const menu = await waitFor(() => document.querySelector('[role=dialog]:has(nav[aria-label="Go to"])')?.innerText, 'the menu', 5000);
          const gems = await evaluate(() => [...document.querySelectorAll('[role=dialog] [data-menu-gem]')].map(el => [el.dataset.menuGem, el.querySelector('b').textContent]));
          check('chapter: the menu counts each question\'s gems', same(gems, dealt.tags.map(tag => [tag, '0 of 20'])), JSON.stringify(gems));
          check('chapter: the menu names the chapter, the round and the address of this very run', menu.startsWith(say('chapter.name')) && menu.includes(say('round.progress', { n, total })) && menu.includes(`${EXPLORE_PATH}&seed=${seed}`), menu.slice(0, 200));
          await checkNoTrail(tab, 'the menu');
          await press(tab, '[role=dialog]', 'How to play');
          await waitFor(() => { const tips = document.querySelector('details[data-more-tips]'); if (tips) tips.open = true; return Boolean(tips); }, 'how to play', 5000);
          await checkNoTrail(tab, 'how to play');
          await press(tab, '[role=dialog]', "Let's play");
          await waitFor(() => !document.querySelector('[role=dialog]'), 'how to play to close', 5000);

          // Mid-board: one animal ruled out.
          const out = dealt.suspects.find(id => id !== dealt.mysteryId);
          await evaluate(id => window.__keyMark(id, true), out);
          await waitFor((key, id) => JSON.parse(sessionStorage.getItem(key) ?? 'null')?.session.round.marked.includes(id), 'the save', 5000, BOARD_KEY, out);
          await reload(tab);
          const again = await boardOn(tab);
          check('chapter: a reload mid-board keeps the board', isDeal(again) && again.marked.join() === String(out), JSON.stringify(again));
          await evaluate(id => window.__nameIt(id), dealt.suspects.find(id => id !== dealt.mysteryId && id !== out));
        } else if (round === 1) {
          // Out of moves: nothing but the count of moves changed in the saved board.
          const saved = await inTab(tab, BOARD_KEY);
          const { round: state } = saved.session;
          await putInTab(tab, BOARD_KEY, { ...saved, session: { ...saved.session, round: { ...state, movesLeft: 0, movesUsed: state.rules.moves, status: 'out-of-moves', log: [...state.log, { kind: 'out-of-moves' }] } } });
          await reload(tab);
          const sheet = await waitFor(() => document.querySelector('[role=dialog][aria-label="Out of moves"]')?.innerText, 'the out-of-moves sheet', 30_000);
          check('chapter: out of moves says what a wrong name or a skip means', sheet.includes(say('board.outOfMoves')), sheet.slice(0, 200));
          await checkNoTrail(tab, 'out of moves');
          await screenshot('20-chapter-out-of-moves.png', tab);
          await waitFor(name => { const button = [...document.querySelectorAll('[aria-label="Animals still on the board"] button')].find(other => other.textContent.includes(name)); button?.click(); return Boolean(button); }, 'the mystery in the sheet', 5000, nameOf(mystery));
        } else {
          await evaluate(id => window.__nameIt(id), dealt.mysteryId);
        }

        await cardUp(tab);
        const outcome = await evaluate(() => window.__cc.clue().end?.outcome);
        check(`chapter: board ${n} ends as played`, outcome === (round === 0 ? 'lost' : 'found'), String(outcome));
        await checkNoTrail(tab, round === 0 ? 'the card of a lost round' : 'the card of a won round');
        await screenshot(`20-chapter-card-${n}.png`, tab);
        // "+1" on each group a first find counts in, and none on a loss; what they count is the journal part's.
        const gains = () => evaluate(card => [...document.querySelectorAll(`${card} [data-progress]`)].map(count => Boolean(count.querySelector('[data-gained]')) && count.textContent.endsWith(' found, 1 new')), CARD);
        const isGain = counts => counts.length >= 4 && counts.every(gained => gained === (round > 0));
        const gained = await gains();
        check(`chapter: the card of a ${round === 0 ? 'lost round has no "+1"' : 'first find has "+1" on every count'}`, isGain(gained), gained.join());
        if (round < 2) {
          await reload(tab);
          await cardUp(tab);
          const again = await gains();
          check(`chapter: a reload on the ${round === 0 ? 'lost' : 'won'} card keeps that`, isGain(again), again.join());
          check(`chapter: a reload on the ${round === 0 ? 'lost' : 'won'} card keeps the card`, (await inTab(tab, RUN_KEY)).at === round * 3 + 1);
        }
        const finds = Object.values(await onDevice(tab, JOURNAL_STORAGE_KEY) ?? {});
        check(`chapter: after board ${n} the journal has each find once, and no loss`, same(sorted(finds.map(find => find.scientificName)), sorted(mysteries.slice(1, n))) && finds.every(find => find.timesSolved === 1), JSON.stringify(finds.map(find => [find.scientificName, find.timesSolved])));

        // Each round counts for the averages, once, under the turtles' group and nowhere else.
        played.push({ place: null, chapter: CHAPTER, group: 'reptilia', found: round > 0, moves: round === 1 ? 30 : 0 });
        const counted = Object.values(await keptRounds(tab)).sort((a, b) => a.at.localeCompare(b.at));
        check(`chapter: after board ${n} each finished round is counted once, as the chapter's`, same(counted.map(({ at: _at, ...one }) => one), played), JSON.stringify(counted));
        if (round === 2) {
          await openJournal(tab);
          const shown = await readAverages(tab), wanted = averagesWanted(counted);
          check('chapter: the averages have its rounds under Reptiles, and none under a continent or all rounds', same(shown, wanted) && same(shown.sections, [{ title: 'Animal groups', rows: [['Reptiles', '15', '2 of 3']] }]), JSON.stringify({ shown, wanted }));
          await closeJournal(tab);
        }

        // The last board closes just as its tab comes back to the front: Phaser would touch audio it has closed ("no console errors" sees it).
        if (round === 2) await evaluate((card, words) => { document.dispatchEvent(new Event('visibilitychange')); [...document.querySelectorAll(`${card} button`)].find(button => button.textContent.trim() === words).click(); }, CARD, say('board.next'));
        else await press(tab, CARD, say('board.next'));
        checkReview(round, await screenOn(tab, 'review'), mystery);
        await screenshot(`20-chapter-review-${n}.png`, tab);
        check(`chapter: at review ${n} the board is no longer kept`, await inTab(tab, BOARD_KEY) === null);
        check(`chapter: at review ${n}, ${metAfter(n).length} turtles are met`, same(await metOn(tab), metAfter(n)), JSON.stringify(await metOn(tab)));
        if (round === 0) {
          await reload(tab);
          checkReview(round, await screenOn(tab, 'review'), mystery);
          check('chapter: a reload at a review keeps the step', (await inTab(tab, RUN_KEY)).at === 2);
        }
        await checkCompare(tab, `chapter: review ${n}`, round, mystery);
        await tap(tab, '[data-next]');
      }
      lap('run');

      await waitFor(path => location.pathname + location.search === path, 'the review page', 30_000, REVIEW_PATH);
      const match = await inTab(tab, MATCH_KEY);
      check('chapter: the last review opens the final match and ends the run', match?.chapter === CHAPTER && match.handedIn === 0 && match.placed.every(screen => Object.keys(screen).length === 0) && await inTab(tab, RUN_KEY) === null, JSON.stringify(match));
      const opened = await matchOn(tab, partOf(0));
      check('chapter: after the last review the final match is on screen', opened.focused && opened.title.startsWith(say('title.match')) && opened.animals.length === chapter.match[0].length, JSON.stringify(opened));
      check('chapter: personal bests are as they were, and the continent game\'s slot is empty', same(await onDevice(tab, RECORDS_STORAGE_KEY), BESTS) && await inTab(tab, EXPLORE_KEY) === null);

      await open(tab, EXPLORE_PATH);
      checkPrimer(0, await screenOn(tab, 'primer'));
      const next = await inTab(tab, RUN_KEY);
      check('chapter: playing after the last review starts a new run at primer 1', next.at === 0 && next.seed !== seed, JSON.stringify(next));
      // One tap too many, as fast as a script can: no step may be skipped.
      await evaluate(() => { const button = document.querySelector('[data-next]'); button.click(); button.click(); });
      await boardOn(tab);
      check('chapter: a double tap goes one step', (await inTab(tab, RUN_KEY)).at === 1);

      // The run named by its seed once more, its address without the seed: the same deal, now with the other end.
      const before = await keptRounds(tab);
      await putInTab(tab, RUN_KEY, runAt(0));
      await reload(tab);
      await screenOn(tab, 'primer');
      await tap(tab, '[data-next]');
      const again = await boardOn(tab);
      await evaluate(id => window.__nameIt(id), again.mysteryId);
      await cardUp(tab);
      const [deal, after] = [await dealNow(tab), await keptRounds(tab)];
      check('chapter: the same run resumed without its seed in the address adds no round, and the first end stays', deal in before && before[deal].found === false && await evaluate(() => window.__cc.clue().status) === 'found' && same(after, before), JSON.stringify({ deal, before, after }));
    });
    lap('run again');

    // The globe counts the two finds, not the turtles met.
    await inContext(async tab => {
      const finds = mysteriesOf(chapter, seed).slice(1);
      const at = '2026-12-25T12:00:00.000Z';
      const journal = Object.fromEntries(finds.map(name => [name, { scientificName: name, commonName: nameOf(name), timesSolved: 1, bestMoves: 5, firstSolvedAt: at, lastSolvedAt: at }]));
      const stored = { [JOURNAL_STORAGE_KEY]: journal, [MET_KEY]: metAfter(3) };
      await tab.page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http')) for (const [key, value] of Object.entries(${JSON.stringify(stored)})) localStorage.setItem(key, JSON.stringify(value));` });
      await open(tab, '/');
      const foundIn = place => finds.filter(name => place.speciesIds.includes(animalOf(name).id)).length;
      const wanted = continents.map(place => [place.name, foundIn(place) ? `${foundIn(place)} found` : null]);
      const seen = await tab.waitFor(names => {
        const buttons = [...document.querySelectorAll('main li button')];
        return buttons.length === names.length && { total: document.querySelector('header p').textContent, places: names.map(name => [name, buttons.find(button => button.textContent.startsWith(name))?.textContent.match(/\d+ found/)?.[0] ?? null]) };
      }, 'the continents', 30_000, continents.map(place => place.name));
      check('chapter: the globe counts 2 finds, and none of the turtles only met', seen.total.startsWith(`${finds.length} of`) && same(seen.places, wanted), JSON.stringify({ seen, wanted }));
      const place = continents.find(other => foundIn(other));
      await tab.evaluate(name => [...document.querySelectorAll('main li button')].find(button => button.textContent.startsWith(name)).click(), place.name);
      const card = await tab.waitFor(() => document.querySelector('[aria-label="Animals that live here"]')?.innerText, 'the place card', 10_000);
      check('chapter: a place card counts its finds only', card.includes(`You've found ${foundIn(place)}.`), card.slice(0, 120));
    });
    lap('globe');

    // 2. The review when the mystery is one of the twins.
    await inContext(async tab => {
      const twinSeed = Array.from({ length: 200 }, (_, i) => i + 1).find(candidate => mysteriesOf(chapter, candidate)[0] === twin);
      await tab.page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http')) sessionStorage.setItem('${RUN_KEY}', '${JSON.stringify({ v: 1, chapter: CHAPTER, seed: twinSeed, at: 2 })}');` });
      await open(tab, EXPLORE_PATH);
      const seen = await screenOn(tab, 'review');
      checkReview(0, seen, twin);
      check(`chapter: review 1 of the ${nameOf(twin)}: no second row of twins`, seen.cards.every(card => !card.inTwins));
      await screenshot('20-chapter-review-twins.png', tab);
      await checkCompare(tab, `chapter: review 1 of the ${nameOf(twin)}`, 0, twin);
    });
    lap('twins');

    // A column of the clue grid, by keyboard and then by touch. By itself, so that Tab has only this page to go through.
    await inContext(async tab => {
      const mystery = mysteriesOf(chapter, seed)[0];
      const { animals, board, more } = recordsOf(0, mystery);
      await open(tab, EXPLORE_PATH);
      await screenOn(tab, 'primer');
      await putInTab(tab, RUN_KEY, runAt(2));
      await reload(tab);
      await screenOn(tab, 'review');

      const byKeys = 'chapter: a column by keyboard';
      const small = board.find(({ tag }) => tag === 'size:small');
      await enterOn(tab, columnButton('main', small.tag));
      const opened = await sheetOn(tab);
      checkSheet(byKeys, opened, animals, small);
      const named = Object.values(chapter.rounds[0].questions.find(({ tag }) => tag === small.tag).pages);
      check(`${byKeys}: the zoo's page and Wikipedia's, which no other line rests on, are there`, named.length === 2 && named.every(page => opened.pages.some(({ url }) => url === page)), JSON.stringify(named));
      for (const [way, visits, back] of [['Tab, twice round', 3, false], ['Shift+Tab, once back', 1, true]]) {
        const { controls, seen } = await tabRound(tab, visits, back);
        const reached = new Set(seen.filter(at => typeof at === 'number'));
        check(`${byKeys}: ${way}: every control of the sheet, and nothing behind it`, seen.filter(at => at === 0).length === visits && reached.size === controls && seen.every(at => typeof at === 'number' || at === 'body'), JSON.stringify([controls, seen]));
      }
      await inBothThemes(tab, theme => screenshot(`23-chapter-sheet-size-${theme}.png`, tab));
      await key(tab, 'Escape', 27);
      const closed = await sheetGone(tab, 'main', small.tag);
      check(`${byKeys}: Escape closes it, with focus back on the column and the page as it was`, closed.focused && closed.inert === 0 && closed.scrolled === opened.scrolled, JSON.stringify([closed, opened.scrolled]));
      const other = 'main [data-view="more"]';
      await enterOn(tab, other);
      await atOnce(tab, `${other}[aria-pressed="true"]`);
      const switched = await gridOn(tab, 'main');
      check('chapter: the switch by keyboard shows the other clues and keeps the focus', same(switched.columns.map(({ tag }) => tag), more.map(({ tag }) => tag)) && await tab.evaluate(other => document.activeElement === document.querySelector(other), other), JSON.stringify(switched.columns));

      const byTouch = 'chapter: a column by touch';
      const region = more.find(isRegion);
      const closings = [
        ['its X', () => tap(tab, `${SHEET} button[aria-label="Close"]`)],
        ['a tap beside it', async () => touchAt(tab, { x: 195, y: await tab.evaluate(sheet => document.querySelector(sheet).lastElementChild.getBoundingClientRect().top / 2, SHEET) })],
      ];
      for (const [how, close] of closings) {
        await openColumn(tab, 'main', region.tag);
        const seen = await sheetOn(tab);
        if (how === closings[0][0]) {
          checkSheet(byTouch, seen, animals, region);
          await inBothThemes(tab, theme => screenshot(`23-chapter-sheet-region-${theme}.png`, tab));
        }
        await close();
        const gone = await sheetGone(tab, 'main', region.tag);
        check(`${byTouch}: ${how} closes it, with focus back on the column and the page as it was`, gone.focused && gone.inert === 0 && gone.scrolled === seen.scrolled, JSON.stringify([gone, seen.scrolled]));
      }
      check(`${byTouch}: then a tap on the page works again`, await showView(tab, 'main', 'board').then(() => true, () => false));
    });
    lap('column');

    // "Pounds and feet" left on: round 1, which asks for a size, from its primer to its review.
    await inContext(async tab => {
      const label = 'chapter: round 1 in pounds and feet', tag = 'size:small';
      await tab.page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http')) localStorage.setItem('${UNITS_KEY}', 'on');` });
      await open(tab, EXPLORE_PATH);
      await screenOn(tab, 'primer');
      await putInTab(tab, RUN_KEY, runAt(0));
      await reload(tab);
      await screenOn(tab, 'primer');
      await watchUnits(tab);
      /** Each place, and the US text it gave. */
      const reached = {};
      const see = async (what, selector) => { reached[what] = (await usIn(tab, selector))[0] ?? null; };
      await tap(tab, '[data-next]');
      const { mysteryId } = await boardOn(tab);
      const head = `table[aria-label="Evidence"] th[data-tag="${tag}"]`;
      await see('the board', head);
      await tab.evaluate(head => document.querySelector(`${head} button`).click(), head);
      await see('the panel', '[data-round-panel]');
      await tab.evaluate(id => window.__nameIt(id), mysteryId);
      await cardUp(tab);
      await see('the round-end card', `${CARD} [data-page-row="size"]`);
      await press(tab, CARD, say('board.next'));
      await screenOn(tab, 'review');
      await see('the review\'s grid', `main [data-clue-grid] th[data-tag="${tag}"]`);
      await see('the mystery\'s card', 'main [data-profile]');
      await checkFit(tab, `${label}: the review`);
      for (const [width, height] of SHOT_SIZES) {
        await setSize(tab, width, height);
        for (const view of ['more', 'board']) {
          await showView(tab, 'main', view);
          const { cut } = await gridOn(tab, 'main');
          check(`${label}, ${width} px: the review's ${view} clues: no name or label is cut`, cut.length === 0, cut.join());
        }
        await intoView(tab, 'main [data-clue-grid]', 'start');
        await inBothThemes(tab, theme => screenshot(`24-chapter-units-${width}-${theme}.png`, tab));
      }
      await openColumn(tab, 'main', tag);
      await sheetOn(tab);
      await see('the column\'s sheet', SHEET);
      await checkFit(tab, `${label}: the sheet of ${tag}`);
      const missed = Object.entries(reached).filter(([, text]) => text === null).map(([what]) => what), metric = await metricSeen(tab);
      check(`${label}: each place that gives a weight was looked at, and gives it in US units`, missed.length === 0, JSON.stringify({ missed, reached }));
      check(`${label}: from the primer to the review, nothing metric is drawn or read out`, metric.length === 0, metric.slice(0, 5).join('; '));
    });
    lap('pounds and feet');

    // 3. Every primer and review at two widths: nothing past the side, targets a finger can hit, the credits, axe.
    await inContext(async tab => {
      await open(tab, EXPLORE_PATH);
      for (const [index, round] of chapter.rounds.entries()) {
        for (const [stage, at] of [['primer', index * 3], ['review', index * 3 + 2]]) {
          const label = `chapter: ${stage} ${index + 1}`;
          await putInTab(tab, RUN_KEY, runAt(at));
          await reload(tab);
          await screenOn(tab, stage);
          await checkCredits(tab, label, metIn(round), stage === 'primer' ? round.theme.pages : reviewPages(round));
          await checkFit(tab, label);
          await tab.evaluate(() => document.querySelector('[data-credits] summary').scrollIntoView({ block: 'start' }));
          await inBothThemes(tab, async theme => {
            await checkAxe(tab, `${label}, ${theme}`);
            if (index === 0) await screenshot(`20-chapter-credits-${stage}-${theme}.png`, tab);
          });
          if (stage === 'review') {
            await checkCompareFit(tab, label, index, mysteriesOf(chapter, seed)[index]);
            await shootCompare(tab, index + 1);
          }
        }
      }
    });
    lap('screens');

    // 4. Leaving in the middle, by the browser's own buttons and by the menu; and a second tab.
    await inContext(async (tab, newTab) => {
      const { page, evaluate, waitFor } = tab;
      await open(tab, '/');
      const entries = async () => (await page('Page.getNavigationHistory')).entries.length;
      await open(tab, EXPLORE_PATH);
      const before = await entries();
      await screenOn(tab, 'primer');
      await tap(tab, '[data-next]');
      const dealt = await boardOn(tab);
      const out = dealt.suspects.find(id => id !== dealt.mysteryId);
      await evaluate(id => window.__keyMark(id, true), out);
      await waitFor((key, id) => JSON.parse(sessionStorage.getItem(key) ?? 'null')?.session.round.marked.includes(id), 'the save', 5000, BOARD_KEY, out);
      const kept = JSON.stringify(await inTab(tab, BOARD_KEY));
      const isSame = board => same([sorted(board.suspects), board.mysteryId, board.seed, board.tags, board.marked], [sorted(dealt.suspects), dealt.mysteryId, dealt.seed, dealt.tags, [out]]);
      const globeUp = () => waitFor(() => location.pathname === '/' && document.querySelectorAll('main li button').length > 0, 'the globe', 30_000);

      check('chapter: a step makes no history entry', await entries() === before, `${before} to ${await entries()}`);
      await evaluate(() => { history.back(); });
      await globeUp();
      check('chapter: Back leaves the chapter in one go', true);
      await evaluate(() => { history.forward(); });
      await waitFor(() => location.pathname === '/explore/', 'the chapter\'s address', 30_000);
      const forward = await boardOn(tab);
      check('chapter: Forward returns to the same board', isSame(forward), JSON.stringify(forward));

      await menuUp(tab);
      // Not a tap: the drawer may still be sliding in under the finger.
      await evaluate(() => document.querySelector('[role=dialog] a[href="/"]').click());
      await globeUp();
      const place = continents.reduce((most, other) => (other.speciesIds.length > most.speciesIds.length ? other : most));
      await open(tab, `/explore/?place=${encodeURIComponent(place.key)}`);
      const other = await boardOn(tab);
      check('chapter: a continent game in between is its own, with hearts', other.suspects.every(id => place.speciesIds.includes(id)) && other.seed !== dealt.seed && await hasHearts(tab), JSON.stringify(other));
      await evaluate(id => window.__nameIt(id), other.mysteryId);
      await cardUp(tab);
      check('chapter: the continent round leaves the chapter\'s board as it was', JSON.stringify(await inTab(tab, BOARD_KEY)) === kept);
      await open(tab, EXPLORE_PATH);
      const back = await boardOn(tab);
      check('chapter: after the globe and a continent round, the same board', isSame(back), JSON.stringify(back));

      // The second tab, while the first is on its board: a run of its own, and a review that shows round 2's turtles.
      const mine = await inTab(tab, RUN_KEY);
      const second = await newTab();
      await second.page('Page.bringToFront');
      await open(second, EXPLORE_PATH);
      await screenOn(second, 'primer');
      const theirs = await inTab(second, RUN_KEY);
      check('chapter: a second tab has a run of its own', theirs.at === 0 && theirs.seed !== mine.seed && same(await inTab(tab, RUN_KEY), mine), JSON.stringify({ mine, theirs }));
      await putInTab(second, RUN_KEY, { ...theirs, at: 5 });
      await reload(second);
      await screenOn(second, 'review');
      check('chapter: the second tab\'s review makes its own turtles met', same(await metOn(second), sorted(metIn(chapter.rounds[1]))), JSON.stringify(await metOn(second)));
      await page('Page.bringToFront');
      await evaluate(id => window.__nameIt(id), dealt.mysteryId);
      await cardUp(tab);
      await press(tab, CARD, say('board.next'));
      await screenOn(tab, 'review');
      check('chapter: the first tab\'s review adds to them', same(await metOn(tab), metAfter(2)), JSON.stringify(await metOn(tab)));
    });
    lap('leaving');

    // 5. The chapter's home.
    await inContext(async tab => {
      const { evaluate, waitFor } = tab;
      const { badges, rounds } = chapter;
      const animals = Object.keys(chapter.animals);
      await open(tab, REVIEW_PATH);
      const fresh = await homeOn(tab);
      check('chapter: the home has its name, focus on it, and what to do', fresh.title.startsWith(say('chapter.name')) && fresh.heading === say('chapter.name') && fresh.focused && fresh.intro === say('home.intro', { total: animals.length }), JSON.stringify(fresh));
      const none = { level: '', text: say('home.noBadge', { least: badges[0].least, total: animals.length }) };
      check('chapter: the home offers the final match, both its buttons on screen', await evaluate(words => { const button = document.querySelector('[data-match]'); return button.textContent === words && button.getBoundingClientRect().bottom <= innerHeight; }, say('home.match')) && fresh.inReach);
      check('chapter: the home without a badge says what earns the first', same(fresh.badge, none), JSON.stringify(fresh.badge));
      check('chapter: the home lists the three reviews by name, closed, with no card drawn', same(fresh.reviews, rounds.map((_, i) => ({ open: false, name: `${say('round.name', { n: i + 1 })} ${say(copyId.theme(i))}`, cards: 0 }))), JSON.stringify(fresh.reviews));
      check('chapter: opening the home makes no turtle met and no run', await onDevice(tab, MET_KEY) === null && await inTab(tab, RUN_KEY) === null);
      await screenshot('21-chapter-home.png', tab);

      // Each best badge from the device's keys, whatever else is there.
      for (const [keys, best] of [[{ bronze: 'true' }, 'bronze'], [{ silver: 'true', bronze: 'true' }, 'silver'], [{ gold: 'true', bronze: 'true' }, 'gold'], [{ gold: '{broken' }, null]]) {
        await evaluate(stored => { for (const [key, value] of stored) if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); }, badges.map(({ level }) => [badgeKey(level), keys[level] ?? null]));
        await reload(tab);
        const { badge } = await homeOn(tab);
        check(`chapter: the home with ${JSON.stringify(keys)} on the device shows ${best ?? 'no badge'}`, same(badge, best ? { level: best, text: say(`badge:${best}`) } : none), JSON.stringify(badge));
        if (!best) continue;
        await inBothThemes(tab, async theme => {
          await checkAxe(tab, `chapter: the home with ${best}, ${theme}`);
          await screenshot(`21-chapter-home-${best}-${theme}.png`, tab);
        });
      }

      for (const [index, round] of rounds.entries()) {
        const n = index + 1;
        const label = `chapter: review ${n} on the home`;
        const tapSummary = async () => {
          await evaluate(n => document.querySelector(`[data-study="${n}"] summary`).scrollIntoView({ block: 'center' }), n);
          await tap(tab, `[data-study="${n}"] summary`);
        };
        await tapSummary();
        await waitFor(n => document.querySelectorAll(`[data-study="${n}"] [data-card]`).length > 0, 'the review to open', 5000, n);
        const seen = await screenOn(tab, 'home');
        // The others are closed, so every card on the page is this round's.
        checkCards(label, seen.cards);
        check(`${label}: each of the round's animals once, in the chapter's order, and no mystery`, same(seen.cards.map(card => card.animal), metInOrder(round)) && seen.cards.every(card => !card.onTop), JSON.stringify(seen.cards.map(({ animal, onTop }) => [animal, onTop])));
        check(`${label}: only the twin that wasn't on the board is marked so`, same(marksOn(seen.cards), offBoardIn(round)), JSON.stringify(marksOn(seen.cards)));
        checkLookAlikes(label, index, seen);
        if (round.twins) checkTwins(label, seen);
        check(`${label}: ${metAfter(n).length} turtles are met`, same(await metOn(tab), metAfter(n)), JSON.stringify(await metOn(tab)));
        await screenshot(`21-chapter-home-review-${n}.png`, tab);
        await checkCompare(tab, label, index);
        await inBothThemes(tab, async theme => {
          await intoView(tab, `[data-study="${n}"] [data-clue-grid]`, 'start');
          await screenshot(`23-chapter-home-compare-${n}-${theme}.png`, tab);
        });
        await tapSummary();
        await waitFor(n => document.querySelectorAll(`[data-study="${n}"] [data-card]`).length === 0, 'the review to close', 5000, n);
      }

      await checkCredits(tab, 'chapter: the home', animals, rounds.flatMap(round => [...round.theme.pages, ...reviewPages(round)]));
      await evaluate(() => { for (const study of document.querySelectorAll('[data-study]')) study.open = true; });
      await waitFor(count => document.querySelectorAll('[data-study] [data-card]').length === count, 'all three reviews', 5000, rounds.flatMap(metIn).length);
      await checkFit(tab, 'chapter: the home, reviews open');
      await inBothThemes(tab, async theme => checkAxe(tab, `chapter: the home, reviews open, ${theme}`));
      for (const n of rounds.keys()) await showView(tab, `[data-study="${n + 1}"]`, 'more');
      await checkFit(tab, 'chapter: the home, reviews open, the more clues');
      await inBothThemes(tab, async theme => checkAxe(tab, `chapter: the home, reviews open, the more clues, ${theme}`));
      const { animals: rows, more } = recordsOf(0);
      await checkOpenSheet(tab, 'chapter: the home, reviews open', '[data-study="1"]', rows, more.find(isRegion), true);
    });
    lap('home');

    // The home's button: a new run, then back to the open one.
    await inContext(async tab => {
      const { evaluate, waitFor } = tab;
      await open(tab, REVIEW_PATH);
      const fresh = await homeOn(tab);
      await tap(tab, '[data-next]');
      checkPrimer(0, await screenOn(tab, 'primer'));
      const run = await inTab(tab, RUN_KEY);
      check('chapter: the home\'s button starts a new run', fresh.next === say('home.play') && fresh.inReach && run.at === 0, JSON.stringify({ next: fresh.next, run }));
      await tap(tab, '[data-next]');
      const dealt = await boardOn(tab);
      const out = dealt.suspects.find(id => id !== dealt.mysteryId);
      await evaluate(id => window.__keyMark(id, true), out);
      await waitFor((key, id) => JSON.parse(sessionStorage.getItem(key) ?? 'null')?.session.round.marked.includes(id), 'the save', 5000, BOARD_KEY, out);
      await open(tab, REVIEW_PATH);
      const during = await homeOn(tab);
      await tap(tab, '[data-next]');
      const back = await boardOn(tab);
      check('chapter: during a run the home\'s button goes back to the same board', during.next === say('home.resume', { n: 1 }) && back.seed === run.seed && back.mysteryId === dealt.mysteryId && back.marked.join() === String(out), JSON.stringify({ next: during.next, back }));
      await putInTab(tab, RUN_KEY, { ...run, at: 5 });
      await open(tab, REVIEW_PATH);
      const later = await homeOn(tab);
      await tap(tab, '[data-next]');
      checkReview(1, await screenOn(tab, 'review'), mysteriesOf(chapter, run.seed)[1]);
      check('chapter: the home\'s button names the round the run is at', later.next === say('home.resume', { n: 2 }), later.next);
    });
    lap('home button');

    // 6. The final match. Side by side: no board runs, and every tab counts as focused.
    const matchTab = async tab => { await tab.page('Emulation.setFocusEmulationEnabled', { enabled: true }); };
    /** The first match with Tab, Shift+Tab and Enter alone: what each move does and says, reloads, and each screen's fit. */
    const byKeyboard = () => inContext(async tab => {
      const { evaluate } = tab;
      const label = 'chapter: match by keyboard';
      await matchTab(tab);
      await open(tab, REVIEW_PATH);
      await homeOn(tab);
      await enterOn(tab, '[data-match]');
      for (const [screen, pairs] of pairsFor(8).entries()) {
        const at = `chapter: match, part ${screen + 1}`;
        const total = pairs.length;
        const fresh = await matchOn(tab, partOf(screen));
        const [animals, traits] = orderOf(fresh);
        const numberOf = trait => traits.indexOf(trait) + 1;
        check(`${at}: its own title, focus on its heading, and how to play`, fresh.title.startsWith(say('title.match')) && fresh.focused && fresh.heading.endsWith(say('match.title')) && fresh.news === say('match.how'), JSON.stringify([fresh.title, fresh.focused, fresh.heading, fresh.news]));
        check(`${at}: its animals and traits, each once, in orders of their own`, same(sorted(animals), sorted(chapter.match[screen])) && same(sorted(traits), sorted(chapter.match[screen])) && !same(animals, traits), JSON.stringify([animals, traits]));
        check(`${at}: every trait numbered in its own words`, fresh.traits.every(({ trait, text }, i) => text === `${i + 1}${say(copyId.signature(trait))}`), JSON.stringify(fresh.traits));
        check(`${at}: every animal says its name, that it has no trait, and what its photo shows`, fresh.animals.every(({ animal, says, shows }) => says === `${nameOf(animal)} ${say('match.noTrait')}` && shows === (chapter.animals[animal].photo ? say(copyId.photo(animal)) : say('photo.none'))), JSON.stringify(fresh.animals));
        check(`${at}: 390x844: all of it without scrolling`, fresh.over === 0 && fresh.inReach, `${fresh.over} px over`);
        check(`${at}: nothing to hand in yet`, !fresh.ready);
        await screenshot(`22-chapter-match-${screen + 1}.png`, tab);

        const [[one, oneTrait], [two, twoTrait]] = pairs;
        const newsAfter = async (selector, line, trait, name, left) => {
          await enterOn(tab, selector);
          const { news } = await matchOn(tab, partOf(screen));
          check(`${at}: ${line} is said`, news === say(line, { trait: numberOf(trait), name: name && nameOf(name), left }), news);
        };
        await newsAfter(traitButton(oneTrait), 'match.picked', oneTrait);
        await newsAfter(traitButton(oneTrait), 'match.unpicked', oneTrait);
        await newsAfter(traitButton(oneTrait), 'match.picked', oneTrait);
        await newsAfter(animalButton(two), 'match.placed', oneTrait, two, total - 1);
        const placed = await matchOn(tab, partOf(screen));
        check(`${at}: the animal shows and says the trait's number, and the trait whose it is`, placed.animals.every(({ animal, number, says }) => (animal === two ? number === String(numberOf(oneTrait)) && says === `${nameOf(two)} ${say('match.trait', { trait: numberOf(oneTrait) })}` : number === null))
          && placed.traits.find(({ trait }) => trait === oneTrait).text.endsWith(say('match.goesTo', { name: nameOf(two) })), JSON.stringify(placed));
        await newsAfter(traitButton(oneTrait), 'match.picked', oneTrait);
        await newsAfter(animalButton(one), 'match.placed', oneTrait, one, total - 1);
        const moved = await matchOn(tab, partOf(screen));
        check(`${at}: a trait placed again moves`, same(moved.animals.filter(({ number }) => number !== null).map(({ animal }) => animal), [one]), JSON.stringify(moved.animals));
        await newsAfter(animalButton(one), 'match.takenBack', oneTrait, one, total);
        await placeAll(tab, [[one, oneTrait], [two, twoTrait]], enterOn);

        const before = await matchOn(tab, partOf(screen));
        await reload(tab);
        const after = await matchOn(tab, partOf(screen));
        check(`${at}: a reload keeps the orders and what is placed`, same([orderOf(after), after.animals], [orderOf(before), before.animals]) && after.animals.filter(({ number }) => number).length === 2, JSON.stringify(after.animals));
        await checkCredits(tab, at, chapter.match[screen], []);
        await enterOn(tab, `${traitButton(pairs[2][1])}`); // a picked, two placed and the free ones, for the looks
        await checkFit(tab, at);
        await inBothThemes(tab, async theme => {
          await checkAxe(tab, `${at}, ${theme}`);
          await screenshot(`22-chapter-match-${screen + 1}-${theme}.png`, tab);
        });
        for (const height of [568, 664]) {
          await setSize(tab, height === 568 ? 320 : 390, height);
          check(`${at}: on a screen ${height} px high the button to hand in stays in view`, (await matchOn(tab, partOf(screen))).inReach);
        }
        await setSize(tab, 390, 844);
        await enterOn(tab, traitButton(pairs[2][1])); // let go
        await placeAll(tab, pairs.slice(2, -1), enterOn);
        check(`${at}: with one animal left it can't be handed in`, !(await matchOn(tab, partOf(screen))).ready);
        await placeAll(tab, pairs.slice(-1), enterOn);
        const full = await matchOn(tab, partOf(screen));
        check(`${at}: full, it says so and can be handed in`, full.ready && full.news === say('match.full', { trait: numberOf(pairs.at(-1)[1]), name: nameOf(pairs.at(-1)[0]) }), full.news);
        await enterOn(tab, '[data-hand-in]');
        if (screen === 0) {
          await matchOn(tab, partOf(1));
          await reload(tab);
          check(`${label}: a reload between the two parts stays at the second, still empty`, (await matchOn(tab, partOf(1))).animals.every(({ number }) => number === null));
        }
      }
      const verdict = [8, [['earned:bronze'], ['next:silver', { n: 1 }]], 'bronze'];
      checkResult(label, await resultOn(tab), ...verdict);
      await reload(tab);
      checkResult(`${label}, reloaded`, await resultOn(tab), ...verdict);
      check(`${label}: it needed no run and started none`, await inTab(tab, RUN_KEY) === null && await evaluate(() => location.pathname) === '/review/');
      await checkCredits(tab, `${label}, result`, Object.keys(chapter.animals), []);
      await checkFit(tab, `${label}, result`);
      await inBothThemes(tab, async theme => {
        await checkAxe(tab, `${label}, result, ${theme}`);
        await screenshot(`22-chapter-result-${theme}.png`, tab);
      });
    });
    /** Six attempts by touch: which badge each earns, that a better one replaces and a worse one doesn't; and a second tab. */
    const everyBadge = () => inContext(async (tab, newTab) => {
      await matchTab(tab);
      await open(tab, REVIEW_PATH);
      await homeOn(tab);
      let orders = null;
      let second = null;
      for (const [index, [right, lines, best]] of ATTEMPTS.entries()) {
        const label = `chapter: attempt ${index + 1}`;
        if (right === 11) {
          // Opened before the gold is earned, handed in after it. Whichever tab plays is in front: Chrome slows a hidden one.
          second = await newTab();
          await matchTab(second);
          await open(second, REVIEW_PATH);
          await homeOn(second);
          await tap(second, '[data-match]');
          await matchOn(second, partOf(0));
          await tab.page('Page.bringToFront');
        }
        await tap(tab, '[data-match]');
        const shown = await playMatch(tab, right);
        check(`${label}: ${index === 0 ? 'two parts' : 'shuffled again'}`, shown.length === 2 && !same(shown, orders), JSON.stringify(shown));
        orders = shown;
        const seen = await resultOn(tab);
        checkResult(label, seen, right, lines, best);
        check(`${label}: the match can be tried again`, seen.again === say('result.retry'), seen.again);
        await screenshot(`22-chapter-attempt-${index + 1}.png`, tab);
        if (right === 11) {
          await second.page('Page.bringToFront');
          await playMatch(second, 9);
          checkResult('chapter: a second tab\'s 9 after the gold', await resultOn(second), 9, [['kept:gold']], 'gold');
          check('chapter: the device keeps every badge earned', same(await badgesOn(tab), ['bronze', 'silver', 'gold'].map(badgeKey)), JSON.stringify(await badgesOn(tab)));
          await tab.page('Page.bringToFront');
        }
      }
    });
    /** Stopping, and a match beside a run: each stays as it was. */
    const besideRun = () => inContext(async tab => {
      const { evaluate, waitFor } = tab;
      await matchTab(tab);
      await open(tab, REVIEW_PATH);
      await homeOn(tab);
      await tap(tab, '[data-match]');
      await matchOn(tab, partOf(0));
      await placeAll(tab, pairsFor(11)[0], tap);
      await tap(tab, '[data-hand-in]');
      await matchOn(tab, partOf(1));
      await tap(tab, '[data-stop]');
      const stopped = await homeOn(tab);
      check('chapter: Stop drops the match, with no score and no badge', await inTab(tab, MATCH_KEY) === null && stopped.focused && stopped.heading === say('chapter.name') && (await badgesOn(tab)).length === 0 && await evaluate(() => !document.querySelector('[data-result]')), JSON.stringify(stopped));

      const run = runAt(3);
      await putInTab(tab, RUN_KEY, run);
      await reload(tab);
      check('chapter: in the middle of a run the home offers both', (await homeOn(tab)).next === say('home.resume', { n: 2 }));
      await tap(tab, '[data-match]');
      await matchOn(tab, partOf(0));
      await placeAll(tab, pairsFor(11)[0].slice(0, 2), tap);
      const match = await inTab(tab, MATCH_KEY);
      check('chapter: a match in the middle of a run leaves the run as it was', same(await inTab(tab, RUN_KEY), run));
      await open(tab, EXPLORE_PATH);
      checkPrimer(1, await screenOn(tab, 'primer'));
      check('chapter: the run goes on where it was, and the match keeps what is placed', same(await inTab(tab, RUN_KEY), run) && same(await inTab(tab, MATCH_KEY), match));
      await putInTab(tab, RUN_KEY, runAt(8));
      await reload(tab);
      await screenOn(tab, 'review');
      await tap(tab, '[data-next]');
      await waitFor(path => location.pathname + location.search === path, 'the review page', 30_000, REVIEW_PATH);
      const again = await matchOn(tab, partOf(0));
      check('chapter: the last review goes on with a match that is open', same(await inTab(tab, MATCH_KEY), match) && again.animals.filter(({ number }) => number).length === 2 && await inTab(tab, RUN_KEY) === null, JSON.stringify(again.animals));
    });
    await Promise.all([byKeyboard(), everyBadge(), besideRun()]);
    lap('match');

    // A double tap where one step's button gives way to the next one's, in the same place: one step, never two. By itself,
    // so the taps come when they should.
    await inContext(async tab => {
      const { evaluate } = tab;
      const stageOn = () => evaluate(() => document.querySelector('main [data-screen]')?.dataset.screen ?? null);
      const startAt = async at => {
        await putInTab(tab, RUN_KEY, runAt(at));
        await reload(tab);
      };
      const checkStep = async (what, at, stage) => {
        const seen = [(await inTab(tab, RUN_KEY)).at, await stageOn()];
        check(`chapter: a double tap ${what} goes one step`, same(seen, [at, stage]), JSON.stringify(seen));
      };
      await open(tab, EXPLORE_PATH);
      await screenOn(tab, 'primer');
      await startAt(1);
      const { mysteryId } = await boardOn(tab);
      await evaluate(id => window.__nameIt(id), mysteryId);
      await cardUp(tab);
      await doubleTap(tab, `${CARD} .btn-primary`);
      await checkStep('on the round-end card', 2, 'review');
      await startAt(2);
      await screenOn(tab, 'review');
      await doubleTap(tab, '[data-next]');
      await checkStep('at a review', 3, 'primer');

      await open(tab, REVIEW_PATH);
      await homeOn(tab);
      await tap(tab, '[data-match]');
      await playMatch(tab, 11, tap, doubleTap);
      const kept = await inTab(tab, MATCH_KEY);
      check('chapter: a double tap on the last hand-in stays at the result', kept?.handedIn === 2 && await stageOn() === 'home' && await evaluate(() => document.querySelector('[data-result]')?.dataset.result) === '11', JSON.stringify([kept, await evaluate(() => location.pathname), await stageOn()]));
    });
    lap('double taps');

    /** A browser that refuses both storages: from the first primer to the badge in one visit. */
    const storageRefused = () => inContext(async tab => {
      await tab.page('Page.addScriptToEvaluateOnNewDocument', { source: `for (const name of ['sessionStorage', 'localStorage']) Object.defineProperty(window, name, { get() { throw new DOMException('e2e', 'SecurityError'); } });` });
      await open(tab, `${EXPLORE_PATH}&seed=${seed}`);
      const mysteries = mysteriesOf(chapter, seed);
      for (const round of chapter.rounds.keys()) {
        checkPrimer(round, await screenOn(tab, 'primer'));
        await tap(tab, '[data-next]');
        await press(tab, '[role=dialog]', "Let's play"); // nothing remembers that it was read
        const { mysteryId } = await boardOn(tab);
        await tab.evaluate(id => window.__nameIt(id), mysteryId);
        await cardUp(tab);
        await press(tab, CARD, say('board.next'));
        checkReview(round, await screenOn(tab, 'review'), mysteries[round]);
        await tap(tab, '[data-next]');
      }
      await playMatch(tab, 11);
      checkResult('chapter: with storage refused', await resultOn(tab), 11, [['earned:gold'], ['result.allRight']], 'gold');
    });

    // 7. No such chapter, and the pool as a failure or a content change would leave it, on both pages. The last two log
    // errors on purpose, so they aren't watched. Side by side: no board runs, and every wait is for something seen.
    const unknownKey = (path, key) => inContext(async tab => {
      const asked = [];
      handlers.set(tab.sessionId, (method, params) => { if (method === 'Network.requestWillBeSent' && params.request.url.startsWith(`${base}/api/`)) asked.push(params.request.url); });
      await open(tab, `${path}?chapter=${key}`);
      const alert = await alertOn(tab);
      check(`chapter: ${path}?chapter=${key} says there's no such chapter, with a link to the globe, and asks for nothing`, alert?.text === 'There\'s no chapter by that name.' && alert.link === '/' && !alert.opened && asked.length === 0, JSON.stringify({ alert, asked }));
    });
    /** Opens `path` with the pool's answer changed by `change(pool)`; `logged`: its console errors and exceptions. */
    const withPool = (path, change, run) => inContext(async tab => {
      const logged = { errors: [], exceptions: [] };
      const handle = async (method, params) => {
        if (method === 'Runtime.consoleAPICalled' && params.type === 'error') logged.errors.push(params.args.map(arg => arg.value ?? arg.description ?? '').join(' '));
        if (method === 'Runtime.exceptionThrown') logged.exceptions.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
        if (method !== 'Fetch.requestPaused') return;
        const { requestId } = params;
        const { body, base64Encoded } = await tab.page('Fetch.getResponseBody', { requestId });
        const { status, json } = change(JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString() : body));
        await tab.page('Fetch.fulfillRequest', { requestId, responseCode: status, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from(JSON.stringify(json)).toString('base64') });
      };
      handlers.set(tab.sessionId, (method, params) => { handle(method, params).catch(error => logged.exceptions.push(error.message)); });
      await tab.page('Fetch.enable', { patterns: [{ urlPattern: `*${POOL_PATH}*`, requestStage: 'Response' }] });
      await open(tab, path);
      await run(await alertOn(tab), logged);
    }, { watched: false });
    const failedPool = path => withPool(path, () => ({ status: 500, json: { error: 'e2e' } }), alert => {
      check(`chapter: ${path}: a pool that fails to load says so, with a link to the globe`, alert?.text === POOL_LOAD_ERROR && alert.link === '/' && !alert.opened, JSON.stringify(alert));
    });
    // One authored yes, turned into a no: another value of the same trait, one the pool really has.
    const { animal: flipped, tag: asked } = chapter.rounds.flatMap(({ questions }) => questions).filter(({ tag }) => !tag.startsWith('region:')).map(({ tag, yes }) => ({ tag, animal: yes[0] }))
      .find(({ tag, animal }) => clues.some(clue => clue.speciesId === animalOf(animal).id && clue.compareTags.includes(tag)));
    const instead = clues.flatMap(clue => clue.compareTags).find(tag => tag !== asked && tag.startsWith(`${asked.split(':')[0]}:`));
    const flippedPool = path => withPool(path, pool => ({ status: 200, json: {
      ...pool, clues: pool.clues.map(clue => (clue.speciesId === animalOf(flipped).id ? { ...clue, compareTags: clue.compareTags.map(tag => (tag === asked ? instead : tag)) } : clue)),
    } }), (alert, logged) => {
      check(`chapter: ${path}: with one answer flipped it says it is being updated, with a link to the globe`, alert?.text === say('chapter.updating') && alert.link === '/' && !alert.opened, JSON.stringify(alert));
      check(`chapter: ${path}: the console names the flipped answer, and nothing was thrown`, logged.errors.some(line => line.includes(flipped) && line.includes(asked)) && logged.exceptions.length === 0, JSON.stringify(logged).slice(0, 400));
    });
    await Promise.all([
      ...['/explore/', '/review/'].flatMap(path => ['nope', ''].map(key => unknownKey(path, key))),
      ...[EXPLORE_PATH, REVIEW_PATH].flatMap(path => [failedPool(path), flippedPool(path)]),
    ]);
    lap('notices');

    /** Addresses from before the chapter, and those that mix. */
    const oldLinks = () => inContext(async tab => {
      const { evaluate } = tab;
      const place = continents[0];
      await open(tab, `/explore/?place=${encodeURIComponent(place.key)}`);
      const there = await boardOn(tab);
      check('chapter: ?place= still plays its continent', there.suspects.every(id => place.speciesIds.includes(id)) && await hasHearts(tab), JSON.stringify(there));
      const kept = JSON.stringify(await inTab(tab, EXPLORE_KEY));
      const seeded = [];
      for (let i = 0; i < 2; i++) {
        await open(tab, `/explore/?seed=${seed}`);
        seeded.push(await boardOn(tab));
      }
      check('chapter: ?seed= still names one game, and is never saved', same(seeded[0], seeded[1]) && seeded[0].seed === seed && await hasHearts(tab) && JSON.stringify(await inTab(tab, EXPLORE_KEY)) === kept, JSON.stringify(seeded));
      await open(tab, `/explore/?place=${encodeURIComponent(place.key)}&chapter=${CHAPTER}&seed=${seed}`);
      checkPrimer(0, await screenOn(tab, 'primer'));
      await tap(tab, '[data-next]');
      const mystery = animalOf(mysteriesOf(chapter, seed)[0]).id;
      const dealt = await boardOn(tab);
      await reload(tab);
      const again = await boardOn(tab);
      check('chapter: with ?place= too the chapter wins, and its seed keeps the board over a reload', dealt.mysteryId === mystery && dealt.seed === seed && same(again, dealt), JSON.stringify([dealt, again]));
      await open(tab, `${EXPLORE_PATH}&seed=${seed + 1}`);
      await screenOn(tab, 'primer');
      check('chapter: another seed is another run', same(await inTab(tab, RUN_KEY), runAt(0, seed + 1)), JSON.stringify(await inTab(tab, RUN_KEY)));
    });
    /** What the five-round chapter left behind, and values no code of ours wrote. */
    const oldSaves = () => inContext(async tab => {
      const { evaluate } = tab;
      const logged = [];
      handlers.set(tab.sessionId, (method, params) => {
        if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) logged.push(params.args.map(arg => arg.value ?? arg.description ?? '').join(' '));
        if (method === 'Runtime.exceptionThrown') logged.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      });
      /** What the page logged since the last call; the dev server's own hot-reload messages aren't the app's. */
      const newLogs = () => logged.splice(0).filter(line => !line.startsWith('[HMR]'));
      const put = (storage, items) => evaluate((storage, items) => { for (const [key, text] of Object.entries(items)) window[storage].setItem(key, text); }, storage, items);

      // Such a save is a game of no continent with the chapter's name on it, so today's guard alone would play it on.
      await open(tab, '/explore/');
      const anywhere = await boardOn(tab);
      const out = anywhere.suspects.find(id => id !== anywhere.mysteryId);
      await evaluate(id => window.__keyMark(id, true), out);
      await tab.waitFor((key, id) => JSON.parse(sessionStorage.getItem(key) ?? 'null')?.session.round.marked.includes(id), 'the save', 5000, EXPLORE_KEY, out);
      await reload(tab);
      check('chapter: a continent game\'s own save is still resumed', (await boardOn(tab)).marked.join() === String(out));
      const fiveRounds = JSON.stringify({ ...await inTab(tab, EXPLORE_KEY), chapter: CHAPTER });
      const review = JSON.stringify({ v: 1, chapter: CHAPTER, seed: 7, step: 2, picks: [{ option: 'African Spurred Tortoise' }] });
      newLogs();

      await put('sessionStorage', { [EXPLORE_KEY]: fiveRounds, 'cc:review': review });
      await put('localStorage', { 'critter-connect:chapters-done:v1': JSON.stringify([CHAPTER]) });
      await open(tab, EXPLORE_PATH);
      checkPrimer(0, await screenOn(tab, 'primer'));
      await open(tab, REVIEW_PATH);
      const home = await homeOn(tab);
      check('chapter: saves of the five-round chapter change nothing on either page', home.badge.level === '' && home.next === say('home.resume', { n: 1 }), JSON.stringify(home));
      await put('sessionStorage', { [EXPLORE_KEY]: fiveRounds });
      await open(tab, '/explore/');
      const fresh = await boardOn(tab);
      check('chapter: its board isn\'t resumed as a continent game', fresh.marked.length === 0 && fresh.seed !== anywhere.seed, JSON.stringify(fresh));
      const said = newLogs();
      check('chapter: old saves are dropped without a word', said.length === 0, said.join(' | '));

      const badges = value => Object.fromEntries(chapter.badges.map(({ level }) => [badgeKey(level), value]));
      const [first] = chapter.match[0];
      const BROKEN = [
        ['not JSON', { run: '{broken', match: '{broken', met: '{broken', badge: '{broken' }],
        ['of another shape', { run: '[]', match: '"turtles"', met: '{"a":1}', badge: '{"level":"gold"}' }],
        ['out of range', { run: JSON.stringify(runAt(99)), match: JSON.stringify({ v: 1, chapter: CHAPTER, seed: 7, placed: [{ [first]: 'Nessie' }, {}], handedIn: 1 }), met: '[1,null,"Nessie"]', badge: '1' }],
      ];
      for (const [what, { run, match, met, badge }] of BROKEN) {
        const label = `chapter: saved values ${what}`;
        await put('sessionStorage', { [RUN_KEY]: run, [MATCH_KEY]: match });
        await put('localStorage', { [MET_KEY]: met, ...badges(badge) });
        await open(tab, REVIEW_PATH);
        const seen = await homeOn(tab);
        check(`${label}: the home has no badge, no result and no run to go back to`, seen.badge.level === '' && seen.next === say('home.play') && await evaluate(() => !document.querySelector('[data-result]')), JSON.stringify(seen));
        await open(tab, EXPLORE_PATH);
        checkPrimer(0, await screenOn(tab, 'primer'));
        check(`${label}: a new run starts`, (await inTab(tab, RUN_KEY)).at === 0);
        // A board that fits nothing, at the step that opens it.
        await put('sessionStorage', { [RUN_KEY]: JSON.stringify(runAt(1)), [BOARD_KEY]: what === 'not JSON' ? '{broken' : JSON.stringify({ v: 1, seed, requested: null, session: what === 'out of range' ? { round: {} } : null, board: null }) });
        await reload(tab);
        const board = await boardOn(tab);
        check(`${label}: the board is dealt anew`, board.status === 'playing' && board.marked.length === 0 && board.seed === seed, JSON.stringify(board));
        const { count } = await journalOn(tab);
        check(`${label}: the journal opens`, count.startsWith('0 of'), count);
        // That it dropped a board is said on purpose, as a warning.
        const errors = newLogs().filter(line => !line.startsWith('[AnimalBoard] Dropped a saved game'));
        check(`${label}: no console error`, errors.length === 0, errors.join(' | '));
      }
    });
    // 8. Each with boards in a context of its own, side by side: every wait is for something seen.
    await Promise.all([storageRefused(), oldLinks(), oldSaves()]);
    lap('no storage, old links and saves');

    // 9. Times, recorded only: page load to a round's board (a run kept there) and to a primer, and `checkChapter` by
    // itself, which a load hides. Alone, after everything else.
    await inContext(async tab => {
      const { page, evaluate } = tab;
      const url = `${base}${EXPLORE_PATH}`;
      const keepAt = async (at, shown) => {
        await putInTab(tab, RUN_KEY, runAt(at));
        await reload(tab);
        await shown();
      };
      await open(tab, EXPLORE_PATH); // the first load fills the browser's cache
      await screenOn(tab, 'primer');
      await keepAt(1, () => boardOn(tab));
      report.chapter.load = await loadTimes(tab, 'Chapter, board', url, { slot: BOARD_KEY });
      await keepAt(0, () => screenOn(tab, 'primer'));
      report.chapter.primerLoad = await loadTimes(tab, 'Chapter, primer', url, { slot: BOARD_KEY, shown: () => Boolean(document.querySelector('main [data-screen="primer"]')) });

      const address = await bundleSrc({ stdin: { resolveDir: process.cwd(), contents: `
        export { chapterByKey } from '@/clueGame/chapters';
        export { checkChapter } from '@/clueGame/chapterRules';
        export { makeBook } from '@/clueGame/questionMatch';
        export { animalsFromPool } from '@/clueGame/questionMatchContent';` } });
      const checkOnce = async rate => {
        await open(tab, '/api/places/'); // our address with nothing running, new each time: the code runs cold, as it does for a player
        try {
          await page('Emulation.setCPUThrottlingRate', { rate });
          return await evaluate(async (address, key, route) => {
            const [rules, pool] = await Promise.all([import(address), fetch(route).then(response => response.json())]);
            const book = rules.makeBook(rules.animalsFromPool(pool));
            const t0 = performance.now();
            const problems = rules.checkChapter(rules.chapterByKey(key), pool, book);
            return { ms: Math.round(performance.now() - t0), problems: problems.length };
          }, address, CHAPTER, POOL_PATH);
        } finally {
          await page('Emulation.setCPUThrottlingRate', { rate: 1 });
        }
      };
      report.chapter.checkChapter = {};
      for (const rate of [1, 4]) {
        const runs = [];
        for (let i = 0; i < 3; i++) runs.push(await checkOnce(rate));
        const median = runs.map(run => run.ms).sort((a, b) => a - b)[1];
        report.chapter.checkChapter[`x${rate}`] = { runs, median };
        console.log(`checkChapter: median ${median} ms (runs ${runs.map(run => run.ms).join(', ')}; cpu x${rate})`);
      }
      check('chapter: the timed check is the real one, and finds no problem', Object.values(report.chapter.checkChapter).every(({ runs }) => runs.every(run => run.problems === 0)), JSON.stringify(report.chapter.checkChapter));
    });
    lap('times');
    check('chapter: the checks ran to the end', true);
  } catch (error) {
    check('chapter: the checks ran to the end', false, error.message);
  } finally {
    lap('end');
    console.log(`chapter block: ${report.chapter.laps.end} s`);
  }
}
