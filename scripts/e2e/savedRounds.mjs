// A game on a continent, of an animal group, or with animals from everywhere ("Surprise me"), put in the tab and dealt from a seed, then
// changed and loaded again: how a part reaches the case it is about without playing to it. A game from ?seed= is never saved, so these start from a save.
import { BOARD_KEY, CHAPTER, EXPLORE_PATH as CHAPTER_PATH, RUN_KEY } from './chapterKeys.mjs';

/** In the order a check tries them that needs a round only some deal. */
export const CONTINENTS = ['africa', 'asia', 'north-america', 'south-america', 'oceania'];
/** The animal groups that have rounds. An origin is one of these, a continent, or null: everywhere. */
export const GROUPS = ['mammals', 'birds', 'amphibians'];
export const EXPLORE_KEY = 'cc:explore:game';
/** Seeds tried for a round that is what a check is about. */
export const SEEDS = 500;
/** Tries at one swipe (as in panel.mjs): one within a single long frame is no swipe. */
const SWIPES = 3;

/** What a game deals, by the game's own dealer (one per origin, kept), as useAnimalSession.ts asks it. */
export async function roundDealer(importSrc, animals) {
  const [{ ANIMAL_RULES, bestDecks, newAnimalRound }, { dealRound, dealerFor, drawQuestions, rngAfter }, { continentIn }, { makeBook, prefixOf }, { mulberry32 }] = await Promise.all(['clueGame/animalBoard', 'clueGame/dealer', 'clueGame/origin', 'clueGame/questionMatch', 'lib/seededRng'].map(name => importSrc(`${name}.ts`)));
  const book = makeBook(animals);
  const dealers = new Map();
  const dealerOf = origin => {
    if (!dealers.has(origin)) dealers.set(origin, dealerFor(book, origin, ANIMAL_RULES));
    return dealers.get(origin);
  };
  const tagsOf = round => round.orders.map(order => order.tag);
  /** The first `count` rounds of `seed`'s game, `{ round, boardSeed }` each. `reloaded`: the tab is loaded again on each round's end card. */
  const roundsOf = (origin, seed, { count = 1, reloaded = false } = {}) => {
    const rounds = [];
    let rng = mulberry32(seed);
    for (let roundNo = 1; roundNo <= count; roundNo++) {
      if (reloaded && roundNo > 1) rng = rngAfter(seed, roundNo - 1);
      const last = rounds.length > 0 ? tagsOf(rounds.at(-1).round) : [];
      rounds.push(dealRound(book, ANIMAL_RULES, dealerOf(origin), { seed, roundNo, recent: rounds.map(({ round }) => round.mysteryId), last }, rng));
    }
    return rounds;
  };
  /** The first seed whose first round is what `wanted(kinds, mysteryId, round, seed)` says, `kinds` being those of its questions. Throws when none of `seeds` is, or gives null with `orNull`. */
  const seedFor = (origin, wanted, { seeds = SEEDS, orNull = false } = {}) => {
    for (let tried = 1; tried <= seeds && dealerOf(origin).sets.length > 0; tried++) {
      const [{ round }] = roundsOf(origin, tried);
      if (wanted(tagsOf(round).map(prefixOf), round.mysteryId, round, tried)) return tried;
    }
    if (orNull) return null;
    throw new Error(`none of ${seeds} seeds of ${origin ?? 'everywhere'} deals the round wanted`);
  };
  return {
    roundsOf, seedFor, tagsOf,
    /** The fives an origin deals, one per animal that makes one. */
    fivesOf: origin => dealerOf(origin).sets,
    /** Every deck a five's round may ask, as tags. */
    decksOf: (origin, suspects) => bestDecks(book, suspects, continentIn(dealerOf(origin).origin), ANIMAL_RULES.clues).map(deck => deck.map(clue => clue.tag)),
    /** The questions a dealt round would ask if the round before it didn't count. */
    drawnAlone: (origin, { round, boardSeed }) => drawQuestions(book, ANIMAL_RULES, dealerOf(origin), round.suspects, boardSeed, []),
    /** A dealt round, before any move, with other questions. */
    withQuestions: ({ suspects, mysteryId, place }, questions) => newAnimalRound(book, ANIMAL_RULES, { suspects, mysteryId, place, questions }),
  };
}

/** Only the search of `roundDealer`. */
export const seedFinder = async (importSrc, animals) => (await roundDealer(importSrc, animals)).seedFor;

/** For one tab (`openPage`): `deal()` starts round 1 of `seed` from `origin`, `resumeWith` loads a saved round with a change made to it. */
export function savedRounds({ page, evaluate, waitFor }, { base, seed, origin }) {
  if (origin === undefined) throw new Error('savedRounds needs an origin: null is "Surprise me"');
  const path = `/explore/${origin === null ? '' : GROUPS.includes(origin) ? `?group=${origin}` : `?place=continent:${origin}`}`;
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
    // From another page, a chapter's too, a reload alone would bring that page back.
    if (await evaluate(path => location.pathname + location.search !== path, path)) await load(() => page('Page.navigate', { url: `${base}${path}` }));
    await reloadWith(EXPLORE_KEY, firstDeal ?? { v: 1, seed, requested: origin, session: { round: {} }, board: null });
    if (firstDeal) return;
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

  return { path, load, saved, resumeWith, dealTurtles, playAnd, deal, firstDeal: () => firstDeal, steadyFrames };
}
