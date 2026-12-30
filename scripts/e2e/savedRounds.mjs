// A continent's game put in the tab and dealt from a seed, then changed and loaded again: how a part reaches the case it is
// about without playing to it. A game from ?seed= is never saved, so these start from a save.
export const EXPLORE_KEY = 'cc:explore:game';

/** For one tab (`openPage`): `deal()` starts round 1 of `seed` on `continent`, `resumeWith` loads a saved round with a change made to it. */
export function savedRounds({ page, evaluate, waitFor }, { base, seed, continent }) {
  const path = `/explore/?place=continent:${continent}`;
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
    await reloadWith(EXPLORE_KEY, { v: 1, seed, requested: continent, session: { round: { place: null } }, board: null });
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

  return { load, saved, resumeWith, deal, firstDeal: () => firstDeal, steadyFrames };
}
