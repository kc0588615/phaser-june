// What a seed deals (plan 2026-12-31-cc-question-variety): a group of five asks other questions when it comes back, always
// four that tell it apart; the same seed deals the same; no round repeats the questions of the one before; a saved round
// keeps its own; the two animals that got a country only with that plan come up on their continents; and a round that asks
// a question few groups can keeps every label back that answers it. The seeds are searched for, whatever seed the run has.
// The last blocks deal in Node only, 500 games a place and 500 an animal group, and count what is asked.
// Two pools: the one the server answers, and "placed", built from this repo's profiles: what the server answers after the
// next content build. Once that has run they are the same.
import { openPage } from '../cdp.mjs';
import { CARD } from './chapterKeys.mjs';
import { WIKIMEDIA, answerJson, answerPixel } from './fetchAnswers.mjs';
import { GUIDE, showGuide } from './guideCard.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { keptKinds } from './keptKinds.mjs';
import { CONTINENTS, EXPLORE_KEY, GROUPS, SEEDS, roundDealer, savedRounds } from './savedRounds.mjs';

/** How often one group is dealt, and the fewest different sets of questions it must then have asked. */
const DEALS = 6, FEWEST_DECKS = 3;
/** The continent of the checks that need a group to come back: it has the fewest groups. */
const CONTINENT = 'oceania';
/** Livingstone's Flying Fox and the Hispaniolan Solenodon: each alone in its country, so once in none. */
const PLACED = [[45, 'africa'], [49, 'north-america']];
/** Questions that a continent must ask now and then: those never asked while a group's four were fixed, and those whose share moved most. */
const ASKED = ['lifespan:medium', 'social:groups', 'covering:scales', 'activity:night', 'birth:live', 'habitat:marine', 'covering:spines',
  'young:one', 'young:few', 'lifespan:long', 'birth:eggs', 'system:freshwater', 'habitat:shrubland', 'diet:mixed', 'habitat:savanna'];
/** The class each group is, by the pool's own word: said here, not read from the game's table. */
const CLASS_OF = { mammals: 'mammalia', birds: 'aves', amphibians: 'amphibia' };
/** The share of a group's games that may ask about more than one region. Today none does; before its fives were picked for it, most amphibian rounds did. */
const MANY_REGIONS = 0.1;
const CARIBBEAN = 'region:caribbean'; // only the placed pool can ask it: it needs the Solenodon

