// An animal's card during a round, its field guide (plan 2026-12-30-cc-animal-page, part 3): what it says of every animal
// on a board that asks a region, one that asks covering and the turtle chapter's first, against the pool the server
// answers; its pencils, notices and the ask for a name; the keyboard; where it stands (over the whole screen, under the grid,
// beside it) and how a button and a real finger's hold get it there; what it covers, and where the focus goes; and that it
// goes when the round stops.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { openPage } from '../cdp.mjs';
import { BOARD_KEY, CARD } from './chapterKeys.mjs';
import { plannedBoard } from './plannedBoard.mjs';
import { EXPLORE_KEY, SEEDS, savedRounds, seedFinder } from './savedRounds.mjs';

const GUIDE = '[role=dialog]:has([data-guide-section])';
const BODY = `${GUIDE} [role="region"]`;
const PHONE = [390, 844, true], WIDE = [1280, 800, false];
/** Each category and the kinds of trait its section holds, in order: written out here, so that a change in the game's own table fails. */
const KINDS = { body: ['size', 'covering'], habits: ['diet', 'activity', 'social', 'trees'], habitat: ['system', 'habitat'], range: ['region'], life: ['birth', 'young', 'lifespan'] };
const WORDS = { body: 'Body', habits: 'Habits', habitat: 'Habitat', range: 'Range', life: 'Life cycle' };
/** Asked, these hide the class and the order too (the plan's item 7). */
const TELLS_GROUPS = ['covering', 'birth'];
/** Longer than any sign page of the card before this one stayed. */
const STILL_MS = 5500;

