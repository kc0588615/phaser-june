// The animal groups on the globe's screen: two real tabs over one list, the tab kept on the device, a group's row and card,
// each group played from there by keyboard, the card's own rounds, Turtles, which leads to its chapter, and what the globe
// itself shows and does on that tab. Part of `groups`.
import { AXE_TAGS, inBothThemes, runAxe } from '../axe.mjs';
import { CHAPTER, badgeKey } from './chapterKeys.mjs';
import { plantRounds } from './finishedRounds.mjs';
import { keysOf } from './keys.mjs';

/** Written out, not imported: a renamed key would forget the player's tab, so it must fail here. */
const TAB_KEY = 'critter-connect:globe-tab:v1';
const CONTINENTS = 'Continents', GROUPS = 'Animal groups';
/** The globe's own numbers (`globeSpin.ts`): closer than this it doesn't turn, and after this long without input it starts to. */
const SPIN_MAX_ZOOM = 5, SPIN_IDLE_MS = 3000;
const PHONE = [390, 844], NARROW = [320, 568], DESKTOP = [1280, 800];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** In the page: the tabs, the list under them and where the focus is. Null until the list is there. */
const readList = () => {
  const list = document.querySelector('[role=tablist]'), panel = document.querySelector('[role=tabpanel]'), tabs = [...document.querySelectorAll('[role=tab]')];
  const rows = [...document.querySelectorAll('main li button')];
  if (!rows.length) return null;
  return {
    name: list?.getAttribute('aria-label') ?? null,
    on: tabs.filter(tab => tab.getAttribute('aria-selected') === 'true').map(tab => tab.textContent),
    stops: tabs.filter(tab => tab.tabIndex === 0).map(tab => tab.textContent),
    controls: tabs.every(tab => panel && tab.getAttribute('aria-controls') === panel.id),
    panel: document.getElementById(panel?.getAttribute('aria-labelledby'))?.textContent ?? null,
    focus: document.activeElement === document.body ? null : document.activeElement.textContent,
    rows: rows.map(row => ({ name: row.querySelector('span').textContent, emoji: row.querySelector('[data-emoji]').textContent, found: row.textContent.match(/(\d+) found/)?.[1] ?? null, animals: row.textContent.match(/(\d+) animals/)?.[1] ?? null })),
  };
};

/** In the page: an open card. Null while there is none. */
const readCard = () => {
  const card = document.querySelector('[data-choice]');
  if (!card) return null;
  const title = card.querySelector('h2'), text = el => el?.textContent.replace(/\s+/g, ' ').trim() ?? null;
  return {
    title: text(title), hasFocus: document.activeElement === title, kind: text(title.nextElementSibling), badge: text(card.querySelector('[data-badge]')),
    list: card.querySelector('section').getAttribute('aria-label'), says: text(card.querySelector('section p')), rounds: text(card.querySelector('[data-rounds-here]')),
    named: [...card.querySelectorAll('li:not([aria-label])')].map(li => li.lastChild.textContent), unnamed: card.querySelectorAll('li[aria-label]').length,
    back: card.querySelector('button').getAttribute('aria-label'), tabs: document.querySelectorAll('[role=tab]').length,
  };
};

/** In the page: what stands past the side of the screen, or is cut off there. The globe's icons are its own affair: they go round its edge. */
const readSideways = () => [document.documentElement, ...document.querySelectorAll('main, main *')]
  .filter(el => !el.closest('[aria-label="Globe"]') && el.checkVisibility())
  .filter(el => { const { left, right } = el.getBoundingClientRect(); return left < -0.5 || right > innerWidth + 0.5 || (el.matches('html, main, [role=tabpanel], [data-choice]') && el.scrollWidth > el.clientWidth); })
  .map(el => `${el.tagName} ${el.textContent.trim().slice(0, 30)}`);

/** In the page: what the globe shows and how big it is. `size`: its zoom as it would be over the equator, where the same number is the same disc; nearer a pole that disc has a lower zoom. */
const readGlobe = async () => {
  const map = window.__globe, { lng, lat } = map.getCenter();
  const count = async source => (await map.getSource(source).getData()).features?.length ?? 1;
  return {
    dots: await count('places'), outlines: await count('selected'), lng, size: map.getZoom() - Math.log2(Math.cos(lat * Math.PI / 180)),
    label: map.getContainer().getAttribute('aria-label'), icons: [...document.querySelectorAll('.maplibregl-marker')].map(icon => `${icon.textContent} ${icon.style.borderColor}`),
  };
};

