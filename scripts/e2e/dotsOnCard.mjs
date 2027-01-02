// The category dots on the round-end card, with what the round itself filled, and in the field journal (plan 2027-01-01-cc-guess-dots,
// Design 5, 7 and 8). A set is its completing guess's: not another tab's, not an earlier play's of the same deal. Only such a set plays in the
// grid's corner and is said.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { CATEGORY, DOTS, GUESS_PREFIX, PER_DOT, TAG, dotsIn, dotsWords, foldKept, forgetGuesses, gainOf, keptGuesses, plantGuesses, showsLevel } from './categoryDots.mjs';
import { CARD } from './chapterKeys.mjs';
import { dotsSince, isQuiet, jumps, markDots, riseOf, setOf } from './dotsWatch.mjs';
import { dealNow } from './finishedRounds.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { savedRounds } from './savedRounds.mjs';
import { PHONE, gridIn } from './selectionGrid.mjs';
import { inFront } from './tabs.mjs';
import { tooWide } from './tooWide.mjs';

const NARROW = [320, 720];
const NOTE = 'A right guess counts once, when you scout it, if its dot isn\'t full.';
const IN_JOURNAL = `${JOURNAL} [data-journal-dots]`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sum = steps => Object.values(steps).reduce((total, n) => total + n, 0);

