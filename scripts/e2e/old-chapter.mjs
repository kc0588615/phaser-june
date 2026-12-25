// A chapter as a run (plan 2026-12-25-cc-chapter-turtles): /explore/?chapter=turtles deals the chapter's animals only and
// always asks its lesson, its round and a continent's are never taken for each other, and a chapter that can't open says so.
// Its review, /review/?chapter=turtles: the *Read* page as a phone, a keyboard and axe see it, and the way back to a run;
// then the quiz, once by touch with wrong answers and once by keyboard with right ones, what it keeps, and what it shows
// before its photos are there. Then a won run and a lost one, from the line on each round's card to the review.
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
/** The quiz, as the plan has it (Target 7), options and reasons with the right one first. `alts`: Q1's, which must not name an animal. */
const QUIZ = [
  {
    ask: 'Which of these is a tortoise, and how can you tell?',
    options: ['African Spurred Tortoise', 'Pig-nosed Turtle', 'Spiny Softshell Turtle'],
    alts: [
      'On grass, seen from the side: a high, sandy brown shell and thick, scaly legs.',
      'Swimming: a smooth, dark shell, a pale underside, and wide, flat paddles for legs.',
      'Seen from above: a smooth, olive shell with dark spots, a long neck, and small, striped feet.',
    ],
    reasons: ['Its back legs are thick, like an elephant\'s.', 'It has a shell.', 'It lays its eggs on land.'],
    why: 'A shell and eggs on land are true of all three. Thick back legs suit life on land. The other two have webbed feet, for swimming.',
  },
  { ask: 'Which of these also lives in fresh water?', options: ['Spiny Hill Turtle', 'Radiated Tortoise', 'African Spurred Tortoise'], why: 'The other two are tortoises, and all tortoises live on land.' },
  { ask: 'All three have flat shells. Which one lives only on land?', options: ['Pancake Tortoise', 'Big-headed Turtle', 'Spiny Softshell Turtle'], why: 'It\'s a tortoise, and all tortoises live on land.' },
];
/** Ends a won run (reloaded on its first card) and a lost one on the chapter's longest name, so the last card is at its fullest. */
const ENDS_SEED = 3;
const DONE_KEY = 'critter-connect:chapters-done:v1';
const REVIEW_KEY = 'cc:review';
const MIN_PHOTO_PX = 200;
/** The width the quiz asks its photos at (QuizQuestion). */
const QUIZ_PHOTO_PX = 500;
const PHONES = [[390, 844], [375, 548]];
const MIN_TARGET_PX = 44;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** What the deal decides: the animals, the one caught, the questions with their gems, and the board. */
const dealOf = round => JSON.stringify([round.suspects, round.mysteryId, round.orders, round.grid]);

