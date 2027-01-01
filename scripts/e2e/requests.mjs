// What a player has found never shows in a request (plan 2026-12-25-cc-chapter-turtles, Target 6). One path, the same
// steps each time, in a fresh browser context with nothing, one turtle and every animal in the journal: the globe with a
// continent picked, then the animal groups and two of them, a seeded round, the journal opened, scrolled to its end, closed and opened again.
// Then the turtle chapter (plan 2026-12-25-cc-turtle-badge, What the servers see). Opening a board is the player's own
// tap, so it may show which round's board is open; won or lost, the animal, score, badge, met turtles and journal may not.
// The continent game keeps to the same: all an end card, a field guide or the panel can need is asked for as the board is dealt.
// Our server's requests are read from CDP, workers' too. Wikimedia's go to a stub here, which logs what it receives:
// CDP's own order can't prove the order a server sees, and Wikimedia is spared 3 x 115 photos.
import http from 'node:http';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD, CHAPTER, EXPLORE_PATH, MATCH_KEY, MET_KEY, REVIEW_PATH, RUN_KEY, badgeKey } from './chapterKeys.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { JOURNAL, closeJournal, openJournal as openTheJournal } from './journalSheet.mjs';

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
/** The width of a photo in the journal, and on a board's pin. */
const PORTRAIT_PX = 250, PIN_PX = 120;
/** The fonts only a card draws in: also asked for with the board. The second holds cited authors such as Pašukonis. */
const CARD_FONTS = ['nunito-latin-800-normal', 'nunito-latin-ext-400-normal'].map(name => `GET /fonts/nunito/${name}.woff2`);
/** Chrome's connections per host: how far a photo may arrive from its place in the order asked. */
const MAX_OUT_OF_PLACE = 6;
/** Places in the order whose photos answer 429, besides the single find's: one early, one late. */
const FAILING_PLACES = [2, 90];
/** A step is over when nothing is on its way and nothing new was asked for this long. */
const QUIET_MS = 1000;
/** A request still on its way when nothing has started or ended for this long never ends: the step goes on without it, and the run fails. */
const UNENDED_MS = 30_000;
/** A step whose requests keep coming for this long is given up. */
const STEP_MS = 60_000;
const POOL_REQUEST = 'GET /api/clue-game/pool/';
/** The range maps and the land under them: every page that gets a board asks for both, once. */
const MAP_REQUESTS = ['GET /api/clue-game/ranges/', 'GET /assets/clue-match/world-land.svg'];
/** The dev server's own hot-reload traffic. */
const HOT_RELOAD = /\/_next\/(webpack-hmr|static\/(webpack|chunks)\/[^?]*hot-update)|\/__nextjs/;
/** Lanes that stop together: the first that fails aborts `signal`, so the others can end before what they share is closed. */
function lanesThatStop() {
  const stop = new AbortController();
  /** Waits until all have ended, then throws the first failure, if any. */
  const allOrStop = async running => {
    await Promise.allSettled(running.map(one => one.catch(error => stop.abort(error))));
    stop.signal.throwIfAborted();
  };
  /** Runs the tasks in order, `lanes` at a time: most of a case is waiting until nothing more is asked. Their results, in order. */
  const inLanes = async (lanes, tasks) => {
    const results = [];
    let next = 0;
    const lane = async () => {
      while (next < tasks.length && !stop.signal.aborted) {
        const at = next++;
        results[at] = await tasks[at]();
      }
    };
    await allOrStop(Array.from({ length: lanes }, lane));
    return results;
  };
  return { signal: stop.signal, allOrStop, inLanes };
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** Stands in for Wikimedia over HTTP/1.1. `forTab(failing)`: a tab's own part of it, where `received` is every address asked for, in arrival order, and `failing` ones answer 429. */
async function startStub() {
  const tabs = [];
  const server = http.createServer((request, response) => {
    const [, tab, address] = request.url.match(/^\/(\d+)\/(.*)$/); // "/0/thumb.wikimedia.org/..." back to its address
    const url = `https://${address}`;
    const { received, failing } = tabs[tab];
    received.push(url);
    // A little time per answer, so the connections fill up as they do on a real network.
    setTimeout(() => {
      const fails = failing.has(url);
      response.writeHead(fails ? 429 : 200, { 'content-type': 'image/png', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
      response.end(fails ? undefined : PIXEL);
    }, 20);
  });
  // Node closes a connection after 6 idle seconds. When the journal opens just then, Chrome sends those photos again, last.
  server.keepAliveTimeout = 10 * 60_000;
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const { port } = server.address();
  return {
    forTab: failing => {
      const received = [];
      const tab = tabs.push({ received, failing }) - 1;
      return { received, addressFor: url => { const { host, pathname, search } = new URL(url); return `http://127.0.0.1:${port}/${tab}/${host}${pathname}${search}`; } };
    },
    close: () => { server.close(); server.closeAllConnections(); },
  };
}

/** What `list` has more of than `base`, and less of, counting repeats: [] and [] when they hold the same. */
function difference(base, list) {
  const left = [...base];
  const more = list.filter(item => { const at = left.indexOf(item); if (at >= 0) left.splice(at, 1); return at < 0; });
  return { more, less: left };
}

const isSame = ({ more, less }) => more.length === 0 && less.length === 0;
const brief = ({ more, less }) => JSON.stringify({ more: more.length, less: less.length, first: [...more, ...less].slice(0, 4).map(line => line.slice(0, 120)) });

/** Why `arrived` isn't every one of `photos` once, each near its place; null when it is. */
function orderProblem(photos, arrived) {
  const { more, less } = difference(photos, arrived);
  if (more.length || less.length) return `${arrived.length} arrived: ${less.length} missing, ${more.length} repeated or not a portrait (${more.slice(0, 2).join(' ')})`;
  const furthest = arrived.map((url, at) => ({ place: photos.indexOf(url), at })).sort((a, b) => Math.abs(b.place - b.at) - Math.abs(a.place - a.at))[0];
  return Math.abs(furthest.place - furthest.at) > MAX_OUT_OF_PLACE ? `photo ${furthest.place + 1} arrived ${furthest.at + 1}` : null;
}

/** `screenshot(name, tab)`; `watch(sessionId)` adds a tab to the run's console checks; `importSrc` loads a `src/` module. */
export async function checkRequests({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  const cases = [], unended = [];
  report.requests = { cases, unended };
  const { signal, allOrStop, inLanes } = lanesThatStop();
  let stub = null;
  /** By session, a tab's and its workers' alike: `ours`, what it asked our server (or any host but Wikimedia), by request id, `pending`, all requests on their way by id, each with its address and the page load it belongs to, `changedAt`, when one last started or ended, and `stub`, its part of the stub. */
  const asked = new Map();
  browser.on(({ sessionId, method, params }) => {
    const tab = asked.get(sessionId);
    if (!tab) return;
    if (method === 'Network.requestWillBeSent') {
      const { url, method: verb, postData } = params.request;
      const { protocol, hostname } = new URL(url);
      if (!protocol.startsWith('http') || HOT_RELOAD.test(url)) return;
      tab.pending.set(params.requestId, { url, loaderId: params.loaderId });
      tab.changedAt = Date.now();
      if (!hostname.endsWith('.wikimedia.org')) tab.ours.push({ id: params.requestId, line: [verb, url.replace(base, ''), postData].filter(Boolean).join(' ') });
    } else if (method === 'Network.requestServedFromCache') {
      // Never sent. Chrome reports every font of a stylesheet it still has in memory, also ones the page doesn't draw.
      const at = tab.ours.findLastIndex(({ id }) => id === params.requestId);
      if (at >= 0) tab.ours.splice(at, 1);
    } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
      if (tab.pending.delete(params.requestId)) tab.changedAt = Date.now();
    } else if (method === 'Page.frameNavigated' && !params.frame.parentId) {
      // The page before is gone. What it still asked for while it went is never told to end.
      for (const [id, { loaderId }] of tab.pending) if (loaderId !== params.frame.loaderId) tab.pending.delete(id);
    } else if (method === 'Fetch.requestPaused') {
      // Fails only when the tab has closed meanwhile.
      browser.send('Fetch.continueRequest', { requestId: params.requestId, url: tab.stub.addressFor(params.request.url) }, sessionId).catch(() => {});
    } else if (method === 'Target.attachedToTarget') {
      asked.set(params.sessionId, tab);
      // A worker waits for this, so none of its requests are missed.
      browser.send('Network.enable', {}, params.sessionId)
        .then(() => browser.send('Runtime.runIfWaitingForDebugger', {}, params.sessionId))
        .catch(() => {});
    }
  });

  try {
    const [{ photoAt, cardPhotoUrls }, { JOURNAL_STORAGE_KEY, NO_RECORDS, RECORDS_STORAGE_KEY, recordSolve, updateRecords }] = await Promise.all(['clueGame/speciesInfo.ts', 'clueGame/journal.ts'].map(importSrc));
    const [{ species }, { places }] = await Promise.all(['/api/clue-game/pool/', '/api/places/'].map(async route => (await fetch(`${base}${route}`)).json()));
    const portraitOf = animal => new URL(photoAt(animal.photo.url, PORTRAIT_PX)).href;
    const photos = species.filter(animal => animal.photo).map(portraitOf);
    const [place] = places.filter(candidate => candidate.kind === 'continent').sort((a, b) => b.speciesIds.length - a.speciesIds.length || a.key.localeCompare(b.key));
    // From another continent, so the round doesn't ask for its photo itself; the last one, so far from the front of the order.
    const turtle = species.findLast(animal => animal.taxonOrder?.toUpperCase() === 'TESTUDINES' && animal.photo && !place.speciesIds.includes(animal.id));
    if (!turtle) throw new Error(`every turtle with a photo lives in ${place.name}`);
    const failingPortraits = [portraitOf(turtle), ...FAILING_PLACES.map(at => photos[at])];
    const failing = new Set(failingPortraits);
    Object.assign(report.requests, { place: place.key, turtle: turtle.commonName, photos: photos.length, failing: [...failing] });
    stub = await startStub();

    /** Runs `run` on a tab in a context of its own, where the app finds `device` and `session` stored on every load. The tab also has
     *  `go(path)`, `reload(on)`, `settled(what)`, `openJournal()`, and `askedSince(mark)`: what it asked of both servers since `mark()`.
     *  A lane that fails elsewhere closes the context, so whatever `run` waits for fails too. */
    const inContext = async ({ device = {}, session = {}, failing = new Set() }, run) => {
      signal.throwIfAborted();
      const { browserContextId } = await browser.send('Target.createBrowserContext');
      let disposed = null;
      const dispose = () => (disposed ??= browser.send('Target.disposeBrowserContext', { browserContextId }));
      const onStop = () => { dispose().catch(() => {}); };
      signal.addEventListener('abort', onStop);
      try {
        signal.throwIfAborted(); // aborted while the context was made: the listener came too late
        const tab = await openPage(browser, browserContextId);
        const { page, evaluate, waitFor, sessionId } = tab;
        const ours = [], pending = new Map(), mine = stub.forTab(failing);
        const traffic = { ours, pending, changedAt: Date.now(), stub: mine };
        asked.set(sessionId, traffic);
        watch(sessionId);
        await setUpPage(page);
        await page('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
        await page('Fetch.enable', { patterns: [{ urlPattern: 'https://*.wikimedia.org/*' }] });
        await page('Page.addScriptToEvaluateOnNewDocument', { source: `for (const [storage, items] of [['localStorage', ${JSON.stringify(device)}], ['sessionStorage', ${JSON.stringify(session)}]]) for (const [key, value] of Object.entries(items)) window[storage].setItem(key, JSON.stringify(value));` });

        const go = path => {
          pending.clear(); // the page before goes, and any request of it with it
          return page('Page.navigate', { url: `${base}${path}` });
        };
        /** The mark on the window keeps the wait from matching the page before; the board on it is the same one. */
        const reload = async on => {
          await evaluate(() => { window.__ccOldPage = true; });
          pending.clear(); // as in `go`
          await page('Page.reload');
          await waitFor(() => !window.__ccOldPage, 'the reload');
          await waitFor(on.until, on.what, 60_000, ...on.args);
        };
        const mark = () => ({ ours: ours.length, wikimedia: mine.received.length });
        const askedSince = from => ({ ours: ours.slice(from.ours).map(({ line }) => line), wikimedia: mine.received.slice(from.wikimedia) });
        const onTheirWay = () => [...pending.values()].map(({ url }) => url);
        /** Names what is still on its way as never ended, and waits for it no more. */
        const giveUpOnPending = step => {
          unended.push(...onTheirWay().map(url => ({ step, url })));
          pending.clear();
        };
        const settled = async what => {
          const count = () => ours.length + mine.received.length;
          let last = count(), since = Date.now();
          for (const end = Date.now() + STEP_MS;; await sleep(100)) {
            signal.throwIfAborted();
            if (count() !== last) { last = count(); since = Date.now(); }
            const quietFor = Date.now() - Math.max(since, traffic.changedAt);
            if (pending.size === 0 && quietFor >= QUIET_MS) return;
            if (quietFor >= UNENDED_MS) {
              giveUpOnPending(what);
              return;
            }
            if (Date.now() > end) throw new Error(`requests never stopped after ${what} (on their way: ${onTheirWay().join(' ') || 'none'})`);
          }
        };
        const openJournal = async () => {
          await openTheJournal(tab);
          await settled('the journal opened');
        };
        try {
          return await run({ ...tab, go, reload, mark, askedSince, settled, openJournal });
        } catch (error) {
          // A wait that timed out may have waited for one of these. A lane stopped by another's failure proves nothing.
          if (!signal.aborted) giveUpOnPending(error.message);
          throw error;
        }
      } finally {
        signal.removeEventListener('abort', onStop);
        await dispose();
      }
    };
    /** What the device holds of a player who has found these. */
    const finds = found => (found.length ? {
      [JOURNAL_STORAGE_KEY]: found.reduce((all, animal) => recordSolve(all, animal, 12, '2026-12-01T08:00:00.000Z', true), {}),
      [RECORDS_STORAGE_KEY]: updateRecords(NO_RECORDS, { score: 900, streak: 3 }),
    } : {});

    /** The path once with these animals in the journal: what was asked, and what the journal showed. */
    const visit = found => inContext({ device: finds(found), failing }, async tab => {
      const { evaluate, waitFor, go, mark, askedSince, settled, openJournal } = tab;
      const start = mark();
      await go('/');
      await waitFor(() => Boolean(window.__globe?.isStyleLoaded()) && document.querySelectorAll('ul button').length > 0, 'the globe', 60_000);
      await settled('the globe loaded');
      await evaluate(name => [...document.querySelectorAll('ul button')].find(button => button.querySelector('span')?.textContent === name).click(), place.name);
      // The card's name has a font of its own, asked for when it is first drawn. On a busy machine that can be long after the
      // card is in the page, and `settled` would be over before it.
      await waitFor(name => {
        const title = [...document.querySelectorAll('h2')].find(heading => heading.textContent === name);
        return Boolean(title) && document.fonts.check(getComputedStyle(title).font, name);
      }, 'the continent\'s card in its own font', 60_000, place.name);
      await settled('a continent was picked');
      // The groups: a tab, a pick and the way back are between the player and the page.
      const atGroups = mark();
      const tap = async (selector, text, what) => {
        await evaluate((selector, text) => [...document.querySelectorAll(selector)].find(button => (button.querySelector('span')?.textContent ?? button.textContent) === text || button.ariaLabel === text).click(), selector, text);
        await settled(what);
      };
      await tap('main button', 'Back to all places', 'the continent\'s card was closed');
      await tap('[role=tab]', 'Animal groups', 'the groups were opened');
      await tap('main li button', 'Birds', 'Birds was picked');
      await tap('main button', 'Back to all groups', 'the card of Birds was closed');
      await tap('main li button', 'Turtles', 'Turtles was picked');
      const onCard = await evaluate(() => document.querySelector('[data-choice] h2')?.textContent ?? null);
      if (onCard !== 'Turtles') throw new Error(`the card of Turtles isn't open: ${onCard}`);
      const fromGroups = askedSince(atGroups);

      await go(`${placePath(place)}&seed=${seed}`);
      await waitFor(() => window.__cc?.clue?.() && window.__cc.state().ready, 'the round', 60_000);
      await settled('the round was dealt');
      const { suspects } = await evaluate(() => window.__cc.clue());

      const atJournal = mark();
      await openJournal();
      await evaluate(async selector => {
        for (const group of document.querySelectorAll(`${selector} details[data-group]`)) group.open = true;
        const list = document.querySelector(`${selector} [data-journal-scroller]`);
        // By screenfuls, as a player scrolls: a photo that waits to be seen is asked for on the way.
        for (let last = -1; list.scrollTop !== last;) {
          last = list.scrollTop;
          list.scrollBy(0, list.clientHeight * 0.8);
          await new Promise(resolve => setTimeout(resolve, 80));
        }
      }, JOURNAL);
      await settled('the journal was scrolled');
      const portraits = await evaluate(selector => [...document.querySelectorAll(`${selector} [data-tile] > span[aria-hidden="true"]:first-child`)]
        .map(portrait => ({ src: portrait.querySelector('img')?.src ?? null, badge: portrait.textContent })), JOURNAL);
      await screenshot(`13-requests-journal-${found.length}.png`, tab);
      // The first and the last find's page, notes open: with none found there is none to open, and the requests must be the same.
      // The first can be an animal of the board, whose page keeps its notes back while the round runs; the last never is.
      for (const at of found.length ? [0, -1] : []) {
        await evaluate((selector, at) => [...document.querySelectorAll(`${selector} [data-tile]`)].at(at).click(), JOURNAL, at);
        await waitFor((selector, mayKeepBack) => {
          const animalPage = document.querySelector(`${selector} [data-animal-page]`), button = animalPage?.querySelector('[data-show-notes]');
          button?.click();
          return Boolean(button || (mayKeepBack && animalPage?.querySelector('[data-kept-back]')));
        }, 'an animal\'s page', 5000, JOURNAL, at === 0);
        await settled('an animal\'s page was opened');
        await evaluate(selector => document.querySelector(`${selector} button[aria-label^="Back"]`).click(), JOURNAL);
      }
      await closeJournal(tab);
      await openJournal();
      const { ours, wikimedia } = askedSince(start), fromJournal = askedSince(atJournal);
      return { ours: ours.sort(), wikimedia: wikimedia.sort(), fromGroups: [...fromGroups.ours, ...fromGroups.wikimedia], fromJournal: fromJournal.wikimedia, oursFromJournal: fromJournal.ours, suspects, portraits };
    });

    const journalCases = async () => {
      let none = null;
      for (const found of [[], [turtle], species]) {
        const label = `requests: ${found.length} found`;
        const seen = await visit(found);
        none ??= seen;
        const ours = difference(none.ours, seen.ours), wikimedia = difference(none.wikimedia, seen.wikimedia);
        cases.push({ found: found.length, suspects: seen.suspects, ours: seen.ours, wikimedia: seen.wikimedia.length, differs: { ours, wikimedia }, fromJournal: seen.fromJournal.map(url => photos.indexOf(url)), portraits: seen.portraits });
        if (seen.suspects.includes(turtle.id) || seen.suspects.join() !== none.suspects.join()) throw new Error(`the round changed or has the find in it: ${seen.suspects}`);
        if (seen !== none) {
          check(`${label}: our server gets the same requests as with none found`, isSame(ours), brief(ours));
          check(`${label}: Wikimedia gets the same requests as with none found`, isSame(wikimedia), brief(wikimedia));
        }
        check(`${label}: the globe's groups, and a pick there, ask for nothing`, seen.fromGroups.length === 0, seen.fromGroups.join(' '));
        // A photo kept as a whole file has one address at every width: one of the board's own is there already.
        const onBoard = cardPhotoUrls(species.filter(animal => seen.suspects.includes(animal.id))).map(url => new URL(url).href);
        const wanted = photos.filter(url => !onBoard.includes(url));
        const problem = orderProblem(wanted, seen.fromJournal);
        check(`${label}: the journal asks for all ${wanted.length} photos the board hasn't, each once, in pool order`, problem === null, problem ?? '');
        check(`${label}: the journal asks our server for nothing`, seen.oursFromJournal.length === 0, seen.oursFromJournal.join(' '));
        check(`${label}: the journal shows one portrait per find`, seen.portraits.length === found.length, `${seen.portraits.length}`);
        if (found.length) {
          const shown = seen.portraits.flatMap(portrait => portrait.src ?? []);
          const loaded = found.filter(animal => animal.photo && !failing.has(portraitOf(animal))).length;
          if (loaded) check(`${label}: every portrait's photo is a blob: address`, shown.length === loaded && shown.every(src => src.startsWith('blob:')), JSON.stringify({ shown: shown.length, want: loaded, first: shown[0] }));
          const badges = seen.portraits.filter(portrait => !portrait.src && portrait.badge.trim()).length;
          const failedOnes = failingPortraits.map(url => seen.fromJournal.filter(other => other === url).length);
          check(`${label}: a photo that answers 429 is asked for once, and its find shows a badge`, failedOnes.every(times => times === 1) && badges === found.length - loaded, JSON.stringify({ asked: failedOnes, badges, want: found.length - loaded }));
        }
      }
    };
    // The two share nothing, so they run side by side: three tabs at once, with the chapter's two lanes.
    await allOrStop([journalCases(), checkChapterRequests({ inContext, inLanes, finds, species, seed, importSrc, check, report })]);
    await checkReleases({ inContext, inLanes, place, seed, check, report });
    await checkContinentEnds({ inContext, inLanes, finds, species, place, seed, check, report });
    check('requests: the checks ran to the end', true);
  } catch (error) {
    check('requests: the checks ran to the end', false, error.message);
  } finally {
    // What was compared while a request was on its way can't be trusted, so the run must not pass.
    check('requests: every request ended', unended.length === 0, unended.map(({ step, url }) => `after ${step}: ${url}`).join(' '));
    stub?.close();
    asked.clear();
    report.requests.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`requests block: ${report.requests.seconds} s`);
  }
}

/** Waits until `text` stands in an element that matches. */
const shows = (selector, text = '') => ({ until: (selector, text) => [...document.querySelectorAll(selector)].some(el => el.textContent.includes(text)), args: [selector, text], what: `${selector} ${text}`.trim() });
/** Waits for a board of this mystery with `pins` animals on it: still playing, or ended as told with its card up. */
const board = (mysteryId, outcome = null, pins = 5) => ({
  until: (mysteryId, outcome, pins, card) => {
    const clue = window.__cc?.clue?.();
    return clue?.mysteryId === mysteryId && window.__cc.state().ready && window.__cc.state().pins.length === pins && (clue.end?.outcome ?? null) === outcome && Boolean(document.querySelector(card)) === Boolean(outcome);
  }, args: [mysteryId, outcome, pins, CARD], what: outcome ? `the card of a ${outcome} round` : 'the board',
});

/** A run of the chapter as a tab keeps it, at this step. */
const savedRun = (seed, at) => ({ [RUN_KEY]: { v: 1, chapter: CHAPTER, seed, at } });

/** What a player can open on a review: the clue grid's other view, one of its columns (a region's, whose sheet has countries as well as pages), and the credits. The functions run in the page. */
const otherClues = shows('[data-view="more"][aria-pressed="true"]'), aColumn = shows('[data-clue-sheet] [data-source-entry]');
const showOtherClues = () => { for (const button of document.querySelectorAll('[data-view="more"]')) button.click(); };
const openAColumn = () => document.querySelector('[data-clue-grid] th[data-tag^="region:"] button').click();
const closeColumn = async ({ evaluate, waitFor }) => {
  await evaluate(() => document.querySelector('[role="dialog"] button[aria-label="Close"]').click());
  await waitFor(() => !document.querySelector('[role="dialog"]'), 'the column\'s sheet to close', 5000);
};
const openCredits = () => document.querySelector('[data-credits] summary').click();
const theCredits = { until: () => document.querySelector('[data-credits] [data-source-entry]')?.checkVisibility(), args: [], what: 'the credits' };

/** `step(name, act, on)` for a tab: does `act`, waits for `on`, and puts what that asked for in `steps`. */
const stepper = ({ waitFor, settled, mark, askedSince }, steps) => async (name, act, on) => {
  const from = mark();
  await act();
  await waitFor(on.until, on.what, 60_000, ...on.args);
  await settled(name);
  const { ours, wikimedia } = askedSince(from);
  // A pool the browser has kept for over a minute is asked for twice in one load (stale-while-revalidate): that tells its age only.
  steps[name] = { ours: ours.filter((line, at) => line !== POOL_REQUEST || ours.indexOf(line) === at), wikimedia };
};

/** Any board of five, before a move or an end. */
const freshBoard = { until: () => Boolean(window.__cc?.clue?.()) && window.__cc.state().ready && window.__cc.state().pins.length === 5, args: [], what: 'a board of five' };
const placePath = place => `/explore/?place=${encodeURIComponent(place.key)}`;
const PLACE_KEY = 'cc:explore:game';

/** Has the game at `path` ready to be dealt from this seed and saved: the next load deals it. A continent's own deal is random, and
 *  one from ?seed= is never saved: another place drops the saved round but keeps its seed. Auto rule-out is off, so an
 *  animal leaves only when told to. */
async function seedSave({ evaluate, waitFor, go, settled }, { path, saveKey, seed }) {
  await go(path);
  await waitFor(freshBoard.until, freshBoard.what, 60_000);
  await waitFor(key => Boolean(sessionStorage.getItem(key)), 'the first save', 5000, saveKey);
  await settled('a random deal'); // or what it still asks for would count as the next load's
  await evaluate((key, seed) => {
    localStorage.setItem('critter-connect:auto-rule-out:v1', 'off');
    sessionStorage.setItem(key, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(key)), seed, requested: null }));
  }, saveKey, seed);
}

