// The five category dots in the grid's corner (plan 2027-01-01-cc-guess-dots, Design 2, 5 and 7): they show the test's own fold of
// the right guesses the device keeps, whatever else is under their prefix, and stand where there is room without moving anything.
// How one fills as it happens, and that it doesn't play again. What is kept, and when: `rightGuesses.mjs`.
import { CATEGORY, DOTS, PER_DOT, TAG, cornerDots, dotsWords, foldKept, forgetGuesses, keptGuesses, plantGuesses, showsLevel } from './categoryDots.mjs';
import { CARD } from './chapterKeys.mjs';
import { shootDots } from './dotsPage.mjs';
import { dotsSince, isQuiet, markDots, riseOf } from './dotsWatch.mjs';
import { SIZES } from './panel.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { DESKTOP, PHONE, gridIn } from './selectionGrid.mjs';

/** A dot's width at each size; 0: none, for want of room or because the menu button stands there. The two widths about the least that holds them, too. */
const DOT_PX = {
  '390x844': 24, '360x800': 20, '375x667': 20, '360x640': 20, '320x720': 0, '320x800': 0, '375x548': 0, '375x568': 20, '320x568': 0, '844x390': 24,
  '768x1024': 24, '900x600': 24, '1024x400': 24, '1024x520': 24, '1024x538': 24, '1024x540': 24, '1280x600': 24, '1280x720': 24, '1280x800': 24, '1280x1080': 24,
  '352x800': 0, '357x800': 0, '358x800': 20,
};
const MORE_SIZES = [[352, 800], [357, 800], [358, 800]];
const levels = steps => ({ ...Object.fromEntries(Object.keys(DOTS).map(category => [category, 0])), ...steps });

