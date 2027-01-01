// Animal groups (plan 2027-01-01-cc-group-mode): a group's game at its own address, what wins when an address names more
// than one game, the notice for a group that isn't one, and which saved rounds come back: only one dealt from what the
// address asks for, with animals of the group alone. Also a continent with too few animals, which deals from everywhere.
// What a group's round gives away and what is kept of it: `groupRounds.mjs`. The groups on the globe: `groupsOnGlobe.mjs`.
// No number of today's content: what to expect is worked out from the pool the server answers.
import { inBothThemes } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { checkGroupRounds } from './groupRounds.mjs';
import { checkGlobeOnGroups, checkGroupsOnGlobe } from './groupsOnGlobe.mjs';
import { EXPLORE_KEY, GROUPS, roundDealer, savedRounds } from './savedRounds.mjs';

/** Said here, not read from the game's table: a group's name on screen and the pool's own word for its class. */
const NAME = { mammals: 'Mammals', birds: 'Birds', amphibians: 'Amphibians' };
const CLASS_OF = { mammals: 'mammalia', birds: 'aves', amphibians: 'amphibia' };
const APP = 'Critter Connect';
/** The fewest animals a continent's rounds are dealt from; with fewer they are dealt from everywhere. */
const FEWEST = 12;
const NO_GROUP = 'There\'s no animal group by that name.';
/** One game after another in one tab: each mustn't pick up the one before. Every change to or from a group is in it once; the part `game` has one between a continent and everywhere. */
const TURNS = ['birds', null, 'mammals', 'africa', 'birds', 'amphibians'];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const titleOf = name => (name ? `${name} · ${APP}` : APP);
const told = origin => origin ?? 'Surprise me';