const DAY = '2026-01-02T12:00:00.000Z';
/** What the device holds of a player who has found these. */
const journalOf = animals => JSON.stringify(Object.fromEntries(animals.map(({ scientificName, commonName }) => [scientificName, { scientificName, commonName, timesSolved: 1, bestMoves: 9, firstSolvedAt: DAY, lastSolvedAt: DAY }])));

/** The ways about the globe's screen, by tap. */
function globeScreen({ page, evaluate, waitFor }, base) {
  const listUp = () => waitFor(readList, 'the globe\'s list', 60_000);
  /** Loads the globe with `stored` on the device (a text as it is; null: none). */
  const openGlobe = async (stored = {}) => {
    await evaluate(stored => { for (const [key, text] of Object.entries(stored)) { if (text === null) localStorage.removeItem(key); else localStorage.setItem(key, text); } window.__ccOldPage = true; }, stored);
    await page('Page.navigate', { url: `${base}/` });
    await waitFor(() => !window.__ccOldPage && document.readyState === 'complete', 'the globe\'s page', 60_000);
    return listUp();
  };
  const tapTab = async name => {
    await evaluate(name => [...document.querySelectorAll('[role=tab]')].find(tab => tab.textContent === name).click(), name);
    return listUp();
  };
  const tapRow = async name => {
    await evaluate(name => [...document.querySelectorAll('main li button')].find(row => row.querySelector('span').textContent === name).click(), name);
    return waitFor(readCard, `the card of ${name}`, 5000);
  };
  const tapBack = async () => {
    await evaluate(() => document.querySelector('[data-choice] button').click());
    return listUp();
  };

  return { listUp, openGlobe, tapTab, tapRow, tapBack };
}

