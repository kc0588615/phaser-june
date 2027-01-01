// An animal's page (plan 2026-12-30-cc-animal-page), wherever it is drawn: what it holds, in which order, and where each
// fact comes from, compared with the pool the server answers. On the round-end card, after a loss and after a find, and
// in the field journal, for every animal, and what those of a running round's board hold back there. The journal's two
// overviews, family tree and world regions, and where they put a running round's board. What each group counts, and the "+1" of a first find, with two tabs too.
// "Your averages" there: every end of a round counted once (`averages.mjs`), what a running round keeps back of them, how they look, and the globe's line (`averagesShown.mjs`).
// "Pounds and feet" in the menu: on every animal's page, and in a round from its deal to its card.
// Wikimedia is answered here with one pixel, so a run doesn't load every animal's photo.
import { readFileSync } from 'node:fs';
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { checkAverages } from './averages.mjs';
import { checkAveragesShown } from './averagesShown.mjs';
import { BOARD_KEY, CARD, CHAPTER, MET_KEY } from './chapterKeys.mjs';
import { WIKIMEDIA, answerJson, answerPixel } from './fetchAnswers.mjs';
import { averagesWanted, dealNow, keptRounds, plantRounds, readAverages } from './finishedRounds.mjs';
import { JOURNAL, closeJournal, journalGone, openJournal } from './journalSheet.mjs';
import { keptKinds } from './keptKinds.mjs';
import { checkMenuSwitches } from './menuSwitches.mjs';
import { isMetric, isRate, isUs, metricSeen, watchUnits } from './metricWords.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { CONTINENTS, EXPLORE_KEY, savedRounds, seedFinder } from './savedRounds.mjs';
import { FAST_RUNNER, checkRoundInUnits } from './unitsRound.mjs';

const CONTINENT = 'africa';
/** What a tab asks of `Fetch.enable` to have the pool's answer held too. */
const HELD_POOL = { patterns: [WIKIMEDIA, { urlPattern: '*/api/clue-game/pool/*', requestStage: 'Response' }] };
/** The traits a page shows, each with a source of its own. */
const TRAITS = ['size', 'lifespan', 'diet', 'activity', 'birth', 'young', 'social', 'trees', 'covering'];
const SECTIONS = ['head', 'links', 'record', 'classification', 'places', 'body', 'notes'];
const PHONE = [390, 844], NARROW = [320, 720], SHORT = [375, 548], SMALL = [375, 667];
/** What each phone's screenshots show of the page: its top, or a section at the top of the card. */
const SHOTS = ['top', 'classification', 'body', 'notes'];
const CARD_SCROLLER = `${CARD} [role="region"]`, JOURNAL_SCROLLER = `${JOURNAL} [data-journal-scroller]`;
const MET_WORDS = 'Met in a chapter';
const VIEW_LABEL = { tree: 'Family tree', regions: 'World regions' };
const CLASS_NAME = { MAMMALIA: 'Mammals', AVES: 'Birds', AMPHIBIA: 'Amphibians', REPTILIA: 'Reptiles' };
const KEPT_WORDS = 'The rest is back when this round ends.', BOARD_WORDS = 'On this board: Back in their groups when this round ends.';
/** The kinds of tag behind the rows that aren't ranks or realms, in the page's order. */
const ROW_KINDS = { countries: ['country'], habitat: ['system', 'habitat', 'trees'], covering: ['covering'], size: ['size'], diet: ['diet'], activity: ['activity', 'social'], young: ['birth', 'young'], lifespan: ['lifespan'] };
/** The Animal Diversity Web pages kept under an animal's older Latin name, each opened and compared by hand (the plan's D27). Another one fails until someone has looked at it. */
const OLDER_NAMES = { Geochelone_sulcata: 'Centrochelys sulcata', Manis_gigantea: 'Smutsia gigantea', Manis_temminckii: 'Smutsia temminckii', Zaglossus_bruijni: 'Zaglossus bruijnii' };

/** In the page: whether the scroller scrolls sideways, and what in it stands out past its edge. */
const tooWide = selector => {
  const scroller = document.querySelector(selector);
  const edge = scroller.getBoundingClientRect().right;
  return { scrolls: scroller.scrollWidth > scroller.clientWidth, over: [...scroller.querySelectorAll('*')].filter(el => !el.closest('.sr-only') && el.getBoundingClientRect().right > edge + 0.5).map(el => el.outerHTML.slice(0, 80)).slice(0, 3) };
};

/** In the page: the words of the tiles' names that stand on more than one line; a hyphen written in a name may break it. */
const brokenWords = selector => {
  const tiles = [...document.querySelectorAll(selector)].filter(tile => tile.checkVisibility());
  const words = tiles.flatMap(tile => {
    const name = tile.querySelector('[data-tile-name]').firstChild;
    return [...name.data.matchAll(/[^\s-]+/g)].filter(({ index, 0: word }) => {
      const range = document.createRange();
      range.setStart(name, index);
      range.setEnd(name, index + word.length);
      return new Set([...range.getClientRects()].map(line => Math.round(line.top))).size > 1;
    }).map(([word]) => word);
  });
  return { tiles: tiles.length, words };
};

/** In the page: the animal's page inside `scope`, as it reads. */
const readPage = scope => {
  const root = document.querySelector(`${scope} [data-animal-page]`);
  if (!root) return null;
  const words = el => el.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const marksIn = el => [...el.querySelectorAll('[data-source-mark]')];
  /** A fact without its mark, the mark, and whether the mark is the last thing in it. */
  const factOf = el => {
    const marks = marksIn(el);
    const bare = el.cloneNode(true);
    for (const mark of marksIn(bare)) mark.closest('sup').remove();
    return { text: words(bare), marks: marks.map(mark => Number(mark.dataset.sourceMark)), last: marks.length === 1 && words(el).endsWith(words(marks[0])) };
  };
  const details = root.querySelector('details[data-sources]');
  return {
    id: Number(root.dataset.animalPage),
    sections: [...root.querySelectorAll('[data-page-section]')].map(el => el.dataset.pageSection),
    head: words(root.querySelector('[data-page-section="head"]')),
    photo: (({ width, height }) => width / height)(root.querySelector('[data-page-photo]').getBoundingClientRect()),
    links: [...root.querySelectorAll('[data-page-section="links"] a')].map(a => [words(a), a.getAttribute('href')]),
    record: root.querySelector('[data-page-section="record"]') && words(root.querySelector('[data-page-section="record"]')),
    rows: [...root.querySelectorAll('[data-page-row]')].map(row => ({ key: row.dataset.pageRow, label: words(row.querySelector('dt')), text: words(row.querySelector('dd')), progress: row.querySelector('[data-progress]')?.dataset.progress ?? null, says: row.querySelector('[data-progress]') && words(row.querySelector('[data-progress]')), gained: Boolean(row.querySelector('[data-gained]')) })),
    facts: [...root.querySelectorAll('[data-fact]')].map(factOf),
    notes: [...root.querySelectorAll('[data-field-note]')].map(el => ({ ...factOf(el), group: el.closest('[data-note-group]')?.dataset.noteGroup ?? null })),
    marks: marksIn(root).map(mark => Number(mark.dataset.sourceMark)),
    sources: details && { open: details.open, summary: words(details.querySelector('summary')), entries: [...details.querySelectorAll('[data-source-entry]')].map(entry => ({ text: words(entry), links: [...entry.querySelectorAll('a')].map(a => a.getAttribute('href')) })) },
    map: root.querySelector('[data-page-section="places"] svg[role="img"]')?.getAttribute('aria-label') ?? null,
    range: Boolean(root.querySelector('[data-page-section="places"] svg[role="img"] path')),
    credit: root.querySelector('[data-map-credit]') && words(root.querySelector('[data-map-credit]')),
    kept: root.querySelector('[data-kept-back]') && words(root.querySelector('[data-kept-back]')),
    addresses: [...root.querySelectorAll('a')].map(a => a.getAttribute('href')),
    photoCredit: [...root.querySelectorAll('figcaption a')].map(a => a.getAttribute('href')),
    showNotes: root.querySelector('[data-show-notes]') && { text: words(root.querySelector('[data-show-notes]')), open: root.querySelector('[data-show-notes]').getAttribute('aria-expanded') },
  };
};

/** In the page: the animal's page as it opens, then with all its notes, if it has them; they stay open. React changes the page in a microtask after a click, so one `await` is enough and no frame is waited for. */
const readWhole = async scope => {
  const seen = window.__readPage(scope);
  if (!seen) return { seen };
  document.querySelector(`${scope} [data-show-notes]`)?.click();
  await null;
  return { seen, open: window.__readPage(scope) };
};

/** In the page: opens every group of the journal's overview. */
const openGroups = scope => { for (const group of document.querySelectorAll(`${scope} details[data-group]`)) group.open = true; };

