// An animal's card during a round, its field guide, for the parts that open it.
export const GUIDE = '[role=dialog]:has([data-guide-section])';

/** Opens an animal's card from its row, or switches the open one to it, and waits until it shows that animal. */
export async function showGuide({ evaluate, waitFor }, id, name) {
  await evaluate(async (guide, id) => {
    const open = document.querySelector(guide);
    if (open) open.querySelector(`[data-guide-number="${window.__cc.clue().suspects.indexOf(id) + 1}"]`).click();
    else await window.__holdPill(id);
  }, GUIDE, id);
  await waitFor((guide, name) => document.querySelector(`${guide} [data-guide-name]`)?.textContent.replace(/\u00ad/g, '').trim() === name, 'the card', 5000, GUIDE, name);
}
