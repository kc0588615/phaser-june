// A chapter as a run (plan 2026-12-25-cc-chapter-turtles): /explore/?chapter=turtles deals the chapter's animals only and
// always asks its lesson, its round and a continent's are never taken for each other, and a chapter that can't open says so.
// Its review, /review/?chapter=turtles: the *Read* page as a phone, a keyboard and axe see it, and the way back to a run.
// Each part has a browser context of its own.
import { runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';

const CHAPTER = 'turtles';
const SAVE_KEY = 'cc:explore:game';
const CARD = 'section[aria-labelledby="end-title"]';
const LOAD_ERROR = 'Could not load the animals. Check the connection and reload.';
const POOL_PATH = '/api/clue-game/pool/';
/** The record the "being updated" case takes out of the pool: a point, the chart and a question all claim it. */
const CLAIMED = { animal: 'Malacochersus tornieri', tag: 'flat_shell' };
const EXPLORE_PATH = `/explore/?chapter=${CHAPTER}`;
const REVIEW_PATH = `/review/?chapter=${CHAPTER}`;
/** What *Read* shows, as the plan has it (Target 7): not read from the app, so a wrong chart fails here. */
const CHART = {
  headings: ['Lives in fresh water?', 'Webbed feet?', 'Flat shell: for example'],
  rows: [
    ['Tortoises (5)', 'No', 'No', 'Pancake Tortoise'],
    ['The other six', 'Yes', 'Yes', 'Spiny Softshell Turtle, Big-headed Turtle, Yangtze Giant Softshell Turtle'],
  ],
};
const READ_SOURCES = 32;
const PHONES = [[390, 844], [375, 548]];
const MIN_TARGET_PX = 44;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** What the deal decides: the animals, the one caught, the questions with their gems, and the board. */
const dealOf = round => JSON.stringify([round.suspects, round.mysteryId, round.orders, round.grid]);

/** `loadTimes(tab, label, url)` times page load to board; `bundleSrc(options)` bundles `src/` code to a `data:` address. */
export async function checkChapters({ browser, base, seed, setUpPage, watch, importSrc, bundleSrc, loadTimes, check, report, screenshot }) {
  const t0 = Date.now();
  report.chapter = { rounds: [] };
  /** By session: what a CDP event of that tab does. */
  const handlers = new Map();
  browser.on(({ sessionId, method, params }) => handlers.get(sessionId)?.(method, params));

  /** Runs `run(tab)` on a new tab in a context of its own. `watched`: its console errors count. */
  const inContext = async (run, { watched = true } = {}) => {
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    let tab;
    try {
      tab = await openPage(browser, browserContextId);
      if (watched) watch(tab.sessionId);
      await setUpPage(tab.page);
      return await run(tab);
    } finally {
      handlers.delete(tab?.sessionId);
      await browser.send('Target.disposeBrowserContext', { browserContextId });
    }
  };
  // The mark on the old window stops the wait from matching the page before: Page.navigate resolves before it unloads.
  const open = async ({ page, evaluate, waitFor }, path) => {
    await evaluate(() => { window.__ccOldPage = true; });
    await page('Page.navigate', { url: `${base}${path}` });
    await waitFor(() => !window.__ccOldPage && document.readyState === 'complete', `${path} to load`, 60_000);
  };
  const reload = async ({ page, evaluate, waitFor }) => {
    await evaluate(() => { window.__ccOldPage = true; });
    await page('Page.reload');
    await waitFor(() => !window.__ccOldPage && document.readyState === 'complete', 'the reload', 60_000);
  };
  /** The round on screen once its board is ready. */
  const roundOn = async ({ evaluate, waitFor }) => {
    await waitFor(() => window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the round', 60_000);
    return evaluate(() => {
      const { roundNo, suspects, mysteryId, orders, marked, movesUsed, status } = window.__cc.clue();
      return { roundNo, suspects, mysteryId, orders: orders.map(order => [order.tag, order.gem]), marked, movesUsed, status, grid: window.__cc.state().grid, corner: document.querySelector('[data-place]')?.textContent ?? null, title: document.title };
    });
  };
  const roundAt = async (tab, path) => { await open(tab, path); return roundOn(tab); };
  /** The replay address the menu shows. */
  const menuAddress = async ({ evaluate, waitFor }) => {
    await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
    const text = await waitFor(() => document.querySelector('[role=dialog]:has(nav[aria-label="Go to"])')?.innerText, 'the menu', 5000);
    await evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close').click());
    await waitFor(() => !document.querySelector('[role=dialog]'), 'the menu to close', 5000);
    return { heading: text.split('\n')[0], address: text.match(/\/explore\/\?\S+/)?.[0] ?? null };
  };
  /** Rules out one animal that isn't the mystery and waits until the round's save has it. */
  const ruleOutOne = async ({ evaluate, waitFor }, { suspects, mysteryId }) => {
    const id = suspects.find(other => other !== mysteryId);
    await evaluate(id => window.__keyMark(id, true), id);
    await waitFor((key, id) => JSON.parse(sessionStorage.getItem(key) ?? 'null')?.session.round.marked.includes(id), 'the save', 5000, SAVE_KEY, id);
    return id;
  };
  const savedGame = ({ evaluate }) => evaluate(key => JSON.parse(sessionStorage.getItem(key)), SAVE_KEY);
  const putSave = ({ evaluate }, save) => evaluate((key, save) => sessionStorage.setItem(key, JSON.stringify(save)), SAVE_KEY, save);
  /** The page's alert, with where its link goes; null when none shows. */
  const alertOn = ({ waitFor }) => waitFor(() => {
    const alert = document.querySelector('main [role="alert"]');
    return alert && { text: alert.textContent.trim(), link: document.querySelector('main a')?.getAttribute('href') ?? null, board: Boolean(document.querySelector('canvas')) };
  }, 'an alert', 20_000).catch(() => null);

  /** Runs `run(theme)` in light and in dark. */
  const inBothThemes = async ({ evaluate }, run) => {
    for (const theme of ['light', 'dark']) {
      await evaluate(theme => { document.documentElement.dataset.theme = theme; }, theme);
      await run(theme);
    }
  };
  const checkAxe = async (tab, label) => {
    const axe = await runAxe(tab, AXE_TAGS);
    check(`${label}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, axe.violations.length ? JSON.stringify(axe.violations) : `${axe.passes} rules passed`);
  };

  /** Seconds from the start to the end of each part, for the report. */
  const lap = part => { (report.chapter.laps ??= {})[part] = Math.round((Date.now() - t0) / 1000); };

  try {
    const chapter = (await importSrc('clueGame/chapters.ts')).chapterByKey(CHAPTER);
    const [{ species }, { places }] = await Promise.all([POOL_PATH, '/api/places/'].map(async route => (await fetch(`${base}${route}`)).json()));
    const members = new Map(species.filter(animal => chapter.animals.includes(animal.scientificName)).map(animal => [animal.id, animal.commonName]));
    const [place] = places.filter(candidate => candidate.kind === 'continent').sort((a, b) => b.speciesIds.length - a.speciesIds.length || a.key.localeCompare(b.key));
    const PLACE = `place=${encodeURIComponent(place.key)}`;
    const strangers = round => round.suspects.filter(id => !members.has(id));

    // 1. A seeded run of five rounds, each named right.
    const first = await inContext(async tab => {
      const { evaluate, waitFor } = tab;
      const dealt = await roundAt(tab, `/explore/?chapter=${CHAPTER}&seed=${seed}`);
      check('chapter: the grid\'s corner and the page\'s title name the chapter', dealt.corner === chapter.shortName && dealt.title.startsWith(chapter.name), JSON.stringify({ corner: dealt.corner, title: dealt.title }));
      await screenshot('14-chapter-round.png', tab);
      await evaluate(() => window.__cc.speed(4));
      let round = dealt;
      for (let n = 1; n <= 5; n++) {
        if (n > 1) {
          await evaluate(card => [...document.querySelectorAll(`${card} button`)].find(button => button.textContent.trim() === 'Next animal').click(), CARD);
          await waitFor(n => window.__cc.clue().roundNo === n && window.__cc.clue().status === 'playing', `round ${n}`, 20_000, n);
          round = await roundOn(tab);
        }
        const tags = round.orders.map(([tag]) => tag);
        check(`chapter: round ${n}: all five animals and the one caught are the chapter's`, strangers(round).length === 0 && round.suspects.length === 5 && round.suspects.includes(round.mysteryId), JSON.stringify(round.suspects));
        check(`chapter: round ${n}: a question asks the lesson`, tags.some(tag => chapter.lesson.includes(tag)), tags.join());
        await evaluate(id => window.__nameIt(id), round.mysteryId);
        await waitFor(card => Boolean(document.querySelector(card)), `round ${n}'s card`, 20_000, CARD);
        const end = await evaluate(() => ({ outcome: window.__cc.clue().end?.outcome, trail: window.__cc.clue().trail }));
        check(`chapter: round ${n}: the right name finds it`, end.outcome === 'found', JSON.stringify(end));
        report.chapter.rounds.push({ round: n, mystery: members.get(round.mysteryId) ?? round.mysteryId, suspects: round.suspects.map(id => members.get(id) ?? id), tags });
      }
      check('chapter: the run is over after five rounds', await evaluate(() => window.__cc.clue().trail.over === true));

      const both = await roundAt(tab, `/explore/?${PLACE}&chapter=${CHAPTER}&seed=${seed}`);
      check('chapter: ?chapter= wins over ?place=', dealOf(both) === dealOf(dealt) && both.corner === chapter.shortName, JSON.stringify({ corner: both.corner, suspects: both.suspects }));
      return dealt;
    });
    lap('run');

    // 2. The saved round. A `?seed=` game is never saved, so a save that fits nothing gives the first deal its seed.
    const savedRounds = () => inContext(async tab => {
      const { evaluate, page } = tab;
      const bootstrap = { v: 1, seed, requested: null, session: null, board: null };
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http') && !sessionStorage.getItem('${SAVE_KEY}')) sessionStorage.setItem('${SAVE_KEY}', '${JSON.stringify(bootstrap)}');` });
      const dealt = await roundAt(tab, EXPLORE_PATH);
      check('chapter: a run without ?seed= deals as its seed does', dealOf(dealt) === dealOf(first), JSON.stringify(dealt.suspects));
      const out = await ruleOutOne(tab, dealt);
      await reload(tab);
      const again = await roundOn(tab);
      check('chapter: a reload keeps the round', dealOf(again) === dealOf(dealt) && again.marked.join() === String(out), JSON.stringify({ suspects: again.suspects, marked: again.marked, want: out }));

      const menu = await menuAddress(tab);
      check('chapter: the menu names the chapter and gives its replay address', menu.heading === chapter.name && menu.address === `${EXPLORE_PATH}&seed=${seed}`, JSON.stringify(menu));
      const replay = menu.address && await roundAt(tab, menu.address);
      check('chapter: the menu\'s address deals the same round', Boolean(replay) && dealOf(replay) === dealOf(dealt) && replay.marked.length === 0, JSON.stringify(replay?.suspects ?? null));

      // Still saved: the chapter's round, one animal ruled out.
      const surprise = await roundAt(tab, '/explore/');
      check('chapter: "Surprise me" doesn\'t resume the chapter\'s round', surprise.marked.length === 0 && dealOf(surprise) !== dealOf(dealt) && surprise.corner === null, JSON.stringify({ suspects: surprise.suspects, marked: surprise.marked, corner: surprise.corner }));

      // A save from before chapters has no `chapter`.
      const outThere = await ruleOutOne(tab, surprise);
      const { chapter: savedChapter, ...before } = await savedGame(tab);
      await putSave(tab, before);
      await reload(tab);
      const old = await roundOn(tab);
      check('chapter: a save from before chapters still resumes', savedChapter === null && dealOf(old) === dealOf(surprise) && old.marked.join() === String(outThere), JSON.stringify({ savedChapter, marked: old.marked, want: outThere }));

      const back = await roundAt(tab, EXPLORE_PATH);
      check('chapter: the chapter doesn\'t resume a "Surprise me" round', back.marked.length === 0 && dealOf(back) === dealOf(first), JSON.stringify({ suspects: back.suspects, marked: back.marked }));
      await putSave(tab, { ...before, chapter: CHAPTER });
      const stale = await roundAt(tab, EXPLORE_PATH);
      check('chapter: a saved round that isn\'t one of the chapter\'s sets is dropped', stale.marked.length === 0 && dealOf(stale) === dealOf(first), JSON.stringify({ suspects: stale.suspects, marked: stale.marked }));

      const there = await roundAt(tab, `/explore/?${PLACE}`);
      const placeMenu = await menuAddress(tab);
      const params = new URL(placeMenu.address ?? '/', base).searchParams;
      check('chapter: in a continent the menu\'s address names the place and the seed', params.get('place') === place.key && params.get('seed') === String(seed) && !params.has('chapter'), JSON.stringify(placeMenu));
      const placeReplay = placeMenu.address && await roundAt(tab, placeMenu.address);
      check('chapter: a continent\'s menu address deals the same round', Boolean(placeReplay) && dealOf(placeReplay) === dealOf(there) && placeReplay.corner === place.name, JSON.stringify({ corner: placeReplay?.corner ?? null, suspects: placeReplay?.suspects ?? null, want: there.suspects }));
      await evaluate(key => sessionStorage.removeItem(key), SAVE_KEY);
    });

    // 3. No such chapter: said at once, nothing asked for.
    const unknownKey = (part, path, key) => inContext(async tab => {
      const asked = [];
      handlers.set(tab.sessionId, (method, params) => { if (method === 'Network.requestWillBeSent' && params.request.url.startsWith(`${base}/api/`)) asked.push(params.request.url); });
      await open(tab, `${path}?chapter=${key}`);
      const alert = await alertOn(tab);
      const label = `${part}: ?chapter=${key} (${key ? 'unknown' : 'empty'})`;
      check(`${label} says there's no such chapter, with a link to the globe and no board`, alert?.text === 'There\'s no chapter by that name.' && alert.link === '/' && !alert.board, JSON.stringify(alert));
      check(`${label} asks our API for nothing`, asked.length === 0, asked.join(' '));
      if (!key) return;
      await inBothThemes(tab, async theme => {
        await screenshot(`14-${part}-unknown-${theme}.png`, tab);
        await checkAxe(tab, `${part}: the notice, ${theme}`);
      });
    });

    // 4. The pool as a content change or a failure would leave it. These tabs log errors on purpose, so they aren't watched.
    /** Runs `run(tab, logged)` in a tab whose pool request is answered by `answer(body)`; `logged`: its console errors and exceptions. */
    const withPool = (answer, run) => inContext(async tab => {
      const logged = { errors: [], exceptions: [] };
      const handle = async (method, params) => {
        if (method === 'Runtime.consoleAPICalled' && params.type === 'error') logged.errors.push(params.args.map(arg => arg.value ?? arg.preview?.properties.map(item => item.value).join(' | ') ?? arg.description ?? '').join(' '));
        if (method === 'Runtime.exceptionThrown') logged.exceptions.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
        if (method !== 'Fetch.requestPaused') return;
        const { requestId } = params;
        const { body, base64Encoded } = await tab.page('Fetch.getResponseBody', { requestId });
        const { status, json } = answer(JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString() : body));
        await tab.page('Fetch.fulfillRequest', { requestId, responseCode: status, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from(JSON.stringify(json)).toString('base64') });
      };
      handlers.set(tab.sessionId, (method, params) => { handle(method, params).catch(error => logged.exceptions.push(error.message)); });
      await tab.page('Fetch.enable', { patterns: [{ urlPattern: `*${POOL_PATH}*`, requestStage: 'Response' }] });
      return run(tab, logged);
    }, { watched: false });

    const failedPool = (part, path) => withPool(() => ({ status: 500, json: { error: 'e2e' } }), async tab => {
      await open(tab, path);
      const alert = await alertOn(tab);
      check(`${part}: a pool that fails to load shows the load error, not "being updated"`, alert?.text === LOAD_ERROR, JSON.stringify(alert));
    });

    const cutId = species.find(animal => animal.scientificName === CLAIMED.animal).id;
    let cut = 0;
    const withoutClaimed = pool => {
      const clues = pool.clues.filter(clue => clue.speciesId !== cutId || !clue.compareTags.includes(CLAIMED.tag));
      cut = pool.clues.length - clues.length;
      return { status: 200, json: { ...pool, clues } };
    };
    const cutPool = (part, path) => withPool(withoutClaimed, async (tab, logged) => {
      await open(tab, path);
      const alert = await alertOn(tab);
      check(`${part}: with a claimed record gone it says it is being updated, with a link to the globe`, cut > 0 && alert?.text === `${chapter.name} is being updated. Try again soon.` && alert.link === '/', JSON.stringify({ cut, alert }));
      check(`${part}: the console names the record that is gone`, logged.errors.some(line => line.includes(CLAIMED.animal) && line.includes(CLAIMED.tag)), logged.errors.join(' ').slice(0, 300));
      const surprise = await roundAt(tab, '/explore/');
      check(`${part}: "Surprise me" still plays with that pool, and nothing was thrown`, surprise.status === 'playing' && logged.exceptions.length === 0, logged.exceptions.join(' ').slice(0, 300));
    });

    // Side by side: three of these pages have no board running, and all waits here are for something seen, not for a time.
    await Promise.all([savedRounds(), unknownKey('chapter', '/explore/', 'nope'), unknownKey('chapter', '/explore/', ''), failedPool('chapter', EXPLORE_PATH), cutPool('chapter', EXPLORE_PATH)]);
    lap('saves and notices');
    await Promise.all([unknownKey('review', '/review/', 'nope'), unknownKey('review', '/review/', ''), failedPool('review', REVIEW_PATH), cutPool('review', REVIEW_PATH)]);
    lap('review notices');

    // 5. The review's *Read* page.
    const { citations } = await (await fetch(`${base}${POOL_PATH}`)).json();
    const { JOURNAL_STORAGE_KEY, recordSolve } = await importSrc('clueGame/journal.ts');
    const readPage = tab => tab.waitFor(() => Boolean(document.querySelector('main table')), 'the review', 30_000);
    /** Where the page's last control stands, and how far <main> has scrolled. */
    const lastControl = ({ evaluate }) => evaluate(() => {
      const main = document.querySelector('main');
      const last = [...main.querySelectorAll('a, button, summary')].filter(el => el.checkVisibility()).at(-1);
      const { top, bottom } = last.getBoundingClientRect();
      return { text: last.textContent.trim(), inView: top >= 0 && bottom <= innerHeight, scrolled: Math.round(main.scrollTop), room: main.scrollHeight - main.clientHeight };
    });
    /** Runs `move` until the last control is in view, or six times. */
    const reachEnd = async (tab, move) => {
      let at = await lastControl(tab);
      for (let i = 0; i < 6 && !at.inView; i++) {
        const { scrolled } = at;
        await move();
        await tab.waitFor(from => document.querySelector('main').scrollTop !== from, 'a scroll', 2000, scrolled).catch(() => null);
        // Done scrolling once two looks agree.
        for (let last = null; last !== at.scrolled;) { last = at.scrolled; await sleep(150); at = await lastControl(tab); }
      }
      return at;
    };

    /** One finger up the middle of the screen, over half its height. */
    const swipeUp = async ({ page }, [width, height]) => {
      const touch = (type, y) => page('Input.dispatchTouchEvent', { type, touchPoints: y === null ? [] : [{ x: width / 2, y, id: 1 }] });
      await touch('touchStart', height * 0.8);
      for (let i = 1; i <= 10; i++) await touch('touchMove', height * (0.8 - 0.05 * i));
      await touch('touchEnd', null);
    };

    const readOnPhone = (size, found) => inContext(async tab => {
      const { page, evaluate, waitFor } = tab;
      const label = `review: ${size.join('x')}, ${found} found`;
      // One more find from outside the chapter, which the count must leave out.
      const stranger = species.find(animal => !members.has(animal.id));
      const finds = found ? [...species.filter(animal => members.has(animal.id)).slice(0, found), stranger] : [];
      const journal = finds.reduce((all, animal) => recordSolve(all, animal, 12, '2026-12-01T08:00:00.000Z', false), {});
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http')) localStorage.setItem(${JSON.stringify(JOURNAL_STORAGE_KEY)}, ${JSON.stringify(JSON.stringify(journal))});` });
      await page('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 2, mobile: true });
      await open(tab, REVIEW_PATH);
      await readPage(tab);
      const seen = await evaluate(min => {
        const main = document.querySelector('main');
        const words = el => el.innerText.replace(/\s+/g, ' ').trim();
        const cell = el => { const names = [...el.querySelectorAll('li')].map(words); return names.length ? names.join(', ') : words(el).replace(/^[✓✗] /, ''); };
        const sources = main.querySelector('details[data-sources]');
        const box = el => el.getBoundingClientRect();
        return {
          title: document.title, heading: words(main.querySelector('h1')), focused: document.activeElement === main.querySelector('h1'),
          points: [...main.querySelectorAll('[data-points] > li')].map(words), text: words(main),
          headings: [...main.querySelectorAll('thead th[scope="col"]')].map(words),
          rows: [...main.querySelectorAll('tbody tr')].map(row => [words(row.querySelector('th[scope="row"]')), ...[...row.querySelectorAll('td')].map(cell)]),
          sources: sources && { open: sources.open, summary: words(sources.querySelector('summary')), entries: [...sources.querySelectorAll('[data-source-entry]')].map(entry => ({ text: entry.textContent, links: [...entry.querySelectorAll('a')].map(link => link.getAttribute('href')) })) },
          sideways: [document.documentElement, main].some(el => el.scrollWidth > el.clientWidth) || [...main.querySelectorAll('*')].some(el => el.checkVisibility() && box(el).right > innerWidth + 0.5),
          small: [...main.querySelectorAll('a, button, summary')].filter(el => el.checkVisibility() && !el.closest('[data-source-entry]') && (box(el).height < min || box(el).width < min)).map(el => `${words(el)} ${Math.round(box(el).width)}x${Math.round(box(el).height)}`),
        };
      }, MIN_TARGET_PX);
      check(`${label}: names the chapter in its heading and title, with focus on the heading`, seen.heading === chapter.name && seen.title.includes(chapter.name) && seen.focused, JSON.stringify({ heading: seen.heading, title: seen.title, focused: seen.focused }));
      check(`${label}: shows the three points`, seen.points.length === 3 && seen.points.join('|') === chapter.points.map(point => point.text).join('|'), JSON.stringify(seen.points));
      check(`${label}: the chart is the plan's`, JSON.stringify({ headings: seen.headings, rows: seen.rows }) === JSON.stringify(CHART), JSON.stringify({ headings: seen.headings, rows: seen.rows }));
      check(`${label}: counts the chapter's finds only`, seen.text.includes(`${found} of ${chapter.animals.length} found`), seen.text.match(/\d+ of \d+ found/)?.[0] ?? 'no count');
      const uncited = (seen.sources?.entries ?? []).filter(({ text, links }) => !links.some(url => citations[url] && text.includes(citations[url].text)));
      check(`${label}: Sources is closed and lists ${READ_SOURCES} pages, each with its citation`, seen.sources?.open === false && seen.sources.summary === `Sources (${READ_SOURCES})` && seen.sources.entries.length === READ_SOURCES && uncited.length === 0, JSON.stringify({ summary: seen.sources?.summary, open: seen.sources?.open, uncited: uncited.slice(0, 2) }));
      check(`${label}: nothing reaches past the side`, !seen.sideways);
      check(`${label}: every control is at least ${MIN_TARGET_PX} px`, seen.small.length === 0, seen.small.join('; '));

      const start = await lastControl(tab);
      const byKey = await reachEnd(tab, async () => {
        for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'PageDown', code: 'PageDown', windowsVirtualKeyCode: 34 });
      });
      check(`${label}: PageDown reaches the last control`, byKey.inView && (start.inView || byKey.scrolled > 0), JSON.stringify({ start, byKey }));
      await evaluate(() => { document.querySelector('main').scrollTop = 0; });
      const byTouch = await reachEnd(tab, () => swipeUp(tab, size));
      check(`${label}: a finger reaches the last control`, byTouch.inView && (start.inView || byTouch.scrolled > 0), JSON.stringify({ start, byTouch }));
      if (size === PHONES[1]) check(`${label}: the page is longer than the screen, so the scrolling was real`, start.room > 0 && !start.inView, JSON.stringify(start));

      await evaluate(() => { document.querySelector('main').scrollTop = 0; });
      await inBothThemes(tab, async theme => {
        await screenshot(`15-review-read-${size.join('x')}-${theme}.png`, tab);
        await checkAxe(tab, `${label}, ${theme}`);
      });
      // Open, all entries must still fit and pass.
      await evaluate(() => document.querySelector('main summary').click());
      await waitFor(() => document.querySelector('main details').open, 'Sources to open', 3000);
      check(`${label}: with Sources open nothing reaches past the side`, await evaluate(() => { const main = document.querySelector('main'); return main.scrollWidth <= main.clientWidth && [...main.querySelectorAll('*')].every(el => el.getBoundingClientRect().right <= innerWidth + 0.5); }));
      await evaluate(() => document.querySelector('main summary').scrollIntoView({ block: 'start' }));
      await screenshot(`15-review-sources-${size.join('x')}.png`, tab);
      await checkAxe(tab, `${label}, Sources open`);
    });

    /** The one link to a run on the review, its words and what a tap on it leads to. */
    const toRun = async tab => {
      await open(tab, REVIEW_PATH);
      await readPage(tab);
      const link = await tab.evaluate(() => { const link = document.querySelector('main a[data-run]'); return link && { text: link.textContent.trim(), href: link.getAttribute('href') }; });
      if (!link) throw new Error('the review has no link to a run');
      await tab.evaluate(() => document.querySelector('main a[data-run]').click());
      return { ...link, round: await roundOn(tab) };
    };
    const runLinks = () => inContext(async tab => {
      const fresh = await toRun(tab);
      check('review: "Play a new run" deals the chapter', fresh.text === 'Play a new run' && fresh.href === EXPLORE_PATH && strangers(fresh.round).length === 0 && fresh.round.corner === chapter.shortName, JSON.stringify({ text: fresh.text, href: fresh.href, suspects: fresh.round.suspects }));
      const out = await ruleOutOne(tab, fresh.round);
      const back = await toRun(tab);
      check('review: with a run unfinished the button is "Back to your run", and resumes its round', back.text === 'Back to your run' && dealOf(back.round) === dealOf(fresh.round) && back.round.marked.join() === String(out), JSON.stringify({ text: back.text, marked: back.round.marked, want: out }));

      // The same run, over: only its trail says so.
      const saved = await savedGame(tab);
      await putSave(tab, { ...saved, session: { ...saved.session, trail: { ...saved.session.trail, over: true } } });
      const next = await toRun(tab);
      const now = await savedGame(tab);
      check('review: after a finished run "Play a new run" deals a new one', next.text === 'Play a new run' && now.seed !== saved.seed && now.chapter === CHAPTER && next.round.marked.length === 0 && next.round.roundNo === 1, JSON.stringify({ text: next.text, marked: next.round.marked, seeds: [saved.seed, now.seed] }));

      // A continent's unfinished round isn't this chapter's run.
      await putSave(tab, { ...now, chapter: null });
      const other = await toRun(tab);
      check('review: another mode\'s unfinished round isn\'t "your run"', other.text === 'Play a new run' && strangers(other.round).length === 0, other.text);
    });
    await Promise.all([readOnPhone(PHONES[0], 0), readOnPhone(PHONES[1], 4)]);
    await runLinks();
    lap('review');

    // 6. Times, recorded only: page load to board, and `checkChapter` by itself, which the load time hides.
    await inContext(async tab => {
      const { page, evaluate } = tab;
      const url = `${base}/explore/?chapter=${CHAPTER}&seed=${seed}`;
      await roundAt(tab, url.slice(base.length)); // the first load fills the browser's cache
      report.chapter.load = await loadTimes(tab, 'Chapter', url);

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
            const { problems, sets } = rules.checkChapter(rules.chapterByKey(key), pool, book);
            return { ms: Math.round(performance.now() - t0), problems: problems.length, sets: sets.length };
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
      const all = Object.values(report.chapter.checkChapter).flatMap(({ runs }) => runs);
      check('chapter: the timed check is the real one: no problems, and sets', all.every(run => run.problems === 0 && run.sets > 0), JSON.stringify(all));
    });
    check('chapter: the checks ran to the end', true);
  } catch (error) {
    check('chapter: the checks ran to the end', false, error.message);
  } finally {
    handlers.clear();
    report.chapter.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`chapter block: ${report.chapter.seconds} s`);
  }
}
