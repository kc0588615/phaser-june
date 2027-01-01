// A continent round with "Pounds and feet" on, from its deal to its card: nothing metric is drawn or read out, and each
// place that gives a weight or a speed gives it in US units. Part of `journal`.
import { inBothThemes } from '../axe.mjs';
import { CARD } from './chapterKeys.mjs';
import { showGuide } from './guideCard.mjs';
import { UNITS_KEY, isMetric, isUs, metricSeen, usIn, watchUnits } from './metricWords.mjs';
import { EXPLORE_KEY } from './savedRounds.mjs';

/** The one witness note with a measurement in it ("about 50 km/h or more"). */
export const FAST_RUNNER = 'fast_runner';

/** `game`: a `savedRounds` whose round asks size and whose mystery has that note; the note is put in the save as collected, so nothing is played for it. `sizes`: the phones, the narrowest first. */
export async function checkRoundInUnits({ tab, game, sizes, setSize, flipUnits, nameOf, check, screenshot }) {
  const { evaluate, waitFor } = tab, [narrow] = sizes;
  await setSize(narrow);
  await game.deal();
  const dealt = await game.saved(EXPLORE_KEY);
  /** That round with its note collected and one answer of its size question scouted, `latest` being what was logged last, so what is read out. */
  const withNews = latest => save => {
    const { round } = save.session, size = round.orders.find(({ tag }) => tag.startsWith('size:')), at = round.notesLeft.findIndex(({ sign }) => sign === FAST_RUNNER) + 1;
    size.seen[0] = true;
    round.notes = round.notesLeft.splice(0, at);
    const notes = round.notes.map(note => ({ kind: 'note', note })), scouted = { kind: 'scouted', id: round.suspects[0], tag: size.tag, question: size.question, yes: size.row[0] };
    round.log = latest === 'note' ? [scouted, ...notes] : [...notes, scouted];
  };
  await game.resumeWith(withNews('scouted'), EXPLORE_KEY, dealt);
  const { orders, suspects, mysteryId } = await evaluate(() => window.__cc.clue());
  const sizeTag = orders.find(({ tag }) => tag.startsWith('size:')).tag;
  const TICKER = 'button[aria-label="Pause the clue line"]', SPOKEN = '[data-spoken] > :first-child';
  const textAt = selector => evaluate(selector => window.__units.textOf(selector), selector);
  /** The status line: what it shows, how far that is too long for its lines, and how far it scrolls. */
  const lineNow = () => evaluate(ticker => {
    const line = document.querySelector(`${ticker} [data-line]`), text = line.firstElementChild;
    return { key: line.dataset.line, text: window.__units.textOf(`${ticker} [data-line]`), over: Math.max(0, text.offsetHeight - line.clientHeight), scrolls: -parseFloat(text.style.getPropertyValue('--scroll-y') || '0'), shown: line.checkVisibility() };
  }, TICKER);
  const askSize = () => evaluate(tag => document.querySelector(`table[aria-label="Evidence"] th[data-tag="${tag}"] button`).click(), sizeTag);

  // The line and what is read out change where they stand.
  await watchUnits(tab);
  const spokenBefore = await textAt(SPOKEN);
  await askSize();
  const lineBefore = await waitFor(ticker => document.querySelector(`${ticker} [data-line^="event:"]`) && true, 'the question on the status line', 5000, TICKER).then(lineNow);
  const unitsWere = await flipUnits();
  const lineAfter = await lineNow();
  check('journal: units in a round: flipped while the status line shows the size question, that line changes in place', unitsWere === 'false' && lineBefore.shown && lineAfter.key === lineBefore.key && isMetric(lineBefore.text) && !isMetric(lineAfter.text) && isUs(lineAfter.text), JSON.stringify([lineBefore, lineAfter]));
  check(`journal: units in a round: at ${narrow[0]} px the changed line fits, or scrolls to its end`, lineAfter.over === lineAfter.scrolls, JSON.stringify(lineAfter));
  const spokenAfter = await textAt(SPOKEN);
  check('journal: units in a round: what is read out changes with it', isMetric(spokenBefore) && !isMetric(spokenAfter) && isUs(spokenAfter), JSON.stringify([spokenBefore, spokenAfter]));
  await inBothThemes(tab, theme => screenshot(`41-units-round-${narrow[0]}-${theme}.png`, tab));
  await evaluate(() => { document.documentElement.dataset.theme = 'light'; });

  await watchUnits(tab); // from here on, without what stood there in metric
  /** Each place, and a US text that must have stood there: without one, nothing was looked at. */
  const reached = {};
  const see = async (what, selector) => { reached[what] = (await usIn(tab, selector))[0] ?? null; };
  /** On each phone: the panel's label and the menu's gems, and whether a word of them is cut. */
  for (const size of sizes) {
    await setSize(size);
    await new Promise(resolve => setTimeout(resolve, 500));
    const label = await evaluate(() => { const label = document.querySelector('[data-panel-label]'), panel = document.querySelector('[data-round-panel]').getBoundingClientRect(); return { text: label.textContent, cut: label.scrollWidth > label.clientWidth || label.getBoundingClientRect().right > panel.right + 0.5 }; });
    check(`journal: units in a round: at ${size.join('x')} the panel's label is whole`, isUs(label.text) && !label.cut, JSON.stringify(label));
    await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
    await see(`menu ${size.join('x')}`, '[data-menu-gem]');
    const cutGems = await evaluate(() => [...document.querySelectorAll('[data-menu-gem]')].filter(gem => gem.scrollWidth > gem.clientWidth || [...gem.children].some(part => part.scrollWidth > part.clientWidth + 1 || part.getBoundingClientRect().right > gem.getBoundingClientRect().right + 0.5)).map(gem => gem.textContent));
    check(`journal: units in a round: at ${size.join('x')} the menu's gems are whole`, cutGems.length === 0, cutGems.join());
    await evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]').click());
    await waitFor(() => !document.querySelector('[role=dialog]'), 'the menu to close', 5000);
  }
  await inBothThemes(tab, theme => screenshot(`41-units-round-${sizes.at(-1)[0]}-${theme}.png`, tab));
  await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  await see('the column\'s label', `table[aria-label="Evidence"] th[data-tag="${sizeTag}"]`);
  await see('the panel\'s picture', '[data-panel-picture]');
  await see('a cell still hidden', 'table[aria-label="Evidence"] tbody');
  // A card: the question, the pencil's buttons, and the cell a guess is written in.
  const pencilled = suspects.at(-1);
  await showGuide(tab, pencilled, nameOf(pencilled));
  await see('the field guide\'s question', `[data-answer-tag="${sizeTag}"] > span`);
  await see('the field guide\'s pencil', `[data-answer-tag="${sizeTag}"] button`);
  await evaluate(tag => document.querySelector(`[data-answer-tag="${tag}"] button`).click(), sizeTag);
  await see('a pencilled cell', 'table[aria-label="Evidence"] [aria-label*="your guess"]');
  await evaluate(() => document.querySelector('[data-guide-card] button[aria-label^="Close"]').click());
  await waitFor(() => !document.querySelector('[data-guide-card]'), 'the card to close', 5000);
  // The arrow keys say each gem by its question: on until one of the size question.
  await evaluate(async () => {
    const board = document.querySelector('[role="application"]'), said = () => document.querySelector('[data-spoken] > :last-child');
    board.focus();
    for (let n = 0; n < 48 && window.__units.usIn('[data-spoken] > :last-child').length === 0; n++) {
      const before = said().textContent, key = n % 7 === 6 ? 'ArrowDown' : Math.floor(n / 7) % 2 ? 'ArrowLeft' : 'ArrowRight';
      board.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true }));
      await window.__until(() => said().textContent !== before, 500);
    }
    board.blur();
  });
  await see('a gem under the arrow keys', '[data-spoken] > :last-child');
  await evaluate(() => document.querySelector('button[data-flight-target="notes"]').click());
  await see('the witness note', `[data-witness-sign="${FAST_RUNNER}"]`);
  await evaluate(() => document.querySelector('[role=dialog] button[aria-label="Close"]').click());
  const metricInRound = await metricSeen(tab);
  // Loaded again, the switch is still on. Then the note read out, a wrong name, and the card with every note.
  await game.resumeWith(withNews('note'), EXPLORE_KEY, dealt);
  await watchUnits(tab);
  await see('the note, read out, after a reload', SPOKEN);
  await evaluate(id => window.__nameIt(id), suspects.find(id => id !== mysteryId));
  await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
  await evaluate(card => document.querySelector(`${card} [data-show-notes]`).click(), CARD);
  await see('the round-end card', `${CARD} [data-page-row="size"]`);
  await see('the round-end card\'s grid', `table[aria-label="How the evidence lined up"] th[data-tag="${sizeTag}"]`);
  metricInRound.push(...await metricSeen(tab));
  const missed = Object.entries(reached).filter(([, text]) => text === null).map(([what]) => what);
  check('journal: units in a round: each place that gives a weight or a speed was looked at, and gives it in US units', missed.length === 0, JSON.stringify({ missed, reached }));
  check('journal: units in a round: from the deal to the card, nothing metric is drawn or read out', metricInRound.length === 0, metricInRound.slice(0, 5).join('; '));
  await evaluate(key => localStorage.removeItem(key), UNITS_KEY);
  return { seed: dealt.seed, asked: sizeTag, reached };
}
