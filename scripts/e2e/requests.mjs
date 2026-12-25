// What a player has found never shows in a request (plan 2026-12-25-cc-chapter-turtles, Target 6). One path, the same
// steps each time, in a fresh browser context with nothing, one turtle and every animal in the journal: the globe with a
// continent picked, a seeded round, the journal opened, scrolled to its end, closed and opened again, the chapter's
// review. The review also with the chapter done, and with the quiz left halfway.
// Our server's requests are read from CDP, workers' too. Wikimedia's go to a stub here, which logs what it receives:
// CDP's own order can't prove the order a server sees, and Wikimedia is spared 3 x 115 photos.
import http from 'node:http';
import { openPage } from '../cdp.mjs';

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const PORTRAIT_PX = 120;
const QUIZ_PHOTO_PX = 500;
const CHAPTER = 'turtles';
const DONE_KEY = 'critter-connect:chapters-done:v1';
const REVIEW_KEY = 'cc:review';
/** Chrome's connections per host: how far a photo may arrive from its place in the order asked. */
const MAX_OUT_OF_PLACE = 6;
/** Places in the order whose photos answer 429, besides the single find's: one early, one late. */
const FAILING_PLACES = [2, 90];
/** A step is over when nothing is on its way and nothing new was asked for this long. */
const QUIET_MS = 1000;
const JOURNAL = '[role=dialog][aria-labelledby="journal-title"]';
/** The dev server's own hot-reload traffic. */
const HOT_RELOAD = /\/_next\/(webpack-hmr|static\/(webpack|chunks)\/[^?]*hot-update)|\/__nextjs/;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** Stands in for Wikimedia over HTTP/1.1: `received` is every address asked for, in arrival order. `failing` ones answer 429. */
async function startStub(failing) {
  const received = [];
  const server = http.createServer((request, response) => {
    const url = `https:/${request.url}`; // "/thumb.wikimedia.org/..." back to its address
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
    received,
    addressFor: url => { const { host, pathname, search } = new URL(url); return `http://127.0.0.1:${port}/${host}${pathname}${search}`; },
    close: () => { server.close(); server.closeAllConnections(); },
  };
}

/** What `list` has more of than `base`, and less of, counting repeats: [] and [] when they hold the same. */
function difference(base, list) {
  const left = [...base];
  const more = list.filter(item => { const at = left.indexOf(item); if (at >= 0) left.splice(at, 1); return at < 0; });
  return { more, less: left };
}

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
  const cases = [];
  report.requests = { cases };
  let stub = null;
  /** By session, a tab's and its workers' alike: `ours`, what it asked our server (or any host but Wikimedia), by request id, and `pending`, the ids of all requests on their way. */
  const asked = new Map();
  browser.on(({ sessionId, method, params }) => {
    const tab = asked.get(sessionId);
    if (!tab) return;
    if (method === 'Network.requestWillBeSent') {
      const { url, method: verb, postData } = params.request;
      const { protocol, hostname } = new URL(url);
      if (!protocol.startsWith('http') || HOT_RELOAD.test(url)) return;
      tab.pending.add(params.requestId);
      if (!hostname.endsWith('.wikimedia.org')) tab.ours.push({ id: params.requestId, line: [verb, url.replace(base, ''), postData].filter(Boolean).join(' ') });
    } else if (method === 'Network.requestServedFromCache') {
      // Never sent. Chrome reports every font of a stylesheet it still has in memory, also ones the page doesn't draw.
      const at = tab.ours.findLastIndex(({ id }) => id === params.requestId);
      if (at >= 0) tab.ours.splice(at, 1);
    } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
      tab.pending.delete(params.requestId);
    } else if (method === 'Fetch.requestPaused') {
      // Fails only when the tab has closed meanwhile.
      browser.send('Fetch.continueRequest', { requestId: params.requestId, url: stub.addressFor(params.request.url) }, sessionId).catch(() => {});
    } else if (method === 'Target.attachedToTarget') {
      asked.set(params.sessionId, tab);
      // A worker waits for this, so none of its requests are missed.
      browser.send('Network.enable', {}, params.sessionId)
        .then(() => browser.send('Runtime.runIfWaitingForDebugger', {}, params.sessionId))
        .catch(() => {});
    }
  });

  try {
    const [{ photoAt }, { JOURNAL_STORAGE_KEY, NO_RECORDS, RECORDS_STORAGE_KEY, recordSolve, updateRecords }, { chapterByKey }] = await Promise.all(['clueGame/speciesInfo.ts', 'clueGame/journal.ts', 'clueGame/oldChapters.ts'].map(importSrc));
    const [{ species }, { places }] = await Promise.all(['/api/clue-game/pool/', '/api/places/'].map(async route => (await fetch(`${base}${route}`)).json()));
    const portraitOf = animal => new URL(photoAt(animal.photo.url, PORTRAIT_PX)).href;
    const photos = species.filter(animal => animal.photo).map(portraitOf);
    const [place] = places.filter(candidate => candidate.kind === 'continent').sort((a, b) => b.speciesIds.length - a.speciesIds.length || a.key.localeCompare(b.key));
    // From another continent, so the round doesn't ask for its photo itself; the last one, so far from the front of the order.
    const turtle = species.findLast(animal => animal.taxonOrder?.toUpperCase() === 'TESTUDINES' && animal.photo && !place.speciesIds.includes(animal.id));
    if (!turtle) throw new Error(`every turtle with a photo lives in ${place.name}`);
    const { quiz } = chapterByKey(CHAPTER);
    const quizPhotoOf = name => new URL(photoAt(species.find(animal => animal.scientificName === name).photo.url, QUIZ_PHOTO_PX)).href;
    const quizPhotos = [...new Set(quiz.flatMap(question => [question.right, ...question.wrong]))].map(quizPhotoOf);
    const [lostOption] = quiz[0].wrong; // its photo fails in question 1
    const failingPortraits = [portraitOf(turtle), ...FAILING_PLACES.map(at => photos[at])];
    const failing = new Set([...failingPortraits, quizPhotoOf(lostOption)]);
    Object.assign(report.requests, { place: place.key, turtle: turtle.commonName, photos: photos.length, failing: [...failing] });
    stub = await startStub(failing);

    /** The path once with these animals in the journal, the chapter done or not, and the review where it was left: what was asked, and what the journal and the review showed. */
    const visit = async ({ found, done = false, review = null }) => {
      const { browserContextId } = await browser.send('Target.createBrowserContext');
      try {
        const tab = await openPage(browser, browserContextId);
        const { page, evaluate, waitFor, sessionId } = tab;
        const ours = [], pending = new Set();
        asked.set(sessionId, { ours, pending });
        watch(sessionId);
        const stubFrom = stub.received.length;
        await setUpPage(page);
        await page('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
        await page('Fetch.enable', { patterns: [{ urlPattern: 'https://*.wikimedia.org/*' }] });
        const journal = found.reduce((all, animal) => recordSolve(all, animal, 12, '2026-12-01T08:00:00.000Z', true), {});
        const stored = found.length ? { [JOURNAL_STORAGE_KEY]: journal, [RECORDS_STORAGE_KEY]: updateRecords(NO_RECORDS, { score: 900, streak: 3 }) } : {};
        if (done) stored[DONE_KEY] = [CHAPTER];
        const inTab = review ? { [REVIEW_KEY]: review } : {};
        await page('Page.addScriptToEvaluateOnNewDocument', { source: `for (const [storage, items] of [['localStorage', ${JSON.stringify(stored)}], ['sessionStorage', ${JSON.stringify(inTab)}]]) for (const [key, value] of Object.entries(items)) window[storage].setItem(key, JSON.stringify(value));` });

        const settled = async what => {
          const count = () => ours.length + stub.received.length;
          let last = count(), since = Date.now();
          for (const end = Date.now() + 60_000; Date.now() - since < QUIET_MS;) {
            if (Date.now() > end) throw new Error(`requests never stopped after ${what} (${pending.size} on their way)`);
            await sleep(100);
            if (pending.size || count() !== last) { last = count(); since = Date.now(); }
          }
        };
        const openJournal = async () => {
          await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
          await waitFor(() => { const row = [...document.querySelectorAll('[role=dialog] button')].find(button => button.textContent === 'Field journal'); row?.click(); return Boolean(row); }, 'the menu', 5000);
          await waitFor(selector => Boolean(document.querySelector(selector)), 'the journal', 5000, JOURNAL);
          await settled('the journal opened');
        };

        await page('Page.navigate', { url: `${base}/` });
        await waitFor(() => Boolean(window.__globe?.isStyleLoaded()) && document.querySelectorAll('ul button').length > 0, 'the globe', 60_000);
        await settled('the globe loaded');
        await evaluate(name => [...document.querySelectorAll('ul button')].find(button => button.querySelector('span')?.textContent === name).click(), place.name);
        await settled('a continent was picked');

        pending.clear(); // the globe's page goes, and any request of it with it
        await page('Page.navigate', { url: `${base}/explore/?place=${encodeURIComponent(place.key)}&seed=${seed}` });
        await waitFor(() => window.__cc?.clue?.() && window.__cc.state().ready, 'the round', 60_000);
        await settled('the round was dealt');
        const { suspects } = await evaluate(() => window.__cc.clue());

        const journalFrom = stub.received.length;
        await openJournal();
        await evaluate(async selector => {
          const list = document.querySelector(`${selector} ul`);
          // By screenfuls, as a player scrolls: a photo that waits to be seen is asked for on the way.
          for (let last = -1; list.scrollTop !== last;) {
            last = list.scrollTop;
            list.scrollBy(0, list.clientHeight * 0.8);
            await new Promise(resolve => setTimeout(resolve, 80));
          }
        }, JOURNAL);
        await settled('the journal was scrolled');
        const portraits = await evaluate(selector => [...document.querySelectorAll(`${selector} ul > li > div:first-child > span[aria-hidden="true"]:first-child`)]
          .map(portrait => ({ src: portrait.querySelector('img')?.src ?? null, badge: portrait.textContent })), JOURNAL);
        if (!done && !review) await screenshot(`13-requests-journal-${found.length}.png`, tab);
        await evaluate(() => document.querySelector('button[aria-label="Close journal"]').click());
        await waitFor(selector => !document.querySelector(selector), 'the journal to close', 5000, JOURNAL);
        await openJournal();
        const fromJournal = stub.received.slice(journalFrom);

        pending.clear();
        const reviewFrom = stub.received.length;
        await page('Page.navigate', { url: `${base}/review/?chapter=${CHAPTER}` });
        const shown = await waitFor(() => {
          const step = document.querySelector('main [data-step]');
          return step && !document.querySelector('main [role="status"]') && { step: Number(step.dataset.step), progress: document.querySelector('[data-progress]')?.innerText ?? null };
        }, 'the review', 60_000);
        await settled('the review loaded');
        const lost = await evaluate(name => { const option = document.querySelector(`[data-option="${name}"]`); return option && { image: Boolean(option.querySelector('img')), text: option.innerText.trim() }; }, lostOption);
        return { ours: ours.map(({ line }) => line).sort(), wikimedia: stub.received.slice(stubFrom).sort(), fromJournal, fromReview: stub.received.slice(reviewFrom), suspects, portraits, shown, lost };
      } finally {
        await browser.send('Target.disposeBrowserContext', { browserContextId });
      }
    };

    let none = null;
    const midQuiz = { v: 1, chapter: CHAPTER, seed: 7, step: 1, picks: [] };
    const CASES = [{ found: [] }, { found: [turtle] }, { found: species }, { found: species, done: true, name: ' and the chapter done' }, { found: [], review: midQuiz, name: ' and the quiz left halfway' }];
    for (const { name = '', ...state } of CASES) {
      const { found } = state;
      const label = `requests: ${found.length} found${name}`;
      const seen = await visit(state);
      none ??= seen;
      const ours = difference(none.ours, seen.ours), wikimedia = difference(none.wikimedia, seen.wikimedia);
      cases.push({ found: found.length, name, shown: seen.shown, fromReview: seen.fromReview, suspects: seen.suspects, ours: seen.ours, wikimedia: seen.wikimedia.length, differs: { ours, wikimedia }, fromJournal: seen.fromJournal.map(url => photos.indexOf(url)), portraits: seen.portraits });
      if (seen.suspects.includes(turtle.id) || seen.suspects.join() !== none.suspects.join()) throw new Error(`the round changed or has the find in it: ${seen.suspects}`);
      const same = diff => diff.more.length === 0 && diff.less.length === 0;
      const brief = ({ more, less }) => JSON.stringify({ more: more.length, less: less.length, first: [...more, ...less].slice(0, 4).map(line => line.slice(0, 120)) });
      if (seen !== none) {
        check(`${label}: our server gets the same requests as with none found`, same(ours), brief(ours));
        check(`${label}: Wikimedia gets the same requests as with none found`, same(wikimedia), brief(wikimedia));
      }
      const problem = orderProblem(photos, seen.fromJournal);
      check(`${label}: the journal asks for all ${photos.length} photos, each once, in pool order`, problem === null, problem ?? '');
      const inReview = difference(quizPhotos, seen.fromReview);
      check(`${label}: the review asks for all ${quizPhotos.length} quiz photos, each once`, same(inReview), brief(inReview));
      const progress = `${found.filter(animal => chapterByKey(CHAPTER).animals.includes(animal.scientificName)).length} of ${chapterByKey(CHAPTER).animals.length} found${state.done ? ' · ✓ Done' : ''}`;
      check(`${label}: the review shows it`, state.review ? seen.shown.step === state.review.step : seen.shown.step === 0 && seen.shown.progress === progress, JSON.stringify(seen.shown));
      if (state.review) check(`${label}: a quiz photo that answers 429 leaves its description to read`, seen.lost?.image === false && seen.lost.text === quiz[0].photosOnly[lostOption].alt, JSON.stringify(seen.lost));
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
    check('requests: the checks ran to the end', true);
  } catch (error) {
    check('requests: the checks ran to the end', false, error.message);
  } finally {
    stub?.close();
    asked.clear();
    report.requests.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`requests block: ${report.requests.seconds} s`);
  }
}
