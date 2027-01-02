// The player's own guesses in the evidence grid (plan 2027-01-01-cc-guess-dots). Dragging over hidden answers to select them, then
// Yes, No or Clear for all of them at once: `selection.mjs`, and by keyboard `selectionKeys.mjs`. What the device keeps of the right ones: `rightGuesses.mjs`,
// and the category dots they fill: `dotsInCorner.mjs`, and on the round-end card and in the journal `dotsOnCard.mjs`; both look at how they fill, too (`dotsWatch.mjs`).
import { openPage } from '../cdp.mjs';
import { checkDotsInCorner } from './dotsInCorner.mjs';
import { checkDotsOnCard } from './dotsOnCard.mjs';
import { watchDots } from './dotsWatch.mjs';
import { checkRightGuesses } from './rightGuesses.mjs';
import { checkSelection } from './selection.mjs';
import { checkSelectionKeys } from './selectionKeys.mjs';

/** `watch(sessionId)` adds a tab to the run's console checks. */
export async function checkGuesses({ browser, base, seed, setUpPage, watch, check, report, screenshot }) {
  const t0 = Date.now();
  report.guesses = { laps: {} };
  let lapAt = t0;
  /** Seconds since the last lap, kept under `name`. */
  const lap = name => { report.guesses.laps[name] = Math.round((Date.now() - lapAt) / 1000); lapAt = Date.now(); };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  try {
    const newTab = async () => {
      const tab = await openPage(browser, browserContextId);
      watch(tab.sessionId);
      await setUpPage(tab.page);
      return tab;
    };
    const closeTab = ({ targetId }) => browser.send('Target.closeTarget', { targetId });
    const tab = await newTab();
    await checkSelection({ tab, base, seed, lap, check, report, screenshot });
    await checkSelectionKeys({ tab, base, seed, lap, check, screenshot });
    await watchDots(tab);
    await checkRightGuesses({ tab, newTab, closeTab, base, seed, lap, check, screenshot });
    await checkDotsInCorner({ tab, base, seed, lap, check, screenshot });
    await checkDotsOnCard({ tab, newTab, closeTab, base, seed, lap, check, screenshot });
    check('guesses: the checks ran to the end', true);
  } catch (error) {
    check('guesses: the checks ran to the end', false, error.message);
  } finally {
    await browser.send('Target.disposeBrowserContext', { browserContextId });
    report.guesses.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`guesses part: ${report.guesses.seconds} s, ${JSON.stringify(report.guesses.laps)}`);
  }
}