const kindOf = tag => tag.slice(0, tag.indexOf(':'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plain = text => text.replace(/\u00ad/g, '');

/** In the page: the open card as it reads; null without one. */
const readCard = guide => {
  const root = document.querySelector(guide);
  if (!root) return null;
  const words = el => el && el.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const shows = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('[aria-hidden="true"]') && el.getClientRects().length > 0;
  const box = root.querySelector('[role="region"]');
  const buttons = [...root.querySelectorAll('button')];
  return {
    name: words(root.querySelector('[data-guide-name]')), number: Number(root.querySelector('[data-guide-number][aria-current]')?.dataset.guideNumber),
    text: words(root), hint: words(root.querySelector('[data-pencil-hint]')), latin: words(root.querySelector('[lang="la"]')),
    ranks: Object.fromEntries([...root.querySelectorAll('[data-guide-rank]')].map(el => [el.dataset.guideRank, [words(el.querySelector('dt')), words(el.querySelector('dd'))]])),
    sections: [...root.querySelectorAll('[data-guide-section]')].map(section => ({
      category: section.dataset.guideSection, heading: words(section.querySelector('h3')), mark: section.querySelector('h3 [data-category-mark]')?.dataset.categoryMark ?? null,
      orders: [...section.querySelectorAll('[data-answer-tag]')].map(row => ({
        tag: row.dataset.answerTag, text: words(row), stamp: words(row.querySelector('b')), group: row.querySelector('[role=group]')?.getAttribute('aria-label') ?? null,
        pencils: [...row.querySelectorAll('[data-pencil-guide]')].map(button => [button.dataset.pencilGuide, button.getAttribute('aria-label'), button.getAttribute('aria-pressed'), button.disabled]),
      })),
      chips: [...section.querySelectorAll('[data-sign], [data-trait]')].map(chip => ({ tag: chip.dataset.sign ?? chip.dataset.trait, isSign: chip.hasAttribute('data-sign'), text: words(chip), shows: shows(chip) })),
    })),
    outside: [...root.querySelectorAll('[data-sign], [data-trait], [data-answer-tag]')].filter(el => !el.closest('[data-guide-section]')).length,
    links: [...root.querySelectorAll('a')].filter(a => !a.closest('figcaption')).length,
    notes: root.querySelectorAll('[data-field-note], [data-source-mark], svg[role="img"]').length,
    notices: [...root.querySelectorAll('[role=status]')].map(words),
    actions: buttons.filter(button => ['Rule out', 'Bring back', "It's this one!"].includes(words(button))).map(words),
    sideways: box.scrollWidth > box.clientWidth,
  };
};

/** `watch(sessionId)` adds a tab to the run's console checks; `importSrc`: a `src/` module's exports. */
export async function checkCard({ browser, base, seed, setUpPage, watch, importSrc, check, report, screenshot }) {
  const t0 = Date.now();
  report.card = { rounds: {} };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  try {
    const tab = await openPage(browser, browserContextId);
    const { page, evaluate, waitFor, sessionId } = tab;
    watch(sessionId);
    await setUpPage(page);
    await page('Page.addScriptToEvaluateOnNewDocument', { source: `window.__readCard = ${readCard}; localStorage.setItem('critter-connect:guide-swipe-hint:v1', '1');` });
    const [{ animalsFromPool }, { rankLabel, questionText, shortQuestionText, traitLabel }] = await Promise.all(['clueGame/questionMatchContent', 'clueGame/questionMatch'].map(name => importSrc(`${name}.ts`)));
    const animals = animalsFromPool(await (await fetch(`${base}/api/clue-game/pool/`)).json());
    const animalOf = id => animals.find(animal => animal.id === id);
    const seedFor = await seedFinder(importSrc, animals);
    const { dealTurtles } = savedRounds(tab, { base, seed, continent: 'africa' });
    const roundsOn = (continent, wanted) => {
      const dealt = seedFor(continent, wanted);
      if (!dealt) throw new Error(`none of ${SEEDS} seeds on ${continent} deals the round wanted`);
      return savedRounds(tab, { base, seed: dealt, continent });
    };

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const setSize = async ([width, height, mobile]) => {
      await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
      await waitFor(width => innerWidth === width, 'the new size', 5000, width);
      await sleep(500); // the board settles into it
    };
    const KEYS = { Tab: 9, Enter: 13, Escape: 27, End: 35, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 };
    const press = async (key, { shift = false } = {}) => {
      for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: KEYS[key], modifiers: shift ? 8 : 0, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) });
    };
    const clueNow = () => evaluate(() => window.__cc.clue());
    const read = () => evaluate(guide => window.__readCard(guide), GUIDE);
    const click = selector => evaluate(selector => { document.querySelector(selector).click(); }, selector);
    const cardGone = () => waitFor(guide => !document.querySelector(guide), 'the card to close', 3000, GUIDE).then(() => true, () => false);
    /** Opens an animal's card from its row, or switches the open one to it. */
    const show = async id => {
      if (await evaluate(guide => Boolean(document.querySelector(guide)), GUIDE)) await click(`${GUIDE} [data-guide-number="${(await clueNow()).suspects.indexOf(id) + 1}"]`);
      else await evaluate(id => window.__holdPill(id), id);
      await waitFor((guide, name) => window.__readCard(guide)?.name === name, 'the card', 5000, GUIDE, animalOf(id).name);
      return read();
    };
    const closeCard = async () => { await click(`${GUIDE} button[aria-label="Close"]`); return cardGone(); };

    // ---- What it says ----

    /** What is wrong with an animal's card on a board that asks `orders`, none of them scouted: `{ name, holds, seen }` each. */
    const findings = (seen, id, orders) => {
      const list = [];
      const add = (name, holds, detail) => list.push({ name, holds: Boolean(holds), seen: JSON.stringify(detail) });
      const animal = animalOf(id), asked = [...new Set(orders.map(kindOf))];
      add('it is the animal\'s own, with its Latin name', seen.name === animal.name && seen.latin === animal.scientificName, [seen.name, seen.latin]);
      const askedCategories = [...new Set(asked.map(kind => Object.keys(KINDS).find(category => KINDS[category].includes(kind))))];
      const wanted = [...askedCategories, ...Object.keys(KINDS).filter(category => !askedCategories.includes(category))].map(category => ({
        category,
        orders: orders.filter(tag => KINDS[category].includes(kindOf(tag))),
        traits: KINDS[category].filter(kind => !asked.includes(kind)).flatMap(kind => (animal.traits[kind] ?? []).filter(tag => tag !== 'trees:no')),
        signs: animal.signs.filter(sign => sign.category === category),
      })).filter(({ orders, traits, signs }) => orders.length + traits.length + signs.length > 0);
      add('the sections with a question come first, in the columns\' order, then the others; none is empty', same(seen.sections.map(({ category }) => category), wanted.map(({ category }) => category)), seen.sections.map(({ category }) => category));
      add('each section is headed by its category and its mark', seen.sections.every(({ category, heading, mark }) => heading === WORDS[category] && mark === category), seen.sections.map(({ heading, mark }) => [heading, mark]));
      add('each question stands in its category\'s section, in short', same(seen.sections.map(section => section.orders.map(({ tag }) => tag)), wanted.map(section => section.orders)) && seen.sections.every(section => section.orders.every(({ tag, text }) => text.includes(plain(shortQuestionText(tag))))), seen.sections.map(section => section.orders.map(({ tag, text }) => [tag, text])));
      add('each question not scouted has two pencil buttons that say the whole question', seen.sections.every(section => section.orders.every(({ tag, stamp, group, pencils }) => stamp === null && group === `${questionText(tag)} Not scouted` && same(pencils, ['yes', 'no'].map(value => [value, `${questionText(tag)} Pencil ${value}`, 'false', false])))), seen.sections.map(section => section.orders));
      const chips = seen.sections.map(section => section.chips);
      add('every sign it has stands in its category\'s section, all in view at once', same(chips.map(list => list.filter(chip => chip.isSign).map(chip => chip.tag)), wanted.map(section => section.signs.map(sign => sign.tag))) && chips.flat().every(chip => chip.shows) && seen.outside === 0, { chips, outside: seen.outside });
      add('its traits come before its signs, as short labels: all but those the round asks', same(chips.map(list => list.map(chip => chip.tag)), wanted.map(section => [...section.traits, ...section.signs.map(sign => sign.tag)]))
        && chips.flat().filter(chip => !chip.isSign).every(({ tag, text }) => (kindOf(tag) === 'region' ? text === plain(traitLabel(tag)) : text.toLowerCase() === plain(traitLabel(tag)).toLowerCase() && !/^[A-Z]/.test(text))), chips);
      const answering = chips.flat().filter(({ tag, isSign }) => !isSign && asked.includes(kindOf(tag)));
      add('no label answers one of the four questions, and none says "not in trees"', answering.length === 0 && !/not in trees/i.test(seen.text), answering);
      const kept = asked.some(kind => TELLS_GROUPS.includes(kind));
      add(kept ? 'its class and order are kept back' : 'its class and order show', same(seen.ranks, kept ? {} : { class: ['Class', rankLabel(animal.familyTree.class)], order: ['Order', rankLabel(animal.familyTree.order)] }), seen.ranks);
      add('no family, no link but the photo\'s, no map, no field note', !seen.text.includes(animal.familyTree.family.latin) && !/family/i.test(seen.text) && seen.links === 0 && seen.notes === 0, { links: seen.links, notes: seen.notes });
      add('nothing scrolls sideways', !seen.sideways, seen.sideways);
      return list;
    };

    const region = roundsOn('africa', kinds => kinds.includes('region') && !TELLS_GROUPS.some(kind => kinds.includes(kind)));
    const ROUNDS = [
      { name: 'a round that asks a region', start: region.deal, asks: 'region' },
      { name: 'a round that asks covering', start: roundsOn('north-america', kinds => kinds.includes('covering')).deal, asks: 'covering' },
      { name: 'turtle round 1', start: dealTurtles, asks: 'system' },
    ];
    for (const { name, start, asks } of ROUNDS) {
      const label = `card: ${name}`;
      await start();
      const { suspects, orders: dealt } = await clueNow();
      const orders = dealt.map(order => order.tag);
      report.card.rounds[name] = { suspects, orders };
      check(`${label}: that is what it asks`, orders.map(kindOf).includes(asks), orders.join());
      const failures = new Map();
      for (const id of suspects) {
        for (const { name, holds, seen } of findings(await show(id), id, orders)) failures.set(name, [...(failures.get(name) ?? []), ...(holds ? [] : [`${animalOf(id).name} (${id}): ${seen}`])]);
      }
      for (const [name, failed] of failures) check(`${label}: ${name}`, failed.length === 0, `${failed.length} fail; ${failed.slice(0, 2).join(' | ').slice(0, 1500)}`);
      await setSize([320, 720, true]);
      const narrow = await read();
      check(`${label}: at 320 px nothing scrolls sideways`, !narrow.sideways);
      await setSize(PHONE);
      await inBothThemes(tab, async theme => {
        const axe = await runAxe(tab, AXE_TAGS, GUIDE);
        check(`${label}, ${theme}: axe finds no WCAG 2.2 AA violations`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
        for (const at of ['top', 'end']) {
          await evaluate((body, end) => { const el = document.querySelector(body); el.scrollTop = end ? el.scrollHeight : 0; }, BODY, at === 'end');
          await screenshot(`45-card-${asks}-${at}-${theme}.png`, tab);
        }
      });
      await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await closeCard();
    }

    // ---- What it does ----

    // The region round again: one animal scouted for the first question, one ruled out, one gone (none of them the mystery).
    const label = 'card: what it does';
    await region.deal();
    const fresh = await region.saved(EXPLORE_KEY);
    const { suspects, orders, mysteryId } = fresh.session.round;
    const [{ tag }] = orders;
    const others = suspects.filter(id => id !== mysteryId), scouted = others[1];
    const before = suspects[(suspects.indexOf(scouted) + suspects.length - 1) % suspects.length];
    const [left, marked] = others.filter(id => id !== scouted && id !== before);
    const plainOne = others.find(id => ![scouted, left, marked].includes(id));
    await region.resumeWith(save => {
      const { round } = save.session;
      save.board = plannedBoard({ animals: suspects.filter(id => id !== left), moves: [{ gems: ['black'] }] }).board;
      round.orders[0].seen[suspects.indexOf(scouted)] = true;
      Object.assign(round, { released: [left], marked: [left, marked], fewestIn: 3 });
      round.log.push({ kind: 'released', id: left });
    }, EXPLORE_KEY, fresh);

    let seen = await show(scouted);
    const rowOf = card => card.sections.flatMap(section => section.orders).find(order => order.tag === tag);
    const answer = orders[0].row[suspects.indexOf(scouted)] ? 'yes' : 'no';
    check(`${label}: a scouted question shows its answer instead of the pencils`, rowOf(seen).stamp === answer && rowOf(seen).pencils.length === 0 && seen.sections.flatMap(section => section.orders).filter(order => order.pencils.length === 2).length === orders.length - 1, JSON.stringify(rowOf(seen)));

    seen = await show(plainOne);
    check(`${label}: a line says where to pencil`, seen.hint === "Pencil a guess where you haven't scouted" && same(seen.actions, ['Rule out', "It's this one!"]) && seen.notices.length === 0, JSON.stringify([seen.hint, seen.actions, seen.notices]));
    const pencilNo = `${GUIDE} [data-answer-tag="${tag}"] [data-pencil-guide="no"]`;
    const pencilled = () => evaluate((id, tag, button) => [document.querySelector(`tr[data-suspect="${id}"] td[data-tag="${tag}"]`).dataset.pencil, document.querySelector(button).getAttribute('aria-pressed')], plainOne, tag, pencilNo);
    await click(pencilNo);
    await sleep(150);
    const on = await pencilled();
    await click(pencilNo);
    await sleep(150);
    check(`${label}: a pencil mark shows on it and in the grid, and a second tap clears it`, same(on, ['no', 'true']) && same(await pencilled(), ['', 'false']), JSON.stringify(on));

    await click(`${GUIDE} [data-name-it]`);
    await waitFor(guide => Boolean(document.querySelector(`${guide} [data-name-confirm]`)), 'the ask', 3000, GUIDE);
    const ask = await evaluate(guide => ({ text: document.querySelector(`${guide} [data-name-confirm]`).textContent, focus: document.activeElement.textContent }), GUIDE);
    await press('Enter'); // the focus is on Back
    await sleep(200);
    const after = await read();
    check(`${label}: "It's this one!" asks a second time, and Back takes it back`, ask.text.startsWith('One try only.') && ask.focus === 'Back' && same(after.actions, ['Rule out', "It's this one!"]) && (await clueNow()).status === 'playing', JSON.stringify({ ask, actions: after.actions }));

    seen = await show(left);
    check(`${label}: an animal that left says so, with nothing to do`, seen.notices.length === 1 && seen.notices[0].startsWith('Released:') && seen.actions.length === 0, JSON.stringify([seen.notices, seen.actions]));
    seen = await show(marked);
    check(`${label}: a ruled-out one says so, takes no pencil and can be brought back`, seen.notices.length === 1 && seen.notices[0].startsWith('Ruled out:') && seen.hint === null && seen.sections.every(section => section.orders.every(order => order.pencils.every(([, , , disabled]) => disabled))) && same(seen.actions, ['Bring back']), JSON.stringify([seen.notices, seen.hint, seen.actions]));
    await evaluate(guide => { [...document.querySelectorAll(`${guide} button`)].find(button => button.textContent === 'Bring back').click(); }, GUIDE);
    const backClosed = await cardGone();
    check(`${label}: Bring back brings it back and closes the card`, backClosed && !(await clueNow()).marked.includes(marked));

    // ---- By keyboard ----

    // The animal before the scouted one: from its pencils, the next card has none for that question.
    await show(before);
    await evaluate(guide => { document.querySelector(`${guide} button[aria-label="Close"]`).focus(); }, GUIDE);
    await press('Tab');
    const focusNow = () => evaluate((guide, body) => ({ onBody: document.activeElement === document.querySelector(body), inCard: Boolean(document.querySelector(guide)?.contains(document.activeElement)), ring: getComputedStyle(document.activeElement).boxShadow !== 'none', scrolled: document.querySelector(body).scrollTop, name: window.__readCard(guide)?.name }), GUIDE, BODY);
    const tabbed = await focusNow();
    await press('End');
    await sleep(700); // the scroll runs out
    const ended = await focusNow();
    const atEnd = await evaluate(body => { const el = document.querySelector(body); return el.scrollHeight - el.clientHeight - el.scrollTop < 2; }, BODY);
    check(`${label}: Tab goes from ✕ to its text, with a focus ring, and the keys scroll it to its end`, tabbed.onBody && tabbed.ring && tabbed.scrolled === 0 && ended.onBody && ended.scrolled > 0 && atEnd, JSON.stringify({ tabbed, ended, atEnd }));
    const flips = [];
    for (let i = 0; i < 2; i++) { await press('ArrowRight'); await sleep(300); flips.push(await focusNow()); }
    check(`${label}: from its text, the right arrow shows the next animal each time and the focus stays`, flips.every(at => at.onBody) && new Set([tabbed.name, ...flips.map(at => at.name)]).size === 3, JSON.stringify(flips));
    await show(before);
    const beforeHasPencil = rowOf(await read())?.pencils.length === 2 && !(await read()).notices.length;
    await evaluate(button => { document.querySelector(button).focus(); }, pencilNo);
    await press('ArrowRight');
    await sleep(300);
    const landed = await focusNow();
    await press('ArrowRight');
    await sleep(300);
    const further = await focusNow();
    check(`${label}: from a pencil the next card doesn't have, the focus goes to its text and the arrows go on`, beforeHasPencil && landed.name === animalOf(scouted).name && landed.onBody && further.inCard && further.name !== landed.name, JSON.stringify({ beforeHasPencil, landed, further }));
    const still = [await read()];
    await sleep(STILL_MS);
    still.push(await read());
    check(`${label}: left alone for ${STILL_MS / 1000} s, nothing on it turns by itself`, same(...still));
    await press('Escape');
    check(`${label}: Escape closes it`, await cardGone());

    // ---- Where it stands ----

    {
      const label = 'card: where it stands';
      const touch = (type, point) => page('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ ...point, id: 1 }] : [] });
      /** The middle of an element, or `x` px from its left. */
      const pointOf = (selector, x = null) => evaluate((selector, x) => { const r = document.querySelector(selector).getBoundingClientRect(); return { x: r.left + (x ?? r.width / 2), y: r.top + r.height / 2 }; }, selector, x);
      const tap = async selector => { const point = await pointOf(selector); await touch('touchStart', point); await touch('touchEnd'); await sleep(300); };
      const pill = id => `tr[data-suspect="${id}"] button[data-pill]`;
      const setInsets = (top, bottom) => page('Emulation.setSafeAreaInsetsOverride', { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
      /** The card once it stands still: its place, what is in view, and where its lower stop should be. */
      const place = async () => {
        await waitFor(() => {
          const top = document.querySelector('[data-guide-card]')?.getBoundingClientRect().top, was = window.__cardTop;
          window.__cardTop = { top, still: was?.top === top ? was.still + 1 : 0 };
          return top !== undefined && window.__cardTop.still >= 3;
        }, 'the card to stand still', 5000);
        return evaluate(() => {
          const card = document.querySelector('[data-guide-card]'), box = el => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(n => Math.round(n)); };
          const reached = el => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); };
          const board = document.querySelector('section[aria-label="Game board"]').getBoundingClientRect(), row = document.querySelector('[data-status-row]')?.getBoundingClientRect();
          const grid = card.querySelector('[data-guide-stop]'), buttons = [...card.querySelectorAll('button')].filter(button => !button.closest('[role="region"]'));
          return {
            stop: card.dataset.guideCard, box: box(card), half: Math.round(row && row.bottom <= board.top + 0.5 ? row.top : board.top), name: card.querySelector('[data-guide-name]').textContent,
            handle: Boolean(card.querySelector('[data-guide-handle]')), grid: grid && { says: grid.getAttribute('aria-label'), size: box(grid).slice(2) },
            buttons: buttons.length, covered: buttons.filter(button => !reached(button)).map(button => button.getAttribute('aria-label') ?? button.textContent), headTop: Math.round(card.querySelector('button[aria-label="Close"]').getBoundingClientRect().top - card.getBoundingClientRect().top),
            footBottom: Math.round(innerHeight - card.querySelector('[data-name-it]').getBoundingClientRect().bottom), column: Math.round(card.querySelector('[data-guide-header]').getBoundingClientRect().width),
          };
        });
      };
      const inReach = seen => seen.buttons >= 10 && seen.covered.length === 0;
      const isFull = (seen, [width, height]) => seen.stop === 'full' && same(seen.box, [0, 0, width, height]) && seen.handle && same(seen.grid, { says: 'Show the grid', size: [36, 36] });
      const isHalf = (seen, [width, height]) => seen.stop === 'half' && seen.half > 100 && same(seen.box, [0, seen.half, width, height - seen.half]) && seen.handle && same(seen.grid, { says: 'Fill the screen', size: [36, 36] });

      // A real finger holds a row while another row waits to move: the card opens under it, and its lift does nothing there.
      await setSize(PHONE);
      await region.deal();
      const [first, second, third] = suspects;
      const rowsNow = () => evaluate(() => window.__rows());
      const order = await rowsNow();
      const guesses = () => evaluate(() => [...document.querySelectorAll('td[data-pencil]')].filter(td => td.dataset.pencil).length);
      await evaluate(() => { window.__clicks = []; window.addEventListener('click', event => window.__clicks.push(event.target.outerHTML.slice(0, 120)), true); });
      const finger = await pointOf(pill(third), 60);
      await touch('touchStart', finger);
      await evaluate(id => window.__keyMark(id, true), first);
      await waitFor(() => Boolean(document.querySelector('[data-guide-card]')), 'the held card', 5000);
      const opened = await place();
      const [underFinger, whileHeld] = [await evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest('[data-guide-card]')), finger), await rowsNow()];
      await touch('touchEnd');
      await sleep(700);
      const lifted = await place(), clicks = await evaluate(() => window.__clicks);
      check(`${label}: a finger's hold on a row opens it over the whole screen, all its buttons in reach`, isFull(opened, PHONE) && inReach(opened) && opened.name === animalOf(third).name, JSON.stringify(opened));
      check(`${label}: lifting that finger, now over the card, presses and pencils nothing`, underFinger && clicks.length === 0 && same(lifted, opened) && await guesses() === 0, JSON.stringify({ underFinger, clicks, lifted }));
      check(`${label}: ... and lets the grid sort`, same(whileHeld, order) && same(await rowsNow(), [...order.filter(id => id !== first), first]), JSON.stringify({ order, whileHeld, after: await rowsNow() }));
      await evaluate(id => window.__keyMark(id, false), first);

      // The grid button, and everything else, at both stops.
      const flipThrough = async () => {
        const names = [];
        await tap(`${GUIDE} button[aria-label="Next animal"]`); names.push((await place()).name);
        await tap(`${GUIDE} [data-guide-number="1"]`); names.push((await place()).name);
        await evaluate(body => { document.querySelector(body).focus({ preventScroll: true }); }, BODY);
        await press('ArrowRight'); await sleep(300); names.push((await place()).name);
        return names;
      };
      const flipped = [suspects[(suspects.indexOf(third) + 1) % 5], suspects[0], suspects[1]].map(id => animalOf(id).name);
      const atFull = await flipThrough();
      await show(third);
      await tap(`${GUIDE} [data-guide-stop]`);
      const half = await place();
      check(`${label}: the grid button puts it at the board's top, all its buttons in reach, and offers the way back`, isHalf(half, PHONE) && inReach(half) && half.name === animalOf(third).name, JSON.stringify(half));
      await screenshot('45-card-half.png', tab);
      const atHalf = await flipThrough();
      check(`${label}: the arrow, the numbers and the arrow keys change the animal at both stops, which stay`, same(atFull, flipped) && same(atHalf, flipped) && isHalf(await place(), PHONE), JSON.stringify({ atFull, atHalf, flipped }));
      await tap(pill(third));
      const switched = await place();
      const cell = `tr[data-suspect="${second}"] td[data-hidden]`;
      await tap(`${cell} button`);
      const pencil = await evaluate(cell => document.querySelector(cell).dataset.pencil, cell);
      check(`${label}: with the grid in view, a tap on a row switches it and a cell takes a pencil`, isHalf(switched, PHONE) && switched.name === animalOf(third).name && pencil === 'yes' && (await place()).name === switched.name, JSON.stringify({ switched, pencil }));
      await tap(`${GUIDE} [data-guide-stop]`);
      const again = await place();
      check(`${label}: the button fills the screen again`, isFull(again, PHONE) && inReach(again), JSON.stringify(again));

      // It keeps its stop while it is closed.
      const reopened = [];
      for (const key of ['full', 'half']) {
        if (key === 'half') await tap(`${GUIDE} [data-guide-stop]`);
        await press('Escape');
        const gone = await cardGone();
        await show(second);
        reopened.push([key, gone, await place()]);
      }
      check(`${label}: Escape closes it at both stops, and it opens again where it was left`, reopened.every(([, gone]) => gone) && isFull(reopened[0][2], PHONE) && isHalf(reopened[1][2], PHONE), JSON.stringify(reopened));

      // Turned on its side, where the grid is beside the board, and back.
      const SIDEWAYS = [844, 390, true];
      const isSide = (seen, [width, height]) => seen.stop === 'side' && same(seen.box, [(width - 448) / 2, 0, 448, height]) && !seen.handle && seen.grid === null;
      const turned = {};
      for (const stop of ['half', 'full']) {
        if (stop === 'full') await tap(`${GUIDE} [data-guide-stop]`);
        await setSize(SIDEWAYS); turned[`${stop}, turned`] = await place();
        await setSize(PHONE); turned[`${stop}, back`] = await place();
      }
      check(`${label}: turned on its side it stands beside the grid, and back at its stop`, isSide(turned['half, turned'], SIDEWAYS) && isSide(turned['full, turned'], SIDEWAYS) && isHalf(turned['half, back'], PHONE) && isFull(turned['full, back'], PHONE), JSON.stringify(turned));

      // A camera's insets, and a wider phone.
      const [TOP, BOTTOM] = [51, 48];
      await setInsets(TOP, BOTTOM);
      await sleep(500);
      const clear = await place();
      await tap(`${GUIDE} [data-guide-stop]`);
      const clearHalf = await place();
      await setInsets(0, 0);
      check(`${label}: over the whole screen it clears the camera and the phone's buttons`, isFull(clear, PHONE) && clear.headTop === again.headTop + TOP && clear.footBottom >= BOTTOM, JSON.stringify(clear));
      check(`${label}: under the grid it has no camera to clear`, isHalf(clearHalf, PHONE) && clearHalf.headTop === again.headTop && clearHalf.footBottom >= BOTTOM, JSON.stringify(clearHalf));
      const BIG = [600, 800, true];
      await setSize(BIG);
      const bigHalf = await place();
      await tap(`${GUIDE} [data-guide-stop]`);
      const big = await place();
      check(`${label}: at 600x800 it spans the screen at both stops, its text in a phone's width`, isFull(big, BIG) && isHalf(bigHalf, BIG) && big.column === 448 && bigHalf.column === 448, JSON.stringify({ big, bigHalf }));

      // Beside the grid, as before the stops.
      for (const size of [WIDE, [1024, 768, false]]) {
        await setSize(size);
        const side = await place();
        check(`${label}: at ${size.slice(0, 2).join('x')} it has its one place, with no handle and no grid button`, isSide(side, size) && side.headTop === 28 && inReach(side), JSON.stringify(side));
      }

      // The next round starts at the whole screen, whatever was left.
      await setSize(PHONE);
      await tap(`${GUIDE} [data-guide-stop]`);
      const left = await place();
      await show(mysteryId);
      await click(`${GUIDE} [data-name-it]`);
      await waitFor(guide => Boolean(document.querySelector(`${guide} [data-name-confirm]`)), 'the ask', 3000, GUIDE);
      await click(`${GUIDE} [data-name-confirm] .btn-primary`);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
      await click(`${CARD} .btn-primary`);
      await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.clue().status === 'playing' && window.__cc.state().ready, 'the next round', 15_000);
      await sleep(800);
      await evaluate(() => window.__holdPill(window.__cc.clue().suspects[0]));
      const next = await place();
      check(`${label}: a new round starts it over the whole screen`, isHalf(left, PHONE) && isFull(next, PHONE), JSON.stringify({ left, next }));
      await closeCard();

      // ---- What it covers ----

      const covers = 'card: what it covers';
      const BOARD = 'section[aria-label="Game board"]';
      /** What is inert, whether the card says it is all there is, and where the focus is. */
      const cover = () => evaluate((guide, board) => window.__cover(guide, board), GUIDE, BOARD);
      await region.deal();
      await evaluate(() => {
        window.__focusAt = board => {
          const { activeElement: at } = document;
          if (at === document.body) return 'page';
          if (at.closest('[data-guide-card]')) return at.querySelector('[data-guide-name]') ? 'name' : 'card';
          if (at.closest(board)) return 'board';
          if (at.closest('[data-status-row]')) return 'status row';
          const row = at.closest('tr[data-suspect]');
          return row ? `row ${row.dataset.suspect}` : at.closest('table[aria-label="Evidence"]') ? 'grid' : at.id || at.localName;
        };
        window.__cover = (guide, board) => ({
          inert: [...document.querySelectorAll('[inert]')].map(el => (el.matches('main') ? 'page' : el.matches(board) ? 'board' : el.matches('[data-status-row]') ? 'status row' : el.outerHTML.slice(0, 80))).sort(),
          modal: document.querySelector(guide)?.getAttribute('aria-modal') ?? null, focus: window.__focusAt(board),
        });
      });
      const PAGE = ['page'], UNDER = ['board', 'status row'];
      /** Where Tab goes, `times` times. */
      const tabs = async (times, shift = false) => {
        const stops = [];
        for (let i = 0; i < times; i++) { await press('Tab', { shift }); stops.push((await cover()).focus); }
        return stops;
      };
      const gems = () => evaluate(() => { const { grid, pins } = window.__cc.state(); return JSON.stringify([grid, pins, window.__cc.clue().movesLeft, window.__cc.events(500).filter(event => event.name === 'clue-board-key').length]); });
      const openByKeys = async id => {
        await evaluate(id => { window.__pill(id).focus(); }, id);
        await press('Enter', { shift: true });
        await waitFor(guide => Boolean(document.querySelector(guide)), 'the card', 5000, GUIDE);
        return place();
      };
      /** Presses ✕ and looks one frame later, while the card is still on its way out. */
      const closeAndLook = () => evaluate(async (guide, board) => {
        document.querySelector(`${guide} button[aria-label="Close"]`).click();
        await new Promise(resolve => requestAnimationFrame(resolve));
        return { ...window.__cover(guide, board), leaving: Boolean(document.querySelector('[data-guide-card]')) };
      }, GUIDE, BOARD);
      const ruleOut = () => evaluate(guide => { [...document.querySelectorAll(`${guide} button`)].find(button => button.textContent === 'Rule out').click(); }, GUIDE);
      const isFree = seen => seen.inert.length === 0;
      /** In a live region that nothing inert holds: is `words` said? */
      const isSaid = words => evaluate(words => [...document.querySelectorAll('[aria-live]')].some(el => el.textContent.includes(words) && !el.closest('[inert]')), words);
      const isAxeClean = async at => {
        await inBothThemes(tab, async theme => {
          const axe = await runAxe(tab, AXE_TAGS);
          check(`${covers}: ${at}, ${theme}: axe finds no WCAG 2.2 AA violations on the page`, axe.passes > 0 && axe.violations.length === 0, JSON.stringify(axe.violations));
        });
        await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      };

      // Over the whole screen, opened by keyboard.
      await evaluate(id => { window.__pill(id).focus(); }, third);
      const live = await evaluate(() => ['[data-spoken] > [aria-live]', 'main [aria-live]'].map(lines => document.querySelectorAll(lines).length));
      check(`${covers}: the four lines read aloud stand beside the page, none in it`, same(live, [4, 0]), JSON.stringify(live));
      await openByKeys(third);
      const whole = await cover();
      check(`${covers}: over the whole screen the page is inert, and the focus is on the animal's name`, same(whole, { inert: PAGE, modal: 'true', focus: 'name' }), JSON.stringify(whole));
      const around = [...await tabs(40), ...await tabs(10, true)];
      check(`${covers}: ... and Tab reaches nothing under it`, around.includes('card') && !around.some(at => /^(row|grid|board|status row)/.test(at)), around.join());
      await isAxeClean('over the whole screen');
      await tap(`${GUIDE} [data-answer-tag] [data-pencil-guide="yes"]`);
      check(`${covers}: a pencil mark made on it is said aloud`, await isSaid('Pencilled your guess') && same((await cover()).inert, PAGE));
      await tap(`${GUIDE} [data-guide-number="1"]`);
      await tap(`${GUIDE} button[aria-label="Next animal"]`);
      const left3 = await closeAndLook();
      check(`${covers}: closed after two other animals, the page is free and the focus back on the row it was opened from, before the card has left`, isFree(left3) && left3.leaving && left3.focus === `row ${third}`, JSON.stringify(left3));
      await cardGone();
      const [top] = await evaluate(() => window.__rows());
      await openByKeys(top);
      await ruleOut();
      const said = await isSaid(`You ruled out the ${animalOf(top).name}`);
      await cardGone();
      await sleep(800); // its row moves down
      const [ruledOut, rows] = [await cover(), await evaluate(() => window.__rows())];
      check(`${covers}: "You ruled out" is said aloud, and the focus stays on its row as that moves to the end`, said && rows.at(-1) === top && same(ruledOut, { inert: [], modal: null, focus: `row ${top}` }), JSON.stringify({ said, ruledOut, rows, top }));
      await evaluate(id => window.__keyMark(id, false), top);

      // Under the grid: only the board and the status row above it.
      await openByKeys(second);
      await tap(`${GUIDE} [data-guide-stop]`);
      await closeCard();
      await openByKeys(second);
      const lower = await cover();
      check(`${covers}: under the grid the board and the status row are inert, and the focus stays on the row`, same(lower, { inert: UNDER, modal: 'false', focus: `row ${second}` }), JSON.stringify(lower));
      const round2 = await tabs(60);
      check(`${covers}: ... and Tab goes round the grid and the card, never the board`, round2.includes('card') && round2.some(at => at.startsWith('row')) && !round2.some(at => UNDER.includes(at)), round2.join());
      const was = await gems();
      await evaluate(board => { document.querySelector(board).focus(); }, BOARD);
      for (const shift of [false, true]) await press('ArrowDown', { shift });
      await sleep(600);
      check(`${covers}: ... and the board takes no keys`, (await cover()).focus !== 'board' && await gems() === was, JSON.stringify(await cover()));
      await isAxeClean('under the grid');
      await closeCard();
      await evaluate(board => { document.querySelector(board).focus(); }, BOARD);
      await show(second);
      const fromBoard = await cover(), backOnBoard = await closeAndLook();
      check(`${covers}: a card that covers the board while it has the focus takes it to the name, and gives it back`, fromBoard.focus === 'name' && isFree(backOnBoard) && backOnBoard.focus === 'board', JSON.stringify({ fromBoard, backOnBoard }));
      await cardGone();
      await show(second);
      await ruleOut();
      await cardGone();
      await sleep(800); // its row moves down
      const stillOnBoard = await cover();
      check(`${covers}: ... also when it rules the animal out, whose row then moves`, isFree(stillOnBoard) && stillOnBoard.focus === 'board', JSON.stringify(stillOnBoard));
      await evaluate(id => window.__keyMark(id, false), second);

      // Beside the grid it covers nothing, also turned there from the whole screen.
      await openByKeys(second);
      await tap(`${GUIDE} [data-guide-stop]`);
      const beforeTurn = await cover();
      await setSize(SIDEWAYS);
      await place();
      const afterTurn = await cover();
      // The card has always hidden the names at this size; the last column is in view.
      const lastCell = `tr[data-suspect="${first}"] td:last-child`;
      await tap(`${lastCell} button`);
      const gridLive = await evaluate(cell => document.querySelector(cell).dataset.pencil === 'yes', lastCell);
      await setSize(PHONE);
      await place();
      const turnedBack = await cover();
      check(`${covers}: turned to stand beside the grid it frees the page, whose grid takes a pencil, and turned back it covers the page again`, same(beforeTurn.inert, PAGE) && isFree(afterTurn) && afterTurn.modal === 'false' && gridLive && same(turnedBack, { inert: PAGE, modal: 'true', focus: 'name' }), JSON.stringify({ beforeTurn, afterTurn, gridLive, turnedBack }));
      await closeCard();
      await setSize([1024, 768, false]);
      await openByKeys(second);
      const besideGrid = await cover();
      check(`${covers}: at 1024x768 nothing is inert and the focus stays on the row`, same(besideGrid, { inert: [], modal: 'false', focus: `row ${second}` }), JSON.stringify(besideGrid));
      await isAxeClean('beside the grid');
      await closeCard();

      // Named from the whole screen.
      await setSize(PHONE);
      await openByKeys(mysteryId);
      const beforeName = await cover();
      await click(`${GUIDE} [data-name-it]`);
      await waitFor(guide => Boolean(document.querySelector(`${guide} [data-name-confirm]`)), 'the ask', 3000, GUIDE);
      await click(`${GUIDE} [data-name-confirm] .btn-primary`);
      await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 15_000, CARD);
      await sleep(400);
      const named = await cover();
      check(`${covers}: named from the whole screen, the page is free and the focus on the round-end card's name`, same(beforeName.inert, PAGE) && same(named, { inert: [], modal: null, focus: 'end-title' }), JSON.stringify({ beforeName, named }));
    }

    // ---- It goes when the round stops ----

    /** In the page: each change of the round's status and the card, and any answer it shows that wasn't scouted, until `window.__stopWatch()`. */
    const watchCard = () => evaluate(guide => {
      const frames = [], early = new Set();
      let stoppedAt = null, goneAt = null, on = true;
      const tick = () => {
        if (!on) return;
        const { status, suspects, orders } = window.__cc.clue(), root = document.querySelector(guide);
        const index = root ? Number(root.querySelector('[data-guide-number][aria-current]').dataset.guideNumber) - 1 : -1;
        for (const row of root?.querySelectorAll('[data-answer-tag]:has(b)') ?? []) if (!orders.find(order => order.tag === row.dataset.answerTag).seen[index]) early.add(`${suspects[index]} ${row.dataset.answerTag}`);
        if (status !== 'playing') stoppedAt ??= performance.now();
        if (stoppedAt !== null && !root) goneAt ??= performance.now();
        const now = `${status}${root ? ', card' : ''}`;
        if (frames.at(-1) !== now) frames.push(now);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      window.__stopWatch = () => { on = false; return { frames, early: [...early], goneAfter: goneAt === null ? null : Math.round(goneAt - stoppedAt) }; };
    }, GUIDE);
    /** The board's own keys: from the middle, where its cursor starts, to the swap's gem, then the swap. The card covers part of the board. */
    const swapByKeys = async ({ from: [x, y], to }) => {
      await evaluate(() => { document.querySelector('section[aria-label="Game board"]').focus(); });
      for (let row = 3; row !== y; row += Math.sign(y - 3)) { await press(y > 3 ? 'ArrowDown' : 'ArrowUp'); await sleep(60); }
      if (x !== 3 || to[0] !== 3 || to[1] !== y + 1) throw new Error('the planned swap has moved: swapByKeys goes straight down from the middle column');
      await press('ArrowDown', { shift: true });
    };
    const ENDS = [
      { name: 'opened on a phone while the last move plays', size: PHONE, status: 'out-of-moves', opened: false },
      { name: 'open beside the board when the moves run out', size: WIDE, status: 'out-of-moves', opened: true },
      { name: 'open beside the board when the mystery animal escapes', size: WIDE, status: 'lost', opened: true },
    ];
    for (const { name, size, status, opened } of ENDS) {
      const label = `card: ${name}`;
      const escapes = status === 'lost';
      await setSize(size);
      const { board, swaps: [swap] } = plannedBoard({ animals: suspects, moves: [{ gems: ['black'], ...(escapes ? { beside: mysteryId } : { again: true }) }] });
      await region.resumeWith(save => {
        const { round } = save.session;
        save.board = board;
        Object.assign(round, escapes ? { marked: [mysteryId], fewestIn: 4 } : { movesLeft: 1, movesUsed: round.rules.moves - 1 });
      }, EXPLORE_KEY, fresh);
      if (opened) await show(plainOne);
      await watchCard();
      if (opened) await swapByKeys(swap);
      else {
        // By key: a hold would outlast the move.
        const last = await region.playAnd(swap, id => { window.__pill(id).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true })); }, plainOne);
        check(`${label}: the last move counted`, last.counted, JSON.stringify(last));
      }
      await waitFor(status => window.__cc.clue().status === status, `the round to be ${status}`, 20_000, status);
      await sleep(1000);
      if (escapes) await waitFor(card => Boolean(document.querySelector(card)), 'the round-end card', 10_000, CARD);
      const seen = await evaluate(() => window.__stopWatch());
      check(`${label}: it was open while the round played, and closes as the round stops`, seen.frames.includes('playing, card') && seen.frames.at(-1) === status && seen.goneAfter !== null && seen.goneAfter < 800, JSON.stringify(seen));
      check(`${label}: it never showed an answer that wasn't scouted`, seen.early.length === 0, JSON.stringify(seen.early));
      if (!escapes) check(`${label}: the ask for a name is what shows`, await evaluate(() => Boolean(document.querySelector('[role=dialog][aria-label="Out of moves"]'))));
      await screenshot(`45-card-gone-${status}-${size[0]}.png`, tab);
      if (!escapes) continue;
      await watchCard();
      await click(`${CARD} .btn-primary`);
      await waitFor(() => window.__cc.clue().roundNo === 2 && window.__cc.clue().status === 'playing', 'the next round', 10_000);
      await sleep(800);
      const next = await evaluate(() => window.__stopWatch());
      check(`${label}: the next round starts without it`, next.frames.at(-1) === 'playing' && !next.frames.includes('playing, card'), JSON.stringify(next));
    }
    check('card: the checks ran to the end', true);
  } catch (error) {
    check('card: the checks ran to the end', false, error.message);
  } finally {
    report.card.seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`card part: ${report.card.seconds} s`);
    await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
}
