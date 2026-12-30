// An animal's page (plan 2026-12-30-cc-animal-page), wherever it is drawn: what it holds, in which order, and where each
// fact comes from, compared with the pool the server answers. On the round-end card, after a loss and after a find, and
// in the field journal, for every animal, and what those of a running round's board hold back there.
// Wikimedia is answered here with one pixel, so a run doesn't load every animal's photo.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD, CHAPTER, EXPLORE_PATH as CHAPTER_PATH, MET_KEY, RUN_KEY } from './chapterKeys.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { EXPLORE_KEY, savedRounds } from './savedRounds.mjs';

const CONTINENT = 'africa';
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
/** The traits a page shows, each with a source of its own. */
const TRAITS = ['size', 'lifespan', 'diet', 'activity', 'birth', 'young', 'social', 'trees', 'covering'];
const SECTIONS = ['head', 'links', 'record', 'classification', 'places', 'body', 'notes'];
const PHONE = [390, 844], NARROW = [320, 720], SHORT = [375, 548];
/** What each phone's screenshots show of the page: its top, or a section at the top of the card. */
const SHOTS = ['top', 'classification', 'body', 'notes'];
const CARD_SCROLLER = `${CARD} [role="region"]`, JOURNAL_SCROLLER = `${JOURNAL} [data-journal-scroller]`;
const MET_WORDS = 'Met in a chapter';
const KEPT_WORDS = 'The rest is back when this round ends.';
/** What a round keeps back besides what it asks (the plan's item 7), written out here so that a change in the game's own table fails. */
const ALSO_KEPT = { covering: ['class', 'order'], birth: ['class', 'order'], region: ['realm', 'country'] };
/** The kinds of tag behind the rows that aren't ranks or realms, in the page's order. */
const ROW_KINDS = { countries: ['country'], habitat: ['system', 'habitat', 'trees'], covering: ['covering'], size: ['size'], diet: ['diet'], activity: ['activity', 'social'], young: ['birth', 'young'], lifespan: ['lifespan'] };
/** Seeds tried for a round that asks what a check is about, and tries at one swipe (as in panel.mjs). */
const SEEDS = 500, SWIPES = 3;
/** The Animal Diversity Web pages kept under an animal's older Latin name, each opened and compared by hand (the plan's D27). Another one fails until someone has looked at it. */
const OLDER_NAMES = { Geochelone_sulcata: 'Centrochelys sulcata', Manis_gigantea: 'Smutsia gigantea', Manis_temminckii: 'Smutsia temminckii', Zaglossus_bruijni: 'Zaglossus bruijnii' };

