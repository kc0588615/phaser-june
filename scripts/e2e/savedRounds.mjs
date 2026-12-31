// A game on a continent, or with animals from everywhere ("Surprise me"), put in the tab and dealt from a seed, then
// changed and loaded again: how a part reaches the case it is about without playing to it. A game from ?seed= is never saved, so these start from a save.
import { BOARD_KEY, CHAPTER, EXPLORE_PATH as CHAPTER_PATH, RUN_KEY } from './chapterKeys.mjs';

/** In the order a check tries them that needs a round only some deal. */
export const CONTINENTS = ['africa', 'asia', 'north-america', 'south-america', 'oceania'];
export const EXPLORE_KEY = 'cc:explore:game';
/** Seeds tried for a round that is what a check is about. */
const SEEDS = 500;
/** Tries at one swipe (as in panel.mjs): one within a single long frame is no swipe. */
const SWIPES = 3;

/** The first seed whose first round on `continent` (null: animals from everywhere) is what `wanted(kinds, mysteryId, round)` says, `kinds`
 *  being those of its questions: dealt as useAnimalSession.ts does, by the game's own dealer (one per continent, kept). Throws when none of `seeds` is, or gives null with `orNull`. */
export async function seedFinder(importSrc, animals) {
  const [{ ANIMAL_RULES }, { dealRound, dealerFor }, { makeBook, poolFor, prefixOf }, { mulberry32 }] = await Promise.all(['clueGame/animalBoard', 'clueGame/dealer', 'clueGame/questionMatch', 'lib/seededRng'].map(name => importSrc(`${name}.ts`)));
  const book = makeBook(animals);
  const dealers = new Map();
  const dealerOn = continent => {
    if (!dealers.has(continent)) dealers.set(continent, dealerFor(book, poolFor(animals, continent), continent, ANIMAL_RULES));
    return dealers.get(continent);
  };
  return (continent, wanted, { seeds = SEEDS, orNull = false } = {}) => {
    const dealer = dealerOn(continent);
    for (let tried = 1; tried <= seeds && dealer.sets.length > 0; tried++) {
      const { round } = dealRound(book, ANIMAL_RULES, dealer, { seed: tried, roundNo: 1, recent: [], last: [] }, mulberry32(tried));
      if (wanted(round.orders.map(order => prefixOf(order.tag)), round.mysteryId, round)) return tried;
    }
    if (orNull) return null;
    throw new Error(`none of ${seeds} seeds on ${continent ?? 'any continent'} deals the round wanted`);
  };
}

/** For one tab (`openPage`): `deal()` starts round 1 of `seed` on `continent` (null: "Surprise me"), `resumeWith` loads a saved round with a change made to it. */
export function savedRounds({ page, evaluate, waitFor }, { base, seed, continent }) {
  const path = continent ? `/explore/?place=continent:${continent}` : '/explore/';
  let firstDeal = null;

  /** Runs `start` and waits for its board. The mark on the old window stops the wait from matching the page before: a navigation resolves before it unloads. */
  const load = async start => {
    await evaluate(() => { window.__ccOldPage = true; });
    await start();
    await waitFor(() => !window.__ccOldPage && document.readyState === 'complete' && window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5 - window.__cc.clue().released.length, 'the board', 60_000);
  };
  const saved = key => evaluate(key => JSON.parse(sessionStorage.getItem(key)), key);
  /** Reloads with `save` stored: written as the page goes, or the game's own last save would replace it. */
  const reloadWith = (key, save) => load(async () => {
    await evaluate((key, save) => window.addEventListener('pagehide', () => sessionStorage.setItem(key, JSON.stringify(save))), key, save);
    await page('Page.reload');
  });
  /** The round saved under `key`, or the one given as `from`, with `change(save)` made to it. */
  const resumeWith = async (change, key = EXPLORE_KEY, from = null) => {
    const save = structuredClone(from ?? await saved(key));
    change(save);
    await reloadWith(key, save);
  };
  /** Round 1 of this seed, before any move, saved in the tab; the first one is kept for the next deals. A save that fits no round is dropped, its seed kept. */
  const deal = async () => {
    if (firstDeal) {
      // From a chapter's page a reload alone would bring the chapter back.
      if (await evaluate(path => location.pathname + location.search !== path, path)) await load(() => page('Page.navigate', { url: `${base}${path}` }));
      await reloadWith(EXPLORE_KEY, firstDeal);
      return;
    }
    await load(() => page('Page.navigate', { url: `${base}${path}` }));
    await reloadWith(EXPLORE_KEY, { v: 1, seed, requested: continent, session: { round: {} }, board: null });
    await waitFor((key, seed) => JSON.parse(sessionStorage.getItem(key))?.seed === seed, 'the seeded round', 10_000, EXPLORE_KEY, seed);
    firstDeal = await saved(EXPLORE_KEY);
  };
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

  /** The turtle chapter's first round, from the deal. */
  const dealTurtles = () => load(async () => {
    await evaluate((runKey, boardKey, run) => window.addEventListener('pagehide', () => { sessionStorage.setItem(runKey, JSON.stringify(run)); sessionStorage.removeItem(boardKey); }), RUN_KEY, BOARD_KEY, { v: 1, chapter: CHAPTER, seed, at: 1 });
    await page('Page.navigate', { url: `${base}${CHAPTER_PATH}` });
  });
  /** Plays a swap and, as soon as its first gems clear, runs `during(...args)` in the page: `did` is what that returns. */
  const playAnd = async (swap, during, ...args) => {
    await steadyFrames();
    return evaluate(async (swap, swipes, during, args) => {
      const cc = window.__cc;
      const cleared = () => cc.events(200).filter(event => event.name === 'gems-matched').length;
      const before = cleared();
      const doing = window.__until(() => cleared() > before, 20_000).then(ok => (ok ? (0, eval)(`(${during})`)(...args) : null));
      let result;
      for (let tries = 1; tries <= swipes; tries++) {
        result = await cc.drag(swap, { input: 'touch', timeoutMs: 30_000 });
        if (result.counted || result.blocked || result.timedOut) break;
      }
      return { counted: result.counted, did: await doing };
    }, swap, SWIPES, String(during), args);
  };

  return { load, saved, resumeWith, dealTurtles, playAnd, deal, firstDeal: () => firstDeal, steadyFrames };
}