/** In the page: opens this animal's field guide, then every other one from it. */
const openGuides = async id => {
  await window.__holdPill(id);
  for (const number of document.querySelectorAll('[role=dialog] [data-guide-number]')) {
    number.click();
    await new Promise(resolve => setTimeout(resolve, 400));
  }
};
const lastGuide = shows('[role=dialog] [data-guide-number="5"][aria-current]');

/** On the board just dealt: a move that brings a witness note, a tap on each question, and a tap on the note, each a step.
 *  Whatever the panel then draws, a request for it would tell what came up. */
async function readPanel({ evaluate, reload }, step, check, label) {
  const shown = kind => ({ until: kind => document.querySelector('[data-round-panel]').dataset.roundPanel === kind, args: [kind], what: `a ${kind} in the panel` });
  const { orders, suspects } = await evaluate(() => window.__cc.clue());
  const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: [orders[0].gem], witness: true }] });
  // Written as the page goes, or the game's own last save would replace it.
  await evaluate((key, board) => window.addEventListener('pagehide', () => sessionStorage.setItem(key, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(key)), board }))), PLACE_KEY, board);
  await step('the planned board', () => reload(freshBoard), freshBoard);
  await step('a move that brings a note', () => evaluate(async swap => {
    // The witness gem on its way to the notes button: drawn from a picture the page already has, or left out.
    window.__noteFlights = [];
    new MutationObserver(changes => {
      for (const gem of changes.flatMap(({ addedNodes }) => [...addedNodes])) if (gem.matches?.('.ev-fly') && gem.querySelector('img').src.startsWith('blob:')) void gem.querySelector('img').decode().then(() => window.__noteFlights.push('drawn'), () => window.__noteFlights.push('broken'));
    }).observe(document.body, { childList: true });
    for (let tries = 0; tries < 3; tries++) { // a swipe within one long frame is no swipe
      const { counted, blocked, timedOut } = await window.__cc.drag(swap, { input: 'touch', timeoutMs: 30_000 });
      if (counted || blocked || timedOut) return;
    }
  }, swap), shown('note'));
  const flights = await evaluate(() => window.__noteFlights);
  check(`${label}: the witness gem flies to the notes, its picture there`, flights.join() === 'drawn', JSON.stringify(flights));
  await step('a tap on each question', () => evaluate(async () => {
    for (const button of document.querySelectorAll('table[aria-label="Evidence"] th[data-tag] button')) {
      button.click();
      await new Promise(resolve => setTimeout(resolve, 400));
    }
  }), shown('question'));
  await step('a tap on the note', () => evaluate(() => document.querySelector('[data-chip]').click()), shown('note'));
}