/** In the page: whether the scroller scrolls sideways, and what in it stands out past its edge. */
const tooWide = selector => {
  const scroller = document.querySelector(selector);
  const edge = scroller.getBoundingClientRect().right;
  return { scrolls: scroller.scrollWidth > scroller.clientWidth, over: [...scroller.querySelectorAll('*')].filter(el => !el.closest('.sr-only') && el.getBoundingClientRect().right > edge + 0.5).map(el => el.outerHTML.slice(0, 80)).slice(0, 3) };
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
    rows: [...root.querySelectorAll('[data-page-row]')].map(row => ({ key: row.dataset.pageRow, label: words(row.querySelector('dt')), text: words(row.querySelector('dd')) })),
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

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkJournal({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.journal = { laps: {} };
  let lapAt = t0;
  /** Seconds since the last lap, kept under `name`. */
  const lap = name => { report.journal.laps[name] = Math.round((Date.now() - lapAt) / 1000); lapAt = Date.now(); };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  try {
    const tab = await openPage(browser, browserContextId);
    const { page, evaluate, waitFor, sessionId } = tab;
    watch(sessionId);
    /** What the pool's answer becomes on its way in, once it is asked for (at the end). */
    let addToPool = null;
    const WIKIMEDIA = { urlPattern: 'https://*.wikimedia.org/*' };
    const changedPool = async requestId => {
      const { body, base64Encoded } = await page('Fetch.getResponseBody', { requestId });
      const answer = addToPool(JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString() : body));
      await page('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from(JSON.stringify(answer)).toString('base64') });
    };
    browser.on(({ sessionId: from, method, params }) => {
      if (from !== sessionId || method !== 'Fetch.requestPaused') return;
      if (new URL(params.request.url).pathname.startsWith('/api/')) { changedPool(params.requestId).catch(error => check('journal: the changed pool is answered', false, error.message)); return; }
      const responseHeaders = [['content-type', 'image/png'], ['access-control-allow-origin', '*']].map(([name, value]) => ({ name, value }));
      // Fails only when the page has gone meanwhile.
      page('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 200, responseHeaders, body: PIXEL }).catch(() => {});
    });
    await page('Fetch.enable', { patterns: [WIKIMEDIA] });
    await setUpPage(page);
    await page('Page.addScriptToEvaluateOnNewDocument', { source: `Object.assign(window, { __readPage: ${readPage}, __readWhole: ${readWhole}, __tooWide: ${tooWide} });` });
    const { deal, load, resumeWith, steadyFrames } = savedRounds(tab, { base, seed, continent: CONTINENT });
    const [{ animalsFromPool }, { JOURNAL_STORAGE_KEY }, { chapterByKey }, { metIn }, { ANIMAL_RULES, newAnimalRound, pickSuspectSet }, { makeBook, poolFor, traitLabel }, { mulberry32 }] = await Promise.all(['clueGame/questionMatchContent', 'clueGame/journal', 'clueGame/chapters', 'clueGame/chapterRules', 'clueGame/animalBoard', 'clueGame/questionMatch', 'lib/seededRng'].map(name => importSrc(`${name}.ts`)));
    const pool = await (await fetch(`${base}/api/clue-game/pool/`)).json();
    const animals = animalsFromPool(pool);
    const notesOf = new Map(animals.map(({ id, notes }) => [id, notes]));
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

    /** An animal's whole page (`readWhole`) against its record. `record`: what the player's record reads, null for none. Each finding: what is checked, whether it holds, what was seen. */
    const pageFindings = ({ seen, open }, id, record) => {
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

    /** The page of an animal on a running round's board: only what gives none of its answers. `asked`: the kinds its questions ask. */
    const keptFindings = ({ seen }, id, record, asked) => {
      const findings = [];
      const add = (name, holds, detail) => findings.push({ name, holds: Boolean(holds), seen: detail });
      const species = pool.species.find(animal => animal.id === id);
      add('it is the animal\'s page', seen?.id === id, JSON.stringify(seen?.id ?? null));
      if (!seen) return findings;
      const kept = new Set(['family', ...asked, ...asked.flatMap(kind => ALSO_KEPT[kind] ?? [])]);
      const keys = rowsOf(species, kept).filter(key => key !== 'habitat' || tagsOf(species).some(tag => ROW_KINDS.habitat.includes(kindOf(tag)) && !kept.has(kindOf(tag)) && tag !== 'trees:no'));
      const holdsAny = names => keys.some(key => names.some(name => key === name || key.startsWith(name)));
      const sections = ['head', 'record', ...(holdsAny(['class', 'order', 'genus']) ? ['classification'] : []), ...(holdsAny(['realm:', 'countries', 'habitat']) ? ['places'] : []), 'body'];
      add('its name, Latin name, status and record stay, and no section stands empty', [species.commonName, species.scientificName].every(name => seen.head.includes(name)) && record.test(seen.record) && same(seen.sections, sections), JSON.stringify({ sections: seen.sections, wanted: sections, record: seen.record }));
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
      for (const { name, holds, seen } of pageFindings(await evaluate(readWhole, CARD), mysteryId, outcome === 'found' ? new RegExp(`^found×1best moves?\\d+first found.*${new Date().getFullYear()}$`) : null)) check(`${label}: ${name}`, holds, seen);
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
    /** An animal's page from its row, brought to the middle of the list, and back: how it starts, the whole of it, whether it fits, and
     *  where Back leads. In one go in the page: each round trip would wait for the board behind it to draw. */
    const visit = async id => (await visitAll([id]))[0];
    const visitAll = ids => evaluate(async (journal, at, ids) => {
      const visits = [];
      for (const id of ids) {
        const scroller = document.querySelector(at), row = scroller.querySelector(`[data-tile="${id}"]`);
        const backs = () => document.querySelectorAll(`${journal} button[aria-label^="Back"]`);
        row.scrollIntoView({ block: 'center' });
        const top = scroller.scrollTop;
        row.click();
        await null;
        const { activeElement: focused } = document;
        const opened = { name: focused.matches('[data-animal-page] h2') ? focused.textContent : focused.outerHTML.slice(0, 80), top: scroller.scrollTop, listShown: row.checkVisibility() };
        const page = await window.__readWhole(journal), wide = window.__tooWide(at);
        backs()[0].click();
        await null;
        visits.push({ opened, page, wide, back: { from: top, to: scroller.scrollTop, row: Number(document.activeElement.dataset.tile), pages: scroller.querySelectorAll('[data-animal-page]').length, buttons: backs().length } });
      }
      return visits;
    }, JOURNAL, JOURNAL_SCROLLER, ids);

    // Every animal found: each page from its row and back, on the narrowest phone. One check for all the pages, naming those that fail it.
    const dayOf = id => new Date(Date.UTC(2026, 10, 1 + (id % 28), 12));
    const everyFind = Object.fromEntries(pool.species.map(({ id, scientificName, commonName }) => [scientificName, {
      scientificName, commonName, timesSolved: 1 + (id % 5), bestMoves: 1 + (id % 4), firstSolvedAt: dayOf(id).toISOString(), lastSolvedAt: dayOf(id).toISOString(), ...(id % 3 ? {} : { sharpEyes: 1 + (id % 2) }),
    }]));
    /** An animal's record as its page reads it, label before number. */
    const recordOf = ({ scientificName }) => {
      const { timesSolved, bestMoves, firstSolvedAt, sharpEyes } = everyFind[scientificName];
      return new RegExp(`^found×${timesSolved}best move${bestMoves === 1 ? '' : 's'}${bestMoves}first found${new Date(firstSolvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}${sharpEyes ? `Sharp eye🎯 ×${sharpEyes}` : ''}$`);
    };
    await setSize(NARROW);
    await journalWith(everyFind);
    const rows = await evaluate(journal => [...document.querySelectorAll(`${journal} [data-tile]`)].map(row => Number(row.dataset.tile)), JOURNAL);
    check('journal: with every animal found, a row for each', same([...rows].sort((a, b) => a - b), pool.species.map(species => species.id).sort((a, b) => a - b)), `${rows.length} rows, ${pool.species.length} animals`);
    const everyPage = [];
    let links = 0;
    for (const species of pool.species) {
      const { opened, page: whole, wide, back } = await visit(species.id);
      const findings = pageFindings(whole, species.id, recordOf(species));
      findings.push(
        { name: 'it opens at its top, with the focus on the animal\'s name and the list put away', holds: opened.name === species.commonName && opened.top === 0 && !opened.listShown, seen: JSON.stringify(opened) },
        { name: `at ${NARROW[0]} px nothing scrolls sideways, its notes open`, holds: !wide.scrolls && wide.over.length === 0, seen: JSON.stringify(wide) },
        { name: 'Back returns to the same place in the list, with the focus on the row it came from', holds: back.to === back.from && back.row === species.id && back.pages === 0 && back.buttons === 0, seen: JSON.stringify(back) },
      );
      if (diversityPage(species)) links++;
      everyPage.push([species, findings]);
    }
    checkPages('journal: every animal\'s page', everyPage);
    report.journal.pages = { animals: pool.species.length, diversityLinks: links };

    lap('every page');
    // How it looks, and by keyboard: Enter opens a page, Escape closes the journal from it.
    await setSize(PHONE);
    await checkAxe('journal: the list', JOURNAL);
    await shoot('journal-list', JOURNAL_SCROLLER, ['top']);
    const shown = pool.species.find(species => species.id === report.journal.found);
    await evaluate((journal, id) => document.querySelector(`${journal} [data-tile="${id}"]`).focus(), JOURNAL, shown.id);
    for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r' } : {}) });
    await waitFor(journal => document.activeElement.matches(`${journal} [data-animal-page] h2`), 'the page opened with Enter', 5000, JOURNAL);
    await evaluate(journal => document.querySelector(`${journal} [data-show-notes]`).click(), JOURNAL);
    await checkAxe('journal: an animal\'s page, its notes open', JOURNAL);
    await shoot('journal-page', JOURNAL_SCROLLER);
    for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    const closed = await waitFor(journal => !document.querySelector(journal), 'the journal to close', 5000, JOURNAL).then(() => true, () => false);
    check('journal: Enter on a row opens its page, and Escape closes the journal from there', closed);

    // An animal only met in a chapter: marked, in no count, and its page says so instead of a record.
    const metName = metIn(chapterByKey(CHAPTER).rounds[0])[0];
    const metAnimal = pool.species.find(species => species.scientificName === metName);
    await journalWith({}, [metName]);
    const list = await evaluate(journal => ({ count: document.querySelector('#journal-title').nextElementSibling.textContent, rows: [...document.querySelectorAll(`${journal} [data-tile]`)].map(row => [Number(row.dataset.tile), row.querySelector('[data-met]')?.textContent ?? null]) }), JOURNAL);
    check('journal: an animal only met has a row, marked, and isn\'t counted', same(list, { count: `0 of ${pool.species.length} animals identified`, rows: [[metAnimal.id, MET_WORDS]] }), JSON.stringify(list));
    for (const { name, holds, seen } of pageFindings((await visit(metAnimal.id)).page, metAnimal.id, new RegExp(`^${MET_WORDS}$`))) check(`journal: the page of an animal only met: ${name}`, holds, seen);
    await closeJournal(tab);

    lap('looks');
    // ---- A round running: what its board's pages keep back ----

    /** The seed whose first round on `continent` asks what `wanted` says, dealt as useAnimalSession.ts does, by the game's own functions. */
    const book = makeBook(animals);
    const seedFor = (continent, wanted) => {
      const ids = poolFor(animals, continent);
      const sets = ids.flatMap(id => { const set = pickSuspectSet(book, ids, id, ANIMAL_RULES, continent); return set ? [set] : []; });
      for (let tried = 1; tried <= SEEDS; tried++) {
        const random = mulberry32(tried);
        const suspects = sets[Math.floor(random() * sets.length)], mysteryId = suspects[Math.floor(random() * suspects.length)];
        const { orders } = newAnimalRound(book, ANIMAL_RULES, { suspects, mysteryId, place: continent });
        if (wanted(orders.map(order => kindOf(order.tag)))) return tried;
      }
      throw new Error(`none of ${SEEDS} seeds on ${continent} deals the round wanted`);
    };
    /** The turtle chapter's first round, from the deal. */
    const dealTurtles = () => load(async () => {
      await evaluate((runKey, boardKey, run) => window.addEventListener('pagehide', () => { sessionStorage.setItem(runKey, JSON.stringify(run)); sessionStorage.removeItem(boardKey); }), RUN_KEY, BOARD_KEY, { v: 1, chapter: CHAPTER, seed, at: 1 });
      await page('Page.navigate', { url: `${base}${CHAPTER_PATH}` });
    });
    const roundOn = (continent, wanted) => () => savedRounds(tab, { base, seed: seedFor(continent, wanted), continent }).deal();
    const RUNNING = [
      // All of "Where it lives" is asked, so its heading must go too.
      { name: 'a round that asks a region', start: roundOn('africa', kinds => ['region', 'system', 'habitat'].every(kind => kinds.includes(kind)) && !kinds.includes('covering') && !kinds.includes('birth')), key: EXPLORE_KEY, asks: ['region'] },
      { name: 'a round that asks covering', start: roundOn('north-america', kinds => kinds.includes('covering') && !kinds.includes('region')), key: EXPLORE_KEY, asks: ['covering'] },
      { name: 'turtle round 1', start: dealTurtles, key: BOARD_KEY, asks: ['system', 'region'], found: true },
    ];
    /** Plays the round's last move and opens the journal while it still plays: after it, the ask for a name covers the menu. */
    const lastMove = async swap => {
      await steadyFrames();
      return evaluate(async (swap, journal, swipes) => {
        const cc = window.__cc;
        const cleared = () => cc.events(200).filter(event => event.name === 'gems-matched').length;
        const before = cleared();
        const opening = (async () => {
          if (!await window.__until(() => cleared() > before, 20_000)) return null;
          document.querySelector('button[aria-label="Menu"]').click();
          const row = () => [...document.querySelectorAll('[role=dialog] button')].find(button => button.textContent === 'Field journal');
          await window.__until(row);
          row()?.click();
          await window.__until(() => document.querySelector(journal));
          return { open: Boolean(document.querySelector(journal)), status: cc.clue().status, resolving: cc.state().isResolvingMove };
        })();
        let result;
        for (let tries = 1; tries <= swipes; tries++) {
          result = await cc.drag(swap, { input: 'touch', timeoutMs: 30_000 });
          if (result.counted || result.blocked || result.timedOut) break;
        }
        return { counted: result.counted, opened: await opening };
      }, swap, JOURNAL, SWIPES);
    };
    await evaluate((key, journal) => localStorage.setItem(key, JSON.stringify(journal)), JOURNAL_STORAGE_KEY, everyFind);
    report.journal.running = {};
    for (const { name, start, key, asks, found } of RUNNING) {
      const label = `journal: ${name}`;
      await start();
      const { suspects, mysteryId, orders } = await evaluate(() => { const { suspects, mysteryId, orders } = window.__cc.clue(); return { suspects, mysteryId, orders: orders.map(order => order.tag) }; });
      const asked = [...new Set(orders.map(kindOf))];
      report.journal.running[name] = { suspects, orders };
      check(`${label}: that is what it asks`, asks.every(kind => asked.includes(kind)), orders.join());
      const speciesOf = id => pool.species.find(species => species.id === id);
      const other = pool.species.find(({ id }) => !suspects.includes(id));
      const boardPages = async () => (await visitAll(suspects)).map(({ page: seen }, i) => [speciesOf(suspects[i]), keptFindings(seen, suspects[i], recordOf(speciesOf(suspects[i])), asked)]);
      for (const when of ['as dealt', 'after a reload']) {
        if (when === 'after a reload') await load(() => page('Page.reload'));
        await openJournal(tab);
        checkPages(`${label}, ${when}: the pages of its animals`, await boardPages());
        checkPages(`${label}, ${when}: another animal's page is whole`, [[other, pageFindings((await visit(other.id)).page, other.id, recordOf(other))]]);
        await closeJournal(tab);
      }
      // Out of moves it still runs: the name is still to be given.
      const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: ['black'], again: true }] });
      await resumeWith(save => { save.board = board; Object.assign(save.session.round, { movesLeft: 1, movesUsed: save.session.round.rules.moves - 1 }); }, key);
      const last = await lastMove(swap);
      await waitFor(() => window.__cc.clue().status !== 'playing', 'the round to run out of moves', 10_000);
      const status = await evaluate(() => window.__cc.clue().status);
      check(`${label}: the journal opened while the last move played, and then the moves ran out`, last.counted && last.opened?.open && last.opened.status === 'playing' && status === 'out-of-moves', JSON.stringify({ last, status }));
      checkPages(`${label}, out of moves: the pages of its animals`, await boardPages());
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
      await openJournal(tab);
      // The find has just been added to the mystery's record.
      const recordNow = id => (found && id === mysteryId ? /^found×\d+best move/ : recordOf(speciesOf(id)));
      checkPages(`${label}, over: the pages of its animals are whole again`, (await visitAll(suspects)).map(({ page: seen }, i) => [speciesOf(suspects[i]), pageFindings(seen, suspects[i], recordNow(suspects[i]))]));
      await closeJournal(tab);
      lap(name);
    }

    // ---- Kinds of note today's content has none of ----

    // Two hand-written clues and a fact, added to the pool on its way in: a fact's kind is free text in the database, so a newer build could bring one.
    const noted = pool.species.find(({ id }) => animals.find(animal => animal.id === id).continents.includes(CONTINENT) && notesOf.get(id).filter(note => note.category === 'key_fact').length === 3);
    const source = { name: 'Animal Diversity Web', url: 'https://animaldiversity.org/' };
    const added = { taxonomy: 'A made-up note about its relatives.', key_fact: 'A made-up key fact.', made_up: 'A made-up note of a kind no group holds.' };
    const clueOf = (category, i) => ({ id: noted.id * 100 + 98 + i, speciesId: noted.id, category, label: added[category], compareTags: [], revealOrder: 98 + i, isFiltering: false, source });
    addToPool = answer => ({ ...answer, clues: [...answer.clues, clueOf('taxonomy', 0), clueOf('key_fact', 1)], facts: [...answer.facts, { id: noted.id * 100 + 99, speciesId: noted.id, category: 'made_up', text: added.made_up, sortOrder: 99, source }] });
    await page('Fetch.enable', { patterns: [WIKIMEDIA, { urlPattern: '*/api/clue-game/pool/*', requestStage: 'Response' }] });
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
