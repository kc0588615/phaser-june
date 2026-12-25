// A chapter's run (plan 2026-12-25-cc-turtle-badge) on a phone: each round's primer, board and review on /explore/, in one
// go, then the way to the final match. Round 1 is lost and the others won, by naming (the continent game covers the gems).
// It reloads at every kind of step. Then its screens in both widths and themes with the credits open, leaving in the middle,
// the chapter's home on /review/, and what both pages say when the chapter can't open. The words are read from the chapter's copy file by id, so new words break nothing. Each part has a browser
// context of its own.
import { runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';

const CHAPTER = 'turtles-new';
const RUN_KEY = 'cc:chapter:run';
const BOARD_KEY = 'cc:chapter:board';
const MATCH_KEY = 'cc:chapter:match';
const EXPLORE_KEY = 'cc:explore:game';
const MET_KEY = 'critter-connect:met:v1';
const badgeKey = level => `critter-connect:badge:v1:${CHAPTER}:${level}`;
const POOL_PATH = '/api/clue-game/pool/';
const EXPLORE_PATH = `/explore/?chapter=${CHAPTER}`;
const REVIEW_PATH = `/review/?chapter=${CHAPTER}`;
const CARD = 'section[aria-labelledby="end-title"]';
/** What only a trail has. "Trail camera" is the game's story, and an animal's field notes may speak of scent trails. */
const TRAIL_WORDS = /\b(hearts?|trails?|scores?|points?|streaks?)\b/i;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const MIN_TARGET_PX = 44;
/** Personal bests no chapter round may touch. */
const BESTS = { bestScore: 5, bestStreak: 1 };

/** `importSrc` loads a `src/` module; `watch(sessionId)` adds a tab to the run's console checks. */
export async function checkChapters({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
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

  /** One tap of a finger on the control, where it stands on screen. */
  const tap = async ({ page, waitFor }, selector) => {
    const point = await waitFor(selector => {
      const target = document.querySelector(selector);
      if (!target) return null;
      const { left, top, width, height } = target.getBoundingClientRect();
      const at = { x: left + width / 2, y: top + height / 2 };
      return target.contains(document.elementFromPoint(at.x, at.y)) && at;
    }, `${selector} to be in reach of a finger`, 10_000, selector);
    await page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
    await page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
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
        badge: { level: badge.dataset.badge, text: words(badge) }, next: words(document.querySelector('[data-next]')), inReach: button.top >= 0 && button.bottom <= innerHeight,
        reviews: [...document.querySelectorAll('[data-study]')].map(study => ({ open: study.open, name: words(study.querySelector('summary')), cards: study.querySelectorAll('[data-card]').length })),
      };
    });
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
      return { suspects, mysteryId, tags: orders.map(order => order.tag), marked, status, seed, corner: document.querySelector('[data-trail]')?.textContent ?? null, title: document.title };
    });
  };
  const cardUp = ({ waitFor }) => waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 20_000, CARD);
  const menuUp = async tab => {
    await tap(tab, 'button[aria-label="Menu"]');
    await tab.waitFor(() => Boolean(document.querySelector('[role=dialog] nav[aria-label="Go to"]')), 'the menu', 5000);
  };
  /** The field journal, opened from the menu: its count, and each animal with its mark when it is only met. */
  const journalOn = async tab => {
    await menuUp(tab);
    await press(tab, '[role=dialog]', 'Field journal');
    await tab.waitFor(() => Boolean(document.querySelector('#journal-title')), 'the journal', 5000);
    return tab.evaluate(() => ({
      count: document.querySelector('#journal-title').nextElementSibling.textContent,
      rows: [...document.querySelectorAll('[aria-labelledby="journal-title"] li > div:first-child p.italic')].map(name => [name.textContent, name.closest('li').querySelector('[data-met]')?.textContent ?? null]),
    }));
  };
  const closeJournal = async tab => {
    await tap(tab, 'button[aria-label="Close journal"]');
    await tab.waitFor(() => !document.querySelector('#journal-title'), 'the journal to close', 5000);
  };
  const setSize = async ({ page, waitFor }, width, height) => {
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await waitFor(width => innerWidth === width, `a screen ${width} px wide`, 5000, width);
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
  /** What reaches past the side, and what a finger could miss. Links inside a credit or a citation are part of its text. */
  const misfits = ({ evaluate }) => evaluate(min => {
    const shown = [...document.querySelectorAll('main, main *')].filter(el => el.checkVisibility());
    const box = el => el.getBoundingClientRect();
    const name = el => `${el.tagName} ${el.textContent.trim().slice(0, 30)}`;
    return {
      sideways: shown.filter(el => box(el).right > innerWidth + 0.5 || box(el).left < -0.5 || (el.matches('main, [data-scroller]') && el.scrollWidth > el.clientWidth)).map(name),
      small: shown.filter(el => el.matches('a, button, summary') && !el.closest('[data-credits] li') && Math.min(box(el).width, box(el).height) < min).map(el => `${name(el)} ${Math.round(box(el).width)}x${Math.round(box(el).height)}`),
    };
  }, MIN_TARGET_PX);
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
      const notes = document.querySelector('section[aria-labelledby="end-notes"]')?.innerText ?? '';
      const labels = [...document.querySelectorAll('[aria-label]')].map(el => el.getAttribute('aria-label'));
      return [document.body.innerText.replace(notes, ''), ...labels].join(' | ');
    });
    return text.replace(/trail camera/gi, '').match(new RegExp(`.{0,40}${TRAIL_WORDS.source}.{0,40}`, 'i'))?.[0] ?? null;
  };
  const checkNoTrail = async (tab, where) => { const word = await trailWord(tab); check(`chapter: ${where}: no hearts, trail, score or points`, word === null, word ?? ''); };

  try {
    const [{ chapterByKey }, { copyId, textOf }, { mysteriesOf }, { metIn }, { JOURNAL_STORAGE_KEY, RECORDS_STORAGE_KEY }, { POOL_LOAD_ERROR }] = await Promise.all(
      ['clueGame/chapters.ts', 'clueGame/chapterCopy.ts', 'clueGame/chapterRun.ts', 'clueGame/chapterRules.ts', 'clueGame/journal.ts', 'clueGame/pool.ts'].map(importSrc));
    const [{ species, citations, clues }, { places }] = await Promise.all([POOL_PATH, '/api/places/'].map(async path => (await fetch(`${base}${path}`)).json()));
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
    const checkPrimer = (round, seen) => {
      const label = `chapter: primer ${round + 1}`;
      checkScreen(label, seen, say('title.primer', { n: round + 1 }), say('round.progress', { n: round + 1, total }));
      // Always the chapter's own order: any other could hint at the mystery.
      check(`${label}: the round's animals, in the chapter's order`, same(seen.cards.map(card => card.animal).filter(animal => animal !== otherTwin), chapter.rounds[round].animals), JSON.stringify(seen.cards.map(card => card.animal)));
      const off = seen.cards.filter(card => card.label !== null);
      check(`${label}: only the twin that isn't on the board is marked so, and nothing else is told`, same(off.map(({ animal, label: mark }) => [animal, mark]), round === 0 ? [[otherTwin, say('primer.offBoard')]] : []) && seen.cards.every(card => card.lookAlike === null), JSON.stringify(off));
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
      checkLookAlikes(label, round, seen);
      if (round === 0) checkTwins(label, seen);
    };

    const checkLookAlikes = (label, round, { cards, note: told }) => {
      const { lookAlikes, note } = chapter.rounds[round];
      const wrong = cards.filter(({ animal, lookAlike }) => lookAlike !== (lookAlikes[animal] ? say(copyId.lookAlike(round, animal), { name: nameOf(lookAlikes[animal].like) }) : null));
      check(`${label}: each card says what it is easy to confuse with`, wrong.length === 0, JSON.stringify(wrong));
      check(`${label}: ${note ? 'explains the surprising answer' : 'has no note'}`, told === (note ? say(copyId.note(round)) : null), String(told));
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
    /** The screen as it stands, at both widths. */
    const checkFit = async (tab, label) => {
      for (const [width, height] of [[390, 844], [320, 568]]) {
        await setSize(tab, width, height);
        const { sideways, small } = await misfits(tab);
        check(`${label}, ${width} px, credits open: nothing past the side`, sideways.length === 0, sideways.slice(0, 5).join('; '));
        check(`${label}, ${width} px: every control is at least ${MIN_TARGET_PX} px`, small.length === 0, small.join('; '));
      }
      await setSize(tab, 390, 844);
    };
    const checkAxe = async (tab, label) => {
      const axe = await runAxe(tab, AXE_TAGS);
      check(`${label}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
    };

    /** A review's cards in the chapter's order: the off-board twin stands beside its twin. */
    const metInOrder = round => round.animals.flatMap(animal => (animal === round.twins?.[0] ? round.twins : [animal]));
    /** Whom the reviews of the first `n` rounds have shown. */
    const metAfter = n => sorted(new Set(chapter.rounds.slice(0, n).flatMap(metIn)));
    const metOn = async tab => sorted(await onDevice(tab, MET_KEY) ?? []);
    const runAt = (at, runSeed = seed) => ({ v: 1, chapter: CHAPTER, seed: runSeed, at });

    // 1. A run from start to end, named by its seed.
    await inContext(async tab => {
      const { page, evaluate, waitFor } = tab;
      const mysteries = mysteriesOf(chapter, seed);
      check('chapter: three rounds, three different mysteries', new Set(mysteries).size === 3 && total === 3, mysteries.join());
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol.startsWith('http') && !localStorage.getItem('${RECORDS_STORAGE_KEY}')) localStorage.setItem('${RECORDS_STORAGE_KEY}', '${JSON.stringify(BESTS)}');` });
      await open(tab, `${EXPLORE_PATH}&seed=${seed}`);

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
        check(`chapter: board ${n}: the corner says which round it is`, dealt.corner === say('round.progress', { n, total }) && dealt.title.startsWith(say('chapter.name')), JSON.stringify([dealt.corner, dealt.title]));
        report.chapter.rounds.push({ round: n, mystery, tags: dealt.tags });

        if (round > 0) {
          const { count, rows } = await journalOn(tab);
          const finds = mysteries.slice(1, round);
          check(`chapter: board ${n}: the journal lists the ${metAfter(round).length} turtles met, marked, and counts ${finds.length} found`,
            count.startsWith(`${finds.length} of`) && same(sorted(rows.map(([name]) => name)), metAfter(round)) && rows.every(([name, mark]) => mark === (finds.includes(name) ? null : say('journal.met'))), JSON.stringify({ count, rows }));
          await screenshot(`20-chapter-journal-${n}.png`, tab);
          await closeJournal(tab);
        }
        if (round === 0) {
          await checkNoTrail(tab, 'the board');
          await screenshot('20-chapter-board.png', tab);
          await tap(tab, 'button[aria-label="Menu"]');
          const menu = await waitFor(() => document.querySelector('[role=dialog]:has(nav[aria-label="Go to"])')?.innerText, 'the menu', 5000);
          check('chapter: the menu names the chapter, the round and the address of this very run', menu.startsWith(say('chapter.name')) && menu.includes(dealt.corner) && menu.includes(`${EXPLORE_PATH}&seed=${seed}`), menu.slice(0, 200));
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
        if (round < 2) {
          await reload(tab);
          await cardUp(tab);
          check(`chapter: a reload on the ${round === 0 ? 'lost' : 'won'} card keeps the card`, (await inTab(tab, RUN_KEY)).at === round * 3 + 1);
        }
        const finds = Object.values(await onDevice(tab, JOURNAL_STORAGE_KEY) ?? {});
        check(`chapter: after board ${n} the journal has each find once, and no loss`, same(sorted(finds.map(find => find.scientificName)), sorted(mysteries.slice(1, n))) && finds.every(find => find.timesSolved === 1), JSON.stringify(finds.map(find => [find.scientificName, find.timesSolved])));

        await press(tab, CARD, say('board.next'));
        checkReview(round, await screenOn(tab, 'review'), mystery);
        await screenshot(`20-chapter-review-${n}.png`, tab);
        check(`chapter: at review ${n} the board is no longer kept`, await inTab(tab, BOARD_KEY) === null);
        check(`chapter: at review ${n}, ${metAfter(n).length} turtles are met`, same(await metOn(tab), metAfter(n)), JSON.stringify(await metOn(tab)));
        if (round === 0) {
          await reload(tab);
          checkReview(round, await screenOn(tab, 'review'), mystery);
          check('chapter: a reload at a review keeps the step', (await inTab(tab, RUN_KEY)).at === 2);
        }
        await tap(tab, '[data-next]');
      }
      lap('run');

      await waitFor(path => location.pathname + location.search === path, 'the review page', 30_000, REVIEW_PATH);
      const match = await inTab(tab, MATCH_KEY);
      check('chapter: the last review opens the final match and ends the run', match?.chapter === CHAPTER && match.handedIn === 0 && match.placed.every(screen => Object.keys(screen).length === 0) && await inTab(tab, RUN_KEY) === null, JSON.stringify(match));
      const home = await homeOn(tab);
      check('chapter: after the last review the home offers the rounds again', home.next === say('home.play') && home.focused, JSON.stringify(home));
      check('chapter: personal bests are as they were, and the continent game\'s slot is empty', same(await onDevice(tab, RECORDS_STORAGE_KEY), BESTS) && await inTab(tab, EXPLORE_KEY) === null);

      await open(tab, EXPLORE_PATH);
      checkPrimer(0, await screenOn(tab, 'primer'));
      const next = await inTab(tab, RUN_KEY);
      check('chapter: playing after the last review starts a new run at primer 1', next.at === 0 && next.seed !== seed, JSON.stringify(next));
      // One tap too many, as fast as a script can: no step may be skipped.
      await evaluate(() => { const button = document.querySelector('[data-next]'); button.click(); button.click(); });
      await boardOn(tab);
      check('chapter: a double tap goes one step', (await inTab(tab, RUN_KEY)).at === 1);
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
        const buttons = [...document.querySelectorAll('main li button[aria-pressed]')];
        return buttons.length === names.length && { total: document.querySelector('header p').textContent, places: names.map(name => [name, buttons.find(button => button.textContent.startsWith(name))?.textContent.match(/\d+ found/)?.[0] ?? null]) };
      }, 'the continents', 30_000, continents.map(place => place.name));
      check('chapter: the globe counts 2 finds, and none of the turtles only met', seen.total.startsWith(`${finds.length} of`) && same(seen.places, wanted), JSON.stringify({ seen, wanted }));
      const place = continents.find(other => foundIn(other));
      await tab.evaluate(name => [...document.querySelectorAll('main li button[aria-pressed]')].find(button => button.textContent.startsWith(name)).click(), place.name);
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
    });
    lap('twins');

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
      const globeUp = () => waitFor(() => location.pathname === '/' && document.querySelectorAll('main li button[aria-pressed]').length > 0, 'the globe', 30_000);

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
      check('chapter: a continent game in between is its own, with hearts', other.suspects.every(id => place.speciesIds.includes(id)) && other.seed !== dealt.seed && await evaluate(() => Boolean(document.querySelector('[role=img][aria-label$=hearts]'))), JSON.stringify(other));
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
        await evaluate(n => document.querySelector(`[data-study="${n}"] summary`).scrollIntoView({ block: 'center' }), n);
        await tap(tab, `[data-study="${n}"] summary`);
        await waitFor(n => document.querySelectorAll(`[data-study="${n}"] [data-card]`).length > 0, 'the review to open', 5000, n);
        const seen = await screenOn(tab, 'home');
        // The others are closed, so every card on the page is this round's.
        checkCards(label, seen.cards);
        check(`${label}: each of the round's animals once, in the chapter's order, and no mystery`, same(seen.cards.map(card => card.animal), metInOrder(round)) && seen.cards.every(card => !card.onTop && card.label === null), JSON.stringify(seen.cards.map(({ animal, label: mark }) => [animal, mark])));
        checkLookAlikes(label, index, seen);
        if (round.twins) checkTwins(label, seen);
        check(`${label}: ${metAfter(n).length} turtles are met`, same(await metOn(tab), metAfter(n)), JSON.stringify(await metOn(tab)));
        await screenshot(`21-chapter-home-review-${n}.png`, tab);
        await tap(tab, `[data-study="${n}"] summary`);
        await waitFor(n => document.querySelectorAll(`[data-study="${n}"] [data-card]`).length === 0, 'the review to close', 5000, n);
      }

      await checkCredits(tab, 'chapter: the home', animals, rounds.flatMap(round => [...round.theme.pages, ...reviewPages(round)]));
      await evaluate(() => { for (const study of document.querySelectorAll('[data-study]')) study.open = true; });
      await waitFor(count => document.querySelectorAll('[data-study] [data-card]').length === count, 'all three reviews', 5000, rounds.flatMap(metIn).length);
      await checkFit(tab, 'chapter: the home, reviews open');
      await inBothThemes(tab, async theme => checkAxe(tab, `chapter: the home, reviews open, ${theme}`));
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

    // 6. No such chapter, and the pool as a failure or a content change would leave it, on both pages. The last two log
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
    check('chapter: the checks ran to the end', true);
  } catch (error) {
    check('chapter: the checks ran to the end', false, error.message);
  } finally {
    lap('end');
    console.log(`chapter block: ${report.chapter.laps.end} s`);
  }
}