/** In the page: the round and what the screen calls it. */
const readGame = () => {
  const { roundNo, suspects, mysteryId, marked, orders, seed } = window.__cc.clue();
  return { roundNo, suspects, mysteryId, marked, tags: orders.map(order => order.tag), seed, title: document.title, h1: document.querySelector('h1')?.textContent ?? null };
};
const roundIn = ({ suspects, mysteryId, tags }) => [suspects, mysteryId, tags];

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkGroups({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.groups = { laps: {} };
  let lapAt = t0;
  /** Seconds since the last lap, kept under `name`. */
  const lap = name => { report.groups.laps[name] = Math.round((Date.now() - lapAt) / 1000); lapAt = Date.now(); };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const openTab = async () => {
    const opened = await openPage(browser, browserContextId);
    watch(opened.sessionId);
    await setUpPage(opened.page);
    return opened;
  };
  try {
    const pool = await (await fetch(`${base}/api/clue-game/pool/`)).json();
    const [{ animalsFromPool }, { CONTINENT_NAMES }, { traitLabel }, { JOURNAL_STORAGE_KEY }] = await Promise.all(['clueGame/questionMatchContent', 'clueGame/regions', 'clueGame/questionMatch', 'clueGame/journal'].map(name => importSrc(`${name}.ts`)));
    const animals = animalsFromPool(pool);
    const dealer = await roundDealer(importSrc, animals);
    const membersOf = group => new Set(pool.species.filter(({ className }) => className?.toLowerCase() === CLASS_OF[group]).map(({ id }) => id));
    /** What the screen is called in a game dealt from `origin`. */
    const nameOf = origin => NAME[origin] ?? CONTINENT_NAMES[origin] ?? null;

    const tab = await openTab();
    const { page, evaluate, waitFor } = tab;
    const gameOf = origin => savedRounds(tab, { base, seed, origin });
    const { load } = gameOf(null);
    /** Opens an address whose game has a board. */
    const open = path => load(() => page('Page.navigate', { url: `${base}${path}` }));
    const read = () => evaluate(readGame);
    /** Opens the menu, reads its title and its replay line, and closes it. */
    const readMenu = async shot => {
      await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
      await waitFor(() => Boolean(document.querySelector('[role=dialog] nav[aria-label="Go to"]')), 'the menu', 5000);
      const menu = await evaluate(() => {
        const dialog = document.querySelector('[role=dialog]');
        const line = [...dialog.querySelectorAll('p')].map(p => p.textContent).find(text => text.includes('replay these animals at')) ?? '';
        return { title: dialog.querySelector('h2').textContent, replay: line.split(' at ')[1] ?? null };
      });
      if (shot) await inBothThemes(tab, theme => screenshot(`${shot}-${theme}.png`, tab));
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; document.querySelector('[role=dialog] button[aria-label="Close"]').click(); });
      await waitFor(() => !document.querySelector('[role=dialog]'), 'the menu to close', 5000);
      return menu;
    };
    /** Rules out an animal that isn't the mystery and waits until the tab has kept it. */
    const mark = async ({ suspects, mysteryId }) => {
      const out = suspects.find(id => id !== mysteryId);
      await evaluate(id => window.__slidePill(id, 120), out);
      await waitFor((key, id) => JSON.parse(sessionStorage.getItem(key))?.session.round.marked.includes(id), 'the mark to be saved', 5000, EXPLORE_KEY, out);
      return out;
    };
    const reload = () => load(() => page('Page.reload'));

    // ---- Each group by its address ----

    for (const group of GROUPS) {
      const label = `groups: /explore/?group=${group}`, members = membersOf(group), name = nameOf(group);
      const [{ round, boardSeed }] = dealer.roundsOf(group, seed);
      const game = gameOf(group);
      await game.deal();
      const seen = await read(), menu = await readMenu(group === 'birds' ? '60-groups-menu' : null);
      check(`${label}: the page's title, its heading and the menu say ${name}`, same([seen.title, seen.h1, menu.title], [titleOf(name), name, name]), JSON.stringify({ seen, menu }));
      check(`${label}: all five animals are ${group}`, members.size > 0 && new Set(seen.suspects).size === 5 && seen.suspects.every(id => members.has(id)), seen.suspects.join());
      check(`${label}: it is the round the dealer gives for the seed, on the board of that group`, same(roundIn(seen), [round.suspects, round.mysteryId, dealer.tagsOf(round)]) && game.firstDeal().session.boardSeed === boardSeed, JSON.stringify(seen));
      check(`${label}: the menu's address to replay it names the group and the seed`, menu.replay === `/explore/?group=${group}&seed=${seed}`, menu.replay);
      if (group === 'birds') await inBothThemes(tab, theme => screenshot(`60-groups-birds-${theme}.png`, tab));
      await open(menu.replay);
      const again = await read();
      check(`${label}: that address deals the same round again, under the same name`, same(roundIn(again), roundIn(seen)) && again.title === titleOf(name), JSON.stringify(again));
    }
    lap('by address');

    // ---- Other addresses ----

    await open('/explore/?group=birds&place=continent:africa');
    const both = await read();
    check('groups: an address with a group and a place plays the group', both.title === titleOf(NAME.birds) && both.suspects.every(id => membersOf('birds').has(id)), JSON.stringify(both));
    await open('/explore/?place=country:ken');
    const country = await read();
    check('groups: an old link to a country still plays its continent', country.title === titleOf(CONTINENT_NAMES.africa), country.title);
    // Names every object has, which a continent's name must not be looked up by.
    const [{ round: anywhere }] = dealer.roundsOf(null, seed);
    for (const key of ['constructor', '__proto__']) {
      const dealt = await open(`/explore/?place=continent:${key}&seed=${seed}`).then(read, () => null);
      check(`groups: /explore/?place=continent:${key} is no continent, so it deals "Surprise me"`, dealt?.title === titleOf(null) && same(roundIn(dealt), [anywhere.suspects, anywhere.mysteryId, dealer.tagsOf(anywhere)]), JSON.stringify(dealt));
    }

    /** Opens an address that shows no board, in a tab of its own, and hands over what it asked the server for. */
    const withoutBoard = async (path, run) => {
      const other = await openTab(), asked = [];
      browser.on(({ sessionId, method, params }) => { if (sessionId === other.sessionId && method === 'Network.requestWillBeSent' && params.request.url.startsWith(`${base}/api/`)) asked.push(params.request.url); });
      await other.page('Page.navigate', { url: `${base}${path}` });
      await run(other, asked);
      await browser.send('Target.closeTarget', { targetId: other.targetId });
    };
    await withoutBoard('/explore/?chapter=turtles&group=birds', async other => {
      const opened = await other.waitFor(() => Boolean(document.querySelector('[data-screen="primer"]')), 'the chapter', 30_000).catch(() => false);
      check('groups: an address with a chapter and a group opens the chapter', opened === true);
    });
    for (const key of ['dragons', '', 'Birds', 'turtles']) await withoutBoard(`/explore/?group=${key}`, async (other, asked) => {
      const notice = await other.waitFor(() => {
        const alert = document.querySelector('main [role="alert"]'), link = document.querySelector('main a');
        return alert && { text: alert.textContent.trim(), link: link?.getAttribute('href') ?? null, way: link?.textContent ?? null, opened: Boolean(document.querySelector('canvas, [data-screen]')) };
      }, 'the notice', 30_000).catch(() => null);
      check(`groups: /explore/?group=${key} says there is no such group, with the way to the globe, and asks for nothing`, same(notice, { text: NO_GROUP, link: '/', way: 'Back to the globe', opened: false }) && asked.length === 0, JSON.stringify({ notice, asked }));
      if (key === 'dragons') await inBothThemes(other, theme => screenshot(`61-groups-notice-${theme}.png`, other));
    });
    lap('other addresses');

    // ---- A saved round comes back only to the game it was dealt for ----

    await gameOf(TURNS[0]).deal();
    for (const [i, origin] of TURNS.entries()) {
      const game = gameOf(origin), name = told(origin);
      if (i > 0) {
        const before = await read();
        await open(game.path);
        const fresh = await read(), [{ round }] = dealer.roundsOf(origin, before.seed);
        check(`groups: after a round of ${told(TURNS[i - 1])}, ${name} starts afresh (turn ${i})`, before.marked.length === 1 && fresh.marked.length === 0 && fresh.title === titleOf(nameOf(origin)) && same(roundIn(fresh), [round.suspects, round.mysteryId, dealer.tagsOf(round)]), JSON.stringify({ before, fresh }));
      }
      const started = await read(), out = await mark(started);
      await reload();
      const kept = await read();
      check(`groups: a reload keeps a round of ${name} and its mark (turn ${i})`, same(kept, { ...started, marked: [out] }), JSON.stringify({ started, out, kept }));
    }
    lap('resume');

    // Saves as the game wrote them before there were groups: the fields and `requested` written out here.
    for (const requested of ['africa', null]) {
      const game = gameOf(requested);
      await game.deal();
      const { session } = game.firstDeal(), out = session.round.suspects.find(id => id !== session.round.mysteryId);
      const old = { v: 1, seed, requested, session: { ...session, round: { ...session.round, marked: [out] } }, board: null, rowOrder: null, firstFind: null };
      await game.resumeWith(() => {}, EXPLORE_KEY, old);
      const resumed = await read();
      check(`groups: a game saved before there were groups, of ${told(requested)}, is picked up`, same([resumed.suspects, resumed.mysteryId, resumed.marked], [session.round.suspects, session.round.mysteryId, [out]]), JSON.stringify(resumed));
    }

    // ---- A saved round with an animal from outside the group ----

    // A swapped suspect alone would prove nothing: its answers no longer match, and such a save is dropped anyway. So a good round of four birds and a mammal.
    const mixed = dealer.fivesOf('birds').flatMap(five => [...membersOf('mammals')].map(mammal => [...five.slice(1), mammal].sort((a, b) => a - b))).find(five => dealer.decksOf(null, five).length > 0);
    if (!mixed) throw new Error('no four birds and a mammal make a round');
    const mixedRound = dealer.withQuestions({ suspects: mixed, mysteryId: mixed.find(id => membersOf('birds').has(id)), place: null }, dealer.decksOf(null, mixed)[0]);
    const mixedOut = mixed.find(id => id !== mixedRound.mysteryId);
    report.groups.mixed = { suspects: mixed, mysteryId: mixedRound.mysteryId };
    for (const origin of [null, 'birds']) {
      const game = gameOf(origin);
      await game.deal();
      const first = await read();
      await game.resumeWith(save => { Object.assign(save, { board: null, rowOrder: null }); save.session.round = { ...mixedRound, marked: [mixedOut] }; });
      const seen = await read();
      if (origin === null) check('groups: a saved round of four birds and a mammal is a good one: "Surprise me" picks it up', same([seen.suspects, seen.mysteryId, seen.marked], [mixed, mixedRound.mysteryId, [mixedOut]]), JSON.stringify(seen));
      else check('groups: the same round saved as birds is dropped, and the birds start afresh', same(roundIn(seen), roundIn(first)) && seen.marked.length === 0, JSON.stringify({ first, seen }));
    }
    lap('old saves, from outside');

    // ---- A continent with too few animals ----

    const small = Object.keys(CONTINENT_NAMES).find(key => animals.filter(({ continents }) => continents.includes(key)).length < FEWEST);
    report.groups.smallContinent = small ?? `none: every continent has ${FEWEST} animals or more`;
    if (small) {
      const label = `groups: ${small}, with under ${FEWEST} animals`;
      await gameOf(small).deal();
      const seen = await read(), menu = await readMenu(), [{ round }] = dealer.roundsOf(null, seed);
      check(`${label}: the round is dealt from everywhere`, same(roundIn(seen), [round.suspects, round.mysteryId, dealer.tagsOf(round)]), JSON.stringify(seen));
      check(`${label}: the title, the heading, the menu and the address to replay it name no place`, same([seen.title, seen.h1, menu], [APP, APP, { title: APP, replay: `/explore/?seed=${seed}` }]), JSON.stringify({ seen, menu }));
      const out = await mark(seen);
      await reload();
      const kept = await read();
      check(`${label}: a reload keeps the round and its mark`, same(kept, { ...seen, marked: [out] }), JSON.stringify(kept));
    }
    lap('small continent');

    await checkGroupRounds({ tab, base, seed, dealer, pool, animals, membersOf, small, traitLabel, journalKey: JOURNAL_STORAGE_KEY, lap, check, report, screenshot });
    const onGlobe = { browser, tab, base, pool, membersOf, journalKey: JOURNAL_STORAGE_KEY, lap, check, screenshot };
    await checkGroupsOnGlobe(onGlobe);
    await checkGlobeOnGroups(onGlobe);
    check('groups: the checks ran to the end', true);
  } catch (error) {
    check('groups: the checks ran to the end', false, error.message);
  } finally {
    await browser.send('Target.disposeBrowserContext', { browserContextId });
    report.groups.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`groups part: ${report.groups.seconds} s, ${JSON.stringify(report.groups.laps)}`);
  }
}