/** `membersOf` and `lap` as groups.mjs has them; `journalKey`: where the device keeps the journal. */
export async function checkGroupsOnGlobe({ tab, base, pool, membersOf, journalKey, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab, { press, tabTo } = keysOf(tab);
  const { listUp, openGlobe, tapTab, tapRow, tapBack } = globeScreen(tab, base);
  // The globe stands still here: drawing it in software without a pause doubles the time of all this. It turns in `checkGlobeOnGroups`.
  const reduceMotion = on => page('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
  await reduceMotion(true);
  const setSize = async ([width, height]) => {
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width < 768 ? 2 : 1, mobile: width < 768 });
    await waitFor(width => innerWidth === width, `${width} px`, 5000, width);
  };
  /** The view as it stands, at every size and in both themes: it fits, and axe finds nothing. Ends at the phone's size, in light. */
  const checkLooks = async name => {
    const faults = [];
    for (const size of [NARROW, DESKTOP, PHONE]) {
      await setSize(size);
      const sideways = await evaluate(readSideways);
      if (sideways.length) faults.push({ width: size[0], sideways });
      await inBothThemes(tab, async theme => {
        const { passes, violations } = await runAxe(tab, AXE_TAGS);
        if (!passes || violations.length) faults.push({ width: size[0], theme, passes, violations });
        await screenshot(`63-groups-${name}-${size[0]}-${theme}.png`, tab);
      });
    }
    await evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    check(`groups: looks, ${name}: at 320, 390 and 1280 px nothing is wider than the screen, and axe finds no WCAG 2.2 AA violations in light or dark`, faults.length === 0, JSON.stringify(faults));
  };

  // ---- The tabs ----

  const turtleIds = new Set(pool.species.filter(({ taxonOrder }) => taxonOrder?.toLowerCase() === 'testudines').map(({ id }) => id));
  const idsOf = { Mammals: membersOf('mammals'), Birds: membersOf('birds'), Amphibians: membersOf('amphibians'), Turtles: turtleIds };
  /** Two birds and a mammal found; no amphibian and no turtle. */
  const finds = [...[...idsOf.Birds].slice(0, 2), [...idsOf.Mammals][0]].map(id => pool.species.find(species => species.id === id));
  const kept = () => evaluate(key => localStorage.getItem(key), TAB_KEY);
  /** The list as it must be with this tab on. */
  const isOn = (list, tabName, focus) => same([list.on, list.stops, list.panel, list.focus, list.controls], [[tabName], [tabName], tabName, focus, true]) && list.rows.some(({ name }) => name === 'Mammals') === (tabName === GROUPS);

  await plantRounds(tab, {});
  const first = await openGlobe({ [TAB_KEY]: null, [journalKey]: journalOf(finds) });
  check('groups: the globe opens on Continents, in a list of named tabs, and takes no focus', isOn(first, CONTINENTS, null) && first.name === 'Pick a continent or an animal group' && await kept() === null, JSON.stringify(first));
  await checkLooks('continents');
  const toTab = await tabTo('[role=tab]'), turns = [];
  const wanted = [[null, CONTINENTS], ['ArrowRight', GROUPS], ['ArrowRight', CONTINENTS], ['ArrowLeft', GROUPS], ['ArrowLeft', CONTINENTS], ['End', GROUPS], ['Home', CONTINENTS], ['End', GROUPS]];
  for (const [key, name] of wanted) {
    if (key) await press(key);
    const list = await listUp();
    if (!isOn(list, name, name)) turns.push({ key, name, list });
  }
  check('groups: by keyboard, the arrows go round the tabs, Home and End go to the ends, and the list follows', toTab && turns.length === 0, JSON.stringify({ toTab, turns }));
  await press('Tab');
  const intoList = (await listUp()).focus;
  await press('Tab', { shift: true });
  const outOfList = (await listUp()).focus;
  check('groups: the tabs are one stop: Tab goes on to the first row, and back to the tab that is on', intoList?.startsWith('Mammals') && outOfList === GROUPS, JSON.stringify({ intoList, outOfList }));
  check('groups: the device keeps the tab', await kept() === '"groups"', await kept());
  const again = await openGlobe();
  check('groups: after a reload it is on, and takes no focus', isOn(again, GROUPS, null), JSON.stringify(again));
  for (const junk of ['groups', '"dragons"', '{broken']) {
    const list = await openGlobe({ [TAB_KEY]: junk });
    check(`groups: with ${junk} stored, the globe opens on Continents`, isOn(list, CONTINENTS, null), JSON.stringify(list));
  }
  // Storage that refuses: the tab chosen last must win over the older one it holds, until the page is left for good.
  await openGlobe({ [TAB_KEY]: '"groups"' });
  await evaluate(tabKey => {
    const set = Storage.prototype.setItem;
    window.__allowTab = () => { Storage.prototype.setItem = set; };
    Storage.prototype.setItem = function setItem(key, text) {
      if (key === tabKey) throw new DOMException('full', 'QuotaExceededError');
      set.call(this, key, text);
    };
  }, TAB_KEY);
  await tapTab(CONTINENTS);
  await evaluate(() => document.querySelector('header a').click());
  await waitFor(() => location.pathname === '/explore/' && window.__cc?.state().ready, 'a game', 60_000);
  await evaluate(() => { history.back(); });
  await waitFor(() => location.pathname === '/', 'the globe', 30_000);
  const refused = await listUp();
  await evaluate(() => window.__allowTab());
  check('groups: when storage refuses, the tab chosen last still holds for the visit', await kept() === '"groups"' && same(refused.on, [CONTINENTS]), JSON.stringify({ kept: await kept(), refused }));
  lap('tabs');

  // ---- The rows ----

  const groups = await openGlobe({ [TAB_KEY]: '"groups"' });
  const { animals: onGlobe } = await (await fetch(`${base}/api/places/`)).json();
  const named = { Mammals: ({ className }) => className === 'MAMMALIA', Birds: ({ className }) => className === 'AVES', Amphibians: ({ className }) => className === 'AMPHIBIA', Turtles: ({ taxonOrder }) => taxonOrder?.toUpperCase() === 'TESTUDINES' };
  const sorted = ids => [...ids].sort((a, b) => a - b);
  const differ = Object.entries(named).filter(([name, isIn]) => !same(sorted(onGlobe.filter(isIn).map(({ id }) => id)), sorted(idsOf[name])));
  check('groups: the globe and the game have the same animals in each group', differ.length === 0 && Object.values(idsOf).every(ids => ids.size > 0), differ.map(([name]) => name).join());
  const foundIn = name => finds.filter(({ id }) => idsOf[name].has(id)).length;
  const rows = Object.entries(idsOf).sort(([, a], [, b]) => b.size - a.size).map(([name, ids]) => ({ name, emoji: true, found: foundIn(name) ? String(foundIn(name)) : null, animals: String(ids.size) }));
  check('groups: four rows, the largest first, each with an emoji, its number of animals and how many are found', same(groups.rows.map(row => ({ ...row, emoji: row.emoji.length > 0 })), rows), JSON.stringify(groups.rows));
  await checkLooks('list');
  lap('rows');

  // ---- From the globe by keyboard ----

  /** Tabs to a row; false when it isn't reached. */
  const toRow = async name => {
    for (let n = 0; n < 15; n++) {
      if (await evaluate(name => document.activeElement.matches('main li button') && document.activeElement.querySelector('span').textContent === name, name)) return true;
      await press('Tab');
    }
    return false;
  };
  for (const [group, name] of [['mammals', 'Mammals'], ['birds', 'Birds'], ['amphibians', 'Amphibians']]) {
    const label = `groups: ${name} from the globe by keyboard`, found = foundIn(name), members = idsOf[name];
    if (group !== 'mammals') await openGlobe();
    const reached = await toRow(name);
    await press('Enter');
    const card = await waitFor(readCard, `the card of ${name}`, 5000);
    const isCard = same(card, {
      title: name, hasFocus: true, kind: 'Animal group', badge: null, list: 'Animals in this group', says: `${members.size} animals in this group. ${found ? `You've found ${found}.` : 'Find them all!'}`, rounds: null,
      named: card.named, unnamed: members.size - found, back: 'Back to all groups', tabs: 0,
    }) && same([...card.named].sort(), finds.filter(({ id }) => members.has(id)).map(({ commonName }) => commonName).sort());
    check(`${label}: its row opens its card, with the focus on the title, who is found and no tabs`, reached && isCard, JSON.stringify({ reached, card }));
    if (group === 'birds') await checkLooks('card');
    const onBack = await tabTo('button[aria-label="Back to all groups"]', { shift: true, most: 1 });
    await press('Enter');
    const back = await listUp();
    check(`${label}: Back returns to the groups, with the focus on its row`, onBack && back.focus?.startsWith(name) && same(back.on, [GROUPS]), JSON.stringify({ onBack, back }));
    await press('Enter');
    await waitFor(readCard, `the card of ${name}`, 5000);
    await press('Tab');
    const onPlay = await evaluate(() => document.activeElement.textContent.trim());
    await press('Enter');
    const game = await waitFor(() => location.pathname === '/explore/' && window.__cc?.state().ready && { path: location.pathname + location.search, title: document.title, suspects: window.__cc.clue().suspects }, 'the board', 60_000);
    check(`${label}: Play opens its round`, onPlay === 'Play' && game.path === `/explore/?group=${group}` && game.title === `${name} · Critter Connect` && game.suspects.length === 5 && game.suspects.every(id => members.has(id)), JSON.stringify({ onPlay, game }));
  }
  await openGlobe({ [TAB_KEY]: '"continents"' });
  await toRow('Africa');
  await press('Enter');
  const africa = await waitFor(readCard, 'the card of Africa', 5000);
  await tabTo('button[aria-label="Back to all places"]', { shift: true, most: 1 });
  await press('Enter');
  const places = await listUp();
  check('groups: a continent\'s card takes the focus on its title too, and gives it back to the row', africa.hasFocus && africa.title === 'Africa' && places.focus?.startsWith('Africa') && same(places.on, [CONTINENTS]), JSON.stringify({ africa, places }));
  lap('by keyboard');

  // ---- What a card counts ----

  const round = (group, isFound, moves, more) => ({ at: DAY, place: null, chapter: null, group, found: isFound, moves, ...more });
  const birds = { pickedGroup: 'birds' }, chapter = { chapter: CHAPTER };
  await plantRounds(tab, Object.fromEntries([
    ...[9, 12, 16].map(moves => round('aves', true, moves, birds)), round('aves', false, 30, birds), round('aves', true, 1), round('aves', true, 2, { place: 'africa' }),
    round('mammalia', true, 1, { pickedGroup: 'mammals' }), round('mammalia', true, 8), round('amphibia', true, 8),
    round('reptilia', true, 20, chapter), round('reptilia', false, 30, chapter), round('reptilia', true, 3),
  ].map((one, i) => [`${6000 + i}:1`, one])));
  await openGlobe({ [TAB_KEY]: '"groups"' });
  const lines = [];
  for (const name of Object.keys(idsOf)) {
    lines.push([name, (await tapRow(name)).rounds]);
    await tapBack();
  }
  check('groups: a card counts the rounds dealt from its group alone, and Turtles\' its chapter\'s', same(lines, [
    ['Mammals', '1 of 1 round found, 1 move per find.'], ['Birds', '3 of 4 rounds found, 12.3 moves per find.'], ['Amphibians', null], ['Turtles', '1 of 2 rounds found, 20 moves per find.'],
  ]), JSON.stringify(lines));
  lap('cards');

  // ---- Turtles ----

  const none = await tapRow('Turtles');
  check('groups: Turtles\' card, with none found and no badge', same([none.says, none.badge, none.kind, none.unnamed], [`${turtleIds.size} animals in this group. None found yet.`, null, 'Animal group', turtleIds.size]), JSON.stringify(none));
  const turtle = pool.species.find(({ id }) => turtleIds.has(id));
  await openGlobe({ [journalKey]: journalOf([turtle]) });
  const badges = [];
  for (const level of ['bronze', 'silver', 'gold']) {
    await evaluate(key => localStorage.setItem(key, 'true'), badgeKey(level));
    const card = await tapRow('Turtles');
    badges.push([card.badge, card.says]);
    if (level !== 'gold') await tapBack();
  }
  const says = `${turtleIds.size} animals in this group. You've found 1, in any game.`;
  check('groups: Turtles\' card shows the best badge, and says that finds from any game count', same(badges, [['Bronze badge', says], ['Silver badge', says], ['Gold badge', says]]), JSON.stringify(badges));
  await checkLooks('turtles');
  await evaluate(() => [...document.querySelectorAll('[data-choice] button')].find(button => button.checkVisibility() && button.textContent.trim().startsWith('Play')).click());
  const home = await waitFor(() => document.querySelector('[data-screen="home"]') && { path: location.pathname + location.search, badge: document.querySelector('[data-badge]')?.dataset.badge ?? null }, 'the chapter\'s home', 30_000).catch(() => null);
  check('groups: Turtles\' Play opens the chapter\'s home, with the same badge', same(home, { path: `/review/?chapter=${CHAPTER}`, badge: 'gold' }), JSON.stringify(home));
  await reduceMotion(false);
  lap('Turtles');
}

