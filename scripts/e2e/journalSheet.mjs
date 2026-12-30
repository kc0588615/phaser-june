// The field journal, for the parts that open it: from the game's menu, and its rows, each a button that opens an animal's page.
export const JOURNAL = '[role=dialog][aria-labelledby="journal-title"]';

/** Opens it from the menu, once its drawer has slid in. */
export async function openJournal({ evaluate, waitFor }) {
  await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
  await waitFor(() => { const row = [...document.querySelectorAll('[role=dialog] button')].find(button => button.textContent === 'Field journal'); row?.click(); return Boolean(row); }, 'the menu', 5000);
  await waitFor(selector => Math.abs((document.querySelector(`${selector} > :last-child`)?.getBoundingClientRect().right ?? Infinity) - innerWidth) < 0.5, 'the journal', 5000, JOURNAL);
}

/** Waits until it has slid out: opened again before that, it would be the same one, its groups still open. */
export const journalGone = ({ waitFor }) => waitFor(() => !document.querySelector('#journal-title'), 'the journal to close', 5000);

export async function closeJournal(tab) {
  await tab.evaluate(() => document.querySelector('button[aria-label="Close journal"]').click());
  await journalGone(tab);
}
