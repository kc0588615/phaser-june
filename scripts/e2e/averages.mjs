// "Your averages" in the field journal: each way a round can end counts once, on the device and on screen; also after a
// reload, in two tabs at the same moment, in a replay, and when storage refuses it. Part of `journal`. The moves are put
// in the save and each round ends by a name or "Skip", so nothing is played.
import { CARD } from './chapterKeys.mjs';
import { ROUND_PREFIX, averagesWanted, dealNow, keptRounds, plantRounds, readAverages } from './finishedRounds.mjs';
import { closeJournal, openJournal } from './journalSheet.mjs';
import { savedRounds } from './savedRounds.mjs';

const OUT_OF_MOVES = '[role=dialog][aria-label="Out of moves"]';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** `seedFor`, `newTab` (a second tab on the same device), `inFront` and `lap` as journal.mjs has them. `classOf`: an animal's class by id, in lower case; `nameOf`: its name as a button says it. */
export async function checkAverages({ tab, newTab, closeTab, inFront, setPhone, base, seedFor, classOf, nameOf, lap, check }) {
  const { evaluate, waitFor } = tab;
  const gameOn = (at, continent, seed) => savedRounds(at, { base, seed, origin: continent });
  const cardUp = at => at.waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
  const clueOf = at => at.evaluate(() => window.__cc.clue());
  const reloadGame = game => game.load(() => tab.page('Page.reload'));
  /** What a kept round says, without when. */
  const saying = kept => Object.fromEntries(Object.entries(kept).map(([deal, { at: _at, ...round }]) => [deal, round]));
  const sorted = rounds => Object.fromEntries(Object.entries(rounds).sort(([a], [b]) => a.localeCompare(b)));
  /** The device against `wanted`, by deal. */
  const checkKept = async (label, wanted) => {
    const kept = await keptRounds(tab);
    check(`journal: averages: ${label}`, same(sorted(saying(kept)), sorted(wanted)), JSON.stringify({ kept, wanted }));
  };
  /** The section against the test's own sums of `rounds`; the journal is closed again after. */
  const checkShown = async (label, rounds) => {
    await openJournal(tab);
    const shown = await readAverages(tab), wanted = averagesWanted(rounds);
    check(`journal: averages: ${label}`, same(shown, wanted), JSON.stringify({ shown, wanted }));
    await closeJournal(tab);
  };
  const today = round => ({ at: new Date().toISOString(), ...round });
  const ofClass = name => (_kinds, mysteryId) => classOf(mysteryId) === name;

  // ---- How a round ends ----

  await plantRounds(tab, {});
  const wanted = {};
  const ENDS = [
    { name: 'a find by name', continent: 'africa', group: 'mammalia', used: 7, found: true },
    { name: 'a wrong name', continent: 'africa', group: 'aves', used: 4, found: false },
    { name: 'a find out of moves', continent: 'asia', group: 'reptilia', out: true, found: true },
    { name: 'a skip out of moves', continent: 'asia', group: 'mammalia', out: true, found: false },
    { name: 'a find in "Surprise me"', continent: null, group: 'amphibia', used: 12, found: true },
  ];
  for (const { name, continent, group, used, out = false, found } of ENDS) {
    const game = gameOn(tab, continent, seedFor(continent, ofClass(group)));
    await game.deal();
    await game.resumeWith(({ session: { round } }) => {
      const movesUsed = out ? round.rules.moves : used;
      Object.assign(round, { movesUsed, movesLeft: round.rules.moves - movesUsed }, out && { status: 'out-of-moves', log: [...round.log, { kind: 'out-of-moves' }] });
    });
    const { mysteryId, suspects, movesUsed, moves } = await clueOf(tab), deal = await dealNow(tab);
    await checkKept(`${name}: before its end it isn't counted`, wanted);
    if (!out) await evaluate(id => window.__nameIt(id), found ? mysteryId : suspects.find(id => id !== mysteryId));
    else {
      await waitFor((sheet, words) => { const button = [...document.querySelectorAll(`${sheet} button`)].find(other => (words === 'Skip' ? other.textContent === words : other.textContent.endsWith(words))); button?.click(); return Boolean(button); }, 'the out-of-moves sheet', 10_000, OUT_OF_MOVES, found ? nameOf(mysteryId) : 'Skip');
    }
    await cardUp(tab);
    wanted[deal] = { place: continent, chapter: null, group, found, moves: out ? moves : used };
    check(`journal: averages: ${name}: the round stood at the moves put there`, movesUsed === wanted[deal].moves, String(movesUsed));
    await checkKept(`${name} counts once, with its place, group and moves`, wanted);
    await reloadGame(game);
    await cardUp(tab);
    await checkKept(`${name}: a reload on the end card adds nothing`, wanted);
  }
  const kept = await keptRounds(tab);
  check('journal: averages: each is dated as it ended', Object.values(kept).every(({ at }) => Date.now() - Date.parse(at) < 15 * 60_000 && Date.parse(at) <= Date.now()), JSON.stringify(Object.values(kept).map(({ at }) => at)));
  await checkShown('all, continents and groups are the test\'s own sums; a loss in no average, "Surprise me" in no continent', Object.values(wanted).map(today));

  // ---- Two tabs, and the same deal again ----

  await plantRounds(tab, {});
  const tabB = await newTab();
  await setPhone(tabB);
  const TABS = [tab, tabB];
  /** Opens the name's last question in a tab; nothing is named yet. */
  const askName = async (at, id) => {
    await inFront(at);
    await at.evaluate(async id => { await window.__holdPill(id); document.querySelector('[role=dialog] button[data-name-it]').click(); }, id);
    await at.waitFor(() => Boolean(document.querySelector('[role=dialog] [data-name-confirm]')), 'the name\'s last question', 5000);
  };
  /** Both answered with yes in one go: a tab behind would run a longer call late. */
  const nameInBoth = () => Promise.all(TABS.map(at => at.evaluate(() => { [...document.querySelectorAll('[role=dialog] [data-name-confirm] button')].find(button => button.textContent !== 'Back').click(); })));
  const endIn = at => at.waitFor(() => window.__cc.clue().end !== null, 'the round to end', 10_000);
  const first = seedFor('africa', ofClass('mammalia'));
  const seeds = { same: [first, first], other: [seedFor('africa', ofClass('aves')), seedFor('africa', ofClass('amphibia'))] };
  const both = {};
  for (const [which, pair] of Object.entries(seeds)) {
    for (const [i, at] of TABS.entries()) {
      await inFront(at);
      await gameOn(at, 'africa', pair[i]).deal();
      const { mysteryId } = await clueOf(at);
      both[await dealNow(at)] = { place: 'africa', chapter: null, group: classOf(mysteryId), found: true, moves: 0 };
      await askName(at, mysteryId);
    }
    await nameInBoth();
    await Promise.all(TABS.map(endIn));
    await checkKept(which === 'same' ? 'the same round named in two tabs at the same moment counts once' : 'two rounds named in two tabs at the same moment both count', both);
  }
  check('journal: averages: those were three deals', Object.keys(both).length === 3, Object.keys(both).join());
  await closeTab(tabB);
  await inFront(tab);
  // Many rounds later a copy of the first comes back, and ends the other way.
  const planted = {
    ...await keptRounds(tab),
    ...Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`${1000 + i}:${i}`, { at: '2026-12-20T12:00:00.000Z', place: 'oceania', chapter: null, group: 'aves', found: i % 2 === 0, moves: i }])),
  };
  await plantRounds(tab, planted);
  const game = gameOn(tab, 'africa', first);
  await game.deal();
  const findIt = async () => { await evaluate(id => window.__nameIt(id), (await clueOf(tab)).mysteryId); await cardUp(tab); };
  /** Names a wrong animal; the round's status after. */
  const loseIt = async () => { const { mysteryId, suspects } = await clueOf(tab); await evaluate(id => window.__nameIt(id), suspects.find(id => id !== mysteryId)); await cardUp(tab); return (await clueOf(tab)).status; };
  const lost = await loseIt();
  check('journal: averages: 60 rounds later, a copy of the first round that ends with a loss changes nothing', lost === 'lost' && await dealNow(tab) in both && same(sorted(await keptRounds(tab)), sorted(planted)), lost);
  await checkShown('63 rounds are summed as the test sums them', Object.values(planted));

  await plantRounds(tab, {});
  const openReplay = () => game.load(() => tab.page('Page.navigate', { url: `${base}/explore/?place=continent:africa&seed=${first}` }));
  await openReplay();
  await findIt();
  const firstDeal = await dealNow(tab), firstFound = { [firstDeal]: { place: 'africa', chapter: null, group: 'mammalia', found: true, moves: 0 } };
  await checkKept('a game with ?seed= counts', firstFound);
  await openReplay();
  const replayed = await loseIt();
  check('journal: averages: the replay deals the same round again, and it ends with a loss', replayed === 'lost' && await dealNow(tab) === firstDeal, replayed);
  await checkKept('a replay that ends otherwise adds nothing, and the first end stays', firstFound);
  lap('averages');

  // ---- Storage that refuses ----
  // The device is emptied after each deal: a tab that holds an ended round counts it again as it loads.

  /** Until the page goes or `__allowRounds()`, storage takes no finished round. */
  const refuseRounds = () => evaluate(prefix => {
    const set = Storage.prototype.setItem;
    window.__allowRounds = () => { Storage.prototype.setItem = set; };
    Storage.prototype.setItem = function setItem(key, text) {
      if (String(key).startsWith(prefix)) throw new DOMException('full', 'QuotaExceededError');
      set.call(this, key, text);
    };
  }, ROUND_PREFIX);
  await game.deal();
  await plantRounds(tab, {});
  await refuseRounds();
  await findIt();
  await checkKept('a round that storage refuses isn\'t on the device', {});
  await checkShown('a round that storage refuses shows for the visit', Object.values(firstFound).map(today));
  // So too for a round that stood on its end card before rounds were kept: its save has ended, and it has no key.
  await reloadGame(game);
  await cardUp(tab);
  await checkKept('loaded again on its end card, a refused round counts', firstFound);
  await game.deal();
  await plantRounds(tab, {});
  await refuseRounds();
  await findIt();
  await evaluate(card => { window.__allowRounds(); document.querySelector(`${card} .btn-primary`).click(); }, CARD);
  await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.state().ready && window.__cc.state().pins.length === 5 && !document.querySelector('section[aria-labelledby="end-title"]'), 'the next round', 20_000);
  await checkKept('the next round dealt, the refused one still waits', {});
  const next = { [await dealNow(tab)]: { place: 'africa', chapter: null, group: classOf((await clueOf(tab)).mysteryId), found: true, moves: 0 } };
  await findIt();
  await checkKept('a refused round is kept as soon as a later round\'s end can be', { ...firstFound, ...next });

  // ---- Texts that are no finished round ----

  const good = { at: '2026-12-20T12:00:00.000Z', place: 'asia', chapter: null, group: 'aves', found: true, moves: 8 };
  const without = key => Object.fromEntries(Object.entries(good).filter(([other]) => other !== key));
  const FAULTS = [
    '', '{', 'null', '5', '"found"', '[]', '{}', ...Object.keys(good).map(without),
    ...Object.entries({
      // JavaScript reads "5" as a day in 2001 and February 31 as March 3.
      at: ['someday', '', '5', '2026-12-20', '2026-02-31T12:00:00.000Z', 5, null], place: ['atlantis', 'toString', '', 5], chapter: ['turtles'], group: ['pisces', 'constructor', 'Aves', null],
      found: ['true', 1, null], moves: [-1, 1.5, '7', 1e300, null],
    }).flatMap(([key, values]) => values.map(value => ({ ...good, [key]: value }))),
    // Without a place, which beside these would be a fault of its own.
    ...['', ' ', 5].map(chapter => ({ ...good, place: null, chapter })),
    ...['dragons', 'turtles', '', 5, null, ['birds'], 'mammals'].map(pickedGroup => ({ ...good, place: null, pickedGroup })), // the last: not the group of its bird
    { ...good, pickedGroup: 'birds' }, { ...good, place: null, chapter: 'turtles', pickedGroup: 'birds' },
  ];
  // Good rounds, but no deal has such a key: a copy of a round would count again.
  const NO_DEALS = ['', '12', ':1', '12:', 'a:1', '12:1:copy', ' 12:1', '-12:1', '1.5:1'];
  const bad = { ...Object.fromEntries(FAULTS.map((fault, i) => [`${2000 + i}:1`, fault])), ...Object.fromEntries(NO_DEALS.map(key => [key, good])) };
  const rounds = { '3000:1': { ...good, more: 'a field nobody knows' }, '3001:2': { ...good, at: '2026-12-22T12:00:00.000Z', place: null, chapter: 'turtles', group: 'reptilia', found: false }, '3002:3': { ...good, place: null, moves: 11, pickedGroup: 'birds' } };
  // A running round that keeps back neither groups nor continents.
  const open = gameOn(tab, 'africa', seedFor('africa', kinds => !['region', 'covering', 'birth'].some(kind => kinds.includes(kind))));
  await open.deal();
  await plantRounds(tab, { ...bad, ...rounds });
  await reloadGame(open);
  await checkShown(`beside ${FAULTS.length} malformed texts and ${NO_DEALS.length} keys that are no deal, the ${Object.keys(rounds).length} good rounds show and nothing else`, Object.values(rounds));
  const own = await dealNow(tab);
  await plantRounds(tab, { ...bad, [own]: '{"at":' });
  await reloadGame(open);
  await checkShown('with only malformed texts and keys, no round is counted yet, and no date is given', []);
  await findIt();
  const { mysteryId } = await clueOf(tab), { at: _at, ...written } = (await keptRounds(tab))[own];
  check('journal: averages: a malformed text under a round\'s own key is written over', same(written, { place: 'africa', chapter: null, group: classOf(mysteryId), found: true, moves: 0 }), JSON.stringify(written));

  // ---- Saves whose end doesn't match their round ----

  const endOf = outcome => ({ outcome, lostBy: outcome === 'lost' ? 'wrong-name' : null, stars: 0, points: 0 });
  const MISFITS = [
    ['playing', {}], ['playing', endOf('lost')], ['playing', 'lost'], ['out-of-moves', endOf('lost')],
    ['found', null], ['found', endOf('lost')], ['found', {}], ['lost', null], ['lost', endOf('found')],
  ];
  const misfit = gameOn(tab, 'africa', first);
  await misfit.deal();
  for (const [status, end] of MISFITS) {
    await plantRounds(tab, {});
    await misfit.resumeWith(({ session }) => {
      Object.assign(session.round, { status, movesUsed: 7, movesLeft: session.round.rules.moves - 7 });
      session.end = end;
    }, undefined, misfit.firstDeal());
    const now = { ...await evaluate(card => { const { status, end, movesUsed } = window.__cc.clue(); return { status, end, movesUsed, card: Boolean(document.querySelector(card)) }; }, CARD), kept: await keptRounds(tab) };
    check(`journal: averages: a save that says ${status} with the end ${JSON.stringify(end?.outcome ?? end)} is dropped: a new round, no end card, nothing counted`, same(now, { status: 'playing', end: null, movesUsed: 0, card: false, kept: {} }), JSON.stringify(now));
  }
  lap('averages: storage');
  return { ends: wanted, tabs: both };
}
