// What the animals of a running round show of their records, on their field guides and on their pages in the journal, and
// which of those labels the round should have kept back (`keptKinds`). Every animal must be in the player's journal.
import { GUIDE, showGuide } from './guideCard.mjs';
import { JOURNAL, closeJournal, openJournal } from './journalSheet.mjs';

const kindOf = tag => tag.slice(0, tag.indexOf(':'));
const plain = text => text.replace(/\u00ad/g, '').toLowerCase();

/** In the page: the labels and ranks on the open field guide. */
const readGuide = guide => {
  const root = document.querySelector(guide);
  return { tags: [...root.querySelectorAll('[data-trait]')].map(el => el.dataset.trait), ranks: [...root.querySelectorAll('[data-guide-rank]')].map(el => el.dataset.guideRank) };
};
/** In the page: an animal's page in the open journal, its rows and whether it draws a map; then back to the overview. */
export const readJournalPage = async (journal, id) => {
  document.querySelector(`${journal} [data-tile="${id}"]`).click();
  await null;
  const root = document.querySelector(`${journal} [data-animal-page="${id}"]`);
  const rows = [...root.querySelectorAll('[data-page-row]')].map(row => ({ key: row.dataset.pageRow, text: row.querySelector('dd').textContent, progress: row.querySelector('[data-progress]')?.dataset.progress ?? null }));
  const map = Boolean(root.querySelector('[data-page-section="places"] svg[role="img"]'));
  document.querySelector(`${journal} button[aria-label^="Back"]`).click();
  await null;
  return { rows, map };
};

/** `leaks`: what an animal's guide and journal page show and mustn't; `missing`: what they should and don't; `held`: how many labels and ranks were kept back. */
const labelsOf = (animal, kept, guide, journal, traitLabel) => {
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
    missing: [
      ...free.filter(tag => !guide.tags.includes(tag)), ...ranks.filter(rank => !guide.ranks.includes(rank)),
      ...ranks.filter(rank => !journal.rows.some(({ key }) => key === rank)).map(rank => `journal row ${rank}`),
      ...free.filter(tag => kindOf(tag) !== 'region' && !said.includes(plain(traitLabel(tag)))).map(tag => `journal ${tag}`),
    ],
  };
};

/**
 * Opens the guide, then the journal page, of each of a running round's animals. `kept`: the kinds it keeps back. `shoot`: called
 * with 'guide' and 'journal' while the last animal's is open. `leaking`: those with a label they mustn't show; `thin`: those
 * that miss one they should show, or keep nothing back.
 */
export async function labelsShown(tab, animals, { kept, traitLabel, shoot }) {
  const guides = [], pages = [];
  for (const { id, name } of animals) {
    await showGuide(tab, id, name);
    guides.push(await tab.evaluate(readGuide, GUIDE));
  }
  await shoot('guide');
  await tab.evaluate(guide => document.querySelector(`${guide} button[aria-label="Close"]`).click(), GUIDE);
  await tab.waitFor(guide => !document.querySelector(guide), 'the card to close', 5000, GUIDE);
  await openJournal(tab);
  for (const { id } of animals) pages.push(await tab.evaluate(readJournalPage, JOURNAL, id));
  await tab.evaluate((journal, id) => document.querySelector(`${journal} [data-tile="${id}"]`).click(), JOURNAL, animals.at(-1).id);
  await shoot('journal');
  await closeJournal(tab);
  const labels = animals.map((animal, i) => ({ id: animal.id, ...labelsOf(animal, kept, guides[i], pages[i], traitLabel) }));
  return { labels, leaking: labels.filter(({ leaks }) => leaks.length > 0), thin: labels.filter(({ missing, held }) => missing.length > 0 || held === 0) };
}