const kindOf = tag => tag.slice(0, tag.indexOf(':'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const deckKey = tags => [...tags].sort().join(' ');
const plain = text => text.replace(/\u00ad/g, '').toLowerCase();

/** In the page: the round, by the rules and as the grid draws it. */
const readRound = () => {
  const { roundNo, suspects, mysteryId, marked, orders } = window.__cc.clue();
  const grid = document.querySelector('table[aria-label="Evidence"]');
  return {
    roundNo, suspects, mysteryId, marked, tags: orders.map(order => order.tag), rows: orders.map(order => order.row),
    drawn: { suspects: [...grid.querySelectorAll('tr[data-suspect]')].map(row => Number(row.dataset.suspect)).sort((a, b) => a - b), tags: [...grid.querySelectorAll('thead th[data-tag]')].map(th => th.dataset.tag) },
  };
};
/** In the page: the labels and ranks on the open field guide. */
const readGuide = guide => {
  const root = document.querySelector(guide);
  return { tags: [...root.querySelectorAll('[data-trait]')].map(el => el.dataset.trait), ranks: [...root.querySelectorAll('[data-guide-rank]')].map(el => el.dataset.guideRank) };
};
/** In the page: an animal's page in the open journal, its rows and whether it draws a map; then back to the overview. */
const readJournalPage = async (journal, id) => {
  document.querySelector(`${journal} [data-tile="${id}"]`).click();
  await null;
  const root = document.querySelector(`${journal} [data-animal-page="${id}"]`);
  const rows = [...root.querySelectorAll('[data-page-row]')].map(row => ({ key: row.dataset.pageRow, text: row.querySelector('dd').textContent }));
  const map = Boolean(root.querySelector('[data-page-section="places"] svg[role="img"]'));
  document.querySelector(`${journal} button[aria-label^="Back"]`).click();
  await null;
  return { rows, map };
};

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkDeals({ browser, base, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.deals = { seeds: {}, laps: {} };
  let lapAt = t0;
  /** Seconds since the last lap, kept under `name`. */
  const lap = name => { report.deals.laps[name] = Math.round((Date.now() - lapAt) / 1000); lapAt = Date.now(); };
  try {
    const [{ animalsFromPool }, { traitLabel }, { clueFace }, { JOURNAL_STORAGE_KEY }] = await Promise.all(['clueGame/questionMatchContent', 'clueGame/questionMatch', 'clueGame/clueFaces', 'clueGame/journal'].map(name => importSrc(`${name}.ts`)));
    const placedPool = (await importSrc('../tests/clueGame/contentPool.ts'))?.contentPool;
    if (!placedPool) throw new Error('tests/clueGame/contentPool.ts does not build in Node');
    const inPool = async pool => {
      const animals = animalsFromPool(pool);
      return { pool, animalOf: id => animals.find(animal => animal.id === id), ...await roundDealer(importSrc, animals) };
    };
    const live = await inPool(await (await fetch(`${base}/api/clue-game/pool/`)).json());
    const placed = await inPool(placedPool);

    /** What is wrong with a round's questions, by the animals' records alone; nothing for a good set. */
    const faults = ({ animalOf }, suspects, tags) => {
      const held = suspects.map(id => animalOf(id).traits);
      const rows = suspects.map((_, i) => tags.map(tag => (held[i][kindOf(tag)] ?? []).includes(tag)));
      return [
        ...(new Set(suspects).size === 5 && new Set(tags).size === 4 ? [] : ['not five animals and four questions']),
        ...tags.filter(tag => held.some(traits => !traits[kindOf(tag)]?.length)).map(tag => `${tag}: not on record for all`),
        ...(new Set(rows.map(row => row.join())).size === suspects.length ? [] : ['two animals have the same answers']),
        ...(new Set(tags.map(clueFace)).size === tags.length ? [] : ['two gems look alike']),
      ];
    };

    /** Runs `checks` in a tab of its own with every animal in its journal; `answered`: a pool this tab gets in place of the server's. */
    const inTab = async (answered, checks) => {
      const { browserContextId } = await browser.send('Target.createBrowserContext');
      try {
        const tab = await openPage(browser, browserContextId);
        const { page, sessionId } = tab;
        watch(sessionId);
        browser.on(({ sessionId: from, method, params }) => {
          if (from !== sessionId || method !== 'Fetch.requestPaused') return;
          if (new URL(params.request.url).pathname.startsWith('/api/')) answerJson(page, params.requestId, answered).catch(() => {}); // the page has gone meanwhile
          else answerPixel(page, params.requestId);
        });
        await page('Fetch.enable', { patterns: [WIKIMEDIA, ...(answered ? [{ urlPattern: '*/api/clue-game/pool/*' }] : [])] });
        await setUpPage(page);
        const day = '2026-01-02T12:00:00.000Z';
        const finds = Object.fromEntries(placedPool.species.map(({ scientificName, commonName }) => [scientificName, { scientificName, commonName, timesSolved: 1, bestMoves: 9, firstSolvedAt: day, lastSolvedAt: day }]));
        await page('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem(${JSON.stringify(JOURNAL_STORAGE_KEY)}, ${JSON.stringify(JSON.stringify(finds))}); } catch {}` });
        await checks(tab);
      } finally {
        await browser.send('Target.disposeBrowserContext', { browserContextId });
      }
    };
    /** Deals round 1 of a seed in this tab, anew each time, and reads it. */
    const dealIn = async (tab, continent, seed) => {
      const game = savedRounds(tab, { base, seed, origin: continent });
      await game.deal();
      return { game, seen: await tab.evaluate(readRound) };
    };
    /** A round on the page against the one the game's dealer gives in Node. */
    const isDealt = (seen, { round }, { tagsOf }) => same([seen.suspects, seen.mysteryId, seen.tags], [round.suspects, round.mysteryId, tagsOf(round)]) && same(seen.drawn, { suspects: round.suspects, tags: tagsOf(round) });
    const told = ({ suspects, mysteryId, tags, drawn }) => JSON.stringify({ suspects, mysteryId, tags, drawn });

    // ---- No answer shows ----

    /** What an animal's guide and journal page show and keep back in a round that asks `tags`. `leaks`: what they show and mustn't; `held`: how many labels and ranks were kept back. */
    const labelsOf = (animal, kept, guide, journal) => {
      const tags = Object.values(animal.traits).flat().filter(tag => tag !== 'trees:no');
      const [held, free] = [tags.filter(tag => kept.has(kindOf(tag))), tags.filter(tag => !kept.has(kindOf(tag)))];
      const ranks = ['class', 'order'].filter(rank => !kept.has(rank));
      const said = journal.rows.flatMap(({ text }) => plain(text).split(', '));
      // A rank, a realm or the countries are a row of their own; another row can hold several kinds, so its labels are looked at.
      const rowKind = key => ({ class: 'class', order: 'order', family: 'family', countries: 'country' })[key] ?? (key.startsWith('realm:') ? 'realm' : null);
      return {
        held: held.length + 2 - ranks.length,
        leaks: [
          ...guide.tags.filter(tag => kept.has(kindOf(tag))), ...guide.ranks.filter(rank => kept.has(rank)),
          ...journal.rows.filter(({ key }) => kept.has(rowKind(key))).map(({ key }) => `journal row ${key}`),
          ...held.filter(tag => said.includes(plain(traitLabel(tag)))).map(tag => `journal ${tag}`), ...(journal.map ? ['journal map'] : []),
        ],
        // A region has no label in the journal: its page has realms and countries.
        missing: [...free.filter(tag => !guide.tags.includes(tag)), ...ranks.filter(rank => !guide.ranks.includes(rank)), ...free.filter(tag => kindOf(tag) !== 'region' && !said.includes(plain(traitLabel(tag)))).map(tag => `journal ${tag}`)],
      };
    };
    /** A round that asks `tag`: neither the guide nor the journal page of its animals answers one of its questions. */
    const checkKept = async (tab, from, { name, continent, tag, without }) => {
      const label = `deals: a round that asks ${tag}`;
      const seed = from.seedFor(continent, (kinds, _, round) => from.tagsOf(round).includes(tag) && !kinds.includes(without));
      report.deals.seeds[tag] = { continent, seed };
      const { seen: { suspects, tags } } = await dealIn(tab, continent, seed);
      check(`${label}: that is what it asks`, tags.includes(tag) && !tags.map(kindOf).includes(without), tags.join());
      const kept = keptKinds(tags), guides = [], pages = [];
      for (const id of suspects) {
        await showGuide(tab, id, from.animalOf(id).name);
        guides.push(await tab.evaluate(readGuide, GUIDE));
      }
      await screenshot(`50-deals-${name}-guide.png`, tab);
      await tab.evaluate(guide => document.querySelector(`${guide} button[aria-label="Close"]`).click(), GUIDE);
      await tab.waitFor(guide => !document.querySelector(guide), 'the card to close', 5000, GUIDE);
      await openJournal(tab);
      for (const id of suspects) pages.push(await tab.evaluate(readJournalPage, JOURNAL, id));
      await tab.evaluate((journal, id) => document.querySelector(`${journal} [data-tile="${id}"]`).click(), JOURNAL, suspects.at(-1));
      await screenshot(`50-deals-${name}-journal.png`, tab);
      await closeJournal(tab);
      const labels = suspects.map((id, i) => ({ id, ...labelsOf(from.animalOf(id), kept, guides[i], pages[i]) }));
      report.deals.seeds[tag].held = labels.map(({ id, held }) => [id, held]);
      const leaking = labels.filter(({ leaks }) => leaks.length > 0), thin = labels.filter(({ missing, held }) => missing.length > 0 || held === 0);
      check(`${label}: no guide or journal page of its animals has a label that answers a question`, leaking.length === 0, JSON.stringify(leaking));
      check(`${label}: each animal has labels kept back, and shows all the others`, thin.length === 0, JSON.stringify(thin));
    };

    await inTab(null, async tab => {
      const { page, evaluate, waitFor } = tab;

      // ---- One group, many deals ----

      const seedsOf = new Map();
      live.seedFor(CONTINENT, (_, __, { suspects }, seed) => {
        const key = suspects.join();
        seedsOf.set(key, [...(seedsOf.get(key) ?? []), seed]);
        return seedsOf.get(key).length === DEALS;
      });
      const seeds = [...seedsOf.values()].find(list => list.length === DEALS);
      const rounds = [];
      for (const seed of seeds) rounds.push((await dealIn(tab, CONTINENT, seed)).seen);
      const decks = new Set(rounds.map(({ tags }) => deckKey(tags)));
      report.deals.seeds.group = { continent: CONTINENT, suspects: rounds[0].suspects, deals: seeds.map((seed, i) => ({ seed, tags: rounds[i].tags })) };
      const wrong = rounds.map(({ suspects, tags }, i) => ({ seed: seeds[i], faults: faults(live, suspects, tags) })).filter(({ faults }) => faults.length > 0);
      const undealt = rounds.filter((seen, i) => !isDealt(seen, live.roundsOf(CONTINENT, seeds[i])[0], live));
      check(`deals: a group of five dealt from ${DEALS} seeds is the same five animals`, new Set(rounds.map(({ suspects }) => suspects.join())).size === 1, rounds.map(told).join(' '));
      check(`deals: a group of five dealt from ${DEALS} seeds asks at least ${FEWEST_DECKS} different sets of questions`, decks.size >= FEWEST_DECKS, [...decks].join(' | '));
      check('deals: each asks four questions that all have a record for, that tell the five apart and whose gems differ', wrong.length === 0, JSON.stringify(wrong));
      check('deals: the page plays the round the dealer gives for the seed, and the grid shows its animals and questions', undealt.length === 0, undealt.map(told).join(' '));

      lap('one group');

      // The first seed again, after the others.
      const { game, seen: again } = await dealIn(tab, CONTINENT, seeds[0]);
      check('deals: the same seed again deals the same animals, mystery and questions', same(again, rounds[0]), `${told(rounds[0])} then ${told(again)}`);

      // ---- A saved round keeps its questions ----

      const others = live.decksOf(CONTINENT, again.suspects).filter(deck => deckKey(deck) !== deckKey(again.tags));
      const out = again.suspects.find(id => id !== again.mysteryId);
      await game.resumeWith(save => { save.session.round = { ...live.withQuestions(save.session.round, others[0]), marked: [out] }; }, EXPLORE_KEY, game.firstDeal());
      const resumed = await evaluate(readRound);
      check('deals: a saved round with other questions than its seed draws today keeps them, and its mark', same([resumed.suspects, resumed.mysteryId, resumed.tags, resumed.drawn.tags, resumed.marked], [again.suspects, again.mysteryId, others[0], others[0], [out]]), JSON.stringify({ wanted: others[0], resumed }));

      // An animal group's round too (the part `groups` opens each by its address).
      const birds = await dealIn(tab, 'birds', seeds[0]), [dealtBirds] = live.roundsOf('birds', seeds[0]);
      check('deals: the page plays the round of birds the dealer gives for the seed, on the same board', isDealt(birds.seen, dealtBirds, live) && birds.game.firstDeal().session.boardSeed === dealtBirds.boardSeed, told(birds.seen));

      lap('same seed, saved round');

      // ---- Never the same questions twice in a row ----

      for (const reloaded of [false, true]) {
        const label = `deals: the next round of the same five animals${reloaded ? ', after a reload on the round-end card' : ''}`;
        const seed = live.seedFor(CONTINENT, (_, __, round, tried) => {
          const next = live.roundsOf(CONTINENT, tried, { count: 2, reloaded })[1];
          return same(next.round.suspects, round.suspects) && deckKey(live.drawnAlone(CONTINENT, next)) === deckKey(live.tagsOf(round));
        });
        report.deals.seeds[reloaded ? 'repeatAfterReload' : 'repeat'] = { continent: CONTINENT, seed };
        const { game: { load }, seen: first } = await dealIn(tab, CONTINENT, seed);
        const cardIn = () => waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
        await evaluate(id => window.__nameIt(id), first.mysteryId);
        await cardIn();
        if (reloaded) { await load(() => page('Page.reload')); await cardIn(); }
        await evaluate(card => { [...document.querySelectorAll(`${card} button`)].find(button => button.textContent === 'Next animal').click(); }, CARD);
        await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.clue().status === 'playing' && window.__cc.state().pins.length === 5 && Boolean(document.querySelector('table[aria-label="Evidence"]')), 'round 2', 20_000);
        const second = await evaluate(readRound);
        check(`${label} asks other questions, though its seed would draw the same`, same(second.suspects, first.suspects) && deckKey(second.tags) !== deckKey(first.tags), `${told(first)} then ${told(second)}`);
        const wrong = faults(live, second.suspects, second.tags);
        check(`${label}: a good set, and the one the dealer gives`, wrong.length === 0 && isDealt(second, live.roundsOf(CONTINENT, seed, { count: 2, reloaded })[1], live), `${wrong.join()} ${told(second)}`);
      }

      lap('no repeat');
      await checkKept(tab, live, { name: 'coast', continent: 'africa', tag: 'habitat:marine', without: 'system' });
      await checkKept(tab, live, { name: 'sea', continent: null, tag: 'system:marine', without: 'habitat' });
      lap('coast and sea');
    });

    // ---- After the next content build ----

    await inTab(placedPool, async tab => {
      for (const [id, continent] of PLACED) {
        const { name } = placed.animalOf(id);
        const seed = placed.seedFor(continent, (_, __, { suspects }) => suspects.includes(id));
        report.deals.seeds[name] = { continent, seed };
        const { game, seen } = await dealIn(tab, continent, seed);
        const place = (await game.saved(EXPLORE_KEY)).session.round.place;
        const wrong = faults(placed, seen.suspects, seen.tags);
        check(`deals: with its country in the pool, ${name} is dealt in ${continent}`, place === continent && seen.drawn.suspects.includes(id) && wrong.length === 0 && isDealt(seen, placed.roundsOf(continent, seed)[0], placed), `${place} ${wrong.join()} ${told(seen)}`);
      }
      await checkKept(tab, placed, { name: 'caribbean', continent: 'north-america', tag: CARIBBEAN, without: 'covering' });
      lap('placed pool');
    });

    // ---- What a place asks ----

    report.deals.gamesPerPlace = SEEDS;
    report.deals.asked = {};
    for (const [name, from, wanted] of [['live', live, ASKED], ['placed', placed, [...ASKED, CARIBBEAN]]]) {
      const asked = report.deals.asked[name] = {}, wrong = [];
      for (const continent of [...CONTINENTS, null]) {
        const counts = {};
        for (let seed = 1; seed <= SEEDS; seed++) {
          const [{ round }] = from.roundsOf(continent, seed), tags = from.tagsOf(round), found = faults(from, round.suspects, tags);
          if (found.length > 0) wrong.push({ continent, seed, tags, found });
          for (const tag of tags) counts[tag] = (counts[tag] ?? 0) + 1;
        }
        asked[continent ?? 'anywhere'] = Object.fromEntries(Object.entries(counts).sort(([, a], [, b]) => b - a));
      }
      check(`deals: ${SEEDS} games a place, ${name} pool: every round's questions are a good set`, wrong.length === 0, `${wrong.length} wrong: ${JSON.stringify(wrong.slice(0, 3))}`);
      const never = wanted.filter(tag => !CONTINENTS.some(continent => asked[continent][tag]));
      check(`deals: ${SEEDS} games a place, ${name} pool: the continents ask each of ${wanted.length} questions that once were rare or never came`, never.length === 0, never.join());
    }
    lap('counts');

    // ---- What an animal group deals ----

    report.deals.groups = {};
    for (const [name, from] of [['live', live], ['placed', placed]]) for (const group of GROUPS) {
      const members = new Set(from.pool.species.filter(({ className }) => className?.toLowerCase() === CLASS_OF[group]).map(({ id }) => id));
      const label = `deals: ${SEEDS} games of ${group}, ${name} pool`;
      const wrong = [], strangers = [], sameKey = [], regions = {};
      for (let seed = 1; seed <= SEEDS; seed++) {
        const [dealt] = from.roundsOf(group, seed), [anywhere] = from.roundsOf(null, seed), { suspects } = dealt.round, tags = from.tagsOf(dealt.round);
        const found = faults(from, suspects, tags);
        if (found.length > 0) wrong.push({ seed, tags, found });
        if (!suspects.every(id => members.has(id))) strangers.push({ seed, suspects });
        // A finished round is kept under these two numbers.
        if (dealt.boardSeed === anywhere.boardSeed && dealt.round.mysteryId === anywhere.round.mysteryId) sameKey.push(seed);
        const asked = tags.filter(tag => kindOf(tag) === 'region').length;
        regions[asked] = (regions[asked] ?? 0) + 1;
      }
      const inFives = new Set(from.fivesOf(group).flat()), never = [...members].filter(id => !inFives.has(id));
      const many = Object.entries(regions).reduce((sum, [asked, games]) => sum + (asked > 1 ? games : 0), 0);
      const perRound = Object.entries(regions).reduce((sum, [asked, games]) => sum + asked * games, 0) / SEEDS;
      (report.deals.groups[name] ??= {})[group] = { animals: members.size, regionQuestions: regions, perRound, manyRegions: many };
      check(`${label}: every round's questions are a good set`, wrong.length === 0, `${wrong.length} wrong: ${JSON.stringify(wrong.slice(0, 3))}`);
      check(`${label}: all five animals are of the group`, members.size > 0 && strangers.length === 0, `${members.size} in it; ${JSON.stringify(strangers.slice(0, 3))}`);
      check(`${label}: every animal of the group is in one of its fives`, members.size > 0 && never.length === 0, never.join());
      check(`${label}: few rounds ask about more than one region`, many < MANY_REGIONS * SEEDS, JSON.stringify(regions));
      check(`${label}: no round is kept under the key of the same seed's "Surprise me" round`, sameKey.length === 0, sameKey.join());
    }
    lap('groups');
    check('deals: the checks ran to the end', true);
  } catch (error) {
    check('deals: the checks ran to the end', false, error.message);
  } finally {
    report.deals.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`deals part: ${report.deals.seconds} s, ${JSON.stringify(report.deals.laps)}`);
  }
}