/** A continent's round, dealt twice from one save: named right with an empty journal after a look at the panel and every field guide, and
 *  named wrong with every animal found. Both ask for the same, for nothing once the board is there, and a reload of the
 *  card for what a reload of the board asks. */
async function checkContinentEnds({ inContext, inLanes, finds, species, place, seed, check, report }) {
  const kept = report.requests.continentEnds = {};
  /** The steps that load the page, and so ask for all of it. */
  const LOADS = ['the deal', 'the planned board', 'the end reloaded'];
  const play = ({ won, found }) => inContext({ device: finds(found) }, async tab => {
    const { evaluate, reload, mark, askedSince } = tab;
    const start = mark();
    const steps = kept[won ? 'named right, none found' : 'named wrong, all found'] = {};
    const step = stepper(tab, steps);
    await seedSave(tab, { path: placePath(place), saveKey: PLACE_KEY, seed });
    await step('the deal', () => reload(freshBoard), freshBoard);
    // The tab keeps a font from its first load, so the reload doesn't ask for it again.
    const fonts = askedSince(start).ours.filter(line => CARD_FONTS.includes(line));
    const { mysteryId, suspects } = await evaluate(() => window.__cc.clue());
    if (won) {
      await readPanel(tab, step, check, `requests: ${place.name}'s round`);
      await step('the field guides', () => evaluate(openGuides, suspects[0]), lastGuide);
    }
    const ended = board(mysteryId, won ? 'found' : 'lost');
    await step('the end', () => evaluate(id => window.__nameIt(id), won ? mysteryId : suspects.find(id => id !== mysteryId)), ended);
    await step('the end reloaded', () => reload(ended), ended);
    return { steps, fonts, mysteryId, suspects };
  });
  const [right, wrong] = await inLanes(2, [() => play({ won: true, found: [] }), () => play({ won: false, found: species })]);
  const label = `requests: ${place.name}'s round`;
  check(`${label}: the same deal in both runs`, right.mysteryId === wrong.mysteryId && right.suspects.join() === wrong.suspects.join(), JSON.stringify([right.suspects, wrong.suspects]));
  check(`${label}: the deal asks for the range maps and the land, each once`, MAP_REQUESTS.every(line => right.steps['the deal'].ours.filter(other => other === line).length === 1), '');
  check(`${label}: the board has asked for the cards' fonts, each once`, isSame(difference(CARD_FONTS, right.fonts)), right.fonts.join(' '));
  for (const name of ['the deal', 'the end', 'the end reloaded']) {
    const diffs = ['ours', 'wikimedia'].map(server => difference(right.steps[name][server], wrong.steps[name][server]));
    check(`${label}: ${name}: the same requests named right with none found and named wrong with all found`, diffs.every(isSame), diffs.map(brief).join(' '));
  }
  for (const [run, steps] of [['named right', right.steps], ['named wrong', wrong.steps]]) {
    const later = Object.entries(steps).filter(([name]) => !LOADS.includes(name)).flatMap(([, { ours, wikimedia }]) => [...ours, ...wikimedia]);
    check(`${label}, ${run}: nothing is asked for after the deal${run === 'named right' ? ', not by a move that brings a note, a tap on a question or on the note, or a field guide' : ''}`, later.length === 0, later.slice(0, 4).join(' '));
    const diffs = ['ours', 'wikimedia'].map(server => difference(steps['the deal'][server], steps['the end reloaded'][server]));
    check(`${label}, ${run}: a reload asks for the same while playing and on its card`, diffs.every(isSame), diffs.map(brief).join(' '));
  }
}

