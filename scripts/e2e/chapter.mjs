// A chapter's run (plan 2026-12-25-cc-turtle-badge) on a phone: each round's primer, board and review on /explore/, in one
// go, then the way to the final match. Round 1 is lost and the others won, by naming (the continent game covers the gems).
// It reloads at every kind of step. The words are read from the chapter's copy file by id, so new words break nothing.
// Each part has a browser context of its own.
import { openPage } from '../cdp.mjs';

const CHAPTER = 'turtles-new';
const RUN_KEY = 'cc:chapter:run';
const BOARD_KEY = 'cc:chapter:board';
const MATCH_KEY = 'cc:chapter:match';
const EXPLORE_KEY = 'cc:explore:game';
const EXPLORE_PATH = `/explore/?chapter=${CHAPTER}`;
const REVIEW_PATH = `/review/?chapter=${CHAPTER}`;
const CARD = 'section[aria-labelledby="end-title"]';
/** What only a trail has. "Trail camera" is the game's story, and an animal's field notes may speak of scent trails. */
const TRAIL_WORDS = /\b(hearts?|trails?|scores?|points?|streaks?)\b/i;
/** Personal bests no chapter round may touch. */
const BESTS = { bestScore: 5, bestStreak: 1 };

/** `importSrc` loads a `src/` module; `watch(sessionId)` adds a tab to the run's console checks. */
export async function checkChapters({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.chapter = { rounds: [] };
  const lap = part => { (report.chapter.laps ??= {})[part] = Math.round((Date.now() - t0) / 1000); };

  /** Runs `run(tab)` on a new tab in a context of its own; its console errors count. */
  const inContext = async run => {
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    try {
      const tab = await openPage(browser, browserContextId);
      watch(tab.sessionId);
      await setUpPage(tab.page);
      return await run(tab);
    } finally {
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
    const [{ chapterByKey }, { copyId, textOf }, { mysteriesOf }, { metIn }, { JOURNAL_STORAGE_KEY, RECORDS_STORAGE_KEY }] = await Promise.all(
      ['clueGame/chapters.ts', 'clueGame/chapterCopy.ts', 'clueGame/chapterRun.ts', 'clueGame/chapterRules.ts', 'clueGame/journal.ts'].map(importSrc));
    const { species } = await (await fetch(`${base}/api/clue-game/pool/`)).json();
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
      const wrong = seen.cards.filter(({ animal, text, signature, alt, loaded, noPhoto }) => !text.includes(nameOf(animal)) || signature !== say(copyId.signature(animal))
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
      const { lookAlikes, note } = chapter.rounds[round];
      const { like } = lookAlikes[mystery];
      checkScreen(label, seen, say('title.review', { n: round + 1 }), say('round.progress', { n: round + 1, total }));
      check(`${label}: names the mystery`, seen.heading.endsWith(say('review.mystery', { name: nameOf(mystery) })), seen.heading);
      check(`${label}: each of the round's animals once`, same(sorted(seen.cards.map(card => card.animal)), sorted(metIn(chapter.rounds[round]))), JSON.stringify(seen.cards.map(card => card.animal)));
      const top = seen.cards.filter(card => card.onTop);
      check(`${label}: the mystery on top, beside the one it is easiest to confuse with`, same(top.map(card => card.animal), [mystery, like]) && top[0].top === top[1].top && top[1].label === say('review.lookAlike'), JSON.stringify(top.map(({ animal, top: at, label: mark }) => [animal, at, mark])));
      const wrong = seen.cards.filter(({ animal, lookAlike }) => lookAlike !== (lookAlikes[animal] ? say(copyId.lookAlike(round, animal), { name: nameOf(lookAlikes[animal].like) }) : null));
      check(`${label}: each card says what it is easy to confuse with`, wrong.length === 0, JSON.stringify(wrong));
      check(`${label}: ${note ? 'explains the surprising answer' : 'has no note'}`, seen.note === (note ? say(copyId.note(round)) : null), String(seen.note));
      if (round === 0) checkTwins(label, seen);
    };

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
    check('chapter: the checks ran to the end', true);
  } catch (error) {
    check('chapter: the checks ran to the end', false, error.message);
  } finally {
    lap('end');
    console.log(`chapter block: ${report.chapter.laps.end} s`);
  }
}
