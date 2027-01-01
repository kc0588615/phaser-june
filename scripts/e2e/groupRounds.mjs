// What a round of an animal group gives away, and what is kept of it once it ends. Part of `groups`. The player picked the
// group, so its class is no secret: a round that asks covering hides its animals' order, not their class, and until it
// ends the journal counts them in neither. A finished round says which group was picked, and only a group's round does.
import { inBothThemes } from '../axe.mjs';
import { CARD } from './chapterKeys.mjs';
import { averagesWanted, dealNow, keptRounds, plantRounds, readAverages } from './finishedRounds.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { keptKinds } from './keptKinds.mjs';
import { labelsShown, readJournalPage } from './keptLabels.mjs';
import { GROUPS, savedRounds } from './savedRounds.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** In the page: how many mammals the journal's family tree counts, "found/total" on the class and on each order listed, and the animals of the others. */
const readMammals = journal => {
  const group = document.querySelector(`${journal} details[data-group="class:mammalia"]`);
  const countOf = el => el.querySelector('[data-progress]').dataset.progress;
  return {
    header: countOf(group.querySelector('summary')), orders: [...group.querySelectorAll('section[data-group] h4')].map(countOf),
    hidden: [...group.querySelectorAll('[data-hidden-orders] [data-unknowns]')].reduce((sum, row) => sum + row.children.length, 0),
  };
};

