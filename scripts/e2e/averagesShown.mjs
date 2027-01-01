// "Your averages" as the player meets them: the empty section and the full one, in both themes, by keyboard and on the
// narrowest phone; a round that ends while the journal is open; and the line on the globe's continent cards. Part of `journal`.
import { inBothThemes } from '../axe.mjs';
import { averagesWanted, dealNow, keptRounds, plantRounds, readAverages } from './finishedRounds.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { keptKinds } from './keptKinds.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { savedRounds } from './savedRounds.mjs';

const SECTION = `${JOURNAL} details[data-averages]`, SCROLLER = `${JOURNAL} [data-journal-scroller]`;
/** The globe's panel: the list of continents, or a continent's card. */
const PANEL = 'main > div';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The rest as journal.mjs has them. `lastMove`: plays a swap and opens the journal while it plays. `sizes`: a phone, and the narrowest. */
export async function checkAveragesShown({ tab, base, seedFor, classOf, classNames, classesInPool, chapter, sizes: [phone, narrow], setSize, press, tabTo, lastMove, checkAxe, shootAverages, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const round = (place, group, found, moves, more) => ({ at: '2026-12-20T12:00:00.000Z', place, chapter: null, group, found, moves, ...more });
  const byDeal = rounds => Object.fromEntries(rounds.map((round, i) => [`${4000 + i}:1`, round]));

  // ---- Looks ----

  const unnamed = classesInPool.filter(name => !classNames[name]);
  check('journal: averages: every class in the game has a name there', classesInPool.length === 4 && unnamed.length === 0, JSON.stringify({ classesInPool, unnamed }));

  // A round that keeps back neither groups nor continents, so a reload shows what is planted.
  const open = savedRounds(tab, { base, continent: 'africa', seed: seedFor('africa', kinds => !['region', 'covering', 'birth'].some(kind => kinds.includes(kind))) });
  /** Nothing in the open section is wider than the journal, on the narrowest phone. */
  const checkFit = async label => {
    await setSize(narrow);
    await new Promise(resolve => setTimeout(resolve, 500));
    const wide = await evaluate(scroller => window.__tooWide(scroller), SCROLLER);
    check(`journal: averages: ${label}: at ${narrow[0]} px nothing scrolls sideways`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
    await setSize(phone);
  };
  // Long numbers, every continent and group, and a chapter's.
  const full = [
    ...Array.from({ length: 130 }, (_, i) => round('south-america', 'mammalia', i < 124, 20 + (i % 8))),
    round('africa', 'aves', true, 7), round('asia', 'amphibia', false, 30), round('europe', 'aves', true, 11), round('north-america', 'mammalia', false, 12), round('oceania', 'aves', true, 5),
    round(null, 'reptilia', false, 30, { chapter }), round(null, 'reptilia', true, 9, { chapter }), round(null, 'amphibia', true, 14),
  ];
  await open.deal();
  for (const [name, rounds] of [['empty', []], ['full', full]]) {
    await plantRounds(tab, byDeal(rounds));
    await open.load(() => page('Page.reload'));
    await openJournal(tab);
    if (name === 'full') {
      await evaluate(journal => document.querySelector(`${journal} button[aria-label="Close journal"]`).focus(), JOURNAL);
      const reached = await tabTo(`${SECTION} > summary`, { most: 30 });
      const isOpen = () => evaluate(section => { const at = document.querySelector(section); return [at.open, at.querySelector('table').checkVisibility()]; }, SECTION);
      const was = await isOpen();
      await press('Enter');
      const opened = await isOpen();
      await press('Enter');
      const closed = await isOpen();
      check('journal: averages: closed at first; by keyboard alone it opens and closes', reached && same([was, opened, closed], [[false, false], [true, true], [false, false]]), JSON.stringify({ reached, was, opened, closed }));
    }
    const shown = await readAverages(tab), wanted = averagesWanted(rounds); // it stays open
    check(`journal: averages: ${name}: it reads as it should${rounds.length ? ', with the line about chapter rounds' : ', without a table or a date'}`, same(shown, wanted), JSON.stringify({ shown, wanted }));
    await checkFit(name);
    await checkAxe(`journal: averages: ${name}`, SECTION);
    await shootAverages(name === 'full' ? 'all' : name);
    await closeJournal(tab);
  }

  // ---- A round that ends with the journal open ----

  // It asks covering, so it keeps the groups back until then. Its last look-alike, ruled out, stands beside the one match left to make.
  const ending = savedRounds(tab, { base, continent: 'north-america', seed: seedFor('north-america', kinds => kinds.includes('covering') && !kinds.includes('region')) });
  await ending.deal();
  await plantRounds(tab, byDeal([round('north-america', 'aves', true, 10), round('asia', 'mammalia', false, 30)]));
  const { suspects, mysteryId, kinds } = await evaluate(() => { const { suspects, mysteryId, orders } = window.__cc.clue(); return { suspects, mysteryId, kinds: orders.map(({ tag }) => tag) }; });
  const [last, ...gone] = suspects.filter(id => id !== mysteryId);
  const { board, swaps: [swap] } = plannedBoard({ animals: [last, mysteryId], moves: [{ gems: ['black'], beside: last }] });
  await ending.resumeWith(save => {
    const { round } = save.session;
    save.board = board;
    Object.assign(round, { released: gone, marked: [...gone, last], fewestIn: 1, movesUsed: 8, movesLeft: round.rules.moves - 8 });
    for (const id of gone) round.log.push({ kind: 'released', id });
  });
  await openJournal(tab);
  const before = await readAverages(tab), planted = Object.values(await keptRounds(tab));
  check('journal: averages: one move before the end, the groups are kept back', planted.length === 2 && same(before, averagesWanted(planted, keptKinds(kinds))) && !before.sections.some(({ title }) => title === 'Animal groups'), JSON.stringify(before));
  await closeJournal(tab);
  const played = await lastMove(ending, swap);
  await waitFor(() => window.__cc.clue().end !== null, 'the round to end', 15_000);
  const own = (await keptRounds(tab))[await dealNow(tab)];
  check('journal: averages: a round ends by a release while the journal is open, and is kept', played.counted && played.did?.open && played.did.status === 'playing' && same({ ...own, at: null }, { at: null, place: 'north-america', chapter: null, group: classOf(mysteryId), found: true, moves: 9 }), JSON.stringify({ played, own }));
  const after = await readAverages(tab), wanted = averagesWanted([...planted, own]);
  check('journal: averages: the open journal counts it at once, and the groups are back', same(after, wanted) && after.sections.some(({ title }) => title === 'Animal groups'), JSON.stringify({ after, wanted }));
  await closeJournal(tab);
  lap('averages: shown');

  // ---- The globe's continent cards ----

  await plantRounds(tab, byDeal([
    ...[9, 12, 16].map(moves => round('africa', 'mammalia', true, moves)), round('africa', 'aves', false, 30),
    round('asia', 'aves', false, 30), round('asia', 'aves', false, 4), round('north-america', 'mammalia', true, 1),
    round(null, 'aves', true, 20), round(null, 'reptilia', true, 20, { chapter }),
  ]));
  const LINES = [
    ['Africa', '3 of 4 rounds found, 12.3 moves per find.'], ['Asia', '0 of 2 rounds found.'], ['North America', '1 of 1 round found, 1 move per find.'], ['Oceania', null],
  ];
  await page('Page.navigate', { url: `${base}/` });
  const cardOf = async name => {
    await waitFor(name => { const button = [...document.querySelectorAll('main li button[aria-pressed]')].find(button => button.textContent.startsWith(name)); button?.click(); return Boolean(button); }, `${name} in the list`, 60_000, name);
    return waitFor((panel, name) => document.querySelector(`${panel} h2`)?.textContent === name && { line: document.querySelector(`${panel} [data-rounds-here]`)?.textContent ?? null }, `the card of ${name}`, 10_000, PANEL, name);
  };
  const seen = [];
  for (const [name] of LINES) {
    seen.push([name, (await cardOf(name)).line]);
    if (name === 'Africa') {
      for (const size of [narrow, phone]) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500));
        const wide = await evaluate(() => window.__tooWide('[aria-label="Animals that live here"]'));
        check(`journal: averages: on the globe, at ${size[0]} px, the continent's card fits`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
        await checkAxe(`journal: averages: the continent's card at ${size[0]} px`, PANEL);
        await inBothThemes(tab, theme => screenshot(`43-globe-card-${size[0]}-${theme}.png`, tab));
      }
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    }
    await evaluate(() => document.querySelector('button[aria-label="Back to all places"]').click());
  }
  check('journal: averages: on the globe, each continent\'s card tells its own rounds: some found, none found, one, none played', same(seen, LINES), JSON.stringify({ seen, wanted: LINES }));
  await plantRounds(tab, {});
  lap('averages: globe');
}