/** In the page: the journal's overview as it reads. */
const readOverview = scope => {
  const root = document.querySelector(`${scope} [data-journal-view]`);
  const words = el => el && el.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  /** A group's count and its animals: a tile each for those found or met, then the "?"s and what a screen reader hears for them. */
  const groupOf = (el, title) => {
    const count = title?.querySelector('[data-progress]'), unknowns = el.querySelectorAll('[data-unknowns]');
    return {
      progress: count?.dataset.progress ?? null, says: words(count),
      tiles: [...el.querySelectorAll('[data-tile]')].map(tile => ({ id: Number(tile.dataset.tile), text: words(tile), met: words(tile.querySelector('[data-met]')) })),
      unknown: [...unknowns].reduce((sum, row) => sum + row.children.length, 0),
      heard: [...unknowns].map(row => (row.getAttribute('aria-hidden') === 'true' ? words(row.nextElementSibling) : 'not hidden')),
    };
  };
  const onBoard = root.querySelector('[data-on-board]');
  return {
    view: root.dataset.journalView,
    onBoard: onBoard && { words: `${words(onBoard.querySelector('h3'))}: ${words(onBoard.querySelector('p'))}`, first: root.firstElementChild === onBoard, ...groupOf(onBoard, null) },
    pressed: [...document.querySelectorAll(`${scope} button[aria-pressed]`)].map(button => [words(button), button.getAttribute('aria-pressed')]),
    groups: [...root.querySelectorAll('details[data-group]')].map(el => ({
      tag: el.dataset.group, name: words(el.querySelector('h3')), detail: words(el.querySelector('[data-group-detail]')), ...groupOf(el, el.querySelector('summary')),
      orders: [...el.querySelectorAll('section[data-group]')].map(order => ({ tag: order.dataset.group, title: words(order.querySelector('h4')), ...groupOf(order, order.querySelector('h4')) })),
      hidden: [...el.querySelectorAll('[data-hidden-orders]')].map(row => ({ text: words(row.querySelector('p')), ...groupOf(row, null) })),
    })),
    twoRegions: words(root.querySelector('[data-two-regions]')),
    small: [...document.querySelectorAll(`${scope} :is(button, summary)`)].filter(el => { const { width, height } = el.getBoundingClientRect(); return el.checkVisibility() && Math.min(width, height) < 24; }).map(el => el.outerHTML.slice(0, 80)),
    // Every "?" of the view, each kind once: all the same, and with nothing on it but how it looks.
    marks: [...new Set([...root.querySelectorAll('[data-unknowns] > *')].map(mark => mark.outerHTML.replace(/ class="[^"]*"/g, '')))],
    html: document.querySelector(scope).outerHTML,
  };
};

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkJournal({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.journal = { laps: {} };
  let lapAt = t0;
  /** Seconds since the last lap, kept under `name`. */
  const lap = name => { report.journal.laps[name] = Math.round((Date.now() - lapAt) / 1000); lapAt = Date.now(); };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  try {
    /** What the pool's answer becomes on its way in, and what it waits for, in a tab that holds it (`HELD_POOL`). */
    let addToPool = answer => answer, poolWait = null;
    const changedPool = async (page, requestId) => {
      const { body, base64Encoded } = await page('Fetch.getResponseBody', { requestId });
      await poolWait;
      await answerJson(page, requestId, addToPool(JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString() : body)));
    };
    const newTab = async () => {
      const tab = await openPage(browser, browserContextId);
      const { page, sessionId } = tab;
      watch(sessionId);
      browser.on(({ sessionId: from, method, params }) => {
        if (from !== sessionId || method !== 'Fetch.requestPaused') return;
        if (new URL(params.request.url).pathname.startsWith('/api/')) { changedPool(page, params.requestId).catch(error => check('journal: the changed pool is answered', false, error.message)); return; }
        answerPixel(page, params.requestId);
      });
      await page('Fetch.enable', { patterns: [WIKIMEDIA] });
      await setUpPage(page);
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `Object.assign(window, { __readPage: ${readPage}, __readWhole: ${readWhole}, __tooWide: ${tooWide}, __openGroups: ${openGroups}, __readOverview: ${readOverview} });` });
      return tab;
    };
    const tab = await newTab();
    const { page, evaluate, waitFor } = tab;
    const { deal, dealTurtles, load, resumeWith, playAnd } = savedRounds(tab, { base, seed, continent: CONTINENT });
    const [{ animalsFromPool }, { JOURNAL_STORAGE_KEY }, { chapterByKey }, { metIn }, { CLASS_NAMES, COLUMN_LABEL, traitLabel }, { ORDER_NAMES }, { REALM_LABEL }, { inUsUnits }] = await Promise.all(['clueGame/questionMatchContent', 'clueGame/journal', 'clueGame/chapters', 'clueGame/chapterRules', 'clueGame/questionMatch', 'clueGame/speciesInfo', 'clueGame/profiles', 'clueGame/units'].map(name => importSrc(`${name}.ts`)));
    const pool = await (await fetch(`${base}/api/clue-game/pool/`)).json();
    const animals = animalsFromPool(pool);
    const seedFor = await seedFinder(importSrc, animals);
    const notesOf = new Map(animals.map(({ id, notes }) => [id, notes]));
    const nameOf = id => pool.species.find(species => species.id === id).scientificName;
    const setSize = ([width, height]) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const plain = text => text.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();

    /** An animal's page on Animal Diversity Web, among those its record cites; a family's or genus's page isn't it. */
    const diversityPage = species => [...pool.clues, ...pool.facts].filter(row => row.speciesId === species.id).map(row => row.source?.url).find(url => {
      const page = /^https:\/\/animaldiversity\.org\/accounts\/([A-Za-z]+_[a-z-]+)\/$/.exec(url ?? '')?.[1];
      return page && (OLDER_NAMES[page] ?? page.replace('_', ' ')) === species.scientificName;
    });
    const kindOf = tag => tag.slice(0, tag.indexOf(':'));
    const tagsOf = species => pool.clues.filter(clue => clue.speciesId === species.id).sort((a, b) => a.id - b.id).flatMap(clue => clue.compareTags);
    /** The rows an animal's record fills, in the page's order; without those of `kept` kinds. */
    const rowsOf = (species, kept = new Set()) => {
      const tags = tagsOf(species).filter(tag => !kept.has(kindOf(tag)));
      return [...['class', 'order', 'family', 'genus'].filter(rank => !kept.has(rank)), ...tags.filter(tag => tag.startsWith('realm:')), ...Object.keys(ROW_KINDS).filter(key => tags.some(tag => ROW_KINDS[key].includes(kindOf(tag))))];
    };

    const poolIds = new Set(pool.clues.map(clue => clue.speciesId));
    const groupsOf = new Map(pool.species.filter(({ id }) => poolIds.has(id)).map(species => [species.id, {
      class: species.className, order: species.taxonOrder, family: species.family, ...Object.fromEntries(tagsOf(species).filter(tag => tag.startsWith('realm:')).map(tag => [tag, tag])),
    }]));
    /** The kind a counted row is kept back under. */
    const rowKind = key => (key.startsWith('realm:') ? 'realm' : key);
    /** What is wrong with a page's counts, by the test's own sum over the pool: "found/total" on class, order, family and each realm, and on no other row. `finds`: the Latin names in
     *  the journal; `gained`: "+1" on each; `kept`: the running round's `{ suspects, kinds }`, whose animals no such row may count. */
    const wrongCounts = (seen, id, { finds, gained = false, kept = null }) => seen.rows.filter(({ key, progress, says, gained: marked }) => {
      const group = groupsOf.get(id)[key];
      if (!group) return progress !== null || marked;
      const members = pool.species.filter(species => groupsOf.get(species.id)?.[key] === group);
      const found = members.filter(species => finds.has(species.scientificName) && !(kept?.suspects.includes(species.id) && kept.kinds.has(rowKind(key)))).length;
      return progress !== `${found}/${members.length}` || marked !== gained || says !== `${gained ? '+1' : ''}${found} of ${members.length} found${gained ? ', 1 new' : ''}`;
    });

    /** An animal's whole page (`readWhole`) against its record. `progress`: as `wrongCounts` takes it. `record`: what the player's record reads, null for none. Each finding: what is checked, whether it holds, what was seen. */
    const pageFindings = ({ seen, open }, id, record, progress) => {
      const findings = [];
      const add = (name, holds, seen) => findings.push({ name, holds: Boolean(holds), seen });
      const species = pool.species.find(animal => animal.id === id);
      add('it is the animal\'s page', seen?.id === id, JSON.stringify(seen?.id ?? null));
      if (!seen) return findings;
      add(`its sections stand in the page's order${record ? '' : ', without a record, since it was never found'}`, same(seen.sections, SECTIONS.filter(name => record || name !== 'record')), seen.sections.join());
      add(`its names and Red List status`, [species.commonName, species.scientificName].every(name => seen.head.includes(name)) && /Least Concern|Threatened|Vulnerable|Endangered|Extinct|Data Deficient/.test(seen.head), seen.head);
      add(`a square picture leaves the photo's box at 4:3`, Math.abs(seen.photo - 4 / 3) < 0.02, String(seen.photo));
      const diversity = diversityPage(species);
      add('its links are its own pages: the Red List, and Animal Diversity Web where its record cites one', same(seen.links, [['IUCN Red List', species.redlistUrl], ...(diversity ? [['Animal Diversity Web', diversity]] : [])]), JSON.stringify(seen.links));
      if (record) add('its record is what the journal holds', record.test(seen.record), seen.record);
      add('nothing on it is said to be kept back', seen.kept === null, seen.kept);
      add('the rows are those its record fills, none empty', same(seen.rows.map(row => row.key), rowsOf(species)) && seen.rows.every(({ label, text }) => label && text), JSON.stringify(seen.rows));
      const miscounted = wrongCounts(seen, id, progress);
      add(`class, order, family and each region count what was found${progress.gained ? ', and each says that this find is new' : ', and none says "+1"'}`, miscounted.length === 0, JSON.stringify(miscounted));
      const row = key => seen.rows.find(other => other.key === key)?.text.toLowerCase() ?? '';
      add(`class, order, family and genus are the record's`, [['class', species.className], ['order', species.taxonOrder], ['family', species.family], ['genus', species.genus]].every(([key, name]) => row(key).includes(name.toLowerCase())), JSON.stringify(seen.rows.slice(0, 4)));
      const countries = pool.clues.find(clue => clue.speciesId === id && clue.compareTags.some(tag => tag.startsWith('country:')));
      add('its realms and countries are the record\'s', seen.rows.filter(other => other.key.startsWith('realm:')).every(other => row(other.key).includes(other.key.slice(6))) && (!countries || `it lives in ${row('countries')}.` === plain(countries.label).toLowerCase()), JSON.stringify(seen.rows.slice(4, 8)));
      add(`the range map is drawn, with its credit`, seen.map === `Map of where the ${species.commonName} lives` && seen.range && /Range maps: IUCN Red List/.test(seen.credit ?? ''), JSON.stringify({ map: seen.map, range: seen.range, credit: seen.credit }));

      // Every fact ends in one mark, and the mark leads to the page the record cites for it.
      const sourceOf = ({ marks: [n] }) => seen.sources.entries[n - 1];
      const leadsTo = (fact, source) => { const entry = sourceOf(fact); return Boolean(entry) && (source.url ? entry.links.includes(source.url) : entry.text.includes(source.name)); };
      const traits = pool.clues.filter(clue => clue.speciesId === id && clue.source && clue.compareTags.some(tag => TRAITS.includes(tag.slice(0, tag.indexOf(':')))));
      // A clue is the game's own words, then the record's sentence, if it has one: that sentence must be there.
      const lost = traits.filter(clue => {
        const sentences = plain(clue.label).split(/(?<=[.!?]) /);
        return !seen.facts.some(fact => leadsTo(fact, clue.source) && (sentences.length === 1 || fact.text.endsWith(sentences.at(-1))));
      });
      add(`each trait on record shows once, ends in one source mark and leads to its own source`, seen.facts.length === traits.length && seen.facts.every(fact => fact.last) && lost.length === 0, JSON.stringify({ facts: seen.facts, lost: lost.map(clue => clue.label) }));

      const notes = notesOf.get(id);
      const firstUses = [...new Set(open.marks)];
      add(`three notes first, and a button for the rest`, seen.notes.length === 3 && same(seen.showNotes, { text: `Show all ${notes.length} notes`, open: 'false' }), JSON.stringify({ notes: seen.notes.length, button: seen.showNotes }));
      add(`opened, every note on record is there once, the three first ones as they were, the rest in groups`, same(open.showNotes, { text: 'Show fewer', open: 'true' }) && same(open.notes.map(note => note.text).sort(), notes.map(note => plain(note.text)).sort())
        && same(open.notes.slice(0, 3), seen.notes) && open.notes.every((note, i) => (note.group === null) === (i < 3)), JSON.stringify({ shown: open.notes.length, onRecord: notes.length, groups: [...new Set(open.notes.map(note => note.group))] }));
      add(`every note ends in one source mark that leads to its own source`, open.notes.every(note => note.last && leadsTo(note, notes.find(other => plain(other.text) === note.text)?.source ?? {})), JSON.stringify(open.notes.filter(note => !note.last)));
      add(`the marks count 1, 2, 3 in reading order, one for each entry under Sources`, same(firstUses, firstUses.map((_, i) => i + 1)) && open.sources.entries.length === firstUses.length, JSON.stringify({ firstUses, entries: open.sources.entries.length }));
      add(`opening the notes changes no number, nor the closed "Sources (n)"`, same(open.marks.slice(0, seen.marks.length), seen.marks) && same(open.sources, seen.sources) && !seen.sources.open && seen.sources.summary === `Sources (${seen.sources.entries.length})`, JSON.stringify({ before: seen.marks, after: open.marks, summary: [seen.sources.summary, open.sources.summary] }));
      return findings;
    };

    /** The page of an animal on a running round's board: only what gives none of its answers. `orders`: the tags its questions ask. */
    const keptFindings = ({ seen }, id, record, orders, progress) => {
      const findings = [];
      const add = (name, holds, detail) => findings.push({ name, holds: Boolean(holds), seen: detail });
      const species = pool.species.find(animal => animal.id === id);
      add('it is the animal\'s page', seen?.id === id, JSON.stringify(seen?.id ?? null));
      if (!seen) return findings;
      const kept = keptKinds(orders);
      const keys = rowsOf(species, kept).filter(key => key !== 'habitat' || tagsOf(species).some(tag => ROW_KINDS.habitat.includes(kindOf(tag)) && !kept.has(kindOf(tag)) && tag !== 'trees:no'));
      const holdsAny = names => keys.some(key => names.some(name => key === name || key.startsWith(name)));
      const sections = ['head', 'record', ...(holdsAny(['class', 'order', 'genus']) ? ['classification'] : []), ...(holdsAny(['realm:', 'countries', 'habitat']) ? ['places'] : []), 'body'];
      add('its name, Latin name, status and record stay, and no section stands empty', [species.commonName, species.scientificName].every(name => seen.head.includes(name)) && record.test(seen.record) && same(seen.sections, sections), JSON.stringify({ sections: seen.sections, wanted: sections, record: seen.record }));
      const miscounted = wrongCounts(seen, id, progress);
      add('the counts left are right, without "+1"', miscounted.length === 0, JSON.stringify(miscounted));
      add('no family, and no row that answers a question', same(seen.rows.map(row => row.key), keys), JSON.stringify({ rows: seen.rows, wanted: keys }));
      // Bare labels only: a record's own sentence can answer another question.
      const said = text => text.toLowerCase().split(', ').sort();
      const wrong = seen.rows.filter(({ key, text }) => key in ROW_KINDS && key !== 'countries'
        && !same(said(text), tagsOf(species).filter(tag => ROW_KINDS[key].includes(kindOf(tag)) && !kept.has(kindOf(tag)) && tag !== 'trees:no').map(tag => plain(traitLabel(tag)).toLowerCase()).sort()));
      add('the rows left are labels, without the record\'s sentences', wrong.length === 0, JSON.stringify(wrong));
      add('no source mark, no Sources, no map or its credit, no field notes', seen.marks.length === 0 && seen.facts.length === 0 && seen.sources === null && seen.map === null && seen.credit === null && seen.notes.length === 0 && seen.showNotes === null, JSON.stringify({ marks: seen.marks, facts: seen.facts, sources: seen.sources, map: seen.map, credit: seen.credit, notes: seen.notes.length }));
      add('no link but the photo\'s', seen.links.length === 0 && same(seen.addresses, seen.photoCredit), JSON.stringify(seen.addresses));
      add('one line says that the rest comes back', seen.kept === KEPT_WORDS, seen.kept);
      return findings;
    };
    /** One check for each thing looked at on many pages, naming the pages that fail it. `pages`: an animal and its page's findings. */
    const checkPages = (label, pages) => {
      const failures = new Map();
      for (const [species, findings] of pages) for (const { name, holds, seen } of findings) failures.set(name, [...(failures.get(name) ?? []), ...(holds ? [] : [`${species.commonName} (${species.id}): ${seen}`])]);
      for (const [name, failed] of failures) check(`${label}: ${name}`, failed.length === 0, `${failed.length} fail; ${failed.slice(0, 2).join(' | ')}`);
    };

    /** What only the round-end card has around the page. */
    const checkCard = async label => {
      const seen = await evaluate(card => {
        const at = document.querySelector(card);
        const [animal, key, next] = [at.querySelector('[data-animal-page]'), at.querySelector('[aria-labelledby="end-key"]'), at.querySelector('.btn-primary')];
        const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        return { key: key?.querySelector('h3').textContent, inOrder: follows(animal, key) && follows(key, next), inPage: animal.contains(key), focus: document.activeElement?.id };
      }, CARD);
      check(`${label}: "Reading the grid above" comes after the page and before the button`, seen.key === 'Reading the grid above' && seen.inOrder && !seen.inPage, JSON.stringify(seen));
      check(`${label}: the focus is on the animal's name`, seen.focus === 'end-title', seen.focus);
    };
    /** Nothing in the card is wider than the card, on the narrowest phone. */
    const checkFit = async label => {
      await setSize(NARROW);
      await new Promise(resolve => setTimeout(resolve, 500));
      const wide = await evaluate(tooWide, CARD_SCROLLER);
      check(`${label}: at ${NARROW[0]} px nothing scrolls sideways`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
      await setSize(PHONE);
    };
    /** In both themes; it is light again after. */
    const checkAxe = async (label, scope) => {
      await inBothThemes(tab, async theme => {
        const axe = await runAxe(tab, AXE_TAGS, scope);
        check(`${label}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
      });
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    };
    /** Screenshots at each of `parts`: the top, or a section at the top of the scroller. */
    const shoot = async (name, scroller, parts = SHOTS) => {
      for (const size of [PHONE, SHORT]) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500));
        for (const part of parts) {
          await evaluate((selector, part) => {
            const scroller = document.querySelector(selector);
            const at = part === 'top' ? null : scroller.querySelector(`[data-page-section="${part}"]`);
            scroller.scrollTop = at ? at.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8 : 0;
          }, scroller, part);
          await screenshot(`40-${name}-${part}-${size.join('x')}.png`, tab);
        }
      }
      await setSize(PHONE);
    };

    await setSize(PHONE);
    // The loss first: the animal must never have been found.
    for (const [name, outcome] of [['a loss', 'lost'], ['a find', 'found']]) {
      const label = `journal: the card after ${name}`;
      await deal();
      const { mysteryId, suspects } = await evaluate(() => window.__cc.clue());
      await evaluate(id => window.__nameIt(id), outcome === 'found' ? mysteryId : suspects.find(id => id !== mysteryId));
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      await new Promise(resolve => setTimeout(resolve, 1500)); // the photo and stars pop in
      const [status, finds] = await evaluate(key => [window.__cc.clue().status, Object.keys(JSON.parse(localStorage.getItem(key) ?? '{}')).length], JOURNAL_STORAGE_KEY);
      check(`${label}: the round ended that way`, status === outcome && finds === (outcome === 'found' ? 1 : 0), JSON.stringify({ status, finds }));
      await checkCard(label);
      for (const { name, holds, seen } of pageFindings(await evaluate(readWhole, CARD), mysteryId, outcome === 'found' ? new RegExp(`^found×1best moves?\\d+first found.*${new Date().getFullYear()}$`) : null, { finds: new Set(outcome === 'found' ? [nameOf(mysteryId)] : []), gained: outcome === 'found' })) check(`${label}: ${name}`, holds, seen);
      await checkFit(label);
      await checkAxe(label, CARD);
      await shoot(`end-${outcome}`, CARD_SCROLLER);
      report.journal[outcome] = mysteryId;
    }

    lap('cards');
    /** The game loaded again with this in the device's journal and list of animals met, its round lost (which adds nothing to them, and leaves nothing for a page to keep back), and the journal opened. */
    const journalWith = async (journal, met = []) => {
      await evaluate((journalKey, metKey, journal, met) => { localStorage.setItem(journalKey, JSON.stringify(journal)); localStorage.setItem(metKey, JSON.stringify(met)); }, JOURNAL_STORAGE_KEY, MET_KEY, journal, met);
      await deal();
      await evaluate(() => { const { mysteryId, suspects } = window.__cc.clue(); return window.__nameIt(suspects.find(id => id !== mysteryId)); });
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      await openJournal(tab);
    };
    /** An animal's page from its tile (the last one, if it stands in two regions), its group opened and the tile brought to the middle, and back: how the
     *  page starts, the whole of it, whether it fits, and where Back leads. In one go in the page: each round trip would wait for the board behind it to draw. */
    const visit = async id => (await visitAll([id]))[0];
    const visitAll = ids => evaluate(async (journal, at, ids) => {
      const visits = [];
      for (const id of ids) {
        const scroller = document.querySelector(at), tile = [...scroller.querySelectorAll(`[data-tile="${id}"]`)].at(-1);
        const openNow = () => [...scroller.querySelectorAll('details[data-group][open]')].map(group => group.dataset.group).join();
        const backs = () => document.querySelectorAll(`${journal} button[aria-label^="Back"]`);
        const group = tile.closest('details'); // none in the row "On this board"
        if (group) group.open = true;
        tile.scrollIntoView({ block: 'center' });
        const top = scroller.scrollTop, groups = openNow();
        tile.click();
        await null;
        const { activeElement: focused } = document;
        const opened = { name: focused.matches('[data-animal-page] h2') ? focused.textContent : focused.outerHTML.slice(0, 80), top: scroller.scrollTop, listShown: tile.checkVisibility() };
        const page = await window.__readWhole(journal), wide = window.__tooWide(at);
        backs()[0].click();
        await null;
        visits.push({ opened, page, wide, back: { from: top, to: scroller.scrollTop, sameTile: document.activeElement === tile, sameGroups: openNow() === groups, pages: scroller.querySelectorAll('[data-animal-page]').length, buttons: backs().length } });
      }
      return visits;
    }, JOURNAL, JOURNAL_SCROLLER, ids);

    /** Switches the overview to this view, by its button. */
    const showView = async view => {
      await evaluate((journal, label) => [...document.querySelectorAll(`${journal} button[aria-pressed]`)].find(button => button.textContent === label).click(), JOURNAL, VIEW_LABEL[view]);
      await waitFor((journal, view) => Boolean(document.querySelector(`${journal} [data-journal-view="${view}"]`)), `the view ${view}`, 5000, JOURNAL, view);
    };
    /** Both views against the test's own sums over the pool, the tree last on screen again. `finds`, `met`: the Latin names in the journal, and those only met.
     *  `kept`: the running round's `{ suspects, kinds }`; those of its board leave the groups whose kind it keeps back, as if not found, for a row of their own. */
    const checkOverview = async (label, finds, met = [], kept = null) => {
      const played = pool.species.filter(({ id }) => groupsOf.has(id));
      const isKnown = species => finds.has(species.scientificName) || met.includes(species.scientificName);
      const isAway = (species, kind) => Boolean(kept?.suspects.includes(species.id) && kept.kinds.has(kind));
      const isFound = (species, kind = 'class') => finds.has(species.scientificName) && !isAway(species, kind), isShown = (species, kind = 'class') => isKnown(species) && !isAway(species, kind);
      const number = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
      const by = keyOf => Map.groupBy(played.flatMap(species => keyOf(species).map(key => [key, species])), ([key]) => key).entries().map(([key, pairs]) => [key, pairs.map(([, species]) => species)]).toArray();
      /** What a group of these animals must show. */
      const wanted = (members, kind = 'class') => {
        const [found, shown] = [members.filter(species => isFound(species, kind)), members.filter(species => isShown(species, kind))], unknown = members.length - shown.length;
        return { progress: `${found.length}/${members.length}`, says: `${found.length} of ${members.length} found`, ids: sorted(shown), unknown, heard: unknown ? [`${unknown} more to discover`] : [] };
      };
      const sorted = animals => animals.map(({ id }) => id).sort((a, b) => a - b);
      const holds = (seen, want) => seen.progress === want.progress && seen.says === want.says && seen.unknown === want.unknown && same(seen.heard, want.heard) && same(sorted(seen.tiles), want.ids);
      const largestFirst = groups => { const totals = groups.map(({ progress }) => Number(progress.split('/')[1])); return same(totals, totals.toSorted((a, b) => b - a)); };
      const views = {};
      for (const view of ['regions', 'tree']) { await showView(view); views[view] = await evaluate(journal => window.__readOverview(journal), JOURNAL); }
      const { tree, regions } = views;

      const classes = by(species => [species.className]);
      const wrongClasses = classes.filter(([name, members]) => {
        const seen = tree.groups.find(({ tag }) => tag === `class:${name.toLowerCase()}`), want = wanted(members);
        const orders = [...new Set(members.map(species => species.taxonOrder))].map(order => [order, members.filter(species => species.taxonOrder === order)]);
        const listed = orders.filter(([, own]) => own.some(species => isShown(species))), hidden = orders.filter(([, own]) => !own.some(species => isShown(species)));
        const inHidden = hidden.flatMap(([, own]) => own).length;
        return !(seen && seen.name === CLASS_NAME[name] && seen.progress === want.progress && seen.says === want.says && same(sorted(seen.tiles), want.ids) && seen.unknown === want.unknown
          && seen.detail === `${orders.filter(([, own]) => own.some(species => isFound(species))).length} of ${orders.length} order${orders.length === 1 ? '' : 's'}`
          && seen.orders.length === listed.length && largestFirst(seen.orders) && listed.every(([order, own]) => { const at = seen.orders.find(({ tag }) => tag === `order:${order.toLowerCase()}`); return at && at.title === `${ORDER_NAMES[order]}${wanted(own).says}` && holds(at, wanted(own)); })
          && (hidden.length === 0 ? seen.hidden.length === 0 : seen.hidden.length === 1 && seen.hidden[0].text === `${number(hidden.length, listed.length ? 'more order' : 'order')} to discover` && seen.hidden[0].unknown === inHidden && same(seen.hidden[0].heard, [`${inHidden} more to discover`]) && seen.hidden[0].tiles.length === 0));
      }).map(([name]) => tree.groups.find(({ tag }) => tag === `class:${name.toLowerCase()}`) ?? name);
      check(`${label}: family tree: every class and order counts and lists what the test's own sum says, orders without a find or a met animal only as a number`, tree.groups.length === classes.length && largestFirst(tree.groups) && wrongClasses.length === 0, JSON.stringify(wrongClasses).slice(0, 1500));

      const realmsOf = ({ id }) => Object.keys(groupsOf.get(id)).filter(key => key.startsWith('realm:'));
      const realms = by(realmsOf);
      const wrongRealms = realms.filter(([tag, members]) => {
        const seen = regions.groups.find(group => group.tag === tag);
        return !(seen && seen.name === REALM_LABEL[tag].plain && seen.detail === `${REALM_LABEL[tag].realm} realm` && holds(seen, wanted(members, 'realm')) && seen.orders.length === 0 && seen.hidden.length === 0);
      }).map(([tag]) => regions.groups.find(group => group.tag === tag) ?? tag);
      check(`${label}: world regions: every region counts and lists what the test's own sum says`, regions.groups.length === realms.length && largestFirst(regions.groups) && wrongRealms.length === 0, JSON.stringify(wrongRealms).slice(0, 1500));
      const inTwo = played.filter(species => realmsOf(species).length === 2).length;
      check(`${label}: one line says how many animals count in two regions`, inTwo > 1 && regions.twoRegions === `${inTwo} of the ${played.length} animals live in two regions and count in both.` && tree.twoRegions === null, JSON.stringify(regions.twoRegions));
      check(`${label}: each view's button is the one pressed`, same([regions.pressed, tree.pressed], [[['Family tree', 'false'], ['World regions', 'true']], [['Family tree', 'true'], ['World regions', 'false']]]), JSON.stringify([regions.pressed, tree.pressed]));

      const wrongRows = [[tree, 'class'], [regions, 'realm']].filter(([{ onBoard }, kind]) => {
        const away = played.filter(species => isKnown(species) && isAway(species, kind));
        return !(away.length === 0 ? onBoard === null : onBoard && onBoard.words === BOARD_WORDS && onBoard.first && onBoard.progress === null && onBoard.unknown === 0 && same(sorted(onBoard.tiles), sorted(away))
          && onBoard.tiles.every(({ id, met: mark }) => mark === (finds.has(nameOf(id)) ? null : MET_WORDS)));
      }).map(([{ view, onBoard }]) => ({ view, onBoard }));
      check(`${label}: the animals a running round keeps back stand in a row above the groups, and without any there is no row`, wrongRows.length === 0, JSON.stringify(wrongRows));
      check(`${label}: every button is at least 24 px`, tree.small.length + regions.small.length === 0, [...tree.small, ...regions.small].join());

      // Nothing in the page tells which animals are still to find.
      const unfound = played.filter(species => !isKnown(species)), shownNames = played.filter(isKnown).map(species => species.commonName).join('|');
      const unfoundOrders = [...new Set(played.map(species => species.taxonOrder))].filter(order => !played.some(species => species.taxonOrder === order && isShown(species)));
      const secrets = [
        ...unfound.flatMap(species => [...(shownNames.includes(species.commonName) ? [] : [species.commonName]), species.scientificName, `data-tile="${species.id}"`, ...(species.photo ? [species.photo.url, species.photo.page, species.photo.url.split('/').at(-1)] : [])]),
        ...unfoundOrders.flatMap(order => [ORDER_NAMES[order], order]),
      ];
      const told = Object.values(views).flatMap(({ view, html }) => secrets.filter(secret => html.toLowerCase().includes(secret.toLowerCase())).map(secret => `${view}: ${secret}`));
      check(`${label}: no name, Latin name, photo or id of an animal still to find, and no name of its order if nothing of it was found`, told.length === 0, `${told.length} of ${secrets.length}: ${told.slice(0, 4).join(', ')}`);
      const marks = [...new Set([...tree.marks, ...regions.marks])];
      check(`${label}: every "?" is the same and holds nothing else`, same(marks, tree.marks.length + regions.marks.length > 0 || unfound.length ? ['<span><span>?</span></span>'] : []), JSON.stringify(marks));
    };

    // Every animal found: each page from its tile and back, on the narrowest phone. One check for all the pages, naming those that fail it.
    const dayOf = id => new Date(Date.UTC(2026, 10, 1 + (id % 28), 12));
    const everyFind = Object.fromEntries(pool.species.map(({ id, scientificName, commonName }) => [scientificName, {
      scientificName, commonName, timesSolved: 1 + (id % 5), bestMoves: 1 + (id % 4), firstSolvedAt: dayOf(id).toISOString(), lastSolvedAt: dayOf(id).toISOString(), ...(id % 3 ? {} : { sharpEyes: 1 + (id % 2) }),
    }]));
    const everyone = { finds: new Set(Object.keys(everyFind)) };
    /** An animal's record as its page reads it, label before number. */
    const recordOf = ({ scientificName }) => {
      const { timesSolved, bestMoves, firstSolvedAt, sharpEyes } = everyFind[scientificName];
      return new RegExp(`^found×${timesSolved}best move${bestMoves === 1 ? '' : 's'}${bestMoves}first found${new Date(firstSolvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}${sharpEyes ? `Sharp eye🎯 ×${sharpEyes}` : ''}$`);
    };
    await setSize(NARROW);
    await journalWith(everyFind);
    const rows = await evaluate(journal => [...document.querySelectorAll(`${journal} [data-tile]`)].map(row => Number(row.dataset.tile)), JOURNAL);
    check('journal: with every animal found, a tile for each', same([...rows].sort((a, b) => a - b), pool.species.map(species => species.id).sort((a, b) => a - b)), `${rows.length} tiles, ${pool.species.length} animals`);
    await checkOverview('journal: with every animal found', everyone.finds);
    const everyPage = [];
    /** What each page says, row by row and note by note, in the records' own units. */
    const textsOf = ({ open }) => [...open.rows, ...open.notes].map(({ text }) => text);
    const asWritten = new Map();
    let links = 0;
    for (const species of pool.species) {
      const { opened, page: whole, wide, back } = await visit(species.id);
      const findings = pageFindings(whole, species.id, recordOf(species), everyone);
      findings.push(
        { name: 'it opens at its top, with the focus on the animal\'s name and the list put away', holds: opened.name === species.commonName && opened.top === 0 && !opened.listShown, seen: JSON.stringify(opened) },
        { name: `at ${NARROW[0]} px nothing scrolls sideways, its notes open`, holds: !wide.scrolls && wide.over.length === 0, seen: JSON.stringify(wide) },
        { name: 'Back returns to the same place, with the same groups open and the focus on the tile it came from', holds: back.to === back.from && back.sameTile && back.sameGroups && back.pages === 0 && back.buttons === 0, seen: JSON.stringify(back) },
      );
      if (diversityPage(species)) links++;
      asWritten.set(species.id, textsOf(whole));
      everyPage.push([species, findings]);
    }
    checkPages('journal: every animal\'s page', everyPage);
    report.journal.pages = { animals: pool.species.length, diversityLinks: links };

    lap('every page');
    // "Pounds and feet" on: every animal's page again, held against what it said before.
    /** Flips the switch in the menu; what it was. */
    const flipUnits = async () => {
      await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
      const was = await waitFor(() => { const row = [...document.querySelectorAll('[role=switch]')].find(button => button.textContent === 'Pounds and feet'), was = row?.getAttribute('aria-checked'); row?.click(); return was; }, 'the units switch', 5000);
      await evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]').click());
      await waitFor(() => !document.querySelector('[role=switch]'), 'the menu to close', 5000);
      return was;
    };
    const ids = pool.species.map(({ id }) => id), commonName = new Map(pool.species.map(species => [species.id, species.commonName]));
    const listed = (ids, most = 5) => `${ids.length}: ${ids.slice(0, most).map(id => commonName.get(id)).join(', ')}`;
    await closeJournal(tab);
    const wasOff = await flipUnits();
    await openJournal(tab);
    await watchUnits(tab);
    const usVisits = await visitAll(ids);
    const metricLeft = await metricSeen(tab);
    const inUs = new Map(usVisits.map(({ page: whole }, i) => [ids[i], textsOf(whole)]));
    const pairs = ids.flatMap(id => asWritten.get(id).map((text, i) => ({ id, metric: text, us: inUs.get(id)[i] })));
    // A few records have no size, and no other measurement either.
    const noSize = pool.species.filter(species => !rowsOf(species).includes('size')).map(({ id }) => id);
    const without = (texts, isUnit) => ids.filter(id => !noSize.includes(id) && !texts.get(id).some(isUnit));
    const noMetric = without(asWritten, isMetric), noUs = without(inUs, isUs);
    check('journal: units: as the records say it, the page of each animal with a size has a metric measurement the pattern finds', noSize.length < ids.length / 2 && noMetric.length === 0, `without: ${listed(noMetric)}; no size on record: ${listed(noSize)}`);
    const unseen = pairs.filter(({ metric, us }) => metric !== us && !isMetric(metric));
    check('journal: units: the pattern finds every text the switch changes', pairs.some(({ metric, us }) => metric !== us) && unseen.length === 0, JSON.stringify(unseen.slice(0, 3)));
    // What may stay metric is a count for each area, word for word as written: half of one converted would be wrong.
    const stayed = pairs.filter(({ us }) => isMetric(us)), wrong = stayed.filter(({ metric, us }) => metric !== us || !isRate(us));
    const elsewhere = metricLeft.filter(said => !stayed.some(({ us }) => us.includes(plain(said.slice(said.indexOf(': ') + 2)))));
    check('journal: in pounds and feet, no animal\'s page has a metric measurement, drawn or read out, but a whole rate per area', wrong.length === 0 && elsewhere.length === 0, JSON.stringify({ wrong: wrong.slice(0, 3), elsewhere: elsewhere.slice(0, 3), stayed: stayed.length }));
    check('journal: in pounds and feet, the page of each animal with a size shows a US measurement', noUs.length === 0, listed(noUs));
    const tooWidePages = ids.filter((id, i) => usVisits[i].wide.scrolls || usVisits[i].wide.over.length > 0);
    check(`journal: in pounds and feet, no page scrolls sideways at ${NARROW[0]} px`, tooWidePages.length === 0, listed(tooWidePages));
    // Said in a way the converter once missed: millions, and a unit named once for two numbers.
    const SAID = [
      [111, 'Its range covers about 3.5 million square miles, from Nepal and India east to China and south to Indonesia.'],
      [112, 'Its range covers about 3 million square miles, from India and Nepal east to Vietnam and Cambodia.'],
      [113, 'Its range covers about 1.5 million square miles, in India, Nepal, Pakistan and Sri Lanka.'],
      [92, 'A territory is usually about 1.9 square miles, but can be anywhere from 0.4 to 39 square miles.'],
    ];
    const unsaid = SAID.filter(([id, text]) => !inUs.get(id)?.includes(text));
    check('journal: in pounds and feet, millions and a unit said once are converted whole', unsaid.length === 0, JSON.stringify(unsaid));
    // A weight must fall on the same side of the size questions' limits in both units, or the page would contradict the answer.
    const WEIGHT = /(\d[\d,]*(?:\.\d+)?)(?:(?: to | or | and |–|, up to )(\d[\d,]*(?:\.\d+)?))? ?(kg|g|grams?|lb|oz)(?![\w/])/g;
    const weightsIn = text => [...text.matchAll(WEIGHT)].flatMap(([, first, second, unit]) => [first, second].filter(Boolean).map(number => ({ number: Number(number.replaceAll(',', '')), unit })));
    const PER_UNIT = { g: 1, gram: 1, grams: 1, kg: 1000, oz: 1, lb: 16 };
    /** The limits the column labels show, in grams or in ounces, smallest first; each as its unit writes it. */
    const limitsOf = inUnits => Object.entries(COLUMN_LABEL).filter(([tag]) => tag.startsWith('size:')).flatMap(([, label]) => weightsIn(inUnits(label)));
    const metricLimits = limitsOf(text => text), usLimits = limitsOf(inUsUnits);
    /** Where a weight stands against each limit: one written in its own unit if there is one (100 g is both 3.5 oz and 0.22 lb). */
    const sidesOf = ({ number, unit }, limits) => limits.map((limit, i) => {
      const twin = limits.find((other, j) => other.unit === unit && metricLimits[j].number * PER_UNIT[metricLimits[j].unit] === metricLimits[i].number * PER_UNIT[metricLimits[i].unit]) ?? limit;
      return Math.sign(Math.round(1000 * (number * PER_UNIT[unit] - twin.number * PER_UNIT[twin.unit])));
    });
    const weighed = pairs.filter(({ metric, us }) => metric !== us).map(pair => ({ ...pair, was: weightsIn(pair.metric), is: weightsIn(pair.us) }));
    const moved = weighed.filter(({ was, is }) => was.length !== is.length || was.some((weight, i) => !same(sidesOf(weight, metricLimits), sidesOf(is[i], usLimits))));
    const weights = weighed.flatMap(({ was }) => was).length;
    check('journal: every weight is on the same side of the size questions\' limits in both units', metricLimits.length === 8 && usLimits.length === 8 && weights >= pool.species.length && moved.length === 0, JSON.stringify({ weights, metricLimits, usLimits, moved: moved.slice(0, 3) }));
    for (const id of [113, 92]) {
      await evaluate((journal, id) => { const tile = document.querySelector(`${journal} [data-tile="${id}"]`); tile.closest('details').open = true; tile.click(); }, JOURNAL, id);
      await evaluate(journal => document.querySelector(`${journal} [data-page-section="body"]`).scrollIntoView(), JOURNAL);
      await inBothThemes(tab, theme => screenshot(`41-units-page-${id}-${theme}.png`, tab));
      await evaluate(journal => document.querySelector(`${journal} button[aria-label^="Back"]`).click(), JOURNAL);
    }
    await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await closeJournal(tab);
    const switches = await checkMenuSwitches({ tab, check, screenshot });
    const wasOn = await flipUnits();
    await openJournal(tab);
    check('journal: the units switch is off at first, and on after a tap', wasOff === 'false' && wasOn === 'true', JSON.stringify([wasOff, wasOn]));
    const changed = (await visitAll(ids)).flatMap(({ page: whole }, i) => (same(textsOf(whole), asWritten.get(ids[i])) ? [] : [ids[i]]));
    check('journal: with the switch off again, every page reads as before', changed.length === 0, listed(changed));
    report.journal.units = { changed: pairs.filter(({ metric, us }) => metric !== us).length, weights, rates: [...new Set(stayed.map(({ us }) => us))], switches };
    lap('units');
    // The world regions: Back, from the second tile of an animal of two regions and from one more; both views with every group open.
    const isTwoRealm = ({ id }) => Object.keys(groupsOf.get(id) ?? {}).filter(key => key.startsWith('realm:')).length === 2;
    await showView('regions');
    const fromRegions = await visitAll([pool.species.find(isTwoRealm), pool.species.at(-1)].map(species => species.id));
    check('journal: from a world region too, Back returns to the same tile and place, with the same groups open', fromRegions.every(({ opened, back }) => opened.top === 0 && !opened.listShown && back.to === back.from && back.from > 0 && back.sameTile && back.sameGroups), JSON.stringify(fromRegions.map(({ opened, back }) => ({ opened, back }))));
    for (const view of ['regions', 'tree']) {
      await setSize(NARROW);
      await showView(view);
      await evaluate(journal => window.__openGroups(journal), JOURNAL);
      const wide = await evaluate(tooWide, JOURNAL_SCROLLER);
      check(`journal: ${VIEW_LABEL[view]}, every group open: at ${NARROW[0]} px nothing scrolls sideways`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
      await setSize(PHONE);
      await checkAxe(`journal: ${VIEW_LABEL[view]}, every group open`, JOURNAL);
      await shoot(`journal-${view}-full`, JOURNAL_SCROLLER, ['top']);
      // Four tiles a row at their narrowest: a name's last letter could stand on a line of its own.
      await setSize(SMALL);
      const broken = await evaluate(brokenWords, `${JOURNAL} [data-tile]`);
      check(`journal: ${VIEW_LABEL[view]}: at ${SMALL[0]} px every word of the animals' names stays whole`, broken.tiles >= pool.species.length && broken.words.length === 0, JSON.stringify(broken));
    }

    // By keyboard alone, from the button that closes the journal: a class, an animal's page, back, the other view; Escape closes from a page and from the overview.
    await closeJournal(tab);
    await openJournal(tab);
    const press = async (key, { shift = false } = {}) => {
      const [windowsVirtualKeyCode, text] = { Tab: [9], Enter: [13, '\r'], Escape: [27] }[key];
      for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode, modifiers: shift ? 8 : 0, ...(type === 'keyDown' && text ? { text } : {}) });
    };
    /** Tab until the focus is on what matches; false after `most`. */
    const tabTo = async (selector, { shift = false, most = 12 } = {}) => {
      for (let n = 0; n < most; n++) {
        await press('Tab', { shift });
        if (await evaluate(selector => document.activeElement.matches(selector), selector)) return true;
      }
      return false;
    };
    const focused = () => evaluate(() => document.activeElement.outerHTML.slice(0, 120));
    const isClosed = () => journalGone(tab).then(() => true, () => false);
    await evaluate(journal => document.querySelector(`${journal} button[aria-label="Close journal"]`).focus(), JOURNAL);
    const lastClass = `${JOURNAL} [data-group^="class:"]:last-of-type`;
    const reached = await tabTo(`${lastClass} > summary`);
    await press('Enter');
    const openedClass = await evaluate(group => document.querySelector(group).open, lastClass);
    const onTile = await tabTo('[data-tile]');
    const tileId = await evaluate(() => Number(document.activeElement.dataset.tile));
    await press('Enter');
    const onPage = await waitFor(journal => document.activeElement.matches(`${journal} [data-animal-page] h2`), 'the page opened with Enter', 5000, JOURNAL).then(() => true, () => false);
    const onBack = await tabTo('button[aria-label^="Back"]', { shift: true });
    await press('Enter');
    const returned = await evaluate((group, id) => document.querySelector(group).open && Number(document.activeElement.dataset.tile) === id, lastClass, tileId);
    check('journal: by keyboard alone, a class opens, an animal\'s page opens, and Back returns to its tile in the open class', reached && openedClass && onTile && onPage && onBack && returned, JSON.stringify({ reached, openedClass, onTile, onPage, onBack, returned, focus: await focused() }));
    const onRegions = await tabTo('button[aria-pressed="false"]', { shift: true });
    await press('Enter');
    const view = await evaluate(journal => document.querySelector(`${journal} [data-journal-view]`).dataset.journalView, JOURNAL);
    check('journal: by keyboard, the other view, its button keeping the focus', onRegions && view === 'regions' && await evaluate(() => document.activeElement.matches('button[aria-pressed="true"]')), JSON.stringify({ onRegions, view, focus: await focused() }));
    await shoot('journal-regions', JOURNAL_SCROLLER, ['top']);
    await press('Escape');
    check('journal: Escape closes it from the overview', await isClosed());

    // An animal's page with its notes open.
    await openJournal(tab);
    await evaluate((journal, id) => { const tile = document.querySelector(`${journal} [data-tile="${id}"]`); tile.closest('details').open = true; tile.click(); }, JOURNAL, report.journal.found);
    await waitFor(journal => Boolean(document.querySelector(`${journal} [data-show-notes]`)), 'the page', 5000, JOURNAL);
    await evaluate(journal => document.querySelector(`${journal} [data-show-notes]`).click(), JOURNAL);
    await checkAxe('journal: an animal\'s page, its notes open', JOURNAL);
    await shoot('journal-page', JOURNAL_SCROLLER);
    await press('Escape');
    check('journal: Escape closes it from an animal\'s page', await isClosed());

    // An animal only met in a chapter: marked, in no count, and its page says so instead of a record.
    const metName = metIn(chapterByKey(CHAPTER).rounds[0])[0];
    const metAnimal = pool.species.find(species => species.scientificName === metName);
    await journalWith({}, [metName]);
    const list = await evaluate(journal => ({ count: document.querySelector('#journal-title').nextElementSibling.textContent, rows: [...document.querySelectorAll(`${journal} [data-tile]`)].map(row => [Number(row.dataset.tile), row.querySelector('[data-met]')?.textContent ?? null]) }), JOURNAL);
    check('journal: an animal only met has a tile, marked, and isn\'t counted', same(list, { count: `0 of ${pool.species.length} animals identified`, rows: [[metAnimal.id, MET_WORDS]] }), JSON.stringify(list));
    // It is alone in its order here: the order is listed, but isn't one with a find.
    await checkOverview('journal: an animal only met', new Set(), [metName]);
    for (const { name, holds, seen } of pageFindings((await visit(metAnimal.id)).page, metAnimal.id, new RegExp(`^${MET_WORDS}$`), { finds: new Set() })) check(`journal: the page of an animal only met: ${name}`, holds, seen);
    await closeJournal(tab);

    await journalWith({});
    await checkOverview('journal: empty', new Set());
    check('journal: empty: its first line says how to start', await evaluate(journal => document.querySelector(journal).textContent.includes('Find the animal the camera saw to start your journal.'), JOURNAL));
    await evaluate(journal => window.__openGroups(journal), JOURNAL);
    await shoot('journal-empty', JOURNAL_SCROLLER, ['top']);
    await closeJournal(tab);

    lap('looks');
    // A size between two limits has the longest words.
    const fastRound = seedFor(CONTINENT, (_kinds, _id, { orders, notesLeft }) => orders.some(({ tag }) => ['size:small', 'size:medium', 'size:large'].includes(tag)) && notesLeft.some(({ sign }) => sign === FAST_RUNNER));
    report.journal.unitsRound = await checkRoundInUnits({ tab, game: savedRounds(tab, { base, seed: fastRound, continent: CONTINENT }), sizes: [NARROW, SHORT, PHONE], setSize, flipUnits, nameOf: id => plain(commonName.get(id)), check, screenshot });
    lap('units in a round');
    // ---- A round running: what its board's pages keep back ----

    /** A find in each class, and one of an animal of two regions. */
    const classes = [...new Set(pool.species.map(species => species.className))];
    const known = [...classes.map(name => pool.species.find(species => species.className === name && species.id !== metAnimal.id)), pool.species.find(isTwoRealm)].map(species => species.scientificName);

    const roundOn = (continent, wanted) => Object.assign(() => savedRounds(tab, { base, seed: seedFor(continent, wanted), continent }).deal(), { continent });
    /** The averages in both themes, on a phone and on the narrowest. */
    const shootAverages = async name => {
      for (const size of [PHONE, NARROW]) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500));
        await evaluate(journal => document.querySelector(`${journal} [data-averages]`).scrollIntoView({ block: 'center' }), JOURNAL);
        await inBothThemes(tab, theme => screenshot(`42-averages-${name}-${size[0]}-${theme}.png`, tab));
      }
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await setSize(PHONE);
    };
    const RUNNING = [
      // All of "Where it lives" is asked, so its heading must go too.
      { name: 'a round that asks a region', start: roundOn('africa', kinds => ['region', 'system', 'habitat'].every(kind => kinds.includes(kind)) && !kinds.includes('covering') && !kinds.includes('birth')), key: EXPLORE_KEY, asks: ['region'] },
      { name: 'a round that asks covering', start: roundOn('north-america', kinds => kinds.includes('covering') && !kinds.includes('region')), key: EXPLORE_KEY, asks: ['covering'] },
      { name: 'turtle round 1', start: dealTurtles, key: BOARD_KEY, asks: ['system', 'region'], found: true },
      // Only where its animals stand in the overview: the rest is as for covering.
      { name: 'a round that asks birth', start: roundOn('oceania', kinds => kinds.includes('birth') && !kinds.includes('covering') && !kinds.includes('region')), key: EXPLORE_KEY, asks: ['birth'], overviewOnly: true },
    ];
    /** The animals a chapter can have shown: the journal marks no other as met. */
    const inChapter = new Set(chapterByKey(CHAPTER).rounds.flatMap(metIn));
    const keepInDevice = (journal, met = []) => evaluate((journalKey, metKey, journal, met) => { localStorage.setItem(journalKey, JSON.stringify(journal)); localStorage.setItem(metKey, JSON.stringify(met)); }, JOURNAL_STORAGE_KEY, MET_KEY, journal, met);
    /** Plays the round's last move and opens the journal while it still plays: after it, the ask for a name covers the menu. */
    const lastMove = (game, swap) => game.playAnd(swap, async journal => {
      document.querySelector('button[aria-label="Menu"]').click();
      const row = () => [...document.querySelectorAll('[role=dialog] button')].find(button => button.textContent === 'Field journal');
      await window.__until(row);
      row()?.click();
      await window.__until(() => document.querySelector(journal));
      return { open: Boolean(document.querySelector(journal)), status: window.__cc.clue().status, resolving: window.__cc.state().isResolvingMove };
    }, JOURNAL);
    await keepInDevice(everyFind);
    report.journal.running = {};
    // A round of every continent and every class, one of "Surprise me" and one of a chapter: whatever a round keeps back, there is something to keep.
    const classKeys = classes.map(name => name.toLowerCase());
    await plantRounds(tab, Object.fromEntries([...CONTINENTS, null, null].map((place, i) => [`${i}:1`, { at: `2026-12-${10 + i}T12:00:00.000Z`, place, chapter: i === 6 ? CHAPTER : null, group: classKeys[i % 4], found: i % 3 > 0, moves: 5 + i }])));
    /** The open journal's averages against the test's own sums of what the device holds. `kinds`: what the running round keeps back. */
    const checkSection = async (label, kinds) => {
      const shown = await readAverages(tab), wanted = averagesWanted(Object.values(await keptRounds(tab)), kinds);
      check(`${label}: the averages show ${kinds ? 'all but what this round keeps back' : 'everything again'}`, same(shown, wanted), JSON.stringify({ shown, wanted }));
    };
    for (const { name, start, key, asks, found, overviewOnly } of RUNNING) {
      const label = `journal: ${name}`;
      await start();
      const { suspects, mysteryId, orders } = await evaluate(() => { const { suspects, mysteryId, orders } = window.__cc.clue(); return { suspects, mysteryId, orders: orders.map(order => order.tag) }; });
      const asked = [...new Set(orders.map(kindOf))];
      report.journal.running[name] = { suspects, orders };
      check(`${label}: that is what it asks`, asks.every(kind => asked.includes(kind)), orders.join());
      const speciesOf = id => pool.species.find(species => species.id === id);
      const kept = { suspects, kinds: keptKinds(orders) };
      const during = { ...everyone, kept };
      /** The view with the row "On this board". */
      const keptView = kept.kinds.has('realm') ? 'regions' : 'tree';
      check(`${label}: one of the two views keeps its animals back`, kept.kinds.has('realm') !== kept.kinds.has('class'), [...kept.kinds].join());
      // The other animals' pages: one that shares a group with an animal of the board for each kind kept back, whose count would tell.
      const groupKeys = [...new Set(suspects.flatMap(id => Object.entries(groupsOf.get(id)).filter(([key]) => kept.kinds.has(rowKind(key))).map(([key, group]) => `${key} ${group}`)))];
      const relatives = groupKeys.flatMap(wanted => pool.species.find(({ id }) => !suspects.includes(id) && Object.entries(groupsOf.get(id) ?? {}).some(([key, group]) => `${key} ${group}` === wanted)) ?? []);
      const others = [...new Set([pool.species.find(({ id }) => !suspects.includes(id)), ...relatives])];
      check(`${label}: other animals share a group whose count is kept back`, relatives.length > 0, groupKeys.join());
      const boardPages = async () => (await visitAll(suspects)).map(({ page: seen }, i) => [speciesOf(suspects[i]), keptFindings(seen, suspects[i], recordOf(speciesOf(suspects[i])), orders, during)]);
      for (const when of ['as dealt', 'after a reload']) {
        if (when === 'after a reload') await load(() => page('Page.reload'));
        await openJournal(tab);
        await checkOverview(`${label}, ${when}`, everyone.finds, [], kept);
        await checkSection(`${label}, ${when}`, kept.kinds);
        if (when === 'as dealt' && !found) await shootAverages(`kept-${asks[0]}`);
        if (keptView === 'regions') {
          await showView(keptView);
          const fromRow = await visitAll(suspects);
          check(`${label}, ${when}: from the row of the world regions its animals open their pages, and Back returns to the row`, fromRow.every(({ page: { seen }, back }, i) => seen.id === suspects[i] && back.to === back.from && back.sameTile), JSON.stringify(fromRow.map(({ page: { seen }, back }) => ({ id: seen?.id, back }))));
          await showView('tree');
        }
        checkPages(`${label}, ${when}: the pages of its animals`, await boardPages());
        checkPages(`${label}, ${when}: another animal's page is whole`, (await visitAll(others.map(({ id }) => id))).map(({ page: seen }, i) => [others[i], pageFindings(seen, others[i].id, recordOf(others[i]), during)]));
        const total = await evaluate(() => document.querySelector('#journal-title').nextElementSibling.textContent);
        check(`${label}, ${when}: the journal's total still counts every find`, total === `${pool.species.length} of ${pool.species.length} animals identified`, total);
        await closeJournal(tab);
      }
      // A thin journal: one of its animals found, one only met if the chapter has it, the others neither; then none of them known. Where the
      // family tree keeps them back, the one found is the only find of its order.
      const elsewhere = known.filter(name => !suspects.map(nameOf).includes(name)), knownOrders = pool.species.filter(species => elsewhere.includes(species.scientificName)).map(species => species.taxonOrder);
      const alone = suspects.find(id => !knownOrders.includes(speciesOf(id).taxonOrder));
      const one = alone ?? suspects[0], other = suspects.find(id => id !== one && inChapter.has(nameOf(id)));
      check(`${label}: the case is reached: a find alone in its order, an animal to meet`, (keptView === 'regions' || Boolean(alone)) && Boolean(other) === ['covering', 'system'].includes(asks[0]), JSON.stringify({ suspects, alone, other }));
      for (const [which, finds, met] of [[`one of its animals found${other ? ' and one met' : ''}`, [...elsewhere, nameOf(one)], other ? [nameOf(other)] : []], ['none of its animals known', elsewhere, []]]) {
        await keepInDevice(Object.fromEntries(finds.map(name => [name, everyFind[name]])), met);
        await load(() => page('Page.reload'));
        await openJournal(tab);
        await checkOverview(`${label}, ${which}`, new Set(finds), met, kept);
        if (met.length) {
          await showView(keptView);
          await evaluate(journal => window.__openGroups(journal), JOURNAL);
          await checkAxe(`${label}, ${which}: ${VIEW_LABEL[keptView]}, every group open`, JOURNAL);
          await shoot(`journal-board-${asks[0]}`, JOURNAL_SCROLLER, ['top']);
        }
        await closeJournal(tab);
      }
      await keepInDevice(everyFind);
      if (overviewOnly) { lap(name); continue; }
      // Out of moves it still runs: the name is still to be given.
      const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: ['black'], again: true }] });
      await resumeWith(save => { save.board = board; Object.assign(save.session.round, { movesLeft: 1, movesUsed: save.session.round.rules.moves - 1 }); }, key);
      const last = await lastMove({ playAnd }, swap);
      await waitFor(() => window.__cc.clue().status !== 'playing', 'the round to run out of moves', 10_000);
      const status = await evaluate(() => window.__cc.clue().status);
      check(`${label}: the journal opened while the last move played, and then the moves ran out`, last.counted && last.did?.open && last.did.status === 'playing' && status === 'out-of-moves', JSON.stringify({ last, status }));
      checkPages(`${label}, out of moves: the pages of its animals`, await boardPages());
      await checkOverview(`${label}, out of moves`, everyone.finds, [], kept);
      await checkSection(`${label}, out of moves`, kept.kinds);
      await evaluate((at, id) => document.querySelector(`${at} [data-tile="${id}"]`).click(), JOURNAL_SCROLLER, mysteryId);
      if (key === BOARD_KEY) await checkAxe(`${label}: the page of an animal on the board`, JOURNAL);
      await shoot(`journal-kept-${asks[0]}`, JOURNAL_SCROLLER, ['top']);
      await closeJournal(tab);
      // Over: all of it is back.
      await evaluate(named => {
        const buttons = [...document.querySelectorAll('[role=dialog][aria-label="Out of moves"] button')];
        buttons.find(button => (named === null ? button.textContent === 'Skip' : button.textContent.endsWith(named))).click();
      }, found ? speciesOf(mysteryId).commonName : null);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      const end = await evaluate(() => window.__cc.clue().status);
      check(`${label}: it ended ${found ? 'with a find' : 'with a loss'}`, end === (found ? 'found' : 'lost'), end);
      const counted = (await keptRounds(tab))[await dealNow(tab)], chapter = key === BOARD_KEY ? CHAPTER : null;
      check(`${label}, over: it is kept, with its end, its moves and where it was played`, same({ ...counted, at: null }, { at: null, place: chapter ? null : start.continent, chapter, group: speciesOf(mysteryId).className.toLowerCase(), found: Boolean(found), moves: 30 }), JSON.stringify(counted));
      await openJournal(tab);
      await checkOverview(`${label}, over`, everyone.finds);
      await checkSection(`${label}, over`);
      if (found) await shootAverages('full');
      // The find has just been added to the mystery's record.
      const recordNow = id => (found && id === mysteryId ? /^found×\d+best move/ : recordOf(speciesOf(id)));
      checkPages(`${label}, over: the pages of its animals are whole again`, (await visitAll(suspects)).map(({ page: seen }, i) => [speciesOf(suspects[i]), pageFindings(seen, suspects[i], recordNow(suspects[i]), everyone)]));
      await closeJournal(tab);
      lap(name);
    }

    // The last of them still runs. Until the animals are there nobody knows that it does, so the averages wait too.
    let sendPool;
    poolWait = new Promise(resolve => { sendPool = resolve; });
    await page('Fetch.enable', HELD_POOL);
    await evaluate(() => { window.__ccOldPage = true; });
    await page('Page.reload');
    await waitFor(() => !window.__ccOldPage && Boolean(document.querySelector('button[aria-label="Menu"]')), 'the menu button');
    await openJournal(tab);
    const early = { section: await readAverages(tab), tiles: await evaluate(journal => document.querySelectorAll(`${journal} [data-tile]`).length, JOURNAL) };
    sendPool();
    await waitFor(journal => Boolean(document.querySelector(`${journal} [data-averages]`)), 'the averages', 30_000, JOURNAL);
    await page('Fetch.enable', { patterns: [WIKIMEDIA] });
    check('journal: opened before the animals have loaded, it shows no averages', early.section === null && early.tiles === 0, JSON.stringify(early));
    await checkSection('journal: the animals loaded while it is open', keptKinds(report.journal.running[RUNNING.at(-1).name].orders));
    await closeJournal(tab);

    // ---- Counts, and "+1" ----

    /** The pages of every animal the journal lists, counted by `finds`. */
    const checkCounts = async (label, finds, met = []) => {
      await checkOverview(label, finds, met);
      const listed = await evaluate(at => [...document.querySelectorAll(`${at} [data-tile]`)].map(row => Number(row.dataset.tile)), JOURNAL_SCROLLER);
      const total = await evaluate(() => document.querySelector('#journal-title').nextElementSibling.textContent);
      const inPool = pool.species.filter(species => finds.has(species.scientificName));
      check(`${label}: the header counts its animals that the game has`, total === `${inPool.length} of ${pool.species.length} animals identified`, total);
      const wrong = (await visitAll(listed)).flatMap(({ page: { seen } }, i) => wrongCounts(seen, listed[i], { finds }).map(row => ({ id: listed[i], ...row })));
      check(`${label}: every count on its pages is the test's own sum`, listed.length >= inPool.length && inPool.length > 0 && wrong.length === 0, JSON.stringify({ listed, wrong: wrong.slice(0, 3) }));
    };
    // With one only met too, and one the game no longer has.
    const GONE = 'Animalia nonexistens';
    check('journal: the known journal has a find in each of the four classes and an animal of two regions', classes.length === 4 && known.every(Boolean), known.join());
    await journalWith({ ...Object.fromEntries(known.map(name => [name, everyFind[name]])), [GONE]: { ...everyFind[known[0]], scientificName: GONE, commonName: 'Gone' } }, [metName]);
    await evaluate(journal => window.__openGroups(journal), JOURNAL);
    await shoot('journal-tree', JOURNAL_SCROLLER, ['top']);
    await checkCounts('journal: a known journal', new Set([...known, GONE]), [metName]);
    await closeJournal(tab);
    const oldJournal = JSON.parse(readFileSync(new URL('../../tests/clueGame/old-journal.json', import.meta.url), 'utf8'));
    await journalWith(oldJournal);
    await checkCounts('journal: a journal saved before 2026-11', new Set(Object.keys(oldJournal)));
    await closeJournal(tab);
    lap('counts');

    // A first find of an animal of two regions, the same round in two tabs: a game from ?seed= wouldn't survive the reload.
    let place = null, twoRealmSeed = null;
    for (const continent of CONTINENTS) {
      if (twoRealmSeed) break;
      [place, twoRealmSeed] = [continent, seedFor(continent, (kinds, mysteryId) => isTwoRealm({ id: mysteryId }), { orNull: true })];
    }
    if (!twoRealmSeed) throw new Error(`no continent deals a mystery of two regions`);
    await evaluate(key => localStorage.removeItem(key), JOURNAL_STORAGE_KEY);
    const tabB = await newTab();
    const [gameA, gameB] = [tab, tabB].map(at => savedRounds(at, { base, seed: twoRealmSeed, continent: place }));
    const setPhone = at => at.page('Emulation.setDeviceMetricsOverride', { width: PHONE[0], height: PHONE[1], deviceScaleFactor: 2, mobile: true });
    const closeTab = ({ targetId }) => browser.send('Target.closeTarget', { targetId });
    const inFront = async at => { await at.page('Page.bringToFront'); await at.waitFor(() => document.visibilityState === 'visible', 'the tab in front', 10_000); };
    for (const [at, game] of [[tab, gameA], [tabB, gameB]]) { await inFront(at); await setPhone(at); await game.deal(); }
    const { mysteryId: twoRealm, suspects: five } = await tabB.evaluate(() => window.__cc.clue());
    const once = new Set([nameOf(twoRealm)]);
    const cardIn = at => at.waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
    /** The card on screen in a tab: how its round ended, its counts and its "+1"s. */
    const checkGained = async (label, at, id, progress, status = 'found') => {
      await cardIn(at);
      const [ended, seen] = await at.evaluate((card, key) => [{ status: window.__cc.clue().status, finds: Object.values(JSON.parse(localStorage.getItem(key) ?? '{}')).map(entry => entry.timesSolved) }, window.__readPage(card)], CARD, JOURNAL_STORAGE_KEY);
      const wrong = wrongCounts(seen, id, progress);
      const counted = seen.rows.filter(row => row.progress).length;
      check(`journal: "+1": ${label}`, ended.status === status && seen.id === id && counted === Object.keys(groupsOf.get(id)).length && wrong.length === 0, JSON.stringify({ ended, id: seen.id, counted, wrong }));
    };
    await inFront(tab);
    await evaluate(id => window.__nameIt(id), twoRealm);
    await checkGained('a first find adds one to class, order, family and both its regions', tab, twoRealm, { finds: once, gained: true });
    await evaluate(selector => { document.querySelector(`${selector} [data-page-section="classification"]`).scrollIntoView(); }, CARD);
    await screenshot('40-end-gained.png', tab);
    await load(() => page('Page.reload'));
    await checkGained('the same after a reload', tab, twoRealm, { finds: once, gained: true });
    await inFront(tabB);
    await tabB.evaluate(id => window.__nameIt(id), twoRealm);
    await checkGained('another tab that finds it again, not knowing of the first find, has none', tabB, twoRealm, { finds: once });
    await inFront(tab);
    await load(() => page('Page.reload'));
    await checkGained('the first tab, loaded again after that, keeps its own', tab, twoRealm, { finds: once, gained: true });
    // A round that had ended before this was kept: its save has no such field.
    let saidFirst = null;
    await gameA.resumeWith(save => { saidFirst = save.firstFind; delete save.firstFind; });
    check('journal: "+1": the round is saved as a first find', saidFirst === 1, String(saidFirst));
    await checkGained('an ended round saved without it still loads, and shows none', tab, twoRealm, { finds: once });
    await gameA.deal();
    await evaluate(id => window.__nameIt(id), twoRealm);
    await checkGained('a repeat find has none', tab, twoRealm, { finds: once });
    await evaluate(key => localStorage.removeItem(key), JOURNAL_STORAGE_KEY);
    await gameA.deal();
    await evaluate(id => window.__nameIt(id), five.find(id => id !== twoRealm));
    await checkGained('a loss has none, and counts nothing', tab, twoRealm, { finds: new Set() }, 'lost');
    await closeTab(tabB);
    report.journal.firstFind = { place, seed: twoRealmSeed, animal: twoRealm };
    lap('first finds');
    const classOf = id => pool.species.find(species => species.id === id).className.toLowerCase();
    report.journal.averages = await checkAverages({ tab, newTab, closeTab, inFront, setPhone, base, seedFor, classOf, nameOf: id => plain(commonName.get(id)), lap, check });
    await checkAveragesShown({ tab, base, seedFor, classOf, classNames: CLASS_NAMES, classesInPool: classKeys, chapter: CHAPTER, sizes: [PHONE, NARROW], setSize, press, tabTo, lastMove, checkAxe, shootAverages, lap, check, screenshot });

    // ---- Kinds of note today's content has none of ----

    // Two hand-written clues and a fact, added to the pool on its way in: a fact's kind is free text in the database, so a newer build could bring one.
    const noted = pool.species.find(({ id }) => animals.find(animal => animal.id === id).continents.includes(CONTINENT) && notesOf.get(id).filter(note => note.category === 'key_fact').length === 3);
    const source = { name: 'Animal Diversity Web', url: 'https://animaldiversity.org/' };
    const added = { taxonomy: 'A made-up note about its relatives.', key_fact: 'A made-up key fact.', made_up: 'A made-up note of a kind no group holds.' };
    const clueOf = (category, i) => ({ id: noted.id * 100 + 98 + i, speciesId: noted.id, category, label: added[category], compareTags: [], revealOrder: 98 + i, isFiltering: false, source });
    addToPool = answer => ({ ...answer, clues: [...answer.clues, clueOf('taxonomy', 0), clueOf('key_fact', 1)], facts: [...answer.facts, { id: noted.id * 100 + 99, speciesId: noted.id, category: 'made_up', text: added.made_up, sortOrder: 99, source }] });
    await page('Fetch.enable', HELD_POOL);
    await journalWith(everyFind);
    check('journal: with notes of kinds the content has none of, the game still deals a round and plays it to its end', await evaluate(() => window.__cc.clue().status) === 'lost', noted.commonName);
    const { open: withNotes } = (await visit(noted.id)).page;
    const groupOf = text => withNotes.notes.filter(note => note.text === text).map(note => note.group);
    const groups = [...new Set(withNotes.notes.map(note => note.group))];
    check('journal: a note on the family tree and one of an unknown kind each stand in a group of their own, first and last', same(groupOf(added.taxonomy), ['Family tree']) && same(groupOf(added.made_up), ['Other notes']) && groups[1] === 'Family tree' && groups.at(-1) === 'Other notes', JSON.stringify(groups));
    // Three show first, and a hand-written clue comes before the facts: so it is one of them, and the last of the other three moves to the group.
    check('journal: a hand-written key fact counts as one: it is among the first three, and one more key fact is in their group', same(groupOf(added.key_fact), [null]) && withNotes.notes.filter(note => note.group === 'Key facts').length === 1, JSON.stringify(withNotes.notes.filter(note => note.group === null || note.group === 'Key facts')));
    check('journal: with them, every note is still there once', withNotes.notes.length === notesOf.get(noted.id).length + 3 && new Set(withNotes.notes.map(note => note.text)).size === withNotes.notes.length, String(withNotes.notes.length));
    lap('notes');
    check('journal: the checks ran to the end', true);
  } catch (error) {
    check('journal: the checks ran to the end', false, error.message);
  } finally {
    report.journal.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`journal part: ${report.journal.seconds} s, ${JSON.stringify(report.journal.laps)}`);
    await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
}