/** `membersOf`, `small` (a continent with too few animals, if there is one) and `lap` as groups.mjs has them; `journalKey`: where the device keeps the journal. */
export async function checkGroupRounds({ tab, base, seed, dealer, pool, animals, membersOf, small, traitLabel, journalKey, lap, check, report, screenshot }) {
  const { page, evaluate, waitFor } = tab;
  const classOf = id => pool.species.find(species => species.id === id).className.toLowerCase();
  const clueNow = () => evaluate(() => { const { suspects, mysteryId, orders } = window.__cc.clue(); return { suspects, mysteryId, tags: orders.map(order => order.tag) }; });
  const light = () => evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  /** Ends the round by a name, the right one or a wrong one, and waits for its card. */
  const endRound = async ({ suspects, mysteryId }, isFound = true) => {
    await evaluate(id => window.__nameIt(id), isFound ? mysteryId : suspects.find(id => id !== mysteryId));
    await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
  };
  /** What the device keeps, by deal, without when. */
  const keptNow = async () => Object.fromEntries(Object.entries(await keptRounds(tab)).map(([deal, { at: _at, ...round }]) => [deal, round]));
  /** The open journal's averages against the test's own sums of what the device holds. */
  const readSums = async kinds => ({ shown: await readAverages(tab), wanted: averagesWanted(Object.values(await keptRounds(tab)), kinds) });

  // ---- A mammal round that asks covering, every animal found ----

  const day = '2026-01-02T12:00:00.000Z';
  await evaluate((key, journal) => localStorage.setItem(key, JSON.stringify(journal)), journalKey, Object.fromEntries(pool.species.map(({ scientificName, commonName }) => [scientificName, { scientificName, commonName, timesSolved: 1, bestMoves: 9, firstSolvedAt: day, lastSolvedAt: day }])));
  await plantRounds(tab, Object.fromEntries([['africa', 'mammalia'], ['asia', 'aves'], [null, 'amphibia']].map(([place, group], i) => [`${5000 + i}:1`, { at: day, place, chapter: null, group, found: i !== 1, moves: 7 + i }])));
  const mammals = savedRounds(tab, { base, origin: 'mammals', seed: dealer.seedFor('mammals', kinds => kinds.includes('covering') && !kinds.includes('region')) });
  await mammals.deal();
  const round = await clueNow(), kept = keptKinds(round.tags, true), label = 'groups: a mammal round that asks covering';
  report.groups.covering = round;
  const { labels, leaking, thin } = await labelsShown(tab, round.suspects.map(id => animals.find(animal => animal.id === id)), {
    kept, traitLabel,
    shoot: async which => { await inBothThemes(tab, theme => screenshot(`62-groups-covering-${which}-${theme}.png`, tab)); await light(); },
  });
  check(`${label}: no guide or journal page of its animals has a label that answers a question, nor their order`, kept.has('covering') && kept.has('order') && leaking.length === 0, JSON.stringify(leaking));
  check(`${label}: each shows its class, and all its other labels`, !kept.has('class') && thin.length === 0, JSON.stringify(thin));
  report.groups.covering.held = labels.map(({ id, held }) => [id, held]);

  const all = animals.filter(({ id }) => membersOf('mammals').has(id)).length, other = animals.find(({ id }) => membersOf('mammals').has(id) && !round.suspects.includes(id)).id;
  /** The mammals are counted as `found` in all three places of the open journal. */
  const checkMammals = async (when, found) => {
    const seen = await evaluate(readMammals, JOURNAL), rows = [];
    for (const id of [round.suspects[0], other]) rows.push((await evaluate(readJournalPage, JOURNAL, id)).rows.find(({ key }) => key === 'class')?.progress ?? null);
    const sums = [0, 1].map(part => seen.orders.reduce((sum, order) => sum + Number(order.split('/')[part]), 0));
    check(`${label}: ${when}: the journal's Mammals, the sum of its orders and the class on two pages are one number`, same([seen.header, `${sums[0]}/${sums[1] + seen.hidden}`, ...rows], Array(4).fill(`${found}/${all}`)), JSON.stringify({ ...seen, rows, wanted: `${found}/${all}` }));
  };
  await openJournal(tab);
  await checkMammals('while it runs, without the five', all - 5);
  const during = await readSums(kept);
  check(`${label}: the averages per animal group show while it runs`, same(during.shown, during.wanted) && during.shown.sections.some(({ title }) => title === 'Animal groups'), JSON.stringify(during));
  await evaluate(journal => { document.querySelector(`${journal} details[data-averages]`).open = false; document.querySelector(`${journal} details[data-group="class:mammalia"]`).open = true; document.querySelector(`${journal} [data-journal-scroller]`).scrollTop = 0; }, JOURNAL);
  await inBothThemes(tab, theme => screenshot(`62-groups-covering-mammals-${theme}.png`, tab));
  await light();
  await closeJournal(tab);
  await endRound(round);
  const { at: _at, ...ended } = (await keptRounds(tab))[await dealNow(tab)];
  check(`${label}: it ends, and is kept with the group that was picked and no place`, same(ended, { place: null, chapter: null, group: 'mammalia', found: true, moves: 0, pickedGroup: 'mammals' }), JSON.stringify(ended));
  await openJournal(tab);
  await checkMammals('once it is over, every one', all);
  await closeJournal(tab);
  lap('covering');

  // ---- A round ends ----

  await plantRounds(tab, {});
  const wanted = {};
  // A seed of its own each: "Surprise me" and a small continent deal the same rounds, and a deal counts once.
  for (const [i, [origin, isFound]] of [['birds', true], ['amphibians', false], [null, true], ...(small ? [[small, true]] : [])].entries()) {
    const game = savedRounds(tab, { base, origin, seed: seed + 1 + i }), name = `groups: a round of ${origin ?? 'Surprise me'} ends`;
    await game.deal();
    const now = await clueNow();
    await endRound(now, isFound);
    wanted[await dealNow(tab)] = { place: null, chapter: null, group: classOf(now.mysteryId), found: isFound, moves: 0, ...(GROUPS.includes(origin) && { pickedGroup: origin }) };
    const inOrder = rounds => Object.keys(wanted).map(deal => rounds[deal]);
    const once = await keptNow();
    check(`${name}: it is kept once, ${GROUPS.includes(origin) ? 'with the group that was picked and no place' : 'without a picked group or a place'}`, Object.keys(once).length === i + 1 && same(inOrder(once), Object.values(wanted)), JSON.stringify({ once, wanted }));
    if (i > 0) continue; // the part `journal` reloads the others' kind
    await game.load(() => page('Page.reload'));
    await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
    const again = await keptNow();
    check(`${name}: a reload on its card adds nothing`, same(again, once), JSON.stringify(again));
  }
  await openJournal(tab);
  const sums = await readSums();
  await closeJournal(tab);
  check('groups: the journal counts them under "All rounds" and by their mystery\'s group, and under no continent', same(sums.shown, sums.wanted) && same(sums.shown.sections.map(({ title }) => title), [null, 'Animal groups']), JSON.stringify(sums));
  lap('a round ends');
}