export async function checkDotsInCorner({ tab, base, seed, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const { game, setSize } = gridIn(tab, { base, seed, screenshot });
  await game.deal();
  await setSize(PHONE);
  const { session: { round: { suspects, orders, mysteryId } } } = game.firstDeal();
  const reload = () => game.load(() => page('Page.reload'));
  const shows = (label, seen, level) => check(`guesses: dots: ${label}`, showsLevel(seen, level), JSON.stringify({ seen, wanted: dotsWords(level) }));

  // ---- A move ----

  await forgetGuesses(tab);
  await reload();
  const empty = await cornerDots(tab);
  shows('with nothing kept all five are empty', empty, levels({}));
  check('guesses: dots: they have no words to see', empty?.text === '', JSON.stringify(empty?.text));
  const gem = i => orders[i].gem;
  const guess = (s, i, right) => ({ [`${suspects[s]}:${orders[i].tag}`]: orders[i].row[s] === right ? 'yes' : 'no' });
  // First a wrong guess alone, then two right ones in one move.
  const { board, swaps } = plannedBoard({ animals: suspects, moves: [{ gems: [gem(0)], beside: suspects[0] }, { gems: [gem(1)], beside: suspects[1], above: suspects[2] }] });
  await game.resumeWith(save => { save.board = board; save.session.pencil = { ...guess(0, 0, false), ...guess(1, 1, true), ...guess(2, 1, true), ...guess(3, 2, true) }; }, undefined, game.firstDeal());
  shows('guesses not scouted yet fill nothing', await cornerDots(tab), levels({}));
  const play = async swap => { const { counted } = await game.playAnd(swap, () => true); await evaluate(() => window.__gridRest()); return counted; };
  const quiet = (label, seen) => check(`guesses: moments: ${label}: nothing plays or is said`, isQuiet(seen), JSON.stringify(seen));
  const beforeWrong = await markDots(tab);
  const wrong = await play(swaps[0]);
  quiet('a wrong guess', await dotsSince(tab, beforeWrong));
  shows('a wrong one, scouted, fills nothing', wrong ? await cornerDots(tab) : null, levels({}));
  const beforeRight = await markDots(tab);
  const right = await play(swaps[1]);
  const filling = await dotsSince(tab, beforeRight), rise = riseOf(filling, CATEGORY[orders[1].tag.split(':')[0]]);
  check('guesses: moments: a dot two right ones fill rises from empty to full, pops and has a round ring; the others keep still', rise !== null && rise.from === 0 && rise.to === PER_DOT && rise.between >= 3 && rise.onlyRose && rise.largest > 1.2 && rise.ring === 'round', JSON.stringify({ rise, filling }));
  check('guesses: moments: that is no full set, so none is said', filling.set.length === 0, JSON.stringify(filling.set));
  const kept = await keptGuesses(tab), two = foldKept(kept);
  check('guesses: dots: two right ones of one question are kept', right && Object.keys(kept).length === 2 && Object.values(two.level).includes(PER_DOT), JSON.stringify(kept));
  shows('and fill its dot', await cornerDots(tab), two.level);
  // At 340 px they are out of sight, and on a phone on its side the menu button stands there: then they come back.
  const beforeTurns = await markDots(tab);
  for (const size of [[340, 800], PHONE, [667, 375], PHONE]) await setSize(size);
  quiet('the phone turned', await dotsSince(tab, beforeTurns));
  await reload();
  shows('the same after a reload', await cornerDots(tab), two.level);
  quiet('a reload', await dotsSince(tab));
  lap('dots: a move');

  // ---- What is kept, in any state ----

  await game.deal(); // or each load would count that round's two again
  const planted = async (label, guesses, level) => { await plantGuesses(tab, guesses); await reload(); shows(label, await cornerDots(tab), level); };
  await planted('what is no guess of theirs under the prefix is left out', [
    [`1:2:3:${TAG.body}`, '1000'], [`1:2:4:${TAG.range}`, '1000'],
    ['', '1000'], ['junk', '1000'], ['1:2:size:small', '1000'], ['1:2:3:size:', '1000'], ['1:2:3:mood:happy', '1000'], ['1:2:3:constructor:x', '1000'], [`x:2:3:${TAG.life}`, '1000'],
    [`1:2:5:${TAG.habits}`, ''], [`1:2:6:${TAG.habits}`, 'yesterday'], [`1:2:7:${TAG.habits}`, '-5'], [`1:2:8:${TAG.habits}`, '{"at":5}'], [`1:2:9:${TAG.habits}`, '99999999999999999999'],
  ], levels({ body: 1, range: 1 }));

  // Nine guesses, so all but Body are full; then, at one time, the one that completes the set and a second Habitat one. Which is first decides:
  // by the key as text, 10 comes before 9.
  const nine = [...Object.values(TAG).flatMap((tag, i) => [[`5:1:${i}:${tag}`, '1000'], [`5:2:${i}:${tag}`, '1000']])].slice(1);
  const completes = deal => [`${deal}:1:1:${TAG.body}`, '2000'], more = deal => [`${deal}:1:1:${TAG.habitat}`, '2000'];
  for (const [label, tie, level] of [
    ['the one that completes a set first: the other starts the next', [completes(10), more(9)], levels({ habitat: 1 })],
    ['the other first: it is lost on its full dot', [more(10), completes(9)], levels({})],
  ]) {
    for (const [order, guesses] of [['as written', [...nine, ...tie]], ['the other way round', [...nine, ...tie].reverse()]]) {
      check(`guesses: dots: two at one time, ${label}: the test's own fold agrees`, JSON.stringify(foldKept(Object.fromEntries(guesses))) === JSON.stringify({ level, sets: 1 }));
      await planted(`two at one time, ${label} (stored ${order})`, guesses, level);
    }
  }
  lap('dots: what is kept');

  // ---- Every size ----

  const shown = levels({ body: 1, habits: 2, range: 1 });
  await plantGuesses(tab, [[`5:1:1:${TAG.body}`, '1'], [`5:1:1:${TAG.habits}`, '2'], [`5:1:2:${TAG.habits}`, '3'], [`5:1:1:${TAG.range}`, '4']]);
  await reload();
  const layout = () => evaluate(() => [...document.querySelectorAll('table[aria-label="Evidence"], table[aria-label="Evidence"] thead tr, tr[data-suspect], section[aria-label="Game board"], [data-round-panel]')]
    .map(el => { const { left, top, width, height } = el.getBoundingClientRect(); return [left, top, width, height].map(px => Math.round(px * 10) / 10).join(); }).join(' '));
  for (const size of [...SIZES.map(({ size }) => size), ...MORE_SIZES]) {
    const name = size.join('x'), px = DOT_PX[name];
    await setSize(size);
    const seen = await cornerDots(tab);
    if (px === 0) { check(`guesses: dots: at ${name} there are none`, seen === null, JSON.stringify(seen)); continue; }
    shows(`at ${name} they show what is kept`, seen, shown);
    const inside = seen?.dots.every(({ left, top, right, bottom }) => left >= seen.corner.left - 0.5 && right <= seen.corner.right + 0.5 && top >= seen.corner.top - 0.5 && bottom <= seen.moves.top + 0.5);
    check(`guesses: dots: at ${name} five of ${px} px stand in the corner, over the moves left`, seen?.dots.length === 5 && inside && seen.dots.every(({ left, top, right, bottom }, i) => Math.abs(right - left - px) < 0.1 && Math.abs(bottom - top - px) < 0.1 && (i === 0 || left - seen.dots[i - 1].right >= 3.5)), JSON.stringify(seen));
    const withDots = await layout();
    await evaluate(() => { document.querySelector('[data-category-dots]').style.display = 'none'; });
    const without = await layout();
    await evaluate(() => { document.querySelector('[data-category-dots]').style.display = ''; });
    check(`guesses: dots: at ${name} the panel, the grid, its rows and the board stand where they would without them`, withDots === without, JSON.stringify({ withDots, without }));
  }
  lap('dots: every size');

  // ---- The round over, and a chapter ----

  await setSize(PHONE);
  await evaluate(id => window.__nameIt(id), mysteryId);
  await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
  check('guesses: dots: on a phone the corner has none once the round is over: the menu button stands there', await cornerDots(tab) === null);
  await setSize(DESKTOP);
  shows('beside the board they stay', await cornerDots(tab), shown);
  await setSize(PHONE);
  await game.dealTurtles();
  shows('a chapter\'s board shows the same ones', await cornerDots(tab), shown);
  await shootDots({ tab, check, screenshot });
  await forgetGuesses(tab);
  lap('dots: the end, a chapter, the page');
}
