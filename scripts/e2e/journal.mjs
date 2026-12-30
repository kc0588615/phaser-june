// An animal's page (plan 2026-12-30-cc-animal-page), wherever it is drawn: what it holds, in which order, and where each
// fact comes from, compared with the pool the server answers. So far on the round-end card, after a loss and after a find.
// Wikimedia is answered here with one pixel, so a run doesn't load every animal's photo.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { CARD } from './chapterKeys.mjs';
import { savedRounds } from './savedRounds.mjs';

const CONTINENT = 'africa';
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
/** The traits a page shows, each with a source of its own. */
const TRAITS = ['size', 'lifespan', 'diet', 'activity', 'birth', 'young', 'social', 'trees', 'covering'];
const SECTIONS = ['head', 'links', 'record', 'classification', 'places', 'body', 'notes'];
const PHONE = [390, 844], NARROW = [320, 720], SHORT = [375, 548];
/** What each phone's screenshots show of the page: its top, or a section at the top of the card. */
const SHOTS = ['top', 'classification', 'body', 'notes'];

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
    showNotes: root.querySelector('[data-show-notes]') && { text: words(root.querySelector('[data-show-notes]')), open: root.querySelector('[data-show-notes]').getAttribute('aria-expanded') },
  };
};

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkJournal({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.journal = {};
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  try {
    const tab = await openPage(browser, browserContextId);
    const { page, evaluate, waitFor, sessionId } = tab;
    watch(sessionId);
    browser.on(({ sessionId: from, method, params }) => {
      if (from !== sessionId || method !== 'Fetch.requestPaused') return;
      const responseHeaders = [['content-type', 'image/png'], ['access-control-allow-origin', '*']].map(([name, value]) => ({ name, value }));
      // Fails only when the page has gone meanwhile.
      page('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 200, responseHeaders, body: PIXEL }).catch(() => {});
    });
    await page('Fetch.enable', { patterns: [{ urlPattern: 'https://*.wikimedia.org/*' }] });
    await setUpPage(page);
    const { deal } = savedRounds(tab, { base, seed, continent: CONTINENT });
    const [{ animalsFromPool }, { JOURNAL_STORAGE_KEY }] = await Promise.all(['questionMatchContent', 'journal'].map(name => importSrc(`clueGame/${name}.ts`)));
    const pool = await (await fetch(`${base}/api/clue-game/pool/`)).json();
    const notesOf = new Map(animalsFromPool(pool).map(({ id, notes }) => [id, notes]));
    const setSize = ([width, height]) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const plain = text => text.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();

    /** An animal's whole page against its record, notes closed, then open; they stay open. `record`: whether it has the player's finds. */
    const checkPage = async (label, scope, id, { record }) => {
      const species = pool.species.find(animal => animal.id === id);
      const seen = await evaluate(readPage, scope);
      check(`${label}: the card holds the animal's page`, seen?.id === id, JSON.stringify(seen?.id ?? null));
      if (!seen) return;
      check(`${label}: its sections stand in the page's order${record ? '' : ', without a record, since it was never found'}`, same(seen.sections, SECTIONS.filter(name => record || name !== 'record')), seen.sections.join());
      check(`${label}: its names and Red List status`, [species.commonName, species.scientificName].every(name => seen.head.includes(name)) && /Least Concern|Threatened|Vulnerable|Endangered|Extinct|Data Deficient/.test(seen.head), seen.head);
      check(`${label}: a square picture leaves the photo's box at 4:3`, Math.abs(seen.photo - 4 / 3) < 0.02, String(seen.photo));
      check(`${label}: the Red List link is the species' own`, seen.links.some(([text, url]) => text === 'IUCN Red List' && url === species.redlistUrl), JSON.stringify(seen.links));
      if (record) check(`${label}: the record counts the find just made`, /×1/.test(seen.record) && /found/.test(seen.record) && /best move/.test(seen.record) && seen.record.includes(new Date().getFullYear()), seen.record);
      check(`${label}: no row is empty`, seen.rows.length > 0 && seen.rows.every(({ label: name, text }) => name && text), JSON.stringify(seen.rows));
      const row = key => seen.rows.find(other => other.key === key)?.text.toLowerCase() ?? '';
      check(`${label}: class, order, family and genus are the record's`, [['class', species.className], ['order', species.taxonOrder], ['family', species.family], ['genus', species.genus]].every(([key, name]) => row(key).includes(name.toLowerCase())), JSON.stringify(seen.rows.slice(0, 4)));
      check(`${label}: the range map is drawn, with its credit`, seen.map === `Map of where the ${species.commonName} lives` && seen.range && /Range maps: IUCN Red List/.test(seen.credit ?? ''), JSON.stringify({ map: seen.map, range: seen.range, credit: seen.credit }));

      // Every fact ends in one mark, and the mark leads to the page the record cites for it.
      const sourceOf = ({ marks: [n] }) => seen.sources.entries[n - 1];
      const leadsTo = (fact, source) => { const entry = sourceOf(fact); return Boolean(entry) && (source.url ? entry.links.includes(source.url) : entry.text.includes(source.name)); };
      const traits = pool.clues.filter(clue => clue.speciesId === id && clue.source && clue.compareTags.some(tag => TRAITS.includes(tag.slice(0, tag.indexOf(':')))));
      // A clue is the game's own words, then the record's sentence, if it has one: that sentence must be there.
      const lost = traits.filter(clue => {
        const sentences = plain(clue.label).split(/(?<=[.!?]) /);
        return !seen.facts.some(fact => leadsTo(fact, clue.source) && (sentences.length === 1 || fact.text.endsWith(sentences.at(-1))));
      });
      check(`${label}: each trait on record shows once, ends in one source mark and leads to its own source`, seen.facts.length === traits.length && seen.facts.every(fact => fact.last) && lost.length === 0, JSON.stringify({ facts: seen.facts, lost: lost.map(clue => clue.label) }));

      const notes = notesOf.get(id);
      await evaluate(async scope => {
        document.querySelector(`${scope} [data-show-notes]`).click();
        await new Promise(resolve => setTimeout(resolve, 100));
      }, scope);
      const open = await evaluate(readPage, scope);
      const firstUses = [...new Set(open.marks)];
      check(`${label}: three notes first, and a button for the rest`, seen.notes.length === 3 && same(seen.showNotes, { text: `Show all ${notes.length} notes`, open: 'false' }), JSON.stringify({ notes: seen.notes.length, button: seen.showNotes }));
      check(`${label}: opened, every note on record is there once, the three first ones as they were, the rest in groups`, same(open.showNotes, { text: 'Show fewer', open: 'true' }) && same(open.notes.map(note => note.text).sort(), notes.map(note => plain(note.text)).sort())
        && same(open.notes.slice(0, 3), seen.notes) && open.notes.every((note, i) => (note.group === null) === (i < 3)), JSON.stringify({ shown: open.notes.length, onRecord: notes.length, groups: [...new Set(open.notes.map(note => note.group))] }));
      check(`${label}: every note ends in one source mark that leads to its own source`, open.notes.every(note => note.last && leadsTo(note, notes.find(other => plain(other.text) === note.text)?.source ?? {})), JSON.stringify(open.notes.filter(note => !note.last)));
      check(`${label}: the marks count 1, 2, 3 in reading order, one for each entry under Sources`, same(firstUses, firstUses.map((_, i) => i + 1)) && open.sources.entries.length === firstUses.length, JSON.stringify({ firstUses, entries: open.sources.entries.length }));
      check(`${label}: opening the notes changes no number, nor the closed "Sources (n)"`, same(open.marks.slice(0, seen.marks.length), seen.marks) && same(open.sources, seen.sources) && !seen.sources.open && seen.sources.summary === `Sources (${seen.sources.entries.length})`, JSON.stringify({ before: seen.marks, after: open.marks, summary: [seen.sources.summary, open.sources.summary] }));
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
    /** Whether anything in the card is wider than the card, on the narrowest phone. */
    const checkFit = async label => {
      await setSize(NARROW);
      await new Promise(resolve => setTimeout(resolve, 500));
      const wide = await evaluate(card => {
        const scroller = document.querySelector(`${card} [role="region"]`);
        const edge = scroller.getBoundingClientRect().right;
        return { scrolls: scroller.scrollWidth > scroller.clientWidth, over: [...scroller.querySelectorAll('*')].filter(el => !el.closest('.sr-only') && el.getBoundingClientRect().right > edge + 0.5).map(el => el.outerHTML.slice(0, 80)).slice(0, 3) };
      }, CARD);
      check(`${label}: at ${NARROW[0]} px nothing scrolls sideways`, !wide.scrolls && wide.over.length === 0, JSON.stringify(wide));
      await setSize(PHONE);
    };
    /** In both themes; it is light again after. */
    const checkAxe = async label => {
      await inBothThemes(tab, async theme => {
        const axe = await runAxe(tab, AXE_TAGS, CARD);
        check(`${label}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
      });
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    };
    const shoot = async name => {
      for (const size of [PHONE, SHORT]) {
        await setSize(size);
        await new Promise(resolve => setTimeout(resolve, 500));
        for (const part of SHOTS) {
          await evaluate((card, part) => {
            const scroller = document.querySelector(`${card} [role="region"]`);
            const at = part === 'top' ? null : scroller.querySelector(`[data-page-section="${part}"]`);
            scroller.scrollTop = at ? at.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8 : 0;
          }, CARD, part);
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
      await checkPage(label, CARD, mysteryId, { record: outcome === 'found' });
      await checkFit(label);
      await checkAxe(label);
      await shoot(`end-${outcome}`);
      report.journal[outcome] = mysteryId;
    }
    check('journal: the checks ran to the end', true);
  } catch (error) {
    check('journal: the checks ran to the end', false, error.message);
  } finally {
    report.journal.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`journal part: ${report.journal.seconds} s`);
    await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
}