/** `newTab`: a second tab on the same device; `closeTab` takes it away. */
export async function checkDotsOnCard({ tab, newTab, closeTab, base, seed, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const { game, setSize } = gridIn(tab, { base, seed, screenshot });
  await game.deal();
  await setSize(PHONE);
  await forgetGuesses(tab);
  const deal = await dealNow(tab);
  const { session: { round: { suspects, orders, mysteryId } } } = game.firstDeal();
  const gem = i => orders[i].gem;
  const category = CATEGORY[orders[0].tag.split(':')[0]];
  const guess = (s, i, right) => ({ [`${suspects[s]}:${orders[i].tag}`]: orders[i].row[s] === right ? 'yes' : 'no' });
  const keyOf = (s, i) => `${deal}:${suspects[s]}:${orders[i].tag}`;
  /** `sets` full sets, then every dot full but those in `last`, which stand at its levels; all of other deals, long ago. */
  const almost = (sets, last) => Array.from({ length: sets + 1 }, (_, n) => Object.entries(TAG).flatMap(([name, tag]) => Array.from({ length: n === sets ? last[name] ?? PER_DOT : PER_DOT }, (_, i) => [`${900 + n}:${i + 1}:1:${tag}`, String(1000 + n)]))).flat();
  const begin = (planned, pencil, change = () => {}) => game.resumeWith(save => { save.board = planned?.board ?? null; save.session.pencil = pencil; change(save); }, undefined, game.firstDeal());
  /** Returns when it began, for `dotsSince`. */
  const play = async (label, swap) => {
    const from = await markDots(tab), { counted } = await game.playAnd(swap, () => true);
    await evaluate(() => window.__gridRest());
    check(`guesses: card: ${label}: the move is played`, counted);
    return from;
  };
  const SET_SAID = n => `All five category dots are full: full set number ${n}! They start again.`;
  const reload = () => game.load(() => page('Page.reload'));
  const cardUp = () => waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
  const findIt = async () => { await evaluate(id => window.__nameIt(id), mysteryId); await cardUp(); };

  /** The card's part about guesses, as it reads. */
  const readCard = async () => ({
    dots: await dotsIn(tab, CARD),
    ...await evaluate(card => {
      const words = name => document.querySelector(`${card} [${name}]`)?.textContent ?? null;
      return { fullSet: words('data-full-set'), note: words('data-dots-note'), right: Number(document.querySelector(`${card} [data-guesses]`)?.dataset.guesses.split('/')[0] ?? 0) };
    }, CARD),
  });
  /** The card against the test's own fold; `isMine`: which kept guesses this play of the round counted. Returns the gain. */
  const checkCard = async (label, isMine) => {
    const kept = await keptGuesses(tab), { level } = foldKept(kept), gain = gainOf(kept, isMine), card = await readCard();
    const wanted = {
      under: Object.keys(DOTS).map(name => (gain.filled[name] ? `+${gain.filled[name]}` : '')),
      fullSet: gain.fullSet === null ? null : `Full set number ${gain.fullSet}!`, note: sum(gain.filled) < card.right ? NOTE : null,
    };
    check(`guesses: card: ${label}`, showsLevel(card.dots, level, gain.filled) && same({ under: card.dots.under, fullSet: card.fullSet, note: card.note }, wanted), JSON.stringify({ card, wanted, words: dotsWords(level, gain.filled) }));
    return { gain, card };
  };
  const ofDeal = key => key.startsWith(`${deal}:`);

  const readJournal = async () => ({
    dots: await dotsIn(tab, IN_JOURNAL),
    ...await evaluate((section, journal) => {
      const at = document.querySelector(section), averages = document.querySelector(`${journal} [data-averages]`);
      return { heading: at.querySelector('h3').textContent, sets: at.querySelector('[data-full-sets]').textContent, how: at.querySelector(':scope > p').textContent, above: Boolean(averages && at.compareDocumentPosition(averages) & Node.DOCUMENT_POSITION_FOLLOWING) };
    }, IN_JOURNAL, JOURNAL),
  });
  const checkJournal = async (label, sets) => {
    const { level, sets: folded } = foldKept(await keptGuesses(tab)), read = await readJournal();
    check(`guesses: journal: ${label}`, showsLevel(read.dots, level) && same(read.dots.under, Object.values(DOTS)) && read.heading === 'Category dots' && read.sets === sets && folded === (parseInt(sets, 10) || 0) && read.above
      && read.how === `Guess an animal's answer, then scout it. ${PER_DOT} right guesses fill a dot, five full dots make a set. Not every place asks about all five.`, JSON.stringify({ read, level, folded }));
  };
  /** axe on a phone; there and on the narrowest, pictures in both themes and nothing wider than its box. */
  const look = async (name, scope, scroller) => {
    for (const size of [PHONE, NARROW]) {
      await setSize(size);
      await evaluate(selector => document.querySelector(selector).scrollIntoView({ block: 'center' }), `${scope} [data-category-dots]`);
      const wide = await evaluate(tooWide, scroller);
      check(`guesses: ${name}: at ${size[0]} px nothing scrolls sideways`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
      await inBothThemes(tab, async theme => {
        if (size === PHONE) {
          const axe = await runAxe(tab, AXE_TAGS, scope);
          check(`guesses: ${name}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
        }
        await screenshot(`72-dots-${name}-${size[0]}-${theme}.png`, tab);
      });
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    }
    await setSize(PHONE);
  };

  // ---- A round with no guesses, and a journal with no set ----

  await begin(null, {});
  await findIt();
  const { card: blank } = await checkCard('a round without guesses: the dots alone', ofDeal);
  check('guesses: card: nothing else is said of them', blank.right === 0 && blank.fullSet === null && blank.note === null && blank.dots?.text === '', JSON.stringify(blank));
  await openJournal(tab);
  await checkJournal('without a guess: five empty dots and no set, above the averages', 'No full set yet');
  await closeJournal(tab);

  // ---- The round completes a set ----

  const both = plannedBoard({ animals: suspects, moves: [{ gems: [gem(0)], beside: suspects[0], above: suspects[1] }] });
  await plantGuesses(tab, almost(2, { [category]: 0 }));
  await begin(both, { ...guess(0, 0, true), ...guess(1, 0, true), ...guess(2, 0, false) });
  const completing = await dotsSince(tab, await play('two right', both.swaps[0])), set = setOf(completing);
  check('guesses: moments: a full set: all five stand full for about 2.4 s, then start again, once', set !== null && set.ms > 2000 && set.ms < 3200 && /0/.test(set.before) && set.after === '00000' && !set.again, JSON.stringify({ set, completing }));
  check('guesses: moments: one wave goes across them', set !== null && set.wave.every(([at, scale], i) => scale > 1.1 && (i === 0 || at > set.wave[i - 1][0])), JSON.stringify(set));
  check('guesses: moments: it is said once, and the move\'s own message too', same(completing.set, [SET_SAID(3)]) && completing.status.some(words => words.includes('You called it!')), JSON.stringify([completing.set, completing.status]));
  await findIt();
  const { gain: whole, card: full } = await checkCard('two right guesses fill the last dot: "+2" under it, and the set by its number', ofDeal);
  check('guesses: card: that is the third set, and no line about guesses that didn\'t count', whole.filled[category] === 2 && sum(whole.filled) === 2 && full.fullSet === 'Full set number 3!' && full.note === null, JSON.stringify({ whole, full }));
  await look('card', CARD, `${CARD} [role="region"]`);
  const shown = await readCard();
  await reload();
  await cardUp();
  const again = await readCard();
  const words = ({ dots, ...rest }) => ({ ...rest, words: dots?.words, under: dots?.under, level: dots?.level });
  check('guesses: card: the same words after a reload', same(words(again), words(shown)), JSON.stringify({ again, shown }));
  await openJournal(tab);
  await checkJournal('three sets, and the dots start again', '3 full sets');
  await look('journal', IN_JOURNAL, `${JOURNAL} [data-journal-scroller]`);
  await closeJournal(tab);
  check('guesses: moments: nothing of it is said again after that reload', (await dotsSince(tab)).set.length === 0);
  const beforeNext = await markDots(tab);
  await evaluate(card => { document.querySelector(`${card} .btn-primary`).click(); }, CARD);
  await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the next round', 20_000);
  const next = await dotsSince(tab, beforeNext);
  check('guesses: moments: the next round: nothing plays or is said', isQuiet(next) && jumps(next).at(-1) === '00000', JSON.stringify(next));
  lap('dots: the card and the journal');

  // ---- Another tab completes the set ----

  const one = plannedBoard({ animals: suspects, moves: [{ gems: [gem(0)], beside: suspects[0] }] });
  await plantGuesses(tab, almost(0, { [category]: PER_DOT - 1 }));
  await begin(one, guess(0, 0, true));
  await evaluate((key, at) => localStorage.setItem(key, at), `${GUESS_PREFIX}800:1:1:${TAG[category]}`, String(await evaluate(() => Date.now())));
  const own = await dotsSince(tab, await play('after another tab\'s set', one.swaps[0])), step = riseOf(own, category);
  check('guesses: moments: another tab\'s set isn\'t celebrated or said here', own.set.length === 0 && step !== null && !own.states.slice(1).some(({ dots }) => dots.every(({ level }) => level === PER_DOT)), JSON.stringify(own));
  check('guesses: moments: this move\'s own step rises from empty to half with a small pop and no ring', step !== null && step.from === 0 && step.to === 1 && step.between >= 3 && step.onlyRose && step.largest > 1.05 && step.largest < 1.2 && !step.ring, JSON.stringify({ step, own }));
  await findIt();
  const { gain: after, card: others } = await checkCard('another tab\'s guess completes the set during the round: this round has its own "+1" and no set', ofDeal);
  await screenshot('72-dots-card-partway.png', tab);
  check('guesses: card: and the dots have started again', after.filled[category] === 1 && others.fullSet === null && foldKept(await keptGuesses(tab)).sets === 1, JSON.stringify({ after, others }));
  await openJournal(tab);
  await checkJournal('that set is there, one', '1 full set');
  await closeJournal(tab);

  // ---- A full dot ----

  await plantGuesses(tab, Array.from({ length: PER_DOT }, (_, i) => [`700:${i + 1}:1:${TAG[category]}`, '1000']));
  await begin(one, guess(0, 0, true));
  const onFull = await dotsSince(tab, await play('on a full dot', one.swaps[0]));
  check('guesses: moments: a right guess on a full dot: nothing plays or is said', isQuiet(onFull) && jumps(onFull).length === 1, JSON.stringify(onFull));
  await findIt();
  const { gain: lost, card: told } = await checkCard('a right guess on a full dot: no "+", and the line that says why', ofDeal);
  check('guesses: card: it was right, and kept', told.right === 1 && sum(lost.filled) === 0 && told.note === NOTE && keyOf(0, 0) in await keptGuesses(tab), JSON.stringify({ lost, told }));

  // ---- With reduced motion ----

  // All full but for what the two moves fill: a step each, or both of one dot.
  const steps = [category, CATEGORY[orders[1].tag.split(':')[0]]];
  const atFirst = Object.fromEntries(Object.keys(DOTS).map(name => [name, PER_DOT - steps.filter(step => step === name).length]));
  const lanes = plannedBoard({ animals: suspects, moves: [{ gems: [gem(0)], beside: suspects[0] }, { gems: [gem(1)], beside: suspects[1] }] });
  const stands = (...filled) => Object.keys(DOTS).map(name => atFirst[name] + filled.filter(step => step === name).length).join('');
  await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await plantGuesses(tab, almost(0, atFirst));
  await begin(lanes, { ...guess(0, 0, true), ...guess(1, 1, true) });
  const stepped = await dotsSince(tab, await play('with reduced motion, a step', lanes.swaps[0]));
  check('guesses: moments: with reduced motion a step is there at once', same(jumps(stepped), [stands(), stands(steps[0])]) && stepped.set.length === 0, JSON.stringify({ stepped, atFirst }));
  const still = await dotsSince(tab, await play('with reduced motion, the set', lanes.swaps[1])), stillSet = setOf(still);
  check('guesses: moments: with reduced motion a full set stands still and full for about 3 s, then the dots start again at once', same(jumps(still), [stands(steps[0]), stands(...steps), '00000']) && stillSet.ms > 2700 && stillSet.ms < 3500, JSON.stringify({ stillSet, still }));
  check('guesses: moments: and is said', same(still.set, [SET_SAID(1)]), JSON.stringify(still.set));
  await page('Emulation.setEmulatedMedia', { features: [] });
  lap('dots: reduced motion');

  // ---- An earlier play, and a save that doesn't say when it was dealt ----

  const scouted = save => { save.session.round.orders[0].seen[0] = true; };
  await plantGuesses(tab, [[keyOf(0, 0), '1000']]);
  await begin(null, guess(0, 0, true), scouted);
  await findIt();
  const { gain: earlier } = await checkCard('a guess of this deal that counted before it was dealt here isn\'t this round\'s', () => false);
  check('guesses: card: so nothing is added', sum(earlier.filled) === 0);
  await plantGuesses(tab, [[keyOf(0, 0), '1000']]);
  await begin(null, guess(0, 0, true), save => { scouted(save); delete save.startedAt; });
  check('guesses: card: a save from before the dots resumes', await dealNow(tab) === deal && await evaluate(() => window.__cc.clue().orders[0].seen[0]));
  await findIt();
  const { gain: old } = await checkCard('and all its right guesses are its own', ofDeal);
  check('guesses: card: with their "+1"', old.filled[category] === 1);

  // ---- The deal replayed in another tab, this round over ----

  await plantGuesses(tab, almost(0, atFirst));
  await begin(one, guess(0, 0, true));
  await play('before the other tab\'s replay', one.swaps[0]);
  await findIt();
  const isOwn = key => key === keyOf(0, 0);
  const { gain: ended, card: atEnd } = await checkCard('a round over, its deal not replayed yet: its own "+1"', isOwn);
  const tabB = await newTab(), gameB = savedRounds(tabB, { base, seed, origin: 'africa' });
  const other = plannedBoard({ animals: suspects, moves: [{ gems: [gem(1)], beside: suspects[1] }] });
  await inFront(tabB);
  await gameB.deal();
  await gameB.resumeWith(save => { save.board = other.board; save.session.pencil = guess(1, 1, true); }, undefined, gameB.firstDeal());
  const sameDeal = await dealNow(tabB) === deal;
  await gameB.playAnd(other.swaps[0], () => true);
  await tabB.evaluate(() => window.__gridRest());
  const withBoth = await keptGuesses(tab);
  check('guesses: card: a replay in another tab counts a right guess this round didn\'t, and it completes a set', sameDeal && keyOf(1, 1) in withBoth && foldKept(withBoth).sets === 1, JSON.stringify({ sameDeal, withBoth }));
  await closeTab(tabB);
  await inFront(tab);
  await reload();
  await cardUp();
  const { card: afterReplay } = await checkCard('loaded again after that replay, the older card has its own "+1" alone, and no set', isOwn);
  const claims = ({ dots, fullSet, note, right }) => ({ under: dots?.under, fullSet, note, right });
  check('guesses: card: so it claims what it did before', ended.filled[category] === 1 && same(claims(afterReplay), claims(atEnd)), JSON.stringify({ atEnd, afterReplay }));
  lap('dots: whose gain');

  // ---- A replay ----

  await forgetGuesses(tab);
  /** The address deals it afresh, and every hidden answer gets the right guess. */
  const replay = async () => {
    await game.load(() => page('Page.navigate', { url: `${base}/explore/?place=continent:africa&seed=${seed}` }));
    await evaluate(async () => {
      const { suspects, orders } = window.__cc.clue();
      for (const { tag, row } of orders) for (const [s, id] of suspects.entries()) for (let tap = row[s] ? 1 : 2; tap > 0; tap--) document.querySelector(`table[aria-label="Evidence"] tr[data-suspect="${id}"] td[data-tag="${tag}"] button`).click();
      await window.__until(() => document.querySelectorAll('table[aria-label="Evidence"] td[data-pencil]').length === 20);
    });
  };
  /** Moves that scout something, until `done(kept)`; `first`: these before. Returns the swaps. */
  const playUntil = async (done, first = []) => {
    const swaps = [];
    for (const swap of first) { await play('the replay\'s same move', swap); swaps.push(swap); }
    for (let tries = 0; tries < 6 && !done(await keptGuesses(tab)); tries++) {
      const swap = await evaluate(() => {
        const cc = window.__cc, { orders, suspects } = cc.clue();
        const move = cc.validMoves().find(candidate => cc.nearColorsBy(candidate).some(([id, colors]) => orders.some(({ gem, seen }) => colors.includes(gem) && !seen[suspects.indexOf(id)])));
        return move && { from: move.from, to: move.to };
      });
      if (!swap) break;
      await play('a move that scouts', swap);
      swaps.push(swap);
    }
    return swaps;
  };
  await replay();
  const swaps = await playUntil(kept => Object.keys(kept).length > 0);
  const firstPlay = await keptGuesses(tab);
  const isNew = key => !(key in firstPlay);
  await replay();
  check('guesses: card: the replay is the same deal', Object.keys(firstPlay).length > 0 && Object.keys(firstPlay).every(key => key.startsWith(`${deal}:`)) && await dealNow(tab) === deal, JSON.stringify(firstPlay));
  await playUntil(() => true, swaps);
  check('guesses: card: its same moves count nothing again', same(await keptGuesses(tab), firstPlay));
  await playUntil(kept => sum(gainOf(kept, isNew).filled) > 0);
  await findIt();
  const { gain: fresh, card: replayed } = await checkCard('a replay: only what is new to the deal has a "+"', isNew);
  const all = gainOf(await keptGuesses(tab), ofDeal);
  check('guesses: card: what counted in the first play has none, and the line says so', sum(fresh.filled) > 0 && sum(fresh.filled) < sum(all.filled) && replayed.note === NOTE, JSON.stringify({ fresh, all, replayed }));
  await forgetGuesses(tab);
  lap('dots: a replay');
}