/** What the globe itself shows on the groups tab, and where its camera goes. The same arguments, and the run's `browser`. On a phone's screen. */
export async function checkGlobeOnGroups({ browser, tab, base, pool, membersOf, journalKey, lap, check, screenshot }) {
  const { page, evaluate, waitFor } = tab, { openGlobe, tapTab, tapRow, tapBack } = globeScreen(tab, base), birds = membersOf('birds');
  const outlines = [];
  browser.on(({ sessionId, method, params }) => { if (sessionId === tab.sessionId && method === 'Network.requestWillBeSent' && params.request.url.includes('/api/places/outline')) outlines.push(params.request.url); });
  const [{ places: allPlaces }, { features }] = await Promise.all(['/api/places/', '/api/clue-game/ranges/'].map(async route => (await fetch(`${base}${route}`)).json()));
  /** The smallest continent: the globe goes closest to it. */
  const area = ({ bbox: [west, south, east, north] }) => (east - west) * (north - south);
  const [near] = allPlaces.filter(({ kind }) => kind === 'continent').sort((a, b) => area(a) - area(b));
  /** The icons carry no name, but stand in the page in the order of the ranges. */
  const drawn = features.map(({ properties }) => properties.speciesId).filter(id => pool.species.some(species => species.id === id));
  const iconsUp = count => waitFor(count => document.querySelectorAll('.maplibregl-marker').length === count, `${count} icons`, 30_000, count).catch(() => false);
  const sizeIs = async size => waitFor(size => Math.abs(window.__globe.getZoom() - Math.log2(Math.cos(window.__globe.getCenter().lat * Math.PI / 180)) - size) < 0.01, 'the whole globe', 8000, size).then(() => true, () => false);
  /** Whether it turns by more than a degree from here, at the size it has. */
  const turnsOn = async () => {
    const { lng, size } = await evaluate(readGlobe);
    const isTurning = await waitFor(lng => Math.abs(((window.__globe.getCenter().lng - lng + 540) % 360) - 180) > 1, 'the globe to turn', 15_000, lng).then(() => true, () => false);
    return isTurning && await sizeIs(size);
  };
  const flyTo = async () => {
    await tapRow(near.name);
    return waitFor(start => !window.__globe.isMoving() && window.__globe.getZoom() > start, `the flight to ${near.name}`, 15_000, atStart.size);
  };
  /** Turns the mouse wheel over the middle of the globe until it is closer than `zoom`, and lets it come to rest. */
  const wheelPast = async zoom => {
    const middle = await evaluate(() => { const { left, top, width, height } = window.__globe.getCanvas().getBoundingClientRect(); return { x: left + width / 2, y: top + height / 2 }; });
    for (let turns = 0; turns < 60 && await evaluate(zoom => window.__globe.getZoom() <= zoom + 0.2, zoom); turns++) {
      await page('Input.dispatchMouseEvent', { type: 'mouseWheel', ...middle, deltaX: 0, deltaY: -240 });
    }
    return waitFor(zoom => !window.__globe.isMoving() && window.__globe.getZoom() > zoom, `a zoom past ${zoom}`, 10_000, zoom);
  };

  await openGlobe({ [TAB_KEY]: null, [journalKey]: journalOf(pool.species) });
  await waitFor(() => Boolean(window.__globe?.isStyleLoaded()), 'the globe', 60_000);
  await iconsUp(drawn.length);
  const atStart = await evaluate(readGlobe);
  await flyTo();
  const close = await evaluate(readGlobe);
  check('groups: the globe, on Continents: a dot each, every find\'s icon, and a pick flies closer and is outlined', atStart.dots > 1 && atStart.icons.length === drawn.length && atStart.outlines === 0 && close.size > atStart.size + 0.3 && outlines.length === 1, JSON.stringify({ atStart, close, outlines }));
  await tapBack();
  await tapTab(GROUPS);
  const isWhole = await sizeIs(atStart.size), onGroups = await evaluate(readGlobe);
  check('groups: the globe, after a continent: opening the groups brings the whole world back, as big as at the start', isWhole, JSON.stringify({ near: near.key, start: atStart.size, close: close.size, now: onGroups.size }));
  check('groups: the globe, no group picked: no dot, no outline, every find, and a label without either', same([onGroups.dots, onGroups.outlines, onGroups.icons], [0, 0, atStart.icons]) && onGroups.label === 'Globe. It shows where the animals you found live.' && onGroups.label !== atStart.label, JSON.stringify(onGroups));
  await tapRow('Birds');
  const birdIcons = atStart.icons.filter((_, i) => birds.has(drawn[i]));
  await iconsUp(birdIcons.length);
  const isTurning = await turnsOn(), withBirds = await evaluate(readGlobe);
  await screenshot('64-groups-globe-birds.png', tab);
  check('groups: the globe, Birds picked: only the birds\' icons, no outline asked for, and it goes on turning at its size', isTurning && same([withBirds.icons, withBirds.dots, withBirds.outlines], [birdIcons, 0, 0]) && birdIcons.length > 0 && outlines.length === 1, JSON.stringify({ isTurning, want: birdIcons.length, withBirds, outlines }));
  await tapBack();
  await iconsUp(drawn.length);
  const after = await evaluate(readGlobe);
  check('groups: the globe, back from Birds: every find again', same(after.icons, atStart.icons), `${after.icons.length} of ${atStart.icons.length}`);
  // In the middle of the flight to a continent: the groups must stop it, or it would end close to a place nobody has picked.
  await tapTab(CONTINENTS);
  await tapRow(near.name);
  await waitFor(() => window.__globe.isMoving(), 'the flight to start', 5000);
  await tapBack();
  await tapTab(GROUPS);
  await waitFor(() => !window.__globe.isMoving(), 'the globe to rest', 8000);
  check('groups: the globe, in the middle of a flight to a continent: opening the groups ends it at the whole world', await sizeIs(atStart.size), JSON.stringify({ start: atStart.size, now: (await evaluate(readGlobe)).size }));
  // Zoomed in by hand past where it turns, and left until its idle pause has run out with nothing to start: the groups must start it again.
  await tapTab(CONTINENTS);
  await wheelPast(SPIN_MAX_ZOOM);
  await new Promise(done => setTimeout(done, SPIN_IDLE_MS + 1000));
  const byHand = await evaluate(readGlobe);
  await tapTab(GROUPS);
  const isBack = await sizeIs(atStart.size), turnsAgain = await turnsOn();
  check('groups: the globe, zoomed in by hand and at rest: opening the groups brings the whole world back, and it turns again', isBack && turnsAgain, JSON.stringify({ isBack, turnsAgain, start: atStart.size, byHand: byHand.size, now: (await evaluate(readGlobe)).size }));
  lap('the globe');
}