/** Animals leave a board in real moves; a reload then asks for the same as with all five on it, or the photos missing would
 *  tell who is left: after a win by elimination, the mystery alone. */
async function checkReleases({ inContext, inLanes, place, seed, check, report }) {
  const kept = report.requests.releases = {};
  /** Rules these out and plays until all of them have left, or the round is over. */
  const release = async out => {
    const cc = window.__cc;
    cc.speed(4);
    for (const id of out) if (!cc.clue().marked.includes(id)) await window.__slidePill(id, 120);
    const staying = () => out.filter(id => !cc.clue().released.includes(id));
    while (staying().length > 0 && cc.clue().status === 'playing') {
      const moves = cc.validMoves();
      await cc.drag(moves.find(move => cc.touchedBy(move).some(id => staying().includes(id))) ?? moves[0], { input: 'touch', timeoutMs: 30_000 });
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    return cc.clue().released;
  };
  const play = (name, { path, session = {}, saveKey }, stages) => inContext({ session }, async tab => {
    const { evaluate, waitFor, reload, settled } = tab;
    const steps = kept[name] = {};
    const step = stepper(tab, steps);
    await seedSave(tab, { path, saveKey, seed });
    await reload(freshBoard);
    await settled('the seeded deal');
    const { mysteryId, suspects } = await evaluate(() => window.__cc.clue());
    await step('none has left', () => reload(freshBoard), freshBoard);
    for (const { what, outcome, leaving } of stages) {
      const label = `requests: ${name}, ${what}`;
      const out = leaving(mysteryId, suspects.filter(id => id !== mysteryId));
      const released = await evaluate(release, out);
      const isAsTold = released.length === out.length && out.every(id => released.includes(id));
      check(`${label}: those animals have left, and no other`, isAsTold, JSON.stringify({ out, released }));
      if (!isAsTold) return;
      await waitFor((key, count, isOver) => { const round = JSON.parse(sessionStorage.getItem(key))?.session.round; return round?.released.length === count && (round.status !== 'playing') === isOver; }, 'the save', 10_000, saveKey, out.length, Boolean(outcome));
      const left = board(mysteryId, outcome, suspects.length - out.length);
      await step(what, () => reload(left), left);
      const diffs = ['ours', 'wikimedia'].map(server => difference(steps['none has left'][server], steps[what][server]));
      check(`${label}: a reload asks for the same as with all five there`, diffs.every(isSame), diffs.map(brief).join(' '));
    }
  });
  const chapterBoard = { path: EXPLORE_PATH, session: savedRun(seed, 1), saveKey: BOARD_KEY };
  const twoGone = { what: 'two gone', outcome: null, leaving: (_mystery, others) => others.slice(0, 2) };
  await inLanes(3, [
    () => play('board 1', chapterBoard, [twoGone, { what: 'won by elimination', outcome: 'found', leaving: (_mystery, others) => others }]),
    () => play('board 1 again', chapterBoard, [{ what: 'the mystery escaped', outcome: 'lost', leaving: mystery => [mystery] }]),
    () => play(`${place.name}'s board`, { path: placePath(place), saveKey: PLACE_KEY }, [twoGone]),
  ]);
}

/** The chapter's part of the contract: each load against the same page with nothing saved, and two runs that differ in all
 *  a player can do against each other, tap by tap. */
async function checkChapterRequests({ inContext, inLanes, finds, species, seed, importSrc, check, report }) {
  const [{ photoAt, CARD_PHOTO_PX }, { chapterByKey }, { textOf }, { mysteriesOf }] = await Promise.all(['clueGame/speciesInfo.ts', 'clueGame/chapters.ts', 'clueGame/chapterCopy.ts', 'clueGame/chapterRun.ts'].map(importSrc));
  const chapter = chapterByKey(CHAPTER);
  const animals = Object.keys(chapter.animals);
  const animalOf = name => species.find(animal => animal.scientificName === name);
  const photosOf = (names, px) => names.flatMap(name => (animalOf(name).photo ? [new URL(photoAt(animalOf(name).photo.url, px)).href] : []));
  const cardPhotos = photosOf(animals, CARD_PHOTO_PX);
  const pinPhotos = round => photosOf(chapter.rounds[round].animals, PIN_PX);
  const mysteryIn = (round, runSeed = seed) => animalOf(mysteriesOf(chapter, runSeed)[round]).id;
  const unique = list => [...new Set(list)];
  /** What any board needs of our server beyond a primer: the gems' pictures, its fonts and the maps for its end card. */
  const isBoardPart = line => MAP_REQUESTS.includes(line) || /^GET \/(assets\/evidence\/\w+\.svg|fonts\/[\w/-]+\.woff2)$/.test(line);
  const mapsIn = lines => lines.filter(line => MAP_REQUESTS.includes(line)).sort().join();
  const kept = report.requests.chapter = {};

  // What a tab or a device can hold.
  const run = (at, runSeed = seed) => savedRun(runSeed, at);
  /** A match with its first two traits swapped: `screens` of them handed in. */
  const match = screens => ({ [MATCH_KEY]: { v: 1, chapter: CHAPTER, seed, handedIn: screens, placed: chapter.match.map((screen, i) => (i < screens ? Object.fromEntries(traitsWithMisses(screen, i)) : {})) } });
  const traitsWithMisses = (screen, i) => screen.map((animal, at) => [animal, i === 0 && at < 2 ? screen[1 - at] : animal]);
  const gold = { [badgeKey('gold')]: true };
  const all = { ...finds(species), [MET_KEY]: animals };

  /** One load of `path`, until it shows `on` and asks for nothing more. */
  const load = (path, state, on) => inContext(state, async ({ go, mark, askedSince, waitFor, settled }) => {
    const start = mark();
    await go(path);
    await waitFor(on.until, on.what, 60_000, ...on.args);
    await settled(on.what);
    return askedSince(start);
  });
  /** Loads each case and compares it with the first, and all with what the page may ask Wikimedia for. */
  const compare = async (page, path, extra, cases) => {
    let first = null;
    for (const [name, state, on] of cases) {
      const label = `requests: ${page}, ${name}`;
      const seen = await load(path, state, on);
      kept[label] = { ours: seen.ours.length, wikimedia: seen.wikimedia };
      const order = orderProblem(cardPhotos, seen.wikimedia.filter(url => cardPhotos.includes(url)));
      const others = difference(extra, unique(seen.wikimedia.filter(url => !cardPhotos.includes(url))));
      check(`${label}: the chapter's ${cardPhotos.length} photos, each once, in its order${extra.length ? ', and the five of the board' : ' and no other'}`, order === null && isSame(others), order ?? brief(others));
      if (first) {
        const ours = difference(first.ours, seen.ours), wikimedia = difference(first.wikimedia, seen.wikimedia);
        check(`${label}: the same requests as with ${cases[0][0]}`, isSame(ours) && isSame(wikimedia), `ours ${brief(ours)}, Wikimedia ${brief(wikimedia)}`);
      }
      first ??= seen;
    }
    return first;
  };

  const reviewPage = () => compare('/review/', REVIEW_PATH, [], [
    ['nothing saved', {}, shows('[data-badge=""]')],
    ['a match open', { session: match(1) }, shows('main [data-screen="match"]')],
    ['a last result', { session: match(2) }, shows(`[data-result="${animals.length - 2}"]`)],
    ['gold', { device: gold }, shows('[data-badge="gold"]')],
    ['every animal found and met', { device: all }, shows('[data-badge=""]')],
    ['a run open', { session: run(4) }, shows('[data-next]', textOf(chapter, 'home.resume', { n: 2 }))],
  ]);
  const stepOf = stage => n => shows(`main [data-screen="${stage}"] h1`, textOf(chapter, 'round.progress', { n, total: chapter.rounds.length }));
  const primer = stepOf('primer'), review = stepOf('review');
  const noBoardPage = () => compare('/explore/ without a board', EXPLORE_PATH, [], [
    ['nothing saved', {}, primer(1)],
    ['review 1', { session: run(2) }, review(1)],
    ['primer 2', { session: run(3) }, primer(2)],
    ['review 2', { session: run(5) }, review(2)],
    ['primer 3', { session: run(6) }, primer(3)],
    ['review 3', { session: run(8) }, review(3)],
    ['gold, every animal found and met, a match open', { device: { ...gold, ...all }, session: match(1) }, primer(1)],
  ]);
  const otherSeed = Array.from({ length: 200 }, (_, i) => i + 1).find(other => mysteryIn(0, other) !== mysteryIn(0));
  const boardCases = [
    [['nothing else saved', { session: run(1) }, board(mysteryIn(0))],
      ['another mystery', { session: run(1, otherSeed) }, board(mysteryIn(0, otherSeed))],
      ['gold, every animal found and met, a last result', { device: { ...gold, ...all }, session: { ...run(1), ...match(2) } }, board(mysteryIn(0))]],
    [['nothing else saved', { session: run(4) }, board(mysteryIn(1))]],
    [['nothing else saved', { session: run(7) }, board(mysteryIn(2))]],
  ];
  const boardPages = async () => {
    const seen = [];
    for (const [round, cases] of boardCases.entries()) seen.push(await compare(`/explore/ on board ${round + 1}`, EXPLORE_PATH, pinPhotos(round), cases));
    return seen;
  };

  /** Rounds 1 and 2 as played: what each step asked for. `opened`: the field guides, and every row of them, before naming. */
  const play = ({ wins, opened }) => inContext({}, async tab => {
    const { evaluate, waitFor, go, reload, openJournal } = tab;
    const steps = {};
    const step = stepper(tab, steps);
    const next = () => evaluate(() => document.querySelector('[data-next]').click());
    await step('primer 1', () => go(`${EXPLORE_PATH}&seed=${seed}`), primer(1));
    for (const [round, won] of wins.entries()) {
      const n = round + 1;
      const mysteryId = mysteryIn(round);
      const playing = board(mysteryId), ended = board(mysteryId, won ? 'found' : 'lost');
      await step(`board ${n}`, next, playing);
      if (n === 2) {
        await step('the journal', openJournal, shows(JOURNAL));
        await closeJournal(tab);
      }
      await step(`board ${n} reloaded`, () => reload(playing), playing);
      const { suspects } = await evaluate(() => window.__cc.clue());
      if (opened) {
        await step(`the field guides on board ${n}`, () => evaluate(openGuides, suspects[0]), lastGuide);
      }
      await step(`the end of board ${n}`, () => evaluate(id => window.__nameIt(id), won ? mysteryId : suspects.find(id => id !== mysteryId)), ended);
      await step(`the end of board ${n} reloaded`, () => reload(ended), ended);
      await step(`review ${n}`, () => evaluate((card, words) => [...document.querySelectorAll(`${card} button`)].find(button => button.textContent.trim() === words).click(), CARD, textOf(chapter, 'board.next')), review(n));
      await step(`the other clues on review ${n}`, () => evaluate(showOtherClues), otherClues);
      await step(`a column on review ${n}`, () => evaluate(openAColumn), aColumn);
      await closeColumn(tab);
      await step(`the credits on review ${n}`, () => evaluate(openCredits), theCredits);
      await step(`primer ${n + 1}`, next, primer(n + 1));
    }
    return steps;
  });

  // The final match, two attempts, with the reviews, their other clues, a column and the credits opened in between: once the page is there it asks for nothing.
  const playMatch = () => inContext({}, async tab => {
    const { evaluate, waitFor, go, mark, askedSince, settled } = tab;
    const click = async selector => {
      await waitFor(selector => { const target = document.querySelector(selector); target?.click(); return Boolean(target); }, selector, 10_000, selector);
    };
    const attempt = async pairsOf => {
      await click('[data-match]');
      for (const [i, screen] of chapter.match.entries()) {
        for (const [animal, trait] of pairsOf(screen, i)) {
          await click(`[data-trait="${trait}"]`);
          await click(`[data-animal="${animal}"]`);
          await waitFor(animal => Boolean(document.querySelector(`[data-animal="${animal}"] [data-number]`)), `a trait on ${animal}`, 5000, animal);
        }
        await click('[data-hand-in]:not(:disabled)');
      }
    };
    const home = shows('main [data-screen="home"]');
    await go(REVIEW_PATH);
    await waitFor(home.until, home.what, 60_000, ...home.args);
    await settled('the home loaded');
    const from = mark();
    await attempt(traitsWithMisses);
    await waitFor(() => document.querySelectorAll('[data-miss]').length === 2, 'the misses', 10_000);
    await evaluate(() => { for (const summary of document.querySelectorAll('[data-study] summary')) summary.click(); });
    await waitFor(() => document.querySelectorAll('[data-study] [data-card]').length > 10, 'the reviews', 10_000);
    // This tab has shown no board, so its fonts aren't there: a column's sheet or a credits line that needs one would fetch it.
    for (const [act, on] of [[showOtherClues, otherClues], [openAColumn, aColumn]]) {
      await evaluate(act);
      await waitFor(on.until, on.what, 5000, ...on.args);
    }
    await settled('a column\'s sheet');
    await closeColumn(tab);
    await evaluate(openCredits);
    await waitFor(theCredits.until, theCredits.what, 5000);
    await settled('the first attempt');
    await attempt(screen => screen.map(animal => [animal, animal]));
    await waitFor(() => Boolean(document.querySelector('[data-badge="gold"]')), 'the gold badge', 10_000);
    await settled('the second attempt');
    return askedSince(from);
  });

  // The longest first.
  const [one, other, boards, noBoard, inMatch] = await inLanes(2, [
    () => play({ wins: [true, false], opened: true }), () => play({ wins: [false, true], opened: false }), boardPages, noBoardPage, playMatch, reviewPage,
  ]);
  for (const [round, seen] of boards.entries()) {
    const ours = difference(noBoard.ours, seen.ours);
    check(`requests: board ${round + 1} asks our server for the gems' pictures, the board's fonts, the range maps and the land, and nothing else more than a primer`, ours.less.length === 0 && ours.more.every(isBoardPart) && mapsIn(ours.more) === MAP_REQUESTS.join(), brief(ours));
  }
  kept.steps = { one, other };
  for (const [name, { ours, wikimedia }] of Object.entries(one)) {
    const label = `requests: ${name}`;
    const theirs = other[name];
    if (theirs) {
      const diffs = [difference(theirs.ours, ours), difference(theirs.wikimedia, wikimedia)];
      check(`${label}: the same requests in both runs`, diffs.every(isSame), diffs.map(brief).join(' '));
    }
    if (/^(the end of board \d|review \d|primer [23]|the field guides on board \d|(the other clues|a column|the credits) on review \d)$/.test(name)) check(`${label}: asks for nothing`, ours.length + wikimedia.length === 0, [...ours, ...wikimedia].slice(0, 4).join(' '));
  }
  for (const n of [1, 2]) {
    const { ours, wikimedia } = one[`board ${n}`];
    // The page keeps the maps, so only its first board asks for them.
    check(`requests: Play on primer ${n}: the gems' pictures, the board's fonts${n === 1 ? ', the range maps, the land' : ''} and five photos, nothing else`, ours.length > 0 && ours.every(isBoardPart) && mapsIn(ours) === (n === 1 ? MAP_REQUESTS.join() : '') && isSame(difference(pinPhotos(n - 1), unique(wikimedia))), [...ours, ...wikimedia].join(' ').slice(0, 300));
    const diffs = ['ours', 'wikimedia'].map(server => difference(one[`board ${n} reloaded`][server], one[`the end of board ${n} reloaded`][server]));
    check(`requests: board ${n}: a reload asks for the same while playing and on its card`, diffs.every(isSame), diffs.map(brief).join(' '));
  }
  check('requests: the final match, its misses, the reviews, their other clues, a column, the credits, a second attempt and gold ask for nothing', inMatch.ours.length + inMatch.wikimedia.length === 0, [...inMatch.ours, ...inMatch.wikimedia].slice(0, 4).join(' '));
}
