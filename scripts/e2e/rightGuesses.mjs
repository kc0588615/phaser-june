// Each right guess is kept once on the device, as a move scouts it (plan 2027-01-01-cc-guess-dots, Design 1 and 5): not one still hidden,
// not a wrong one; the same after a reload, in two tabs, when storage refuses it, and for a round saved before guesses were kept.
// Every move is a planned board's, so what it scouts is known beforehand.
import { GUESS_PREFIX, forgetGuesses, keptGuesses } from './categoryDots.mjs';
import { CARD } from './chapterKeys.mjs';
import { dotsSince, isQuiet, jumps } from './dotsWatch.mjs';
import { dealNow } from './finishedRounds.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { savedRounds } from './savedRounds.mjs';
import { PHONE, gridIn } from './selectionGrid.mjs';
import { inFront, refuseStorage } from './tabs.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** `newTab`: a second tab on the same device; `closeTab` takes it away. */
export async function checkRightGuesses({ tab, newTab, closeTab, base, seed, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const { game, clueNow, setSize } = gridIn(tab, { base, seed, screenshot });
  await game.deal();
  await setSize(PHONE);
  await forgetGuesses(tab);
  const deal = await dealNow(tab);
  const { session: { round: { suspects, orders, mysteryId } } } = game.firstDeal();
  const gem = i => orders[i].gem;
  /** The cell of the `s`th animal and the `i`th question, and the guess that is right or wrong there. */
  const cell = (s, i) => `${suspects[s]}:${orders[i].tag}`;
  const guess = (s, i, right) => ({ [cell(s, i)]: orders[i].row[s] === right ? 'yes' : 'no' });
  const keys = (...cells) => cells.map(([s, i]) => `${deal}:${cell(s, i)}`).sort();

  /** The round from its deal with this board and these guesses. */
  const begin = (at, planned, pencil) => at.resumeWith(save => { save.board = planned.board; save.session.pencil = pencil; }, undefined, game.firstDeal());
  const plan = (...moves) => plannedBoard({ animals: suspects, moves });
  /** Plays a move that must scout exactly these cells; the milliseconds it ran between. */
  const play = async (label, swap, cells, { at = tab, rounds = game } = {}) => {
    const seenNow = () => at.evaluate(() => { const { suspects, orders } = window.__cc.clue(); return orders.flatMap(({ tag, seen }) => suspects.filter((_, s) => seen[s]).map(id => `${id}:${tag}`)); });
    const before = await seenNow(), from = Date.now();
    const { counted } = await rounds.playAnd(swap, () => true);
    await at.evaluate(() => window.__gridRest());
    const scouted = (await seenNow()).filter(key => !before.includes(key)).sort();
    check(`guesses: kept: ${label}: the move scouts what it was laid out for`, counted && same(scouted, cells.map(([s, i]) => cell(s, i)).sort()), JSON.stringify({ counted, scouted }));
    return [from, Date.now()];
  };
  /** The device holds these and nothing else. Returns them. */
  const checkKept = async (label, wanted) => {
    const kept = await keptGuesses(tab);
    check(`guesses: kept: ${label}`, same(Object.keys(kept), wanted), JSON.stringify({ kept, wanted }));
    return kept;
  };
  const checkSame = async (label, before) => { const kept = await keptGuesses(tab); check(`guesses: kept: ${label}`, same(kept, before), JSON.stringify({ kept, before })); };
  const within = (text, [from, to]) => /^\d+$/.test(text ?? '') && Number(text) >= from && Number(text) <= to;
  const reload = () => game.load(() => page('Page.reload'));
  const cardUp = () => waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
  const findIt = async () => { await evaluate(id => window.__nameIt(id), mysteryId); await cardUp(); };

  // ---- One move: a right guess, a wrong one and a cell without one ----

  const three = plan({ gems: [gem(0), gem(1)], beside: suspects[0], above: suspects[1], besideOther: suspects[2] });
  await begin(game, three, { ...guess(0, 0, true), ...guess(1, 0, false), ...guess(3, 0, true), ...guess(3, 2, true), ...guess(4, 3, false) });
  await checkKept('right guesses on hidden answers aren\'t', []);
  const at = await play('one of each', three.swaps[0], [[0, 0], [1, 0], [2, 1]]);
  const first = await checkKept('of a right guess, a wrong one and a cell without one, the right one is, by its deal, animal and question', keys([0, 0]));
  check('guesses: kept: with the time it counted', within(Object.values(first)[0], at), JSON.stringify({ first, at }));
  await reload();
  await checkSame('a reload during the round changes nothing', first);
  await findIt();
  await checkSame('at the round\'s end the right guesses never scouted add nothing', first);
  await reload();
  await cardUp();
  await checkSame('a reload on the round-end card changes nothing', first);
  // As if the round had ended before this release.
  await forgetGuesses(tab);
  await reload();
  await cardUp();
  await checkKept('a round saved on its end card without them: its scouted right guess counts as it loads, no other', keys([0, 0]));
  lap('kept: one move');

  // ---- A round left halfway, and the next game ----

  const two = plan({ gems: [gem(2)], beside: suspects[3], above: suspects[4] });
  await forgetGuesses(tab);
  await begin(game, two, { ...guess(3, 2, true), ...guess(4, 2, true) });
  await play('two right', two.swaps[0], [[3, 2], [4, 2]]);
  const pair = await checkKept('two right guesses of one move are both', keys([3, 2], [4, 2]));
  check('guesses: kept: and share one time', new Set(Object.values(pair)).size === 1, JSON.stringify(pair));
  await page('Page.navigate', { url: `${base}/` });
  await waitFor(() => location.pathname === '/' && document.readyState === 'complete' && window.__globe !== undefined, 'the globe', 60_000);
  await checkSame('a round left for the globe keeps what it had', pair);
  await savedRounds(tab, { base, seed, origin: 'asia' }).deal();
  check('guesses: kept: the next game is another deal', await dealNow(tab) !== deal);
  await checkSame('and the next game\'s deal changes nothing', pair);

  // ---- A round saved before guesses were kept ----

  await game.deal();
  await forgetGuesses(tab);
  await game.resumeWith(({ session }) => {
    for (const [s, i] of [[0, 1], [1, 1], [2, 3], [4, 0]]) session.round.orders[i].seen[s] = true;
    session.pencil = { ...guess(0, 1, true), ...guess(1, 1, false), ...guess(2, 3, true), ...guess(3, 0, true) };
  }, undefined, game.firstDeal());
  await checkKept('a round saved without them resumes, and its scouted right guesses count as it loads', keys([0, 1], [2, 3]));
  const loaded = await dotsSince(tab);
  check('guesses: moments: what a load counts is drawn at once: nothing plays or is said', isQuiet(loaded) && /[12]/.test(jumps(loaded).at(-1)), JSON.stringify(loaded));
  check('guesses: kept: and that round goes on', (await clueNow()).orders[1].seen[0] && await dealNow(tab) === deal);
  lap('kept: left and resumed');

  // ---- Storage that refuses ----

  const lanes = plan({ gems: [gem(0)], beside: suspects[0] }, { gems: [gem(1)], beside: suspects[1] });
  const beginRefused = async pencil => { await forgetGuesses(tab); await begin(game, lanes, pencil); await refuseStorage(tab, GUESS_PREFIX); };
  const allow = () => evaluate(() => { window.__allowStorage(); });
  await beginRefused({ ...guess(0, 0, true), ...guess(1, 1, true) });
  const refusedAt = await play('refused', lanes.swaps[0], [[0, 0]]);
  await checkKept('one that storage refuses isn\'t on the device', []);
  await allow();
  const laterAt = await play('allowed again', lanes.swaps[1], [[1, 1]]);
  const both = await checkKept('it is as soon as a later right guess can be', keys([0, 0], [1, 1]));
  check('guesses: kept: each with the time it counted', within(both[keys([0, 0])[0]], refusedAt) && within(both[keys([1, 1])[0]], laterAt), JSON.stringify({ both, refusedAt, laterAt }));

  await beginRefused(guess(0, 0, true));
  const waitedAt = await play('refused to the end', lanes.swaps[0], [[0, 0]]);
  await findIt();
  await allow();
  await checkKept('the round over, the refused one still waits', []);
  await evaluate(card => { document.querySelector(`${card} .btn-primary`).click(); }, CARD);
  await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the next round', 20_000);
  await evaluate(() => window.__gridRest());
  const waited = await checkKept('it is kept as the next round starts', keys([0, 0]));
  check('guesses: kept: with its own time, not the next round\'s', within(Object.values(waited)[0], waitedAt), JSON.stringify({ waited, waitedAt }));

  await beginRefused(guess(0, 0, true));
  await play('refused, then reloaded', lanes.swaps[0], [[0, 0]]);
  await checkKept('refused once more', []);
  await reload();
  await checkKept('a reload counts the running round\'s again from its save', keys([0, 0]));
  lap('kept: storage');

  // ---- Two tabs on the same deal ----

  await forgetGuesses(tab);
  const tabB = await newTab();
  const gameB = savedRounds(tabB, { base, seed, origin: 'africa' });
  const pencil = { ...guess(0, 0, true), ...guess(3, 0, true) };
  const boardA = plan({ gems: [gem(0)], beside: suspects[0] }), boardB = plan({ gems: [gem(0)], beside: suspects[0], above: suspects[3] });
  await inFront(tabB);
  await gameB.deal();
  await begin(gameB, boardB, pencil);
  await inFront(tab);
  await begin(game, boardA, pencil);
  check('guesses: kept: two tabs stand on the same deal', await dealNow(tab) === deal && await dealNow(tabB) === deal);
  await play('the first tab', boardA.swaps[0], [[0, 0]]);
  const one = await checkKept('the first tab\'s right guess is', keys([0, 0]));
  await inFront(tabB);
  await play('the second tab', boardB.swaps[0], [[0, 0], [3, 0]], { at: tabB, rounds: gameB });
  const all = await checkKept('the second tab\'s other one is too, and the one both had counts once', keys([0, 0], [3, 0]));
  check('guesses: kept: and keeps its first time', all[keys([0, 0])[0]] === Object.values(one)[0], JSON.stringify({ one, all }));
  await closeTab(tabB);
  await inFront(tab);
  lap('kept: two tabs');
}