/** `loadTimes(tab, label, url)` times page load to board; `bundleSrc(options)` bundles `src/` code to a `data:` address. */
export async function checkChapters({ browser, base, seed, setUpPage, watch, importSrc, bundleSrc, loadTimes, check: checkAs, report, screenshot }) {
  const t0 = Date.now();
  /** Every name starts with "old ", so none reads as the new chapter's. */
  const check = (name, ok, detail) => checkAs(`old ${name}`, ok, detail);
  report.oldChapter = { rounds: [] };
  /** By session: what a CDP event of that tab does. */
  const handlers = new Map();
  browser.on(({ sessionId, method, params }) => handlers.get(sessionId)?.(method, params));

  /** Runs `run(tab, browserContextId)` on a new tab in a context of its own. `watched`: its console errors count. */
  const inContext = async (run, { watched = true } = {}) => {
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    let tab;
    try {
      tab = await openPage(browser, browserContextId);
      if (watched) watch(tab.sessionId);
      await setUpPage(tab.page);
      return await run(tab, browserContextId);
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
  /** A save that fits nothing: the first deal takes its seed, and that game is saved (a `?seed=` one never is). */
  const seedOnly = seed => ({ v: 1, seed, requested: null, session: null, board: null });
  const putSave = ({ evaluate }, save) => evaluate((key, save) => sessionStorage.setItem(key, JSON.stringify(save)), SAVE_KEY, save);
  /** The page's alert, with where its link goes; null when none shows. */
  const alertOn = ({ waitFor }) => waitFor(() => {
    const alert = document.querySelector('main [role="alert"]');
    return alert && { text: alert.textContent.trim(), link: document.querySelector('main a')?.getAttribute('href') ?? null, board: Boolean(document.querySelector('canvas')) };
  }, 'an alert', 20_000).catch(() => null);

  /** One tap of a finger on the control. */
  const tap = async ({ page, evaluate }, selector) => {
    const point = await evaluate(selector => {
      const target = document.querySelector(selector);
      target.scrollIntoView({ block: 'center' });
      const { left, top, width, height } = target.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    }, selector);
    await page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
    await page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };

  /** Runs `run(theme)` in light and in dark, each once its colors have settled. */
  const inBothThemes = async ({ evaluate }, run) => {
    for (const theme of ['light', 'dark']) {
      await evaluate(async theme => {
        document.documentElement.dataset.theme = theme;
        await Promise.allSettled(document.getAnimations().filter(motion => motion instanceof CSSTransition).map(motion => motion.finished));
      }, theme);
      await run(theme);
    }
  };
  const checkAxe = async (tab, label) => {
    const axe = await runAxe(tab, AXE_TAGS);
    check(`${label}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, axe.violations.length ? JSON.stringify(axe.violations) : `${axe.passes} rules passed`);
  };

  /** Seconds from the start to the end of each part, for the report. */
  const lap = part => { (report.oldChapter.laps ??= {})[part] = Math.round((Date.now() - t0) / 1000); };

  try {
    const chapter = (await importSrc('clueGame/oldChapters.ts')).chapterByKey(CHAPTER);
    const { photoAt } = await importSrc('clueGame/speciesInfo.ts');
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
        report.oldChapter.rounds.push({ round: n, mystery: members.get(round.mysteryId) ?? round.mysteryId, suspects: round.suspects.map(id => members.get(id) ?? id), tags });
      }
      check('chapter: the run is over after five rounds', await evaluate(() => window.__cc.clue().trail.over === true));

      const both = await roundAt(tab, `/explore/?${PLACE}&chapter=${CHAPTER}&seed=${seed}`);
      check('chapter: ?chapter= wins over ?place=', dealOf(both) === dealOf(dealt) && both.corner === chapter.shortName, JSON.stringify({ corner: both.corner, suspects: both.suspects }));
      return dealt;
    });
    lap('run');

    // 2. The saved round.
    const savedRounds = () => inContext(async tab => {
      const { evaluate, page } = tab;
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http') && !sessionStorage.getItem('${SAVE_KEY}')) sessionStorage.setItem('${SAVE_KEY}', '${JSON.stringify(seedOnly(seed))}');` });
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
    /** The journal this tab's first page finds, each animal found once. Kept from then on. */
    const startJournal = ({ page }, finds) => {
      const journal = finds.reduce((all, animal) => recordSolve(all, animal, 12, '2026-12-01T08:00:00.000Z', false), {});
      const key = JSON.stringify(JOURNAL_STORAGE_KEY);
      return page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http') && !localStorage.getItem(${key})) localStorage.setItem(${key}, ${JSON.stringify(JSON.stringify(journal))});` });
    };
    // One find from outside the chapter, which its count must leave out.
    const stranger = species.find(animal => !members.has(animal.id));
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
      const finds = found ? [...species.filter(animal => members.has(animal.id)).slice(0, found), stranger] : [];
      await startJournal(tab, finds);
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

    // 6. The quiz.
    const sorted = list => [...list].sort();
    const sameSet = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
    /** All a step shows: `spoken` is its text and every alt and label; `marks` by option or reason; a photo's `width` is the picture's, not its box's. */
    const stepOn = ({ evaluate }) => evaluate(min => {
      const main = document.querySelector('main');
      const words = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
      const box = el => el.getBoundingClientRect();
      const shown = el => { const { top, bottom } = box(el); return top >= 0 && bottom <= innerHeight; };
      const markOf = el => { const mark = el.querySelector('[data-mark]'); return mark && words(mark); };
      const choice = el => ({ text: words(el), mark: markOf(el), off: el.getAttribute('aria-disabled') === 'true' });
      const results = [...main.querySelectorAll('[data-result]')];
      const group = main.querySelector('[data-options]');
      return {
        step: Number(main.querySelector('[data-step]').dataset.step), title: document.title, heading: words(main.querySelector('h1')),
        focus: document.activeElement === main.querySelector('h1') ? 'heading' : results.includes(document.activeElement) ? `result ${results.indexOf(document.activeElement) + 1}` : document.activeElement.tagName,
        scrolled: Math.round(main.scrollTop), groupName: group && words(document.getElementById(group.getAttribute('aria-labelledby'))),
        spoken: [document.title, main.innerText, ...[...main.querySelectorAll('[alt], [aria-label]')].flatMap(el => [el.getAttribute('alt'), el.getAttribute('aria-label')])].filter(Boolean).join(' | '),
        options: [...main.querySelectorAll('[data-option]')].map(el => {
          const img = el.querySelector('img');
          return { ...choice(el), key: el.dataset.option, alt: img?.alt ?? null, blob: Boolean(img?.src.startsWith('blob:') && img.naturalWidth), width: img?.naturalWidth ? Math.round(Math.min(box(img).width, box(img).height * img.naturalWidth / img.naturalHeight)) : 0 };
        }),
        credits: [...main.querySelectorAll('[data-options] a')].map(link => ({ text: words(link), inButton: Boolean(link.closest('button')) })),
        reasons: [...main.querySelectorAll('[data-reason]')].map(el => ({ ...choice(el), key: el.dataset.reason })),
        results: results.map(el => ({ text: words(el), shown: shown(el) })),
        why: words(main.querySelector('[data-why]')) || null, next: words(main.querySelector('[data-next]')) || null, score: words(main.querySelector('[data-score]')) || null,
        progress: words(main.querySelector('[data-progress]')) || null,
        sources: [...main.querySelectorAll('[data-source-entry]')].map(entry => ({ text: entry.textContent, links: [...entry.querySelectorAll('a')].map(link => link.getAttribute('href')) })),
        sideways: main.scrollWidth > main.clientWidth || [...main.querySelectorAll('*')].some(el => el.checkVisibility() && box(el).right > innerWidth + 0.5),
        small: [...main.querySelectorAll('button, summary, a.btn')].filter(el => el.checkVisibility() && (box(el).height < min || box(el).width < min)).map(el => words(el)),
      };
    }, MIN_TARGET_PX);
    const waitForStep = async (tab, step) => {
      await tab.waitFor(step => document.querySelector(`main [data-step="${step}"]`) && !document.querySelector('main [role="status"]'), `step ${step}`, 30_000, step);
      return stepOn(tab);
    };
    const photosIn = tab => tab.waitFor(() => { const all = [...document.querySelectorAll('[data-option] img')]; return all.length === 3 && all.every(img => img.complete && img.naturalWidth); }, 'the photos', 20_000).catch(() => null);
    const savedReview = ({ evaluate }) => evaluate(key => JSON.parse(sessionStorage.getItem(key)), REVIEW_KEY);
    const storedDone = ({ evaluate }) => evaluate(key => JSON.parse(localStorage.getItem(key)), DONE_KEY);
    const keysOf = list => list.map(item => item.key).join();
    /** A choice's selector by its words, once they show; Q1's options by their photo. */
    const optionSelector = (seen, q, i) => `[data-option="${seen.options.find(option => (QUIZ[q].alts && !option.off ? option.alt === QUIZ[q].alts[i] : option.text.startsWith(QUIZ[q].options[i])))?.key}"]`;
    const reasonSelector = (seen, i) => `[data-reason="${seen.reasons.find(reason => reason.text === QUIZ[0].reasons[i])?.key}"]`;
    /** What a question must show once it's answered: `picked` counts from 0, the right one. */
    const checkMarks = (label, choices, texts, picked) => check(`${label}: words and signs mark the right one and the player's`, choices.length === texts.length && choices.every(choice => choice.off && choice.mark === (choice.text.startsWith(texts[0]) ? '✓ Right answer' : choice.text.startsWith(texts[picked]) ? '✗ Your answer' : null)), JSON.stringify(choices.map(({ text, off }) => ({ text, off }))));
    const checkWhy = (label, seen, q) => {
      const uncitedHere = seen.sources.filter(({ text, links }) => !links.some(url => citations[url] && text.includes(citations[url].text)));
      check(`${label}: explains, and lists its 4 to 10 pages with their citations`, seen.why === QUIZ[q].why && seen.sources.length >= 4 && seen.sources.length <= 10 && uncitedHere.length === 0, JSON.stringify({ why: seen.why, sources: seen.sources.length, uncited: uncitedHere.slice(0, 2) }));
    };
    const checkFits = (label, seen) => check(`${label}: nothing past the side, every control at least ${MIN_TARGET_PX} px`, !seen.sideways && seen.small.length === 0, JSON.stringify({ sideways: seen.sideways, small: seen.small }));

    /** One question, answered through `press(tab, selector)` with the given option and reason (0 is right). Q1 stops before its reason: `reason(seen)` goes on. */
    const takeQuestion = async (tab, press, label, q, [option, reason]) => {
      const { evaluate, waitFor } = tab;
      const { ask, options, reasons } = QUIZ[q];
      const fresh = await waitForStep(tab, q + 1);
      check(`${label}: starts at its top, with focus on its heading, and the group is named by the question`, fresh.scrolled === 0 && fresh.focus === 'heading' && fresh.heading === `${chapter.name} · Question ${q + 1} of ${QUIZ.length} ${ask}` && fresh.groupName === ask, JSON.stringify({ scrolled: fresh.scrolled, focus: fresh.focus, heading: fresh.heading, group: fresh.groupName }));
      check(`${label}: three options, each with its credit outside the button, and no answer yet`, fresh.options.length === 3 && fresh.credits.length === 3 && fresh.credits.every(credit => credit.text.startsWith('Photo: ') && !credit.inButton) && fresh.options.every(choice => !choice.mark && !choice.off) && !fresh.why && !fresh.next && fresh.sources.length === 0, JSON.stringify({ options: fresh.options, credits: fresh.credits }));
      await photosIn(tab);
      const seen = await stepOn(tab);
      await press(tab, optionSelector(seen, q, option));
      await waitFor(() => Boolean(document.querySelector('[data-result]')), `${label}'s result`, 5000);
      const answered = await stepOn(tab);
      const said = option === 0 ? `Right: that's the ${options[0]}.` : `That's the ${options[option]}. The right answer is the ${options[0]}.`;
      check(`${label}: the result takes focus, in view, and says the answer`, answered.results[0].text === said && answered.focus === 'result 1' && answered.results[0].shown, JSON.stringify({ results: answered.results, focus: answered.focus }));
      check(`${label}: every option keeps its place and shows its name`, keysOf(answered.options) === keysOf(seen.options) && options.every(name => answered.options.some(choice => choice.text.startsWith(name))), JSON.stringify(answered.options.map(choice => choice.text)));
      checkMarks(label, answered.options, options, option);
      if (!reasons) { checkWhy(label, answered, q); checkFits(label, answered); return { seen, answered }; }
      check(`${label}: asks how you can tell before it explains`, sameSet(answered.reasons.map(choice => choice.text), reasons) && !answered.why && !answered.next, JSON.stringify(answered.reasons));
      // No undo: the same button again, and another one.
      await evaluate(() => document.querySelectorAll('[data-option]').forEach(button => button.click()));
      const again = await stepOn(tab);
      check(`${label}: a second answer changes nothing`, JSON.stringify(again.options) === JSON.stringify(answered.options), JSON.stringify(again.options.map(choice => choice.mark)));
      return { seen, answered, reason: async from => {
        await press(tab, reasonSelector(from, reason));
        await waitFor(() => document.querySelectorAll('[data-result]').length === 2, `${label}'s second result`, 5000);
        const told = await stepOn(tab);
        check(`${label}: the reason's result takes focus, in view`, told.results[1].text === (reason === 0 ? 'Right.' : 'True, but of every animal here.') && told.focus === 'result 2' && told.results[1].shown, JSON.stringify({ results: told.results, focus: told.focus }));
        checkMarks(`${label}: reasons`, told.reasons, reasons, reason);
        checkWhy(label, told, q);
        checkFits(label, told);
        return told;
      } };
    };

    const phoneTab = ({ page }, [width, height]) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    const shotsAndAxe = (tab, name, label) => inBothThemes(tab, async theme => {
      await screenshot(`16-quiz-${name}-${theme}.png`, tab);
      await checkAxe(tab, `${label}, ${theme}`);
    });

    /** One finger, wrong answers, and a reload wherever a player may leave. */
    const quizByTouch = () => inContext(async tab => {
      const { evaluate, page } = tab;
      const label = 'review: quiz by touch';
      await phoneTab(tab, PHONES[0]);
      await page('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await open(tab, REVIEW_PATH);
      const read = await waitForStep(tab, 0);
      const { seed: firstSeed } = await savedReview(tab);
      check(`${label}: *Read* says nothing of "Done" yet`, read.progress === `0 of ${chapter.animals.length} found`, read.progress);
      await reload(tab);
      await waitForStep(tab, 0);
      check(`${label}: a reload at *Read* keeps the attempt`, (await savedReview(tab)).seed === firstSeed);

      await tap(tab, '[data-start]');
      await waitForStep(tab, 1);
      await photosIn(tab);
      const first = await stepOn(tab);
      const names = species.filter(animal => members.has(animal.id)).flatMap(animal => [animal.commonName, animal.scientificName]);
      check(`${label}: question 1 names no animal before the answer, in text, title or description`, names.every(name => !first.spoken.includes(name)), names.filter(name => first.spoken.includes(name)).join());
      check(`${label}: question 1's photos are loaded, at least ${MIN_PHOTO_PX} px wide, each described`, first.options.every(option => option.blob && option.width >= MIN_PHOTO_PX) && sameSet(first.options.map(option => option.alt), QUIZ[0].alts), JSON.stringify(first.options));
      await shotsAndAxe(tab, 'question', `${label}: question 1`);
      await reload(tab);
      const reloaded = await waitForStep(tab, 1);
      check(`${label}: a reload before the answer keeps the question and its order`, keysOf(reloaded.options) === keysOf(first.options) && !reloaded.results.length, keysOf(reloaded.options));

      const one = await takeQuestion(tab, tap, `${label}: question 1`, 0, [1, 1]);
      await reload(tab);
      const half = await waitForStep(tab, 1);
      check(`${label}: a reload before the reason keeps the answer and both orders, with focus on the heading`, half.focus === 'heading' && keysOf(half.options) === keysOf(one.answered.options) && keysOf(half.reasons) === keysOf(one.answered.reasons) && JSON.stringify(half.options.map(option => option.mark)) === JSON.stringify(one.answered.options.map(option => option.mark)), JSON.stringify({ focus: half.focus, options: keysOf(half.options), reasons: keysOf(half.reasons) }));
      await one.reason(half);
      await shotsAndAxe(tab, 'answered', `${label}: question 1 answered`);
      await tap(tab, '[data-next]');
      await takeQuestion(tab, tap, `${label}: question 2`, 1, [2]);
      await tap(tab, '[data-next]');
      check(`${label}: not done before the last answer`, await storedDone(tab) === null);
      await takeQuestion(tab, tap, `${label}: question 3`, 2, [0]);
      check(`${label}: the last answer makes the chapter done, with two of three wrong`, JSON.stringify(await storedDone(tab)) === JSON.stringify([CHAPTER]), JSON.stringify(await storedDone(tab)));
      await tap(tab, '[data-next]');
      const end = await waitForStep(tab, QUIZ.length + 1);
      check(`${label}: the end counts one of three, with focus on its heading`, end.score === 'You found the right animal in 1 of 3 questions.' && end.focus === 'heading' && end.scrolled === 0, JSON.stringify({ score: end.score, focus: end.focus }));
      checkFits(`${label}: the end`, end);
      await shotsAndAxe(tab, 'end', `${label}: the end`);
      await reload(tab);
      check(`${label}: a reload keeps the end`, (await waitForStep(tab, QUIZ.length + 1)).score === end.score);

      await tap(tab, '[data-read-again]');
      const readAgain = await waitForStep(tab, 0);
      const again = await savedReview(tab);
      check(`${label}: "Read it again" opens *Read*, done, for a new attempt`, readAgain.progress === `0 of ${chapter.animals.length} found · ✓ Done` && again.seed !== firstSeed && again.picks.length === 0 && readAgain.focus === 'heading', JSON.stringify({ progress: readAgain.progress, seeds: [firstSeed, again.seed], focus: readAgain.focus }));
      await screenshot('16-quiz-read-done.png', tab);

      // A save that fits opens where it says; one that doesn't starts at *Read*.
      const openWith = async (review, step) => {
        await evaluate((key, review) => sessionStorage.setItem(key, JSON.stringify(review)), REVIEW_KEY, review);
        await reload(tab);
        return (await waitForStep(tab, step).catch(() => stepOn(tab))).step;
      };
      const fits = { ...again, step: 2, picks: [{ option: chapter.quiz[0].wrong[0], reason: chapter.quiz[0].reasons.right.tag }] };
      check(`${label}: a saved step that fits opens`, await openWith(fits, 2) === 2);
      check(`${label}: a saved answer from another question starts at *Read*`, await openWith({ ...fits, picks: [{ ...fits.picks[0], option: chapter.quiz[2].right }] }, 0) === 0);
    });

    /** Keys only, right answers, on the short phone; a second tab saves another chapter meanwhile. */
    const quizByKeyboard = () => inContext(async (tab, browserContextId) => {
      const { evaluate, page } = tab;
      const label = 'review: quiz by keyboard';
      const KEYS = { Tab: ['Tab', 9], Enter: ['Enter', 13, '\r'], ' ': ['Space', 32, ' '] };
      const key = async name => {
        const [code, windowsVirtualKeyCode, text] = KEYS[name];
        await page('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode, ...(text ? { text } : {}) });
        await page('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode });
      };
      let presses = 0;
      /** Tab until the control has focus, in view, then Enter and Space in turn. */
      const press = async (_tab, selector) => {
        for (let i = 0; i < 25; i++) {
          if (await evaluate(selector => document.activeElement === document.querySelector(selector), selector)) {
            const ring = await evaluate(() => { const { top, bottom } = document.activeElement.getBoundingClientRect(); return { shown: bottom > 0 && top < innerHeight, outline: getComputedStyle(document.activeElement).outlineStyle }; });
            check(`${label}: the control in focus is in view with a ring (press ${presses + 1})`, ring.shown && ring.outline !== 'none', JSON.stringify(ring));
            return key(presses++ % 2 ? ' ' : 'Enter');
          }
          await key('Tab');
        }
        throw new Error(`Tab never reached ${selector}`);
      };
      await phoneTab(tab, PHONES[1]);
      await open(tab, REVIEW_PATH);
      await waitForStep(tab, 0);
      await press(tab, '[data-start]');
      const one = await takeQuestion(tab, press, `${label}: question 1`, 0, [0, 0]);
      await one.reason(one.answered);
      await press(tab, '[data-next]');
      await takeQuestion(tab, press, `${label}: question 2`, 1, [0]);
      await press(tab, '[data-next]');

      const other = await openPage(browser, browserContextId);
      watch(other.sessionId);
      await setUpPage(other.page);
      await open(other, REVIEW_PATH);
      const visit = await waitForStep(other, 0);
      check(`${label}: another tab starts at *Read*, not done`, visit.progress === `0 of ${chapter.animals.length} found`, visit.progress);
      await other.evaluate(key => localStorage.setItem(key, JSON.stringify(['frogs'])), DONE_KEY);

      await takeQuestion(tab, press, `${label}: question 3`, 2, [0]);
      check(`${label}: "done" keeps the chapter another tab saved`, sameSet(await storedDone(tab) ?? [], ['frogs', CHAPTER]), JSON.stringify(await storedDone(tab)));
      await press(tab, '[data-next]');
      const end = await waitForStep(tab, QUIZ.length + 1);
      check(`${label}: the end counts three of three`, end.score === 'You found the right animal in 3 of 3 questions.', end.score);
      await open(other, REVIEW_PATH);
      const later = await waitForStep(other, 0);
      check(`${label}: a new visit shows "Done"`, later.progress === `0 of ${chapter.animals.length} found · ✓ Done`, later.progress);
      await press(tab, '[data-run]');
      const round = await roundOn(tab);
      check(`${label}: the end's button deals the chapter`, strangers(round).length === 0 && round.corner === chapter.shortName, JSON.stringify(round.suspects));
    });
    /** Question 1 while its photos are on their way: an answer is for good, so each description has to be there to read. */
    const quizWhileLoading = () => inContext(async tab => {
      const { evaluate, page } = tab;
      const label = 'review: quiz before its photos';
      const photoOf = name => new URL(photoAt(species.find(animal => animal.scientificName === name).photo.url, QUIZ_PHOTO_PX)).href;
      const urls = [chapter.quiz[0].right, ...chapter.quiz[0].wrong].map(photoOf);
      const held = [];
      handlers.set(tab.sessionId, (method, params) => { if (method === 'Fetch.requestPaused') held.push(params.requestId); });
      await page('Fetch.enable', { patterns: urls.map(urlPattern => ({ urlPattern })) });
      await phoneTab(tab, PHONES[0]);
      await open(tab, REVIEW_PATH);
      await waitForStep(tab, 0);
      await evaluate(() => document.querySelector('[data-start]').click());
      const names = species.filter(animal => members.has(animal.id)).flatMap(animal => [animal.commonName, animal.scientificName]);
      for (const size of PHONES) {
        await phoneTab(tab, size);
        await tab.waitFor((width, height) => innerWidth === width && innerHeight === height, `${size.join('x')}`, 5000, ...size);
        const { options, spoken, sideways } = await waitForStep(tab, 1);
        /** Each description, and whether every line of it is inside its own element (not clipped) and the photo's frame. */
        const described = await evaluate(() => [...document.querySelectorAll('[data-option]')].map(option => {
          const text = option.firstElementChild.firstElementChild;
          const range = document.createRange();
          range.selectNodeContents(text);
          const within = box => [...range.getClientRects()].every(line => line.top >= box.top - 0.5 && line.bottom <= box.bottom + 0.5 && line.left >= box.left - 0.5 && line.right <= box.right + 0.5);
          return { text: text.textContent, whole: within(text.getBoundingClientRect()), inFrame: within(option.firstElementChild.getBoundingClientRect()) };
        }));
        check(`${label}: at ${size.join('x')} each description shows whole, in its photo's place`, held.length === 3 && options.every(option => option.alt === null) && sameSet(described.map(({ text }) => text), QUIZ[0].alts) && described.every(({ whole, inFrame }) => whole && inFrame) && !sideways, JSON.stringify({ held: held.length, described, sideways }));
        check(`${label}: at ${size.join('x')} no animal is named`, names.every(name => !spoken.includes(name)), names.filter(name => spoken.includes(name)).join());
        await screenshot(`16-quiz-loading-${size[0]}.png`, tab);
      }
      await Promise.all(held.map(requestId => page('Fetch.continueRequest', { requestId })));
      await photosIn(tab);
      const { options } = await stepOn(tab);
      check(`${label}: each photo takes its description's place once it's there`, options.length === 3 && options.every(option => option.blob && option.text === '') && sameSet(options.map(option => option.alt), QUIZ[0].alts), JSON.stringify(options));
    });
    await Promise.all([quizByTouch(), quizByKeyboard(), quizWhileLoading()]);
    lap('quiz');

    // 7. The line on each round's card, and the run's end on the review.
    /** The round-end card once it stands still: its line, its name and its button, and whether each is whole on screen. */
    const cardOn = async ({ evaluate, waitFor }) => {
      await waitFor(async card => {
        const at = () => document.querySelector(card)?.getBoundingClientRect().top;
        const before = at();
        await new Promise(resolve => setTimeout(resolve, 200));
        return before !== undefined && before === at();
      }, 'the round-end card', 30_000, CARD);
      return evaluate(card => {
        const el = document.querySelector(card);
        const words = node => node?.textContent.replace(/\s+/g, ' ').trim() ?? null;
        const within = (node, box) => { const { top, bottom, left, right } = node.getBoundingClientRect(); return top >= box.top - 0.5 && bottom <= box.bottom + 0.5 && left >= box.left - 0.5 && right <= box.right + 0.5; };
        const screen = { top: 0, left: 0, bottom: innerHeight, right: innerWidth };
        const name = el.querySelector('#end-title > :last-child');
        const lines = [...el.querySelectorAll('[data-chapter-line]')];
        const button = [...el.querySelectorAll('.btn-primary')].at(-1);
        const fade = button.parentElement.firstElementChild.getBoundingClientRect(); // what scrolls under it is dimmed
        return {
          name: words(name), nameShown: within(name, { ...screen, top: el.getBoundingClientRect().top, bottom: fade.top }), focused: document.activeElement.id === 'end-title',
          line: lines.length === 1 ? words(lines[0]) : lines.map(words), lineShown: lines.length === 1 && within(lines[0], screen) && lines[0].getBoundingClientRect().bottom <= button.getBoundingClientRect().top,
          button: words(button), tag: button.tagName, href: button.getAttribute('href'), buttonShown: within(button, screen) && button.getBoundingClientRect().height >= 44,
          text: words(el), said: [...document.querySelectorAll('[aria-live="polite"]')].map(words).filter(text => /of 3 stars|You lost a heart/.test(text)),
        };
      }, CARD);
    };
    /** Names the animal caught, or another, and checks the card against `line(name)`. */
    const endRound = async (tab, label, right, line, over) => {
      const round = await roundOn(tab);
      await tab.evaluate(() => window.__cc.speed(4));
      await tab.evaluate(id => window.__nameIt(id), right ? round.mysteryId : round.suspects.find(id => id !== round.mysteryId));
      const card = await cardOn(tab);
      const want = line(members.get(round.mysteryId));
      check(`${label}: the card says "${want}", once`, card.line === want, JSON.stringify(card.line));
      check(`${label}: the same words are read out with the result`, card.said.length === 1 && card.said[0].endsWith(want), JSON.stringify(card.said));
      check(`${label}: the name is in view and clear of the fade as the card opens, the line and the button are whole`, card.nameShown && card.focused && card.lineShown && card.buttonShown, JSON.stringify({ ...card, text: undefined }));
      if (over) check(`${label}: the run's end leads to the review, and says nothing of trails to come`, card.button === 'Read the review' && card.tag === 'A' && card.href === REVIEW_PATH && !/New trail|Trail \d+ total/.test(card.text), JSON.stringify({ button: card.button, href: card.href }));
      else check(`${label}: mid-run the button is still "Next animal"`, card.button === 'Next animal' && card.tag === 'BUTTON', card.button);
      return { ...card, want };
    };
    const nextAnimal = async (tab, roundNo) => {
      await tap(tab, `${CARD} button.btn-primary`);
      await tab.waitFor(n => window.__cc.clue().roundNo === n && window.__cc.clue().status === 'playing', `round ${roundNo}`, 20_000, roundNo);
    };
    /** Taps the card's link; what the review then shows. */
    const toReview = async tab => {
      await tap(tab, `${CARD} a.btn-primary`);
      await tab.waitFor(() => location.pathname === '/review/' && document.querySelector('main [data-step]') && !document.querySelector('main [role="status"]'), 'the review', 60_000);
      return stepOn(tab);
    };
    const sameLine = async (tab, label, { want }) => {
      const card = await cardOn(tab);
      check(label, card.line === want, JSON.stringify(card.line));
    };
    const shotsOfCard = (tab, name) => inBothThemes(tab, async theme => {
      await screenshot(`17-card-${name}-${theme}.png`, tab);
      await checkAxe(tab, `chapter: the card, ${name}, ${theme}`);
    });

    /** On the short phone: a run won with five right names, then in the same tab one lost with three wrong ones. */
    const runsToReview = () => inContext(async tab => {
      const { evaluate, waitFor } = tab;
      const all = chapter.animals.length;
      const startRun = async () => { await putSave(tab, seedOnly(ENDS_SEED)); await reload(tab); };
      await phoneTab(tab, PHONES[1]);
      await open(tab, REVIEW_PATH);
      await startJournal(tab, [stranger]);
      await putSave(tab, seedOnly(ENDS_SEED));
      await open(tab, EXPLORE_PATH);
      const label = 'chapter: a won run at 375x548';
      let card;
      for (let n = 1; n <= 5; n++) {
        if (n > 1) await nextAnimal(tab, n);
        card = await endRound(tab, `${label}, round ${n}`, true, name => `New in ${chapter.name}: ${name}. ${n} of ${all} found.`, n === 5);
        if (n !== 1) continue;
        await shotsOfCard(tab, 'won-round');
        await reload(tab);
        await sameLine(tab, `${label}: a reload on the card keeps its line`, card);
      }
      await shotsOfCard(tab, 'won-run');
      const read = await toReview(tab);
      check(`${label}: the button opens *Read*, with the run's finds counted and focus on its heading`, read.step === 0 && read.progress === `5 of ${all} found` && read.focus === 'heading', JSON.stringify({ step: read.step, progress: read.progress, focus: read.focus }));

      // Back shows the finished card; from there the review starts again at *Read*, not where it was left.
      await tap(tab, '[data-start]');
      await waitForStep(tab, 1);
      await evaluate(() => history.back());
      await sameLine(tab, `${label}: Back from the review shows the finished card`, card);
      check(`${label}: from that card the review opens at *Read* again`, (await toReview(tab)).step === 0);

      // A second run, from the end of the quiz.
      const picks = chapter.quiz.map(question => ({ option: question.right, ...(question.reasons ? { reason: question.reasons.right.tag } : {}) }));
      const review = { ...await savedReview(tab), step: QUIZ.length + 1, picks };
      await evaluate((key, review) => sessionStorage.setItem(key, JSON.stringify(review)), REVIEW_KEY, review);
      await reload(tab);
      await waitForStep(tab, QUIZ.length + 1);
      await tap(tab, '[data-run]');
      await roundOn(tab);
      await startRun(); // its own seed is new each time
      const lost = 'chapter: a lost run at 375x548';
      for (let n = 1; n <= 3; n++) {
        if (n > 1) await nextAnimal(tab, n);
        card = await endRound(tab, `${lost}, round ${n}`, false, name => `The ${name} got away. Still 5 of ${all} found.`, n === 3);
        if (n === 1) await shotsOfCard(tab, 'lost-round');
      }
      check(`${lost}: it is over with no hearts left`, await evaluate(() => { const { trail } = window.__cc.clue(); return trail.over && trail.hearts === 0; }));
      await shotsOfCard(tab, 'lost-run');
      await reload(tab);
      await sameLine(tab, `${lost}: a reload on the last card keeps its line`, card);
      const again = await toReview(tab);
      check(`${lost}: the button opens *Read*, not the last run's end`, again.step === 0 && again.progress === `5 of ${all} found`, JSON.stringify({ step: again.step, progress: again.progress }));
      await waitFor(() => Boolean(document.querySelector('[data-run]')), 'the way to a run', 5000);
    });

    /** Beside the grid, as a desktop has it: all eleven found before; then a round of no chapter. */
    const foundBefore = () => inContext(async tab => {
      const all = chapter.animals.length;
      await tab.page('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
      await startJournal(tab, [...species.filter(animal => members.has(animal.id)), stranger]);
      await open(tab, `${EXPLORE_PATH}&seed=${seed}`);
      await endRound(tab, 'chapter: an animal found before', true, name => `${name} again. ${all} of ${all} found.`, false);
      await shotsOfCard(tab, 'again-desktop');
      const surprise = await roundAt(tab, `/explore/?seed=${seed}`);
      await tab.evaluate(id => window.__nameIt(id), surprise.mysteryId);
      const card = await cardOn(tab);
      check('chapter: outside a chapter the card and what is read out have no such line', Array.isArray(card.line) && card.line.length === 0 && card.said.length === 1 && / points\.$/.test(card.said[0]), JSON.stringify({ line: card.line, said: card.said }));
    });
    /** Storage that refuses every write (full, or blocked): finds and "Done" last the visit, and no save made elsewhere is lost once it works. */
    const storageRefuses = () => inContext(async (tab, browserContextId) => {
      const { evaluate, page, waitFor } = tab;
      const label = 'chapter: the device can\'t be written';
      const all = chapter.animals.length;
      const stored = () => evaluate((journal, done) => ({ found: Object.keys(JSON.parse(localStorage.getItem(journal) ?? '{}')), done: JSON.parse(localStorage.getItem(done) ?? '[]') }), JOURNAL_STORAGE_KEY, DONE_KEY);
      await phoneTab(tab, PHONES[1]);
      await open(tab, REVIEW_PATH);
      await putSave(tab, seedOnly(ENDS_SEED));
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `{
        const { setItem } = Storage.prototype;
        Storage.prototype.setItem = function (...args) {
          if (this === window.localStorage && !window.__storageWorks) throw new DOMException('e2e', 'QuotaExceededError');
          return setItem.apply(this, args);
        };
      }` });
      await open(tab, EXPLORE_PATH);
      const { mysteryId: firstFind } = await roundOn(tab);
      await endRound(tab, `${label}, round 1`, true, name => `New in ${chapter.name}: ${name}. 1 of ${all} found.`, false);
      for (let n = 2; n <= 4; n++) {
        await nextAnimal(tab, n);
        await endRound(tab, `${label}, round ${n}`, false, name => `The ${name} got away. Still 1 of ${all} found.`, n === 4);
      }
      const read = await toReview(tab);
      check(`${label}: the review still counts the run's find`, read.progress === `1 of ${all} found`, read.progress);

      /** From *Read* to the quiz's end, the first choice each time. */
      const takeQuiz = async () => {
        await tap(tab, '[data-start]');
        for (let step = 1; step <= QUIZ.length; step++) {
          await waitForStep(tab, step);
          await tap(tab, '[data-option]');
          await waitFor(() => Boolean(document.querySelector('[data-result]')), 'the result', 5000);
          if (QUIZ[step - 1].reasons) await tap(tab, '[data-reason]');
          await waitFor(() => Boolean(document.querySelector('[data-next]')), 'the way on', 5000);
          await tap(tab, '[data-next]');
        }
        await waitForStep(tab, QUIZ.length + 1);
      };
      /** From the game back to the review's end, without a page load, then to *Read*. */
      const backToRead = async () => {
        await evaluate(() => history.back());
        await waitForStep(tab, QUIZ.length + 1);
        await tap(tab, '[data-read-again]');
        return (await waitForStep(tab, 0)).progress;
      };
      await takeQuiz();
      const kept = await stored();
      check(`${label}: storage did refuse both`, kept.found.length === 0 && kept.done.length === 0, JSON.stringify(kept));
      await tap(tab, '[data-run]');
      await roundOn(tab);
      const back = await backToRead();
      check(`${label}: after a new run's start the review still says "Done" and counts the find`, back === `1 of ${all} found · ✓ Done`, back);

      // Another tab, whose storage works, saves a find and a chapter; then this tab's works too.
      const other = await openPage(browser, browserContextId);
      watch(other.sessionId);
      await setUpPage(other.page);
      await open(other, REVIEW_PATH);
      const elsewhere = recordSolve({}, stranger, 12, '2026-12-01T08:00:00.000Z', false);
      await other.evaluate((journal, finds, done) => { localStorage.setItem(journal, JSON.stringify(finds)); localStorage.setItem(done, JSON.stringify(['frogs'])); }, JOURNAL_STORAGE_KEY, elsewhere, DONE_KEY);
      // Closed, and this tab in front again: a tab behind another one never answers a touch.
      await browser.send('Target.closeTarget', { targetId: other.targetId });
      await page('Page.bringToFront');
      await evaluate(() => { window.__storageWorks = true; });
      await takeQuiz();
      await tap(tab, '[data-run]');
      const { mysteryId: nextFind } = await roundOn(tab);
      await evaluate(id => window.__nameIt(id), nextFind);
      await cardOn(tab);
      const saved = await stored();
      const nameOf = id => species.find(animal => animal.id === id).scientificName;
      check(`${label}: once it can, this visit's finds and chapter are saved beside another tab's`, sameSet(saved.found, [...new Set([stranger.scientificName, nameOf(firstFind), nameOf(nextFind)])]) && sameSet(saved.done, ['frogs', CHAPTER]), JSON.stringify(saved));
      // What storage has taken isn't held any longer: a player who deletes it has deleted it.
      await evaluate(() => localStorage.clear());
      const cleared = await backToRead();
      check(`${label}: data deleted after that doesn't come back`, cleared === `0 of ${all} found`, cleared);
    });
    await Promise.all([runsToReview(), foundBefore(), storageRefuses()]);
    lap('runs to the review');

    // 8. Times, recorded only: page load to board, and `checkChapter` by itself, which the load time hides.
    await inContext(async tab => {
      const { page, evaluate } = tab;
      const url = `${base}/explore/?chapter=${CHAPTER}&seed=${seed}`;
      await roundAt(tab, url.slice(base.length)); // the first load fills the browser's cache
      report.oldChapter.load = await loadTimes(tab, 'Chapter', url);

      const address = await bundleSrc({ stdin: { resolveDir: process.cwd(), contents: `
        export { chapterByKey } from '@/clueGame/oldChapters';
        export { checkChapter } from '@/clueGame/oldChapterRules';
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
      report.oldChapter.checkChapter = {};
      for (const rate of [1, 4]) {
        const runs = [];
        for (let i = 0; i < 3; i++) runs.push(await checkOnce(rate));
        const median = runs.map(run => run.ms).sort((a, b) => a - b)[1];
        report.oldChapter.checkChapter[`x${rate}`] = { runs, median };
        console.log(`checkChapter: median ${median} ms (runs ${runs.map(run => run.ms).join(', ')}; cpu x${rate})`);
      }
      const all = Object.values(report.oldChapter.checkChapter).flatMap(({ runs }) => runs);
      check('chapter: the timed check is the real one: no problems, and sets', all.every(run => run.problems === 0 && run.sets > 0), JSON.stringify(all));
    });
    check('chapter: the checks ran to the end', true);
  } catch (error) {
    check('chapter: the checks ran to the end', false, error.message);
  } finally {
    handlers.clear();
    report.oldChapter.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`old chapter block: ${report.oldChapter.seconds} s`);
  }
}
