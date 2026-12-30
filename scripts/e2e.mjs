// End-to-end play test. Headless Chrome plays the dev build like a player: the
// globe's continent list, then rounds of the animal board (plans 044 and 045) for one
// continent at /explore, driven through the real board (window.__cc, dev only) and
// the real evidence grid and buttons. It checks the rules a player relies on after every
// move and writes a repeatable artifact:
//   e2e-artifacts/<run>/report.json   what was played, every check, errors
//   e2e-artifacts/<run>/*.png         what the player saw
//   (the newest 10 runs are kept)
// Same seed and place, same mysteries and boards. Resume uses its own fixed seed.
// Sources (plan 2026-11-07-fact-sources): every round-end card's and journal page's fact numbers resolve to a closed
// Sources list; an AmphibiaWeb-sourced animal (found by probing seeds) shows its full CC BY-NC citation.
//
//   npm run e2e:fresh  starts its own dev server (scripts/e2e-fresh.mjs)
//   npm run e2e        against a running `npm run dev`. env: E2E_BASE_URL, E2E_SEED (7), E2E_RESUME_SEED (7), E2E_ROUNDS (4), E2E_PLACE (a continent key, e.g. continent:africa), E2E_CPU_THROTTLE (slow Chrome down N times, like a CI runner), E2E_PARTS (a comma list of game, chapter, panel, journal, requests; all by default), CHROME_PATH
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { openPage, startBrowser } from './cdp.mjs';
import { checkChapters } from './e2e/chapter.mjs';
import { checkJournal } from './e2e/journal.mjs';
import { checkPanel } from './e2e/panel.mjs';
import { PARTS } from './e2e/parts.mjs';
import { checkRequests } from './e2e/requests.mjs';

const BASE = (process.env.E2E_BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '');
const SEED = Number(process.env.E2E_SEED ?? 7);
const RESUME_SEED = Number(process.env.E2E_RESUME_SEED ?? 7);
const ROUNDS = Number(process.env.E2E_ROUNDS ?? 4);
const MAX_MOVES = 45;
const CPU_THROTTLE = Number(process.env.E2E_CPU_THROTTLE ?? 1);

const runId = `${new Date().toISOString().replace(/[:.]/g, '-')}-seed${SEED}`;
const outDir = path.join(process.cwd(), 'e2e-artifacts', runId);
const report = { base: BASE, seed: SEED, parts: PARTS, cpuThrottle: CPU_THROTTLE, place: null, viewport: '390x844 mobile touch', startedAt: new Date().toISOString(), rounds: [], checks: [], notReached: [], consoleErrors: [], failedRequests: [], screenshots: [] };
// A kind of check: its name without numbers ("round 1 move 40: ..." -> "round N move N: ..."). One FAIL line per kind.
const kind = name => name.replace(/\d+/g, 'N');
const failKinds = new Set();
const check = (name, ok, detail = '') => {
  report.checks.push({ name, ok: Boolean(ok), ...(detail ? { detail } : {}) });
  if (!ok && !failKinds.has(kind(name))) { failKinds.add(kind(name)); console.log(`  FAIL ${name}${detail ? `: ${detail}` : ''}`); }
};
// Some checks need the deal to produce a case (a sheet long enough to page, a tie in the sort). The default run (CI's:
// seed 7, no place) is known to deal every one, so there a missing case is a failure. Another seed or place may not, which
// says nothing about the game: there it is listed as not reached, and only a case that happened is judged.
const DEFAULT_RUN = SEED === 7 && ROUNDS === 4 && !process.env.E2E_PLACE;
const checkWhen = (name, reached, ok, detail = '') => {
  if (reached || DEFAULT_RUN) { check(name, reached && ok, detail); return; }
  report.notReached.push(name);
  console.log(`  not reached on this deal: ${name}`);
};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const KEEP_RUNS = 10;
/** Which category asks each trait prefix, as the game says (PREFIX_CATEGORY): what the player should see on screen. */
const CATEGORY = { size: 'body', covering: 'body', diet: 'habits', activity: 'habits', social: 'habits', trees: 'habits', system: 'habitat', habitat: 'habitat', region: 'range', birth: 'life', young: 'life', lifespan: 'life' };
const CATEGORY_WORD = { body: 'Body', habits: 'Habits', habitat: 'Habitat', range: 'Range', life: 'Life cycle' };
const CATEGORY_ORDER = Object.keys(CATEGORY_WORD);
/** Plan 058: a list of sign groups beside the photo runs in the guide's category order, each led by one icon (its own). */
const signGroupProblems = (where, groups) => groups.flatMap((group, i) => {
  const problems = [];
  if (i > 0 && CATEGORY_ORDER.indexOf(group.cat) <= CATEGORY_ORDER.indexOf(groups[i - 1].cat)) problems.push(`${where}: ${group.cat} after ${groups[i - 1].cat}`);
  if (!CATEGORY_ORDER.includes(group.cat) || group.marks !== 1 || group.first !== group.cat || group.tags.length === 0) problems.push(`${where}: group ${group.cat} has ${group.marks} marks, first ${group.first}, ${group.tags.length} chips`);
  return problems;
});
/** Plan 058: a sheet's sign pages (from __allPages) as P1 wants them: each page's groups as signGroupProblems wants and
 * fitting the box, numbered 1..n, and joined (a run continuing the last page's group merged into it) equal to the list. */
const pagingProblems = sheet => {
  const problems = sheet.pages.flatMap(page => [...signGroupProblems(`page ${page.page}`, page.shown), ...(page.fits ? [] : [`page ${page.page} overflows`])]);
  const numbers = sheet.pages.map(page => page.page).join();
  if (numbers !== sheet.pages.map((_, i) => i + 1).join() || sheet.pages.some(page => page.pages !== sheet.pages.length)) problems.push(`pages ${numbers} of ${sheet.pages[0]?.pages}`);
  const joined = sheet.pages.flatMap(page => page.shown).reduce((runs, group) => {
    const last = runs.at(-1);
    if (last?.cat === group.cat) last.tags.push(...group.tags);
    else runs.push({ cat: group.cat, tags: [...group.tags] });
    return runs;
  }, []);
  const want = sheet.all.map(({ cat, tags }) => ({ cat, tags }));
  if (JSON.stringify(joined) !== JSON.stringify(want)) problems.push(`pages ${JSON.stringify(joined)} != list ${JSON.stringify(want)}`);
  return problems;
};
/** A paged sheet's breaks, judged from the measuring list's chip offsets (P2). T is the top of page k's first chip, F page
 * k+1's first chip. A split (same group both sides) must be forced: F didn't fit, and the group is page k's only run or
 * taller than a page. A new group whose first chip would have fitted is a move: the group must fit a page whole and must
 * not have fitted on page k. Otherwise page k was full. */
const pageBreaks = sheet => {
  const height = sheet.pages[0].height;
  const chips = new Map(sheet.all.flatMap(group => group.tags.map((tag, i) => [tag, { top: group.boxes[i].top, bottom: group.boxes[i].top + group.boxes[i].height }])));
  const extent = new Map(sheet.all.map(group => {
    const boxes = group.tags.map(tag => chips.get(tag));
    return [group.cat, { top: Math.min(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom)) }];
  }));
  const span = cat => extent.get(cat).bottom - extent.get(cat).top;
  return sheet.pages.slice(0, -1).map((page, k) => {
    const before = page.shown, after = sheet.pages[k + 1].shown;
    const T = chips.get(before[0].tags[0]).top, F = chips.get(after[0].tags[0]), last = before.at(-1), next = after[0];
    const kind = last.cat === next.cat ? 'split' : F.bottom - T <= height ? 'move' : 'full';
    const ok = kind === 'split' ? F.bottom - T > height && (before.length === 1 || span(next.cat) > height)
      : kind === 'move' ? span(next.cat) <= height && extent.get(next.cat).bottom - T > height : true;
    return { id: sheet.id, kind, ok, at: `${last.cat}: ${last.tags.join(' · ')} | ${next.cat}: ${next.tags.join(' · ')}` };
  });
};
/** The grid's sort, from `rows` facts (window.__gridFacts): out below; no contradiction above any; more matches higher; then the card's number. */
const sortFacts = (facts, view = fact => fact) => [...facts]
  .sort((a, b) => a.out - b.out || view(a).contradicted - view(b).contradicted || view(b).matches - view(a).matches || a.number - b.number)
  .map(fact => fact.id);
const sameList = (a, b) => a.join() === b.join();
/** Plan 2026-11-20 S5: the phone sizes the evidence headers must fit. */
const HEADER_VIEWPORTS = [[390, 844], [375, 548], [320, 720]];
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** `src/` code bundled as run-tests.mjs does (`@` -> src), as a `data:` address that Node and a page can import. `options`: esbuild's `entryPoints` or `stdin`. */
const bundleSrc = async options => {
  const { outputFiles } = await build({ ...options, bundle: true, write: false, format: 'esm', platform: 'node', target: 'node20', logLevel: 'silent', alias: { '@': path.join(ROOT, 'src') } });
  return `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`;
};
/** A `src/` module's exports, so checks read the app's own constants, never a copy; null when the file is missing or
 * doesn't build (a check reading it then fails). */
const importSrc = async file => {
  try {
    return await import(await bundleSrc({ entryPoints: [path.join(ROOT, 'src', file)] }));
  } catch {
    return null;
  }
};
/** In the page: the round's board can be played. */
const boardReady = () => window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5;
/** The time from page load until `shown` holds, a playable board by default: 3 fresh loads, recorded only; on an unthrottled
 * run, 3 more at 4x CPU (like a CI runner). `slot`: the board the tab keeps, cleared before each load. The mark on the old
 * window stops waitFor matching the previous page: Page.navigate resolves before the old document unloads. */
const loadTimes = async ({ page, evaluate, waitFor }, label, url, { slot = 'cc:explore:game', shown = boardReady } = {}) => {
  const loads = async cpuThrottle => {
    const ms = [];
    for (let i = 0; i < 3; i++) {
      await evaluate(slot => { sessionStorage.removeItem(slot); window.__ccOldPage = true; }, slot);
      const t0 = Date.now();
      await page('Page.navigate', { url });
      await waitFor(() => !window.__ccOldPage && document.readyState === 'complete', `${label}: the page`, 60_000);
      await waitFor(shown, `${label}: the screen`, 60_000);
      ms.push(Date.now() - t0);
    }
    const median = [...ms].sort((a, b) => a - b)[1];
    console.log(`${label} load: median ${median} ms (runs ${ms.join(', ')}; cpu x${cpuThrottle})`);
    return { ms, median, cpuThrottle };
  };
  const times = await loads(CPU_THROTTLE);
  if (CPU_THROTTLE === 1) {
    try {
      await page('Emulation.setCPUThrottlingRate', { rate: 4 });
      times.throttled = await loads(4);
    } finally {
      await page('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
  }
  return times;
};
/** In the page: the evidence headers whose label doesn't fit two lines of its column (clamped, overflowing, or wider than
 * its th). With `labels`, the first header's label text (the text node after its category mark) shows each in turn instead,
 * then goes back. */
const headerMisfits = labels => {
  const headers = [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')];
  if (headers.length === 0) throw new Error('no evidence headers');
  const labelOf = th => {
    const span = th.querySelector('span.line-clamp-2');
    const text = span?.querySelector(':scope > [data-category-mark]')?.nextSibling;
    if (text?.nodeType !== Node.TEXT_NODE) throw new Error(`${th.dataset.tag}'s header has no category mark followed by its label`);
    return { span, text };
  };
  const misfit = (th, { span, text }) => {
    const m = { tag: th.dataset.tag, text: text.nodeValue, scrollHeight: span.scrollHeight, clientHeight: span.clientHeight, scrollWidth: span.scrollWidth, clientWidth: span.clientWidth,
      spanWidth: span.getBoundingClientRect().width, thWidth: th.getBoundingClientRect().width };
    return m.scrollHeight <= m.clientHeight && m.scrollWidth <= m.clientWidth && m.spanWidth <= m.thWidth + 0.5 ? [] : [m];
  };
  if (!labels) return headers.flatMap(th => misfit(th, labelOf(th)));
  const label = labelOf(headers[0]);
  const original = label.text.nodeValue;
  try {
    return labels.flatMap(text => { label.text.nodeValue = text; return misfit(headers[0], label); });
  } finally {
    label.text.nodeValue = original;
  }
};
/** In the page (plan 2026-12-15-cc-android-install): the visible controls, text and pictures inside `root` that reach above
 * the top inset or past a side inset (0.5 px slack). Throws when `root` matches nothing or shows nothing measurable, so a
 * layer that didn't open fails instead of passing empty. */
const underInsets = (root, insets) => {
  const box = document.querySelector(root);
  if (!box) throw new Error(`no ${root}`);
  const shown = [...box.querySelectorAll('button, a, h1, h2, h3, p, img, canvas, td, th')].filter(el => {
    const r = el.getBoundingClientRect();
    return r.width >= 2 && r.height >= 2 && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  });
  if (shown.length === 0) throw new Error(`${root} shows nothing measurable`);
  return shown.flatMap(el => {
    const r = el.getBoundingClientRect();
    const out = r.top < insets.top - 0.5 || r.left < insets.left - 0.5 || r.right > innerWidth - insets.right + 0.5;
    return out ? [{ tag: el.tagName, text: (el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 24), rect: [r.left, r.top, r.right, r.bottom].map(Math.round) }] : [];
  });
};

/** Keeps the newest KEEP_RUNS runs in e2e-artifacts/ (run names sort by time). */
function pruneArtifacts() {
  const root = path.dirname(outDir);
  const runs = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  for (const run of runs.slice(0, -KEEP_RUNS)) rmSync(path.join(root, run), { recursive: true, force: true });
}

async function main() {
  try {
    const response = await fetch(`${BASE}/api/places/`);
    if (!response.ok) throw new Error(`status ${response.status}`);
  } catch (error) {
    throw new Error(`The dev server isn't answering at ${BASE} (${error.message}). Start it with \`npm run dev\`.`);
  }
  const [load] = os.loadavg();
  if (load > os.cpus().length) console.log(`WARN load ${load.toFixed(0)} on ${os.cpus().length} cores: expect timeouts. Look for stray Chrome (ps -eo pcpu,args --sort=-pcpu | head)`);
  // The app's own constants the ux checks read (plan 2026-12-11-cc-ux-polish); a missing one fails the checks that read it.
  const [questionMatch, regions, animalBoard, placeEmoji] = await Promise.all(['clueGame/questionMatch.ts', 'clueGame/regions.ts', 'clueGame/animalBoard.ts', 'components/globe/placeEmoji.ts'].map(importSrc));
  const COLUMN_LABEL = questionMatch?.COLUMN_LABEL ?? null;
  const FIXED_QUESTION_TAGS = questionMatch?.FIXED_QUESTION_TAGS ?? null;
  const REGIONS = regions?.REGIONS ?? null;
  const RULES = animalBoard?.ANIMAL_RULES ?? null;
  const PLACE_EMOJI = placeEmoji?.PLACE_EMOJI ?? null;
  // Without these the how-to covers every screen, or no hint is known: stop here, or the failures look like something else.
  const [roundHint, animalSheets] = await Promise.all(['components/animalBoard/roundHint.ts', 'components/animalBoard/AnimalSheets.tsx'].map(importSrc));
  const { HINT_TEXT, STAYS_OUT } = roundHint ?? {};
  const HOW_TO_KEY = animalSheets?.ANIMAL_HOW_TO_KEY;
  if (!HINT_TEXT || !STAYS_OUT || !HOW_TO_KEY) throw new Error('roundHint.ts or AnimalSheets.tsx does not build in Node, or lost HINT_TEXT, STAYS_OUT or ANIMAL_HOW_TO_KEY');
  mkdirSync(outDir, { recursive: true });
  const { browser, close } = await startBrowser();
  try {
    const { sessionId, page, evaluate, waitFor } = await openPage(browser);

    // Every request the page makes to the app, in order (the network check slices it per load).
    const requests = [];
    const clerkRequests = [];
    // Console errors and exceptions from every page the run opens (the two-tab check adds its second); network events from the first only (Clerk requests from every page).
    const watched = new Set([sessionId]);
    browser.on(message => {
      if (!watched.has(message.sessionId)) return;
      const { method, params } = message;
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
        report.consoleErrors.push(params.args.map(arg => arg.value ?? arg.description ?? '').join(' ').slice(0, 300));
      } else if (method === 'Runtime.exceptionThrown') {
        report.consoleErrors.push((params.exceptionDetails.exception?.description ?? params.exceptionDetails.text).slice(0, 300));
      }
      // Sign-in is gone: no page the run opens asks a Clerk host for anything.
      if (method === 'Network.requestWillBeSent' && URL.parse(params.request.url)?.hostname.includes('clerk')) clerkRequests.push(params.request.url);
      if (message.sessionId !== sessionId) return;
      if (method === 'Network.responseReceived' && params.response.url.startsWith(BASE) && params.response.status >= 400) {
        report.failedRequests.push(`${params.response.status} ${params.response.url}`);
      } else if (method === 'Network.loadingFailed' && !params.canceled) {
        report.failedRequests.push(`${params.errorText} (${params.type})`);
      } else if (method === 'Network.requestWillBeSent' && params.request.url.startsWith(BASE)) {
        requests.push(params.request.url);
      }
    });
    // Every page's setup: the first, and the second tab the two-tab check opens.
    const setUpPage = async page => {
      if (CPU_THROTTLE > 1) await page('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE });
      await page('Page.enable');
      await page('Runtime.enable');
      await page('Network.enable');
      await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await page('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      // A returning player: skip the how-to-play dialog.
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('${HOW_TO_KEY}', '1'); localStorage.setItem('critter-connect:slide-hint:v1', '1'); } catch {}` });
      // Plan 045: an animal's name in the grid takes a drag of its photo (rule out / back in) and a long press (its field guide).
      await page('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.__pill = id => document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + id + '"] button[data-pill]');
      window.__slidePill = async (id, distance, from = 10) => {
        const pill = window.__pill(id);
        const frame = () => new Promise(res => requestAnimationFrame(res));
        // The row reads the slide's direction from its own mark, so wait until it shows a mark just made.
        const showsOut = () => /, (ruled out|released)$/.test(pill.getAttribute('aria-label'));
        for (let i = 0; i < 100 && showsOut() !== window.__cc.clue().marked.includes(id); i++) await new Promise(res => setTimeout(res, 50));
        const r = pill.getBoundingClientRect();
        const y = r.top + r.height / 2;
        const at = (type, x) => pill.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' }));
        const handle = pill.querySelector('[data-handle]');
        const overPhoto = from <= handle.clientWidth;
        at('pointerdown', r.left + from);
        // Over the photo, passing 10 px starts the slide and ends the hold timer, so the rest spans painted frames.
        // From the name it stays a press, kept to one turn: a press this long on a slow machine would be a long press.
        for (let x = 10; x <= distance; x += 10) {
          at('pointermove', r.left + from + x);
          if (overPhoto && x >= 20) await frame();
        }
        if (overPhoto) await frame();
        const dragged = { moved: parseFloat(handle.style.transform.replace('translateX(', '')) || 0, track: Boolean(pill.parentElement.querySelector(':scope > span[aria-hidden]')) };
        at('pointerup', r.left + from + distance);
        pill.click();
        await new Promise(res => setTimeout(res, 250));
        return dragged;
      };
      window.__holdPill = async id => {
        const pill = window.__pill(id);
        const r = pill.getBoundingClientRect();
        const opts = { bubbles: true, clientX: r.left + 20, clientY: r.top + r.height / 2, pointerId: 1, pointerType: 'touch' };
        pill.dispatchEvent(new PointerEvent('pointerdown', opts));
        await new Promise(res => setTimeout(res, 650));
        pill.dispatchEvent(new PointerEvent('pointerup', opts));
        pill.click();
        await new Promise(res => setTimeout(res, 400));
      };
      // Names an animal from its field guide ("It's this one!", then yes); returns the ask's text.
      window.__nameIt = async id => {
        await window.__holdPill(id);
        document.querySelector('[role=dialog] button[data-name-it]')?.click();
        await new Promise(res => setTimeout(res, 250));
        const confirm = document.querySelector('[role=dialog] [data-name-confirm]');
        const text = confirm?.innerText ?? '';
        [...(confirm?.querySelectorAll('button') ?? [])].find(other => other.textContent !== 'Back')?.click();
        await new Promise(res => setTimeout(res, 500));
        return text;
      };
      // Every animal's page in a scope: its facts and notes, and its Sources.
      window.__sourced = scope => [...document.querySelectorAll(\`\${scope} [data-animal-page]\`)]
        .map(at => ({ lines: [...at.querySelectorAll('[data-fact], [data-field-note]')], details: at.querySelector('details[data-sources]') }));
      // Polls instead of a fixed wait: a loaded machine runs a hold's timer late, and a finger lifted before it fires is a tap.
      window.__until = async (ok, ms = 4000) => { for (const end = Date.now() + ms; !ok() && Date.now() < end;) await new Promise(res => setTimeout(res, 30)); return ok(); };
      // The live sort: the rows as drawn, and what the screen shows for each animal (the answers stamped at the top, the
      // scouted cells, never data-answer or the rules' row). \`cheat\` is what knowing the hidden cells would give.
      window.__rows = () => [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')].map(row => Number(row.dataset.suspect));
      window.__keyMark = (id, ruledOut) => window.__pill(id).dispatchEvent(new KeyboardEvent('keydown', { key: ruledOut ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
      window.__gridFlying = () => [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].some(th => (th.dataset.answer ? !th.querySelector('[data-stamp]') : th.querySelector('[data-count]')?.dataset.count !== th.dataset.have));
      window.__gridFacts = () => {
        const grid = document.querySelector('table[aria-label="Evidence"]');
        if (!grid) return null;
        const clue = window.__cc.clue();
        const camera = Object.fromEntries([...grid.querySelectorAll('thead th[data-tag]')].map(th => [th.dataset.tag, th.querySelector('[data-stamp]')?.dataset.stamp ?? null]));
        const rows = window.__rows();
        const facts = clue.suspects.flatMap((id, number) => {
          const row = grid.querySelector('tr[data-suspect="' + id + '"]');
          if (!row) return [];
          const seen = { matches: 0, contradicted: false };
          const cheat = { matches: 0, contradicted: false };
          for (const order of clue.orders) {
            const answer = camera[order.tag];
            if (!answer) continue;
            const tally = (to, same) => { if (same) to.matches++; else to.contradicted = true; };
            tally(cheat, order.row[number] === (answer === 'yes'));
            const td = row.querySelector('td[data-tag="' + order.tag + '"]');
            if (!td.hasAttribute('data-hidden')) tally(seen, (td.dataset.yes === 'true') === (answer === 'yes'));
          }
          return [{ id, number, out: clue.marked.includes(id) || clue.released.includes(id), ...seen, cheat }];
        });
        // The number a row wears, on its card and in its name, against the animal's place in the rules.
        const numbers = rows.map(id => {
          const pill = window.__pill(id);
          return { id, want: clue.suspects.indexOf(id) + 1, card: Number(pill.querySelector('.animal-card-num')?.textContent), label: Number(pill.getAttribute('aria-label').split(':')[0]) };
        });
        const board = document.querySelector('section[aria-label="Game board"]')?.getBoundingClientRect();
        return { rows, facts, numbers, height: Math.round(grid.getBoundingClientRect().height), board: board ? [Math.round(board.width), Math.round(board.height)] : null };
      };
      // Waits out the gems in flight, so the grid has shown all a move did.
      window.__gridRest = async () => {
        for (let i = 0; i < 80 && window.__gridFlying(); i++) await new Promise(res => setTimeout(res, 50));
        for (let i = 0; i < 2; i++) await new Promise(res => requestAnimationFrame(res));
      };
      // What an answer's cell says: its word (scouted), and whether a hidden one tells more than the player's own guess,
      // anywhere in its words or names.
      window.__cellWords = td => {
        const guess = td.dataset.pencil;
        const names = [td, ...td.querySelectorAll('*')].flatMap(el => ['aria-label', 'title', 'alt'].map(name => el.getAttribute(name)).filter(Boolean));
        const [shown, ...rest] = [td.textContent.trim(), ...names.map(name => name.replace(guess ? 'your guess ' + guess : '', ''))];
        return { word: td.querySelector('[data-word]')?.textContent ?? null, tells: shown !== (guess ? guess + '?' : '') || rest.some(name => /\\b(yes|no)\\b/i.test(name)) };
      };
      // The rows on the last frame the grid was live, on the frame before the mystery's row began to rise, whether any frame since differs, and of the round-end replay.
      window.__reviewRows = () => [...document.querySelectorAll('table[aria-label="How the evidence lined up"] tr[data-suspect]')].map(row => Number(row.dataset.suspect));
      (function trackLiveRows() {
        const grid = document.querySelector('table[aria-label="Evidence"]');
        if (grid) {
          const rows = [...grid.querySelectorAll('tr[data-suspect]')].map(row => Number(row.dataset.suspect));
          if (!grid.querySelector('tr[data-suspect].z-30, tr[data-suspect][data-match]')) {
            window.__endRows = null;
            window.__movedInRise = false;
          } else {
            window.__endRows ??= window.__lastLiveRows ?? rows; // the frame before the rise (a reload can open on the rise)
            const others = list => list.filter(id => id !== window.__cc.clue().mysteryId).join(); // the mystery's own row goes to the top
            if (others(rows) !== others(window.__endRows)) window.__movedInRise = true;
          }
          window.__lastLiveRows = rows;
        }
        requestAnimationFrame(trackLiveRows);
      })();
      // Every re-order from here until stopped, and whether gems were still flying when it came.
      window.__watchRows = () => {
        const changes = [];
        let last = window.__rows().join();
        const observer = new MutationObserver(() => {
          const now = window.__rows().join();
          if (now !== last) changes.push({ at: Date.now(), flying: window.__gridFlying(), from: last, to: now });
          last = now;
        });
        observer.observe(document.querySelector('table[aria-label="Evidence"] tbody'), { childList: true });
        window.__stopWatchingRows = () => { observer.disconnect(); return changes; };
      };
      // Each time a question's ring grows (a gem landed), 150 and 700 ms later: is its filled part told from its track, and
      // the track from the page, by 3:1 or more (WCAG 1.4.11), in both themes (the other one is put on for the read)?
      // Colors go through a 1x1 canvas, so oklch/color()/color-mix all come back as sRGB bytes; one it can't parse is null.
      window.__rgba = css => {
        const ctx = window.__rgbaCtx ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#010203';
        ctx.fillStyle = css;
        if (ctx.fillStyle === '#010203' && !/^#010203$/i.test(css)) return null;
        ctx.fillRect(0, 0, 1, 1);
        return [...ctx.getImageData(0, 0, 1, 1).data];
      };
      window.__contrast = (a, b) => {
        const lum = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x + 0.05) / (y + 0.05);
      };
      window.__watchRings = () => {
        const samples = [];
        const ringsOf = () => [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag] [data-count]')];
        const tagOf = ring => ring.closest('th').dataset.tag;
        const counts = new Map(ringsOf().map(ring => [tagOf(ring), ring.dataset.count]));
        const ground = el => { for (let at = el; at; at = at.parentElement) { const color = window.__rgba(getComputedStyle(at).backgroundColor); if (color?.[3] === 255) return color; } return null; };
        const read = (ring, ms) => {
          if (!ring.isConnected) return;
          const root = document.documentElement;
          const theme = root.dataset.theme;
          for (const mode of ['light', 'dark']) {
            root.dataset.theme = mode;
            const [track, fill] = [...ring.querySelectorAll('circle')].map(circle => window.__rgba(getComputedStyle(circle).stroke));
            const page = ground(ring);
            const ratios = [fill, track, page].every(Boolean) ? [window.__contrast(fill, track), window.__contrast(track, page)].map(ratio => Math.round(100 * ratio) / 100) : null;
            samples.push({ tag: tagOf(ring), count: ring.dataset.count, ms, mode, fill, track, page, ratios, ok: Boolean(ratios?.every(ratio => ratio >= 3)) });
          }
          if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
        };
        const observer = new MutationObserver(() => {
          for (const ring of ringsOf()) {
            if (counts.get(tagOf(ring)) === ring.dataset.count) continue;
            counts.set(tagOf(ring), ring.dataset.count);
            for (const ms of [150, 700]) setTimeout(() => read(ring, ms), ms);
          }
        });
        const head = document.querySelector('table[aria-label="Evidence"] thead');
        if (head) observer.observe(head, { subtree: true, attributes: true, attributeFilter: ['data-count'] });
        window.__stopWatchingRings = () => { observer.disconnect(); return samples; };
      };
      // The home globe's spin (window.__globe, dev only): one sample a frame from here until stopped, and the fps.
      window.__watchGlobe = () => {
        const samples = window.__globeSamples = [];
        let on = true;
        const tick = () => {
          if (!on) return;
          const map = window.__globe;
          if (map) samples.push({ t: performance.now(), lng: map.getCenter().lng, zoom: map.getZoom(), moving: map.isMoving() });
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        window.__stopWatchingGlobe = () => {
          on = false;
          const span = samples.length > 1 ? samples.at(-1).t - samples[0].t : 0;
          return { samples, fps: span ? Math.round((samples.length - 1) * 1000 / span) : 0 };
        };
      };
      // The spin's speed over one window, re-anchored at its start (so the anchor stays near the centre, off the limb):
      // degrees of longitude a second at the view's centre, and how fast that ground crosses the screen.
      window.__globeRate = async (ms = 500) => {
        const map = window.__globe;
        const frame = () => new Promise(res => requestAnimationFrame(res));
        await frame();
        const anchor = map.getCenter();
        const x0 = map.project(anchor).x;
        const t0 = performance.now();
        await new Promise(res => setTimeout(res, ms));
        await frame();
        const s = (performance.now() - t0) / 1000;
        const dLng = ((map.getCenter().lng - anchor.lng + 540) % 360) - 180;
        return { degPerS: dLng / s, pxPerS: (x0 - map.project(anchor).x) / s, zoom: map.getZoom() };
      };
    ` });
    };
    await setUpPage(page);

    const goto = async url => {
      await page('Page.navigate', { url });
      await waitFor(() => document.readyState === 'complete', `${url} to load`);
    };
    /** Switches the screen's size (a phone unless `mobile` is false) and waits for the page to take it and lay out. */
    const setViewport = async (width, height, mobile = true) => {
      await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
      await waitFor((w, h) => innerWidth === w && innerHeight === h && new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))), `a ${width}x${height} viewport`, 10_000, width, height);
    };
    const screenshot = async (name, tab = { page, evaluate }) => {
      // The dev build's Next badge isn't the game: hide it for the shot (the site uses these, plan 051 §9).
      // Next re-adds a removed <nextjs-portal>, so a style hides it, and goes after the shot.
      await tab.evaluate(() => document.head.insertAdjacentHTML('beforeend', '<style id="e2e-no-badge">nextjs-portal { display: none !important; }</style>'));
      const { data } = await tab.page('Page.captureScreenshot', { format: 'png' });
      await tab.evaluate(() => document.getElementById('e2e-no-badge')?.remove());
      writeFileSync(path.join(outDir, name), Buffer.from(data, 'base64'));
      report.screenshots.push(name);
    };
    /** The part `game`: the globe, then the continent game. */
    const checkGame = async () => {
      // Sources (plan 2026-11-07-fact-sources §6). Every animal's page in `scope`, in
      // one DOM read: each line's source numbers, the Sources list's entries, whether it's open and its summary.
      const CARD = 'section[aria-labelledby="end-title"]';
      const JOURNAL = '[role=dialog]';
      const readSources = scope => evaluate(scope => window.__sourced(scope).map(({ lines, details }) => {
        return {
          lines: lines.map(li => [...li.querySelectorAll('[data-source-mark]')].map(mark => Number(mark.dataset.sourceMark))),
          entries: details ? [...details.querySelectorAll('[data-source-entry]')].map(entry => Number(entry.dataset.sourceEntry)) : [],
          open: details?.open ?? null, summary: details?.querySelector('summary')?.textContent ?? null,
        };
      }), scope);
      const sourcesProblem = list => {
        if (list.lines.some(line => line.length !== 1)) return 'a fact line without exactly one number';
        const order = [...new Set(list.lines.flat())];
        const oneToN = order.map((_n, i) => i + 1);
        if (!sameList(order, oneToN)) return 'the numbers don\'t run 1..n in order of first use';
        if (!sameList(list.entries, oneToN)) return 'the numbers and the Sources entries differ';
        if (list.open !== false) return 'Sources isn\'t closed at first';
        if (list.summary !== `Sources (${list.entries.length})`) return 'the summary isn\'t "Sources (n)"';
        return null;
      };
      // A number on the first list, tapped (`click`) or Enter on it (`Enter`, a real key press), with Sources closed first:
      // Sources opens, focus is on that number's entry, and the entry is in its scroller's view.
      const jumpToSource = async (scope, how) => {
        const target = await evaluate(({ scope, how }) => {
          const [list] = window.__sourced(scope);
          const marks = (list?.lines ?? []).flatMap(line => [...line.querySelectorAll('[data-source-mark]')]);
          if (!list?.details || marks.length === 0) return null;
          list.details.open = false;
          // Enter goes to another number than the tap's, when there is one.
          const mark = how === 'click' ? marks[0] : marks.findLast(other => other.dataset.sourceMark !== marks[0].dataset.sourceMark) ?? marks.at(-1);
          if (how === 'click') mark.click(); else mark.focus();
          return Number(mark.dataset.sourceMark);
        }, { scope, how });
        if (target === null) return null;
        if (how === 'Enter') {
          await page('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
          await page('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        }
        return evaluate(async ({ scope, target }) => {
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const { details } = window.__sourced(scope)[0];
          const active = document.activeElement;
          let scroller = active?.parentElement;
          while (scroller && !(/auto|scroll/.test(getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight)) scroller = scroller.parentElement;
          const box = active.getBoundingClientRect();
          const view = scroller?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
          return { target, open: details.open, focused: active?.dataset.sourceEntry ?? null, inSources: details.contains(active), inView: box.top >= Math.max(view.top, 0) - 1 && box.bottom <= Math.min(view.bottom, innerHeight) + 1 };
        }, { scope, target });
      };
      /** The Sources checks on every animal's page in `scope`, its notes opened; the jumps on the first. Returns how many pages it saw. */
      const checkSources = async (label, scope, required = true) => {
        await evaluate(scope => { for (const button of document.querySelectorAll(`${scope} [data-show-notes][aria-expanded="false"]`)) button.click(); }, scope);
        const lists = await readSources(scope);
        if (required || lists.length) {
          const problems = lists.map(sourcesProblem);
          check(`${label}: sources: every fact line has one number, the numbers run 1..n by first use and match the closed "Sources (n)" list`, lists.length > 0 && problems.every(problem => problem === null), JSON.stringify({ lists: lists.length, problems: problems.filter(Boolean), first: lists[0] }));
        }
        if (!lists.length) return 0;
        for (const how of ['click', 'Enter']) {
          const jump = await jumpToSource(scope, how);
          check(`${label}: sources: ${how === 'click' ? 'tapping' : 'Enter on'} a number opens Sources and focuses its entry, in view`, Boolean(jump) && jump.open && jump.inSources && jump.focused === String(jump.target) && jump.inView, JSON.stringify(jump));
        }
        return lists.length;
      };
      // While the round-end card is open, the facts live on the card: the status line (sampled for one dwell, ~4 s) never
      // rotates the clue facts, and the desktop witness notes aren't drawn.
      const reviewHidesFacts = () => evaluate(async () => {
        const seen = { samples: 0, ticker: false, clue: null, sideNotes: false };
        for (const end = Date.now() + 4000; Date.now() < end; await new Promise(resolve => setTimeout(resolve, 200))) {
          const ticker = document.querySelector('button[aria-label="Pause the clue line"]');
          seen.samples++;
          seen.ticker ||= Boolean(ticker);
          seen.clue ??= ticker?.textContent.match(/Clue \d+ of \d+/)?.[0] ?? null;
          seen.sideNotes ||= Boolean(document.getElementById('side-notes'));
        }
        return seen;
      });
      const sideNotesAt = async (width, height, mobile) => {
        await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
        await sleep(800);
        return evaluate(() => ({ wide: matchMedia('(min-width: 64rem)').matches, sideNotes: Boolean(document.getElementById('side-notes')) }));
      };
      const PHONE = [390, 844, true];
      // Runs `shoot(mode)` in the light theme, then the dark one, and puts back the theme the device had.
      const inThemes = async shoot => {
        const theme = await evaluate(() => ({ data: document.documentElement.dataset.theme ?? null, stored: localStorage.getItem('critter-connect:theme') }));
        for (const mode of ['light', 'dark']) {
          await evaluate(mode => { document.documentElement.dataset.theme = mode; localStorage.setItem('critter-connect:theme', mode); }, mode);
          await shoot(mode);
        }
        await evaluate(({ data, stored }) => {
          if (data) document.documentElement.dataset.theme = data; else delete document.documentElement.dataset.theme;
          if (stored) localStorage.setItem('critter-connect:theme', stored); else localStorage.removeItem('critter-connect:theme');
        }, theme);
      };
      // The menu's Auto rule-out switch, set to `on` (opens the menu unless it's already open, then closes it),
      // with what was stored on the device before and after.
      const autoSwitch = on => evaluate(async on => {
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        const KEY = 'critter-connect:auto-rule-out:v1';
        const find = () => [...document.querySelectorAll('[role=switch]')].find(b => b.textContent === 'Auto rule-out');
        const storedBefore = localStorage.getItem(KEY);
        if (!find()) {
          document.querySelector('button[aria-label="Menu"]')?.click();
          await wait(250);
        }
        const button = find();
        const before = button?.getAttribute('aria-checked') ?? null;
        if (button && (before === 'true') !== on) button.click();
        await wait(100);
        const after = button?.getAttribute('aria-checked') ?? null;
        const storedAfter = localStorage.getItem(KEY);
        [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
        await wait(250);
        return { before, after, storedBefore, storedAfter };
      }, on);

      // 1. Globe: the continent list loads; pick the continent to play (the one with the most animals).
      await goto(`${BASE}/`);
      const { places } = await evaluate(async () => (await fetch('/api/places/')).json());
      const continents = places.filter(candidate => candidate.kind === 'continent');
      const place = process.env.E2E_PLACE
        ? places.find(candidate => candidate.key === process.env.E2E_PLACE)
        : [...continents].sort((a, b) => b.speciesIds.length - a.speciesIds.length || a.key.localeCompare(b.key))[0];
      if (!place) throw new Error(`No place ${process.env.E2E_PLACE ?? 'with animals'}`);
      report.place = { key: place.key, name: place.name, animals: place.speciesIds.length };
      const listed = await waitFor(() => document.querySelectorAll('ul button').length, 'the continent list', 30_000).catch(() => 0);
      check('the globe lists the continents', listed === continents.length, `${listed} rows shown, ${continents.length} continents from /api/places`);
      // ux5: the list says what to do, and each continent row shows a few of its animals as emoji (PLACE_EMOJI, by place key).
      const globeList = await evaluate(() => {
        const graphemes = text => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].filter(part => /\S/.test(part.segment)).length;
        return {
          heading: document.querySelector('h2')?.textContent.trim() ?? null,
          rows: [...document.querySelectorAll('ul button')].map(button => ({ name: button.querySelector('span')?.textContent ?? '', emoji: graphemes(button.querySelector('[data-emoji]')?.textContent ?? '') })),
        };
      });
      check('ux5 globe: the continent list\'s heading reads "Pick a continent"', globeList.heading === 'Pick a continent', JSON.stringify(globeList.heading));
      const emojiRows = globeList.rows.filter(row => PLACE_EMOJI?.[places.find(candidate => candidate.name === row.name)?.key]);
      check('ux5 globe: each continent row with a PLACE_EMOJI entry shows at least 2 animal emoji', Boolean(PLACE_EMOJI) && emojiRows.length > 0 && emojiRows.every(row => row.emoji >= 2), JSON.stringify({ placeEmoji: Boolean(PLACE_EMOJI), rows: globeList.rows }));
      const listedAt = Date.now();
      await sleep(1500);
      await screenshot('01-globe.png');

      // 1b. The globe's spin (plan 2026-11-07-globe-spin-resume): input pauses it, it rests, then eases back in.
      // Real touches and keys through CDP at the globe's centre. A deterministic gesture holds still 300 ms before
      // lifting, so it leaves no momentum; only the fling lifts while moving.
      const IDLE_MS = 3000, EASE_MS = 1500, FULL_ZOOM = 1; // mirror of src/components/globe/globeSpin.ts; change both
      const IDLE_WINDOW = [IDLE_MS - 500, IDLE_MS + 4000]; // the pause before the spin returns, as measured
      const STILL_DEG = 1e-6;
      const inIdleWindow = gap => gap >= IDLE_WINDOW[0] && gap <= IDLE_WINDOW[1];
      const dLng = (from, to) => ((to - from + 540) % 360) - 180;
      const pageNow = () => evaluate(() => performance.now());
      const globeView = () => evaluate(() => ({ lng: window.__globe.getCenter().lng, zoom: window.__globe.getZoom() }));
      // Each sample's lng unwrapped across ±180, and its kind: momentum (the map is moving: a gesture or its ease, or that
      // movement's last frame), spin (not moving, yet lng changed since a sample that wasn't moving) or still.
      // MapLibre applies an ease's last step and ends it in the same frame (camera.ts _renderFrameCallback -> stop() ->
      // _afterEase sets _moving = false), so the sample after a moving one can read not moving with a changed lng.
      const classify = samples => {
        let shift = 0;
        const unwrapped = samples.map((sample, i) => {
          if (i) shift -= 360 * Math.round((sample.lng - samples[i - 1].lng) / 360);
          return { ...sample, lng: sample.lng + shift };
        });
        return unwrapped.map((sample, i) => {
          const moved = i > 0 && Math.abs(sample.lng - unwrapped[i - 1].lng) >= STILL_DEG;
          return { ...sample, kind: sample.moving || (moved && samples[i - 1].moving) ? 'momentum' : moved ? 'spin' : 'still' };
        });
      };
      const watchGlobe = () => evaluate(() => window.__watchGlobe());
      const stopWatchingGlobe = async () => {
        const { samples, fps } = await evaluate(() => window.__stopWatchingGlobe());
        return { samples: classify(samples), fps };
      };
      const isStill = samples => samples.length > 1 && samples.every(sample => Math.abs(sample.lng - samples[0].lng) < STILL_DEG && sample.zoom === samples[0].zoom);
      /** Watches (already started) until the first spin sample, then `after` ms more; gives up after `ms`. */
      const untilSpin = async (ms, after = 0) => {
        const end = Date.now() + ms;
        for (let seen = []; Date.now() < end; await sleep(100)) {
          seen = seen.concat(await evaluate(from => window.__globeSamples.slice(from), seen.length));
          if (classify(seen).some(sample => sample.kind === 'spin')) break;
        }
        await sleep(after);
        return stopWatchingGlobe();
      };
      /** The spin's return: its first sample, the still one before it (where the player left the view) and the rest before it, from `since` or the last input-driven move. */
      const spinReturn = (samples, since) => {
        const i = samples.findIndex(sample => sample.kind === 'spin');
        if (i < 1) return null;
        const lastMoving = samples.slice(0, i).findLast(sample => sample.kind === 'momentum');
        return { first: samples[i], rest: samples[i - 1], gap: Math.round(samples[i].t - Math.max(since, lastMoving?.t ?? -Infinity)) };
      };
      const touch = (type, points = []) => page('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
      const mouse = (type, x, y) => page('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      const key = async (keyName, keyCode) => {
        for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: keyName, code: keyName, windowsVirtualKeyCode: keyCode });
      };
      await waitFor(() => Boolean(window.__globe), 'the globe (window.__globe; is this a dev build?)');
      const [cx, cy, globeTop] = await evaluate(() => {
        const box = document.querySelector('section[aria-label="Globe"]').getBoundingClientRect();
        return [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2), Math.round(box.top)];
      });
      const centreHit = await evaluate((x, y) => document.elementFromPoint(x, y)?.className ?? null, cx, cy);

      await watchGlobe();
      const firstSpin = spinReturn((await untilSpin(Math.max(0, 10_000 - (Date.now() - listedAt)))).samples, 0);
      const startRate = firstSpin ? await evaluate(() => window.__globeRate(1000)) : null;
      check('the globe spins on its own', Boolean(firstSpin) && startRate.degPerS > 0, JSON.stringify({ degPerS: startRate?.degPerS.toFixed(2), within10s: Boolean(firstSpin) }));

      const beforeDrag = await globeView();
      await touch('touchStart', [[cx, cy]]);
      for (let x = 10; x <= 150; x += 10) {
        await touch('touchMove', [[cx + x, cy]]);
        await sleep(16);
      }
      await sleep(300);
      const dragged = dLng(beforeDrag.lng, (await globeView()).lng);
      check('a drag moves the globe while it was spinning', dragged < -10, JSON.stringify({ dLng: dragged.toFixed(1), at: [cx, cy], hit: centreHit }));

      await watchGlobe();
      await sleep(IDLE_MS + 1000);
      await screenshot('01b-globe-held.png');
      const held = await stopWatchingGlobe();
      check('a finger holding the globe keeps it still', isStill(held.samples), JSON.stringify({ heldMs: IDLE_MS + 1000, samples: held.samples.length, fps: held.fps, dLng: held.samples.length ? dLng(held.samples[0].lng, held.samples.at(-1).lng) : null }));
      await touch('touchEnd');

      await watchGlobe();
      await touch('touchStart', [[cx + 80, cy]]);
      for (let x = 40; x <= 160; x += 40) {
        await sleep(16);
        await touch('touchMove', [[cx + 80 - x, cy]]);
      }
      await touch('touchEnd');
      const flungAt = await pageNow();
      // Headless Chrome on a slow GPU (SwiftShader) draws the moving globe at a few fps, and MapLibre's inertia keeps only
      // moves from the last 160 ms, so a fling there may get no momentum: the rest counts from the later of the lift and the momentum's end.
      const fling = await untilSpin(5000 + IDLE_WINDOW[1], 1000);
      const flingReturn = spinReturn(fling.samples, flungAt);
      const momentum = fling.samples.filter(sample => sample.kind === 'momentum' && sample.t > flungAt);
      const flungDeg = flingReturn ? flingReturn.rest.lng - fling.samples[0].lng : 0;
      check('after a fling, the globe rests about 3 s once its momentum ends, then spins again', flungDeg > 10 && inIdleWindow(flingReturn.gap), JSON.stringify({ flungDeg: flungDeg.toFixed(1), momentumMs: momentum.length ? Math.round(momentum.at(-1).t - flungAt) : 0, restMs: flingReturn?.gap, window: IDLE_WINDOW, fps: fling.fps }));

      // The steady speed, after the ease: the baseline for the zoomed-in check.
      let baseRate = null;
      let easeIn = null;
      if (flingReturn) {
        const { first, rest } = flingReturn;
        const later = fling.samples.find(sample => sample.t >= rest.t + 250);
        easeIn = later ? (later.lng - rest.lng) / ((later.t - rest.t) / 1000) : null;
        await sleep(Math.max(0, first.t + EASE_MS + 200 - await pageNow()));
        baseRate = await evaluate(() => window.__globeRate(1500)); // several frames even at a few fps
      }
      await screenshot('01c-globe-spin-back.png');
      const spinBack = flingReturn && { jumpDeg: Math.abs(flingReturn.first.lng - flingReturn.rest.lng), zoomChange: Math.abs(flingReturn.first.zoom - flingReturn.rest.zoom), easeInDegPerS: easeIn, degPerS0: baseRate?.degPerS, pxPerS0: baseRate?.pxPerS, zoom0: baseRate?.zoom };
      // A snap would land somewhere else; the eased first step at a few fps moves up to ~0.15°.
      check('the spin comes back where the player left it, at their zoom, easing in', Boolean(spinBack) && spinBack.jumpDeg < 0.5 && spinBack.zoomChange < 1e-6 && easeIn !== null && baseRate.degPerS > 0 && easeIn < 0.4 * baseRate.degPerS, JSON.stringify(spinBack));

      await evaluate(() => {
        document.querySelector('.maplibregl-canvas').focus();
        // The key's own ease in page time (its movestart/moveend carry the keydown), for the detail below.
        const map = window.__globe, ease = window.__keyEase = { start: null, end: null, starts: 0, ends: 0 };
        const onStart = event => { if (event.originalEvent?.type === 'keydown') { ease.starts++; ease.start ??= performance.now(); } };
        const onEnd = event => { if (event.originalEvent?.type === 'keydown') { ease.ends++; ease.end = performance.now(); } };
        map.on('movestart', onStart);
        map.on('moveend', onEnd);
        window.__keyEaseOff = () => { map.off('movestart', onStart); map.off('moveend', onEnd); };
      });
      const beforeKey = await globeView();
      const keyAt = await pageNow();
      await key('ArrowLeft', 37);
      await watchGlobe();
      await sleep(1000);
      const keyed = dLng(beforeKey.lng, (await globeView()).lng);
      const keyWatch = await untilSpin(IDLE_WINDOW[1] + 1000);
      const keyEase = await evaluate(() => { window.__keyEaseOff(); return window.__keyEase; });
      const keyReturn = spinReturn(keyWatch.samples, keyAt);
      // Evidence (plan 2026-11-14-board-e2e, G): the ease and the samples around the first spin sample, in ms after keyAt.
      const afterKey = t => (typeof t === 'number' ? Math.round(t - keyAt) : null);
      const firstSpinAt = keyWatch.samples.findIndex(sample => sample.kind === 'spin');
      const aroundFrom = firstSpinAt < 0 ? Math.max(0, keyWatch.samples.length - 6) : Math.max(0, firstSpinAt - 3);
      const keyAround = keyWatch.samples.slice(aroundFrom, firstSpinAt < 0 ? undefined : firstSpinAt + 3).map((sample, k) => {
        const prev = keyWatch.samples[aroundFrom + k - 1];
        return [afterKey(sample.t), sample.kind, prev ? (sample.lng - prev.lng).toExponential(1) : null];
      });
      const keyDetail = { ease: [afterKey(keyEase?.start), afterKey(keyEase?.end)], easeEvents: [keyEase?.starts ?? null, keyEase?.ends ?? null], firstAt: afterKey(keyWatch.samples[0]?.t), n: keyWatch.samples.length, fps: keyWatch.fps, around: keyAround };
      check('arrow keys move the globe while it spins, then the spin returns', keyed < -5 && Boolean(keyReturn) && inIdleWindow(keyReturn.gap), JSON.stringify({ dLng: keyed.toFixed(1), restMs: keyReturn?.gap, window: IDLE_WINDOW, ...keyDetail }));

      // Two fingers spread 60 -> 240 px apart (zoom +2), then hold still.
      const beforePinch = await globeView();
      await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
      for (let half = 45; half <= 120; half += 15) {
        await sleep(16);
        await touch('touchMove', [[cx - half, cy], [cx + half, cy]]);
      }
      await sleep(300);
      await watchGlobe();
      await sleep(1000);
      const pinchHeld = await stopWatchingGlobe();
      const pinchZoom = (await globeView()).zoom - beforePinch.zoom;
      check('a pinch zooms in and holds the globe still', pinchZoom >= 1.5 && isStill(pinchHeld.samples), JSON.stringify({ zoomFrom: beforePinch.zoom.toFixed(2), dZoom: pinchZoom.toFixed(2), samples: pinchHeld.samples.length, fps: pinchHeld.fps }));

      // Lift finger 2 only: CDP releases the points a touchMove no longer lists.
      await touch('touchMove', [[cx - 120, cy]]);
      await watchGlobe();
      await sleep(IDLE_MS + 1000);
      const halfHeld = await stopWatchingGlobe();
      await touch('touchEnd');
      const liftedAt = await pageNow();
      await watchGlobe();
      const liftReturn = spinReturn((await untilSpin(IDLE_WINDOW[1] + 1000)).samples, liftedAt);
      check('lifting one finger of a pinch keeps the globe still while the other stays down', isStill(halfHeld.samples) && Boolean(liftReturn) && inIdleWindow(liftReturn.gap), JSON.stringify({ heldMs: IDLE_MS + 1000, samples: halfHeld.samples.length, restMs: liftReturn?.gap, window: IDLE_WINDOW }));

      // Ratios against check 5's baseline, so the headless frame rate cancels out.
      let zoomRate = null;
      if (liftReturn && baseRate) {
        await sleep(Math.max(0, liftReturn.first.t + EASE_MS + 200 - await pageNow()));
        zoomRate = await evaluate(() => window.__globeRate(1500));
      }
      await screenshot('01d-globe-zoomed-spin.png');
      const zoomed = zoomRate && {
        zoom0: baseRate.zoom, zoom1: zoomRate.zoom, degPerS1: zoomRate.degPerS, pxPerS1: zoomRate.pxPerS,
        degRatio: zoomRate.degPerS / baseRate.degPerS, wantDegRatio: 2 ** -(zoomRate.zoom - Math.max(baseRate.zoom, FULL_ZOOM)),
        pxRatio: zoomRate.pxPerS / baseRate.pxPerS,
      };
      check('zoomed in, the spin is slower in degrees but about as fast on screen', Boolean(zoomed) && Math.abs(zoomed.degRatio / zoomed.wantDegRatio - 1) <= 0.3 && zoomed.pxRatio >= 0.7 && zoomed.pxRatio <= 1.4, JSON.stringify(zoomed));

      // Pick the continent to play: the globe flies to it, then holds still.
      await evaluate(name => [...document.querySelectorAll('ul button')].find(button => button.textContent.includes(name)).click(), place.name);
      await waitFor(() => !window.__globe.isMoving() && Boolean(document.querySelector('button[aria-label="Back to all places"]')), 'the pick\'s flight to end', 15_000);
      await watchGlobe();
      await sleep(IDLE_MS + EASE_MS + 1000);
      const picked = await stopWatchingGlobe();
      check('a picked place holds the globe still', isStill(picked.samples), JSON.stringify({ place: place.key, heldMs: IDLE_MS + EASE_MS + 1000, samples: picked.samples.length, zoom: picked.samples[0]?.zoom.toFixed(2) }));

      const backAt = await pageNow();
      await watchGlobe();
      await evaluate(() => document.querySelector('button[aria-label="Back to all places"]').click());
      const backReturn = spinReturn((await untilSpin(IDLE_WINDOW[1] + 1000)).samples, backAt);
      check('back to all places lets the spin return after the pause', Boolean(backReturn) && inIdleWindow(backReturn.gap), JSON.stringify({ restMs: backReturn?.gap, window: IDLE_WINDOW }));

      // Released off the globe, over the header, then held still: MapLibre ends its pan only on a mouseup over the map,
      // so the controller forwards the release; without that the drag stays active and the spin never returns.
      const off = [40, globeTop - 20];
      const offHit = await evaluate((x, y) => document.elementFromPoint(x, y)?.getAttribute('alt') ?? document.elementFromPoint(x, y)?.tagName ?? null, ...off);
      const beforeMouse = await globeView();
      await mouse('mousePressed', cx, cy);
      for (let i = 1; i <= 10; i++) {
        await mouse('mouseMoved', Math.round(cx + (off[0] - cx) * i / 10), Math.round(cy + (off[1] - cy) * i / 10));
        await sleep(16);
      }
      await sleep(300);
      const mouseDragged = dLng(beforeMouse.lng, (await globeView()).lng);
      await mouse('mouseReleased', ...off);
      const releasedAt = await pageNow();
      await watchGlobe();
      const mouseReturn = spinReturn((await untilSpin(IDLE_WINDOW[1] + 1000)).samples, releasedAt);
      check('a mouse drag released off the globe lets the spin return', Math.abs(mouseDragged) > 5 && Boolean(mouseReturn) && inIdleWindow(mouseReturn.gap), JSON.stringify({ dLng: mouseDragged.toFixed(1), releasedOn: offHit, restMs: mouseReturn?.gap, window: IDLE_WINDOW }));

      // Reduced motion, last in the block: the emulation is cleared before the game.
      const reduceMotion = on => page('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
      const spinningBefore = Boolean(mouseReturn);
      await reduceMotion(true);
      await sleep(300);
      await watchGlobe();
      await sleep(1000);
      const reduced = await stopWatchingGlobe();
      check('turning reduced motion on stops the spin at once', spinningBefore && isStill(reduced.samples), JSON.stringify({ spinningBefore, samples: reduced.samples.length, fps: reduced.fps }));

      await goto(`${BASE}/`);
      await waitFor(() => Boolean(window.__globe) && document.querySelectorAll('ul button').length > 0, 'the globe after a reload', 30_000);
      await watchGlobe();
      await sleep(4500);
      const reducedLoad = await stopWatchingGlobe();
      const beforeReducedDrag = await globeView();
      await touch('touchStart', [[cx, cy]]);
      for (let x = 10; x <= 150; x += 10) {
        await touch('touchMove', [[cx + x, cy]]);
        await sleep(16);
      }
      await sleep(300);
      await touch('touchEnd');
      const reducedDragged = dLng(beforeReducedDrag.lng, (await globeView()).lng);
      await watchGlobe();
      await sleep(5000);
      const reducedAfter = await stopWatchingGlobe();
      await reduceMotion(false);
      check('with reduced motion the globe never spins', isStill(reducedLoad.samples) && reducedDragged < -10 && isStill(reducedAfter.samples), JSON.stringify({ loadSamples: reducedLoad.samples.length, dLng: reducedDragged.toFixed(1), afterSamples: reducedAfter.samples.length }));

      // A tap while the map still loads: its idle pause outlives the load. The land data is held back so the tap
      // comes first; if the map has loaded by the tap anyway, the check fails rather than pass without testing.
      let heldLand = null;
      browser.on(message => { if (message.sessionId === sessionId && message.method === 'Fetch.requestPaused') heldLand = message.params.requestId; });
      await page('Fetch.enable', { patterns: [{ urlPattern: '*world-land.geojson*' }] });
      await goto(`${BASE}/`);
      await waitFor(() => Boolean(window.__globe), 'the globe after a reload', 30_000);
      for (const end = Date.now() + 15_000; !heldLand && Date.now() < end;) await sleep(50);
      await evaluate(() => { window.__globeLoadAt = null; window.__globe.once('load', () => { window.__globeLoadAt = performance.now(); }); });
      await touch('touchStart', [[cx, cy]]);
      await sleep(100);
      await touch('touchEnd');
      const tapAt = await pageNow();
      const loadedAtTap = await evaluate(() => window.__globe.loaded());
      await sleep(500);
      if (heldLand) await page('Fetch.continueRequest', { requestId: heldLand });
      await page('Fetch.disable');
      await watchGlobe();
      const loadReturn = spinReturn((await untilSpin(IDLE_WINDOW[1] + 5000)).samples, tapAt);
      const loadAt = await evaluate(() => window.__globeLoadAt);
      const loadGap = loadAt === null ? null : Math.round(loadAt - tapAt);
      check('a tap just before the globe loads keeps its idle pause', Boolean(heldLand) && !loadedAtTap && loadGap > 0 && Boolean(loadReturn) && inIdleWindow(loadReturn.gap), JSON.stringify({ landHeld: Boolean(heldLand), loadedAtTap, loadMsAfterTap: loadGap, restMs: loadReturn?.gap, window: IDLE_WINDOW }));

      // ux5: the globe starts bigger where there's room (fitZoom), never below today's 1.1; "Surprise me" is in view on a
      // small phone; a continent picked from the list still plays, and the game's top bar names it.
      const zooms = [];
      let surprise = null;
      for (const [width, height, mobile] of [[360, 640, true], [390, 844, true], [1280, 800, false]]) {
        await setViewport(width, height, mobile);
        await goto(`${BASE}/`);
        const ready = await waitFor(() => Boolean(window.__globe) && document.querySelectorAll('ul button').length > 0, 'the globe', 30_000).catch(() => false);
        await sleep(500);
        zooms.push({ viewport: `${width}x${height}`, zoom: ready ? await evaluate(() => window.__globe.getZoom()) : null });
        if (width === 360) {
          surprise = await evaluate(() => {
            const link = [...document.querySelectorAll('a[href$="/explore/"]')].find(a => (a.getAttribute('aria-label') ?? a.textContent).trim().startsWith('Surprise me'));
            if (!link) return null;
            const r = link.getBoundingClientRect();
            return { name: link.getAttribute('aria-label') ?? link.textContent.trim(), inView: r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth };
          });
        }
      }
      const [smallZoom, ...bigZooms] = zooms.map(entry => entry.zoom);
      check('ux5 globe: the globe starts at zoom 1.1 or more at 360x640, and above 1.2 at 390x844 and 1280x800', smallZoom >= 1.1 && bigZooms.every(zoom => zoom > 1.2), JSON.stringify(zooms));
      check('ux5 globe: at 360x640 a "Surprise me" link to /explore/ is in view', Boolean(surprise?.inView), JSON.stringify(surprise));
      await setViewport(390, 844);
      await goto(`${BASE}/`);
      await waitFor(() => document.querySelectorAll('ul button').length > 0, 'the continent list', 30_000).catch(() => null);
      const pickAndPlay = await evaluate(async name => {
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        const until = async (ok, ms) => { for (const end = Date.now() + ms; !ok() && Date.now() < end;) await wait(100); return ok(); };
        const row = [...document.querySelectorAll('ul button')].find(button => button.querySelector('span')?.textContent === name);
        row?.click();
        const play = () => [...document.querySelectorAll('button')].find(button => button.textContent.trim().startsWith('Play') && button.getClientRects().length > 0);
        const shown = await until(() => Boolean(play()), 15_000);
        play()?.click();
        return { row: Boolean(row), play: shown };
      }, place.name).catch(error => ({ error: error.message }));
      const globePlayed = await waitFor(() => location.pathname.startsWith('/explore') && window.__cc?.state?.().ready, 'the board from the globe', 60_000).catch(() => false);
      const playedAt = await evaluate(() => ({ search: location.search, place: document.querySelector('main h1')?.textContent.trim() ?? null }));
      check('ux5 globe: a continent picked from the list plays: the board is ready, the address and the page\'s heading name the place', Boolean(globePlayed) && playedAt.search.includes('place=') && playedAt.place === place.name, JSON.stringify({ ...pickAndPlay, ready: Boolean(globePlayed), ...playedAt, want: place.name }));
      await evaluate(() => sessionStorage.removeItem('cc:explore:game'));

      // 2. The animal board for that continent (plan 044).
      // A ?seed= game is never saved, so each load deals the same round 1 afresh (localStorage carries over).
      const loadBoard = async () => {
        await goto(`${BASE}/explore/?seed=${SEED}&place=${encodeURIComponent(place.key)}`);
        await waitFor(() => window.__cc?.clue?.() && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the animal board (window.__cc; is this a dev build?)', 60_000);
        await evaluate(() => window.__cc.speed(4));
        await sleep(2500); // the animal photos load
      };
      await loadBoard();
      await screenshot('02-board.png');
      const poolData = await evaluate(async () => {
        const pool = await (await fetch('/api/clue-game/pool/')).json();
        // Each animal's signs: the open tags (no colon) on its clues.
        const open = {};
        for (const clue of pool.clues) for (const tag of clue.compareTags) if (!tag.includes(':')) (open[clue.speciesId] ??= new Set()).add(tag);
        return {
          species: pool.species.map(s => [s.id, { name: s.commonName, scientificName: s.scientificName, className: s.className, taxonOrder: s.taxonOrder, family: s.family, genus: s.genus }]),
          open: Object.entries(open).map(([id, tags]) => [Number(id), [...tags]]),
        };
      });
      const poolSpecies = new Map(poolData.species);
      const openTags = new Map(poolData.open);
      // Wired sign edges (SIGNS' direct open-tag implies); the closure is derived here, not by the app's helpers.
      const directImplies = await evaluate(() => window.__cc.signImplies());
      const impliedBy = tag => {
        const seen = new Set();
        const stack = [...(directImplies[tag] ?? [])];
        while (stack.length) {
          const next = stack.pop();
          if (!seen.has(next)) { seen.add(next); stack.push(...(directImplies[next] ?? [])); }
        }
        return seen;
      };
      const names = new Map([...poolSpecies].map(([id, species]) => [id, species.name]));
      const sound = await evaluate(async () => {
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        document.querySelector('button[aria-label="Menu"]')?.click();
        await wait(250);
        const soundSwitch = () => [...document.querySelectorAll('[role=switch]')].find(b => b.textContent === 'Sound');
        if (!soundSwitch()) return null;
        const before = soundSwitch().getAttribute('aria-checked');
        soundSwitch().click();
        await wait(100);
        const after = soundSwitch().getAttribute('aria-checked');
        soundSwitch().click();
        await wait(100);
        [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
        await wait(250);
        return { before, after, closed: !document.querySelector('[role=dialog]') };
      });
      check('sound starts off and its button in the menu turns it on', sound?.before === 'false' && sound?.after === 'true' && sound?.closed, JSON.stringify(sound));
      // Auto rule-out is on unless the player turned it off: this run's Chrome profile is new, so nothing is stored yet.
      await evaluate(async () => {
        document.querySelector('button[aria-label="Menu"]')?.click();
        await new Promise(resolve => setTimeout(resolve, 250));
      });
      await screenshot('02-menu-fresh-profile.png');
      const fresh = await autoSwitch(false);
      check(`a new profile (nothing stored) starts with Auto rule-out on, and its switch turns it off and stores 'off'`, fresh.storedBefore === null && fresh.before === 'true' && fresh.after === 'false' && fresh.storedAfter === 'off', JSON.stringify(fresh));
      await loadBoard();
      const storedOff = await autoSwitch(true);
      check(`a stored 'off' starts off after a reload, and the switch turns it back on`, storedOff.storedBefore === 'off' && storedOff.before === 'false' && storedOff.after === 'true' && storedOff.storedAfter === 'on', JSON.stringify(storedOff));
      await loadBoard();
      const storedOn = await autoSwitch(false); // left off: round 1's grid checks below run as before
      check(`a stored 'on' starts on after a reload`, storedOn.storedBefore === 'on' && storedOn.before === 'true', JSON.stringify(storedOn));
      // ux1: How to play is three steps with "Let's play" in view and the rest in a closed "More tips", which keeps every rule.
      // Step 3 says how to rule out by hand, and with Auto rule-out on also that it's done for you.
      // `keepOpen` leaves the sheet open (the app: block measures it), else "Let's play" closes it.
      const howTo = (keepOpen = false) => evaluate(async keepOpen => {
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        document.querySelector('button[aria-label="Menu"]')?.click();
        await wait(250);
        [...document.querySelectorAll('[role=dialog] button')].find(button => button.textContent.trim() === 'How to play')?.click();
        await wait(700);
        const sheet = document.querySelector('[aria-labelledby="animal-how-title"]');
        if (!sheet) return null;
        const play = [...sheet.querySelectorAll('button')].find(button => button.textContent.trim() === 'Let\'s play');
        const body = sheet.querySelector('[data-how-body]');
        const r = play?.getBoundingClientRect();
        const result = {
          steps: sheet.querySelectorAll('ol[data-how-steps] > li').length,
          playInView: Boolean(r) && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight,
          bodyScrolls: body ? body.scrollHeight > body.clientHeight : null,
          tipsOpen: sheet.querySelector('details[data-more-tips]')?.open ?? null,
          step3: sheet.querySelectorAll('ol[data-how-steps] > li')[2]?.textContent ?? null,
          text: sheet.textContent.replace(/\u2019/g, '\''),
        };
        if (!keepOpen) {
          play?.click();
          await wait(400);
        }
        return result;
      }, keepOpen).catch(() => null);
      const howToChecks = (viewport, auto, seen) => {
        check(`ux1 how-to: at ${viewport}, 3 steps, "Let's play" in view without scrolling and More tips closed`, seen?.steps === 3 && seen.playInView && seen.bodyScrolls === false && seen.tipsOpen === false, JSON.stringify({ ...seen, text: undefined, step3: undefined }));
        const step3 = seen?.step3 ?? '';
        check(`ux1 how-to: at ${viewport} with Auto rule-out ${auto ? 'on' : 'off'}, step 3 says to drag its photo${auto ? ' and that the rest are ruled out for you' : ''}`, /drag its photo/i.test(step3) && /ruled out for you/i.test(step3) === auto, step3);
      };
      const offHowTo = await howTo();
      howToChecks('390x844', false, offHowTo);
      const tipWords = ['scout', 'pencil', 'highlight', 'field guide', 'Auto rule-out', 'wander', 'line gem', 'It\'s this one', 'Sharp eye', 'witness',
        ...(RULES ? [`${RULES.moves} moves`, `${RULES.trailRounds} rounds`, `${RULES.hearts} hearts`] : [])];
      const missingTips = tipWords.filter(word => !offHowTo?.text.toLowerCase().includes(word.toLowerCase()));
      check('ux1 how-to: the sheet (with More tips) keeps every rule: scouting, pencil, highlight, field guide, Auto rule-out, wandering, line gem, naming, Sharp eye, witness gems, moves, rounds and hearts', Boolean(RULES) && Boolean(offHowTo) && missingTips.length === 0, JSON.stringify({ rules: Boolean(RULES), missing: missingTips }));
      const oldWords = offHowTo?.text.match(/On camera|YES|\b(?:tap|hold)\s+an?\s*\?/g) ?? [];
      check('ux1 how-to: no word of the old table is left: no "On camera" row, no "?" to tap', Boolean(offHowTo) && oldWords.length === 0, JSON.stringify(oldWords));
      await autoSwitch(true);
      await setViewport(1280, 800, false);
      howToChecks('1280x800', true, await howTo());
      // S13 playtest: on a short phone the sheet must still fit the screen, its body scrolling, so "Let's play" stays in view.
      await setViewport(360, 640);
      const shortHowTo = await howTo();
      check('ux1 how-to: at 360x640 the sheet fits the screen, "Let\'s play" in view (its body scrolls instead) and More tips closed', Boolean(shortHowTo?.playInView) && shortHowTo.tipsOpen === false, JSON.stringify({ ...shortHowTo, text: undefined, step3: undefined }));
      await autoSwitch(false);
      await setViewport(390, 844);
      await loadBoard();
      // The evidence grid and the board fit a small phone (iPhone SE in Safari is 375x548): the board keeps at least 210 px.
      const fit = await evaluate(() => {
        const grid = document.querySelector('table[aria-label="Evidence"]')?.getBoundingClientRect();
        const board = document.querySelector('section[aria-label="Game board"]')?.getBoundingClientRect();
        return grid && board ? { viewport: [innerWidth, innerHeight], grid: Math.round(grid.height), board: [Math.round(board.width), Math.round(board.height)] } : null;
      });
      check('the evidence grid leaves the board most of the screen', Boolean(fit) && Math.min(...fit.board) >= Math.min(fit.viewport[0] - 8, fit.viewport[1] - 340), JSON.stringify(fit));
      // The same on an iPhone SE in Safari (375x548), then back.
      await page('Emulation.setDeviceMetricsOverride', { width: 375, height: 548, deviceScaleFactor: 2, mobile: true });
      await sleep(800);
      const small = await evaluate(() => {
        const grid = document.querySelector('table[aria-label="Evidence"]')?.getBoundingClientRect();
        const board = document.querySelector('section[aria-label="Game board"]')?.getBoundingClientRect();
        return grid && board ? { viewport: [innerWidth, innerHeight], grid: Math.round(grid.height), board: [Math.round(board.width), Math.round(board.height)] } : null;
      });
      await screenshot('02-board-375x548.png');
      check('on a 375x548 phone the board keeps at least 210 px', Boolean(small) && Math.min(...small.board) >= 210, JSON.stringify(small));
      // 351px wide and under (`narrow`, globals.css): the grid shows initials for the names, fitting beside the cards.
      await page('Emulation.setDeviceMetricsOverride', { width: 320, height: 720, deviceScaleFactor: 2, mobile: true });
      await sleep(800);
      const narrow = await evaluate(() => {
        const grid = document.querySelector('table[aria-label="Evidence"]');
        const board = document.querySelector('section[aria-label="Game board"]')?.getBoundingClientRect();
        const rows = [...(grid?.querySelectorAll('tr[data-suspect]') ?? [])].map(row => Math.round(row.getBoundingClientRect().height));
        const initials = [...(grid?.querySelectorAll('[data-name] [aria-hidden]') ?? [])].map(name => ({ text: name.textContent, shown: name.getClientRects().length > 0, fits: name.parentElement.scrollWidth <= name.parentElement.clientWidth }));
        return grid && board ? { viewport: [innerWidth, innerHeight], rows, initials, board: [Math.round(board.width), Math.round(board.height)] } : null;
      });
      await screenshot('02-board-320x720.png');
      check('on a 320px-wide phone the grid shows names as initials that fit, its rows keep one height and the board keeps at least 280 px', Boolean(narrow) && narrow.initials.length === 5 && narrow.initials.every(name => name.shown && name.fits && name.text) && Math.max(...narrow.rows) - Math.min(...narrow.rows) <= 1 && Math.min(...narrow.board) >= 280, JSON.stringify(narrow));
      // Board size beats grid reflow (owner, PR #44): the grid can't squeeze the gems. Floors measured 2026-11-02, the same on seeds 7, 11, 23.
      const sizes = [];
      for (const [width, height, floor] of [[320, 720, 40], [340, 720, 46], [351, 720, 47], [352, 720, 48], [360, 740, 49], [375, 548, 35], [375, 667, 44], [390, 844, 53]]) {
        await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
        await sleep(800);
        const size = await evaluate(() => {
          const [left, right] = [window.__cc.cellCenter(0, 0), window.__cc.cellCenter(1, 0)];
          const grid = document.querySelector('table[aria-label="Evidence"]');
          const rows = [...grid.querySelectorAll('tr[data-suspect]')].map(row => row.getBoundingClientRect().height);
          const notes = document.querySelector('button[data-flight-target="notes"]');
          return { gem: Math.round(right.x - left.x), rowSpread: Math.max(...rows) - Math.min(...rows), notesClip: notes.scrollWidth - notes.clientWidth };
        });
        sizes.push({ viewport: [width, height], floor, ...size });
        check(`at ${width}x${height} the gems stay at least ${floor} px, the grid's rows one height and the notes button unclipped`, size.gem >= floor && size.rowSpread <= 1 && size.notesClip <= 0, JSON.stringify(size));
      }
      await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(800);
      // ux7: on phones the status row sits between the grid and the board, and the board keeps its height (390 at 390x844,
      // 341 at 360x640); the field guide hangs from the status row's top, so it is 480 / 397 tall.
      const phoneOrder = {};
      for (const [width, height, boardHeight, guideHeight] of [[390, 844, 390, 480], [360, 640, 341, 397]]) {
        await setViewport(width, height);
        await sleep(800);
        const seen = await evaluate(async () => {
          const rect = el => { const r = el?.getBoundingClientRect(); return r && el.getClientRects().length > 0 ? { top: Math.round(r.top * 10) / 10, bottom: Math.round(r.bottom * 10) / 10, height: Math.round(r.height * 10) / 10 } : null; };
          const ticker = rect(document.querySelector('button[aria-label="Pause the clue line"]'));
          const row = rect(document.querySelector('[data-status-row]'));
          const board = rect(document.querySelector('section[aria-label="Game board"]'));
          const id = document.querySelector('table[aria-label="Evidence"] tr[data-suspect]')?.dataset.suspect;
          let guide = null;
          if (id) {
            await window.__holdPill(id);
            const drawer = () => document.querySelector('[role=dialog] > .rounded-t-m');
            // The drawer slides up: wait until its top holds still for a few frames.
            let last = null;
            for (let still = 0, i = 0; still < 3 && i < 60; i++) {
              await new Promise(res => requestAnimationFrame(res));
              const top = drawer()?.getBoundingClientRect().top ?? null;
              still = top !== null && top === last ? still + 1 : 0;
              last = top;
            }
            guide = rect(drawer());
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            await window.__until(() => !document.querySelector('[role=dialog]'), 3000);
          }
          return { ticker, row, board, guide, closed: !document.querySelector('[role=dialog]') };
        }).catch(error => ({ error: String(error) }));
        phoneOrder[`${width}x${height}`] = seen;
        check(`ux7 order: at ${width}x${height} the board keeps its height (${boardHeight} px)`, seen.board && Math.abs(seen.board.height - boardHeight) <= 0.5, JSON.stringify(seen));
        if (width === 390) check('ux7 order: at 390x844 the status line sits above the board', Boolean(seen.ticker && seen.row && seen.board && seen.ticker.top >= seen.row.top && seen.row.bottom <= seen.board.top + 0.5), JSON.stringify(seen));
        check(`ux7 order: at ${width}x${height} the field guide starts at the status row's top and keeps its height (${guideHeight} px)`, Boolean(seen.row && seen.guide && seen.closed && Math.abs(seen.guide.top - seen.row.top) <= 1 && Math.abs(seen.guide.height - guideHeight) <= 1), JSON.stringify(seen));
      }
      // ux6: the grid's corner holds the menu button and "N moves left", on one line, and nothing else; it is no taller than
      // a column header (so the board and the gem floors don't move). Narrow phones (under 352) keep "N moves"; at 320 the
      // corner may grow to 80 px. The menu says the rest: the place, which animal, the hearts, each question's gems.
      const topBar = () => evaluate(() => {
        // The text a reader sees: text nodes outside anything hidden or sr-only (a 1px absolute box), spaces collapsed.
        const hidden = (node, root) => {
          for (let el = node.parentElement; el && el !== root.parentElement; el = el.parentElement) {
            const style = getComputedStyle(el), r = el.getBoundingClientRect();
            if (style.display === 'none' || style.visibility === 'hidden' || (style.position === 'absolute' && r.width <= 1 && r.height <= 1)) return true;
          }
          return false;
        };
        const seen = el => {
          if (!el) return null;
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let text = '';
          for (let node = walker.nextNode(); node; node = walker.nextNode()) if (!hidden(node, el)) text += node.nodeValue;
          const lineHeight = Math.max(...[el, ...el.querySelectorAll('*')].map(child => { const style = getComputedStyle(child); return style.lineHeight === 'normal' ? 1.2 * parseFloat(style.fontSize) : parseFloat(style.lineHeight); }));
          const r = el.getBoundingClientRect();
          return { text: text.replace(/\s+/g, ' ').trim(), height: Math.round(r.height * 10) / 10, lineHeight, oneLine: r.height < 1.5 * lineHeight, fits: el.scrollWidth <= el.clientWidth, right: r.right };
        };
        const corner = document.querySelector('button[aria-label="Menu"]')?.closest('td');
        const th = [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag] > button')].map(button => button.getBoundingClientRect().height);
        const box = corner?.getBoundingClientRect();
        const moves = seen(corner?.querySelector('[data-moves]'));
        if (moves) moves.inCorner = Boolean(box) && moves.right <= box.right + 0.5;
        return { moves, all: seen(corner)?.text ?? null, corner: corner?.firstElementChild ? Math.round(corner.firstElementChild.getBoundingClientRect().height * 10) / 10 : null, th: th.length ? Math.round(Math.max(...th) * 10) / 10 : null };
      }).catch(error => ({ error: String(error) }));
      const trailRounds = RULES?.trailRounds ?? 5;
      const bars = {};
      for (const [width, height, kind] of [[390, 844, 'full'], [360, 800, 'full'], [360, 640, 'full'], [352, 720, 'full'], [352, 800, 'full'], [340, 720, 'narrow'], [351, 720, 'narrow'], [320, 720, 'tiny']]) {
        await setViewport(width, height);
        await sleep(800);
        const bar = await topBar();
        bars[`${width}x${height}`] = bar;
        const words = kind === 'full' ? 'N moves left' : 'N moves';
        check(`ux6 corner: at ${width}x${height} it reads "${words}" on one line, and nothing else`,
          (kind === 'full' ? /^\d+ moves? left$/ : /^\d+ moves?$/).test(bar.moves?.text ?? '') && bar.moves.oneLine && bar.moves.fits && bar.moves.inCorner && bar.all === bar.moves.text, JSON.stringify(bar));
        check(`ux6 corner: at ${width}x${height} the corner is ${kind === 'tiny' ? 'at most 80 px tall' : 'no taller than a column header'}`, bar.corner !== null && (kind === 'tiny' ? bar.corner <= 80 : bar.th !== null && bar.corner <= bar.th + 0.5), JSON.stringify({ corner: bar.corner, th: bar.th }));
        if (width !== 390 && kind !== 'tiny') continue;
        const menu = await evaluate(async () => {
          const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
          document.querySelector('button[aria-label="Menu"]').click();
          await wait(500);
          const sheet = document.querySelector('[role=dialog]:has(nav[aria-label="Go to"])');
          const text = el => el?.innerText.replace(/\s+/g, ' ').trim() ?? null;
          const seen = {
            title: text(sheet.querySelector('h2')), stats: text(sheet.querySelector('h2 + p')), hearts: sheet.querySelector('h2 + p [role=img]')?.getAttribute('aria-label') ?? null,
            gems: [...sheet.querySelectorAll('[data-menu-gem]')].map(el => ({ tag: el.dataset.menuGem, says: text(el.querySelector('b')), fits: el.scrollWidth <= el.clientWidth })),
            rings: [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => ({ tag: th.dataset.tag, have: th.querySelector('[data-count]')?.dataset.count })),
          };
          sheet.querySelector('button[aria-label="Close"]').click();
          await wait(500);
          return { ...seen, closed: !document.querySelector('[role=dialog]') };
        }).catch(error => ({ error: String(error) }));
        const [allHearts, need] = [RULES?.hearts ?? 3, RULES?.orderSize ?? 20];
        check(`ux6 menu: at ${width}x${height} it names the place, "Animal 1 of ${trailRounds}", the hearts, and each question's gems as its ring has them`,
          menu.title === place.name && menu.stats?.startsWith(`Animal 1 of ${trailRounds}`) && menu.hearts === `${allHearts} of ${allHearts} hearts` && menu.gems?.length === 4 && menu.closed
            && menu.gems.every((gem, i) => gem.fits && gem.tag === menu.rings[i].tag && gem.says === `${menu.rings[i].have} of ${need}`), JSON.stringify(menu));
      }
      // ux4: on wide screens (lg, the 460px sidebar) the photos grow to about 48 px, every animal's name still fits two
      // lines beside one, and so does every column label.
      await setViewport(1280, 800, false);
      await sleep(800);
      const wide = await evaluate(names => {
        const handles = [...document.querySelectorAll('table[aria-label="Evidence"] [data-handle]')].map(handle => Math.round(handle.getBoundingClientRect().width * 10) / 10);
        const name = document.querySelector('table[aria-label="Evidence"] tr[data-suspect] [data-name]');
        const label = name?.firstElementChild;
        const misfits = [];
        if (label) {
          const original = label.textContent;
          try {
            for (const text of names) {
              label.textContent = text;
              if (name.scrollHeight > name.clientHeight || name.scrollWidth > name.clientWidth) misfits.push({ text, scrollHeight: name.scrollHeight, clientHeight: name.clientHeight });
            }
          } finally {
            label.textContent = original;
          }
        }
        return { handles, names: label ? names.length : 0, misfits };
      }, [...names.values()]).catch(error => ({ error: String(error), handles: [], misfits: [] }));
      const wideHeaders = await evaluate(headerMisfits, null).catch(error => [{ error: String(error) }]);
      // ux4 short: the lg rows shrink with the window's height, so the witness-notes sidebar keeps room for its heading and
      // a whole first note (1280x600). Too short for that even at the 40 px floor (1024x400), the notes are a drawer again,
      // opened from the notes button. Every header fits either way.
      const shortWide = {};
      for (const [width, height] of [[1280, 600], [1024, 400]]) {
        await setViewport(width, height, false);
        await sleep(800);
        const seen = await evaluate(async () => {
          const side = document.querySelector('section[aria-labelledby="side-notes"]');
          let fits = null;
          if (side) {
            side.scrollTop = 0;
            const first = side.querySelector('ol > li, p');
            fits = Boolean(first) && first.getBoundingClientRect().bottom <= side.getBoundingClientRect().bottom - parseFloat(getComputedStyle(side).paddingBottom) + 0.5;
          }
          let drawer = null;
          if (!side) {
            document.querySelector('button[data-flight-target="notes"]')?.click();
            await window.__until(() => document.querySelector('[role=dialog]'), 3000).catch(() => null);
            drawer = Boolean([...document.querySelectorAll('[role=dialog]')].some(dialog => /witness notes/i.test(dialog.textContent)));
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            await window.__until(() => !document.querySelector('[role=dialog]'), 3000).catch(() => null);
          }
          return { side: side ? Math.round(side.getBoundingClientRect().height) : null, fits, drawer, row: getComputedStyle(document.documentElement).getPropertyValue('--ev-row').trim() };
        }).catch(error => ({ error: String(error) }));
        seen.headers = await evaluate(headerMisfits, null).catch(error => [{ error: String(error) }]);
        shortWide[`${width}x${height}`] = seen;
        const notes = width === 1280 ? 'the witness-notes sidebar shows its heading and a whole first note' : 'the notes button opens the witness notes in a drawer';
        check(`ux4 short: at ${width}x${height} ${notes}, and every column header fits two lines`,
          (width === 1280 ? seen.fits === true : seen.side === null && seen.drawer === true) && seen.headers.length === 0, JSON.stringify(seen));
      }
      await setViewport(390, 844);
      await sleep(800);
      check('ux4 wide: at 1280x800 every animal photo in the grid is at least 44 px wide', wide.handles.length === 5 && wide.handles.every(width => width >= 44), JSON.stringify(wide.handles));
      check('ux4 wide: at 1280x800 every pool animal\'s name fits two lines beside its photo', wide.names === names.size && wide.misfits.length === 0, JSON.stringify({ names: wide.names, misfits: wide.misfits, error: wide.error }));
      check('ux4 wide: at 1280x800 every column header fits two lines', wideHeaders.length === 0, JSON.stringify(wideHeaders));
      // ux3: each unanswered question has a ring with its count, and says it in words ("3 of 20 gems") for screen readers.
      const rings = await evaluate(() => [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].filter(th => !th.dataset.answer)
        .map(th => ({ tag: th.dataset.tag, have: th.dataset.have, count: th.querySelector('[data-count]')?.dataset.count ?? null, label: th.querySelector('button')?.getAttribute('aria-label') ?? '' })))
        .catch(error => [{ error: String(error) }]);
      const orderSize = RULES?.orderSize ?? 20;
      check(`ux3 ring: at 390x844 each unanswered question's ring has its count, and its name says "N of ${orderSize} gems"`, rings.length > 0 && rings.every(ring => ring.count === ring.have && ring.label.endsWith(` ${ring.have} of ${orderSize} gems`)), JSON.stringify(rings));
      report.layout = { phone: fit, small, narrow, sizes, order: phoneOrder, bars, wide: { handles: wide.handles, misfits: wide.misfits }, rings, shortWide };

      // ux2 / ux7 witness: the status line teaches as the round goes (match -> scout -> compare), holds its teaching while
      // covered or hidden, shows the witness intro once after the match hint's first read, and keeps its ticker promises
      // (a)-(e). A fresh profile (how-to unseen, Auto rule-out on, the default), seed-7 round 1. Fails soft: every check below
      // is recorded once, pass or fail, and the page is handed back at 390x844, Auto rule-out off, round 1 fresh.
      const hints = { steps: {}, error: null, log: [], marks: [] };
      {
        const TICKER = 'button[aria-label="Pause the clue line"]';
        // One sample every 200 ms into window.__tickerLog; window.__tickerMark(what) notes the test's own steps.
        const startRecorder = () => evaluate(TICKER => {
          window.__tickerLog = [];
          window.__tickerMarks = [];
          window.__tickerMark = what => window.__tickerMarks.push({ t: Date.now(), what });
          const shows = el => Boolean(el && el.getClientRects().length > 0);
          const text = el => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
          window.__tickerTimer = setInterval(() => {
            const ticker = document.querySelector(TICKER);
            const stage = ticker?.querySelector('[data-hint-stage]');
            const intro = ticker?.querySelector('[data-witness-intro]');
            let state = null;
            try { state = window.__cc?.state(); } catch { /* the scene isn't up */ }
            window.__tickerLog.push({
              t: Date.now(), visible: shows(ticker), paused: ticker?.getAttribute('aria-pressed') === 'true', dialog: Boolean(document.querySelector('[role=dialog]')),
              line: ticker?.querySelector('[data-line]')?.dataset.line ?? null, now: ticker?.dataset.now ?? null,
              caption: shows(ticker?.querySelector('[data-caption]')),
              stage: shows(stage) ? stage.dataset.hintStage : null, stageText: shows(stage) ? text(stage) : null,
              intro: shows(intro), introText: shows(intro) ? text(intro) : null,
              live: document.querySelector('[data-teach-live]') ? text(document.querySelector('[data-teach-live]')) : null,
              hint: Boolean(state?.hint), movesUsed: state?.movesUsed ?? null,
            });
          }, 200);
        }, TICKER);
        const mark = what => evaluate(what => window.__tickerMark?.(what), what).catch(() => null);
        const samples = () => evaluate(() => window.__tickerLog ?? []).catch(() => []);
        /** Waits up to `ms` for a sample after `since` that passes `ok` (a node-side predicate); returns it or null. */
        const sampleWhere = async (ok, ms, since = Date.now()) => {
          for (const end = Date.now() + ms; Date.now() < end; await sleep(250)) {
            const hit = (await samples()).find(sample => sample.t >= since && ok(sample));
            if (hit) return hit;
          }
          return null;
        };
        const says = (text, hint) => text === HINT_TEXT[hint];
        let initScript = null;
        try {
          // 1. Held while covered: a first visit opens the how-to; it stays open 8 s, then "Let's play".
          ({ identifier: initScript } = await page('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.removeItem('${HOW_TO_KEY}'); localStorage.removeItem('critter-connect:auto-rule-out:v1'); } catch {}` }));
          await setViewport(390, 844);
          await loadBoard();
          await page('Page.removeScriptToEvaluateOnNewDocument', { identifier: initScript });
          initScript = null;
          await startRecorder();
          hints.steps.howToOpen = await evaluate(() => Boolean([...document.querySelectorAll('[role=dialog] button')].find(b => /let's play/i.test(b.textContent))));
          await sleep(8000);
          hints.steps.letsPlay = await evaluate(() => { const play = [...document.querySelectorAll('[role=dialog] button')].find(b => /let's play/i.test(b.textContent)); play?.click(); return Boolean(play); });
          await sleep(300);
          // 2. Held while hidden: below `roomy` the status line isn't drawn.
          await setViewport(375, 548);
          await mark('hidden');
          await sleep(7000);
          // 3. Match, then the witness intro (only after the match hint's first full read).
          await setViewport(390, 844);
          const shownAt = Date.now();
          await mark('shown');
          // (The board's idle caption may come first: it is an event, and the line shows the newest when it uncovers.)
          hints.steps.matchFirst = await sampleWhere(sample => sample.stage === 'match' || sample.intro, 15_000, shownAt);
          hints.steps.intro = await sampleWhere(sample => sample.intro, 20_000, shownAt);
          // 3b. Held while the tab is hidden: the intro stays up past its dwell, then gets a full turn once the tab shows.
          if (hints.steps.intro) {
            const tabHidden = hidden => evaluate(hidden => {
              if (hidden) {
                Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
                Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
              } else {
                delete document.hidden;
                delete document.visibilityState;
              }
              document.dispatchEvent(new Event('visibilitychange'));
            }, hidden);
            await tabHidden(true);
            await mark('tab-hidden');
            await sleep(9000);
            await tabHidden(false);
            await mark('tab-shown');
          }
          hints.steps.afterIntro = hints.steps.intro ? await sampleWhere(sample => sample.stage && !sample.intro, 20_000, hints.steps.intro.t) : null;
          // 4. Scout: fill a question X until its answer stamps, without showing any animal's answer to any question. Only a
          // move's own clear scouts (`nearColorsBy` says exactly what), and only next to an animal still in (animalBoard
          // `scouted`). On a 7x7 board five cards touch nearly every cell, so three of the four the camera didn't catch are
          // ruled out first (all four would end the round as found once they're released): two cards are left to avoid.
          hints.steps.steer = await evaluate(async () => {
            const cc = window.__cc;
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const start = cc.clue();
            const kept = start.suspects.find(id => id !== start.mysteryId);
            const ruledOut = start.suspects.filter(id => id !== start.mysteryId && id !== kept);
            for (const id of ruledOut) { window.__keyMark(id, true); await wait(300); }
            await cc.waitIdle();
            const gems = start.orders.map(order => order.gem);
            const live = id => { const clue = cc.clue(); return !clue.marked.includes(id) && !clue.released.includes(id); };
            // No question's gem next to a card still in, in the move's own clear.
            const quiet = move => !cc.nearColorsBy(move).some(([id, colors]) => live(id) && colors.some(gem => gems.includes(gem)));
            const played = [];
            for (let i = 0; i < 25 && !cc.clue().orders.some(order => order.answer !== null); i++) {
              const have = Object.fromEntries(cc.clue().orders.map(order => [order.gem, order.have]));
              // Prefer clearing the question nearest full, then the biggest clear.
              const value = move => Math.max(-1, ...move.colors.map(gem => have[gem] ?? -1)) * 10 + move.largest;
              const move = cc.validMoves().filter(quiet).sort((x, y) => value(y) - value(x))[0];
              if (!move) break;
              const result = await cc.drag(move, { input: 'touch', timeoutMs: 30_000 });
              played.push({ from: move.from, to: move.to, colors: move.colors, counted: result.counted });
            }
            await window.__gridRest();
            const clue = cc.clue();
            const order = clue.orders.find(other => other.answer !== null);
            return {
              tag: order?.tag ?? null, gem: order?.gem ?? null, mysteryId: clue.mysteryId, kept, ruledOut: ruledOut.filter(id => clue.marked.includes(id)).length,
              moves: played.length, played, stamped: Boolean(order), scouted: Boolean(order?.seen.some(Boolean)),
              // The compare stage's own condition: some answered question already has an answer shown beside a photo.
              compareAlready: clue.orders.some(other => other.answer !== null && other.seen.some(Boolean)), status: clue.status,
            };
          }).catch(error => ({ error: String(error) }));
          const steerDone = Date.now();
          await mark('steered');
          // 4b. A queued event (invariant (b)): the stamp (and any fact before it not yet read) is a fresh fact on the line.
          // Hidden 2.5 s (375x548 is no input, so the board's idle hint still comes 8 s after the move), the line then gives
          // the fact its full turn again (≥ 6 s), so that hint's caption comes in during it and waits for the fresh facts.
          if (hints.steps.steer?.stamped) {
            const lineNow = () => evaluate(TICKER => document.querySelector(TICKER)?.querySelector('[data-line]')?.dataset.line ?? null, TICKER).catch(() => null);
            await setViewport(375, 548);
            await mark('fact-hidden');
            const atHide = await lineNow();
            await sleep(Math.max(0, steerDone + 2500 - Date.now()));
            await setViewport(390, 844);
            await mark('fact-shown');
            hints.steps.queue = { atHide, atShow: await lineNow(), hiddenMs: Date.now() - steerDone };
          }
          const steeredAt = Date.now();
          // (After 4b the line still owes the unseen facts and the queued caption their turns.)
          hints.steps.scout = await sampleWhere(sample => sample.stage === 'scout', 30_000, steeredAt);
          // 5. Compare: scout X next to a card still in whose X answer matches the camera's (the camera animal's always does),
          // so Auto rule-out leaves the kept look-alike in. Failing that, clear next to those cards to bring new gems in.
          hints.steps.scoutX = await evaluate(async ({ tag }) => {
            const cc = window.__cc;
            const played = [];
            for (let i = 0; i < 15; i++) {
              const clue = cc.clue();
              const order = clue.orders.find(other => other.tag === tag);
              if (!order || order.seen.some(Boolean) || clue.status !== 'playing') break;
              const live = id => !clue.marked.includes(id) && !clue.released.includes(id);
              const agrees = id => order.row[clue.suspects.indexOf(id)] === (order.answer === 'yes');
              const targets = clue.suspects.filter(id => live(id) && agrees(id));
              const near = move => cc.nearColorsBy(move);
              const moves = cc.validMoves().filter(move => !near(move).some(([id, colors]) => live(id) && !agrees(id) && colors.includes(order.gem)));
              const move = moves.find(candidate => near(candidate).some(([id, colors]) => targets.includes(id) && colors.includes(order.gem)))
                ?? moves.find(candidate => near(candidate).some(([id]) => targets.includes(id))) ?? moves[0];
              if (!move) break;
              await cc.drag(move, { input: 'touch', timeoutMs: 30_000 });
              played.push({ from: move.from, to: move.to });
            }
            await window.__gridRest();
            const clue = cc.clue();
            const order = clue.orders.find(other => other.tag === tag);
            return { moves: played.length, scouted: Boolean(order?.seen.some(Boolean)), status: clue.status };
          }, hints.steps.steer ?? {}).catch(error => ({ error: String(error) }));
          await mark('scouted');
          hints.steps.compareOn = await sampleWhere(sample => sample.stage === 'compare' && says(sample.stageText, 'compareOn'), 20_000);
          // 6. Pause: a tap holds the line for 9 s (the board's idle hint comes meanwhile; its caption waits). A tap on the board
          // then hides that hint, which withdraws the waiting caption; a second tap on the line moves it on, with no caption.
          // A gem tapped twice (pick, drop) is board input: the idle hint's 8 s start again, so it comes during the pause.
          await evaluate(async () => { const move = window.__cc.validMoves()[0]; if (move) { await window.__cc.tap(move.from, { input: 'touch' }); await window.__cc.tap(move.from, { input: 'touch' }); } }).catch(() => null);
          const pauseAt = Date.now();
          await evaluate(TICKER => document.querySelector(TICKER)?.click(), TICKER);
          await mark('pause');
          await sleep(9000);
          const tapAt = Date.now();
          const boardHint = await evaluate(async () => {
            const shown = window.__cc.state().hint;
            if (shown) { await window.__cc.tap(shown.from, { input: 'touch' }); await window.__cc.tap(shown.from, { input: 'touch' }); }
            return shown;
          }).catch(() => null);
          const resumeAt = Date.now();
          await evaluate(TICKER => document.querySelector(TICKER)?.click(), TICKER);
          await mark('resume');
          await sleep(3000);
          const paused = (await samples()).filter(sample => sample.t >= pauseAt + 400 && sample.t < tapAt);
          const resumed = (await samples()).filter(sample => sample.t >= resumeAt + 400);
          hints.steps.pause = {
            lines: [...new Set(paused.map(sample => sample.line))], samples: paused.length, hintWhilePaused: paused.some(sample => sample.hint), boardHint,
            after: [...new Set(resumed.map(sample => sample.line))], captionAfter: resumed.some(sample => sample.caption),
          };
          // 7. Auto rule-out off (what the round loop expects): the compare hint says to drag the photo instead.
          await mark('auto-off');
          hints.steps.autoOff = await autoSwitch(false);
          hints.steps.compareOff = await sampleWhere(sample => sample.stage === 'compare' && says(sample.stageText, 'compareOff'), 20_000);
          // 8. Notes past lg: the notes drawer opened at 900 px wide, then the window grows to 1280, where the notes sit beside
          // the board and the drawer isn't drawn. Nothing covers the line, so it runs on (facts are in by now).
          await setViewport(900, 844, false);
          await sleep(600);
          hints.steps.notesOpened = await evaluate(async () => {
            document.querySelector('button[data-flight-target="notes"]')?.click();
            return window.__until(() => [...document.querySelectorAll('[role=dialog]')].some(dialog => /witness notes/i.test(dialog.textContent)), 3000);
          }).catch(() => false);
          await sleep(1000);
          await setViewport(1280, 844, false);
          await mark('notes-wide');
          await sleep(18_000);
        } catch (error) {
          hints.error = String(error?.stack ?? error).slice(0, 600);
        }
        hints.log = await samples();
        hints.marks = await evaluate(() => window.__tickerMarks ?? []).catch(() => []);
        await evaluate(() => clearInterval(window.__tickerTimer)).catch(() => null);
        if (initScript) await page('Page.removeScriptToEvaluateOnNewDocument', { identifier: initScript }).catch(() => null);
        const suspectNames = await evaluate(() => window.__cc?.clue()?.suspects ?? []).then(ids => ids.map(id => names.get(id)).filter(Boolean)).catch(() => []);
        // Hand the page back: Auto rule-out off, 390x844, round 1 fresh.
        try {
          if (!hints.steps.autoOff) await autoSwitch(false);
          await setViewport(390, 844);
          await loadBoard();
        } catch (error) {
          hints.error ??= `hand back: ${String(error).slice(0, 300)}`;
        }

        const { log, marks, steps } = hints;
        const markAt = what => marks.find(entry => entry.what === what)?.t ?? null;
        const shownAt = markAt('shown');
        const hiddenAt = markAt('hidden');
        const hiddenSamples = log.filter(sample => hiddenAt && shownAt && sample.t >= hiddenAt + 400 && sample.t < shownAt);
        check('ux2 hints: held while the how-to covers it or the status line is hidden (375x548, 7 s: no hint drawn), then the match hint shows at 390x844',
          Boolean(steps.howToOpen && steps.letsPlay) && hiddenSamples.length >= 20 && hiddenSamples.every(sample => !sample.stage) && steps.matchFirst?.stage === 'match' && !steps.matchFirst.intro,
          JSON.stringify({ howToOpen: steps.howToOpen, letsPlay: steps.letsPlay, hidden: hiddenSamples.length, drawn: hiddenSamples.filter(sample => sample.stage).length, first: steps.matchFirst, error: hints.error }));
        check('ux2 hints: no question answered: the match hint points to matching gems',
          Boolean(steps.matchFirst?.stage === 'match' && says(steps.matchFirst.stageText, 'match')), JSON.stringify(steps.matchFirst));
        check('ux2 hints: a question answered, none of its answers shown: the scout hint points to matching next to an animal\'s photo',
          Boolean(steps.scout && says(steps.scout.stageText, 'scout')), JSON.stringify({ steer: steps.steer, scout: steps.scout }));
        check('ux2 hints: an answer shown beside a photo, Auto rule-out on: the compare hint says the rest are ruled out for you',
          Boolean(steps.compareOn && says(steps.compareOn.stageText, 'compareOn')), JSON.stringify({ scoutX: steps.scoutX, compare: steps.compareOn }));
        check('ux2 hints: with Auto rule-out off the compare hint says to drag the photo right',
          Boolean(steps.autoOff?.after === 'false' && steps.compareOff && says(steps.compareOff.stageText, 'compareOff')), JSON.stringify({ autoOff: steps.autoOff, compare: steps.compareOff }));
        const ORDER = ['match', 'scout', 'compare'];
        const stagesSeen = log.map(sample => sample.stage).filter(Boolean).filter((stage, i, all) => stage !== all[i - 1]);
        check('ux2 hints: the stages never go back and cover match, scout and compare, in that order',
          sameList([...new Set(stagesSeen)], ORDER) && stagesSeen.every((stage, i) => i === 0 || ORDER.indexOf(stage) > ORDER.indexOf(stagesSeen[i - 1])), JSON.stringify(stagesSeen));
        const teachTexts = [...new Set(log.flatMap(sample => [sample.stageText, sample.introText, sample.live]).filter(Boolean))];
        const named = name => new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        const giveaways = teachTexts.filter(text => /\d/.test(text) || suspectNames.some(name => named(name).test(text)));
        check('ux2 hints: no hint or teaching text names an animal or holds a digit',
          teachTexts.length >= 3 && suspectNames.length === 5 && giveaways.length === 0, JSON.stringify({ texts: teachTexts, names: suspectNames, giveaways }));
        const pause = steps.pause;
        check('ux2 hints: a tap pauses the line for 9 s (the idle caption waits); a caption withdrawn meanwhile never shows, and another tap moves the line on',
          Boolean(pause && pause.samples >= 35 && pause.lines.length === 1 && pause.lines[0] !== null && pause.hintWhilePaused && pause.boardHint && pause.after.length > 0 && pause.after[0] !== pause.lines[0] && !pause.captionAfter),
          JSON.stringify(pause ?? null));
        // The board's idle hint, whenever it came up on a visible, unpaused line with nothing open, is captioned within 1.5 s.
        // (Over a fact, within 1.5 s of the facts leaving the line: fresh facts keep their turns, and the caption comes right
        // after them. Not a hint a scripted move hid within 400 ms of that: its caption is withdrawn with it, by design.)
        const lasted = i => (log.slice(i).find(sample => !sample.hint)?.t ?? Infinity) - log[i].t;
        const due = i => log[i].line?.startsWith('fact:') ? (log.slice(i).find(sample => !sample.line?.startsWith('fact:'))?.t ?? Infinity) : log[i].t;
        const hintStarts = log.map((sample, i) => ({ ...sample, from: due(i), i }))
          .filter(({ i, from, ...sample }) => sample.hint && !log[i - 1]?.hint && Number.isFinite(from) && lasted(i) >= from - sample.t + 400 && sample.visible && !sample.paused && !sample.dialog);
        const uncaptioned = hintStarts.filter(start => !log.some(sample => sample.caption && sample.t >= start.t && sample.t <= start.from + 1500));
        check('ux2 hints: each time the board\'s idle hint shows, the status line captions it within 1.5 s',
          hintStarts.length >= 1 && uncaptioned.length === 0, JSON.stringify({ hints: hintStarts.length, uncaptioned: uncaptioned.map(sample => sample.t - log[0].t) }));

        // Timeline invariants over the recorded samples. Runs: consecutive samples on one line.
        const runs = [];
        for (const sample of log) {
          if (runs.at(-1)?.line === sample.line) runs.at(-1).samples.push(sample);
          else runs.push({ line: sample.line, samples: [sample] });
        }
        const last = log.at(-1);
        const ended = run => run.samples.at(-1) !== last; // a run cut by the recording's end says nothing
        const span = (run, i) => (runs[i + 1]?.samples[0].t ?? run.samples.at(-1).t) - run.samples[0].t;
        const lineSeen = log.some(sample => sample.line);
        // (a) a fact's first showing gets its full turn.
        const firstFacts = runs.map((run, i) => ({ run, i })).filter(({ run, i }) => run.line?.startsWith('fact:') && ended(run) && runs.findIndex(other => other.line === run.line) === i);
        const shortFacts = firstFacts.filter(({ run, i }) => span(run, i) < 5500).map(({ run, i }) => ({ line: run.line, ms: span(run, i) }));
        check('ux2 hints: invariant (a): each fact\'s first showing lasts at least 5.5 s', firstFacts.length >= 1 && shortFacts.length === 0, JSON.stringify({ facts: firstFacts.length, short: shortFacts }));
        // (b) an event (a said line, h-key) that came in during a fresh fact and is still current when it ends is the next non-fact line.
        const queued = firstFacts.flatMap(({ run, i }) => {
          const atStart = run.samples[0].now;
          const atEnd = run.samples.at(-1).now;
          if (!atEnd?.startsWith('h') || atEnd === atStart || runs[i + 1]?.samples[0].now !== atEnd) return [];
          const next = runs.slice(i + 1).find(other => !other.line?.startsWith('fact:'));
          return [{ fact: run.line, event: atEnd, next: next?.line ?? null }];
        });
        // Step 4b steers one in: the idle hint's caption, during the stamped answer's turn.
        check('ux2 hints: invariant (b): an event that came in during a fresh fact, still current when it ends, is the next line shown', lineSeen && queued.length >= 1 && queued.every(entry => entry.next === `event:${entry.event}`), JSON.stringify({ lineSeen, queued, steer: steps.queue ?? null }));
        // (c) no event shows twice.
        const eventRuns = runs.filter(run => run.line?.startsWith('event:'));
        const repeated = [...new Set(eventRuns.map(run => run.line))].filter(line => eventRuns.filter(run => run.line === line).length > 1);
        check('ux2 hints: invariant (c): no event line shows twice', eventRuns.length >= 1 && repeated.length === 0, JSON.stringify({ events: eventRuns.length, repeated }));
        // (d) the caption goes with the board's hint (within 300 ms of it going).
        let hintGoneAt = null;
        const lateCaptions = [];
        for (const sample of log) {
          if (sample.hint) hintGoneAt = null; else hintGoneAt ??= sample.t;
          if (sample.caption && !sample.hint && hintGoneAt !== null && sample.t - hintGoneAt > 300) lateCaptions.push(sample.t - hintGoneAt);
        }
        check('ux2 hints: invariant (d): no caption shows more than 300 ms after the board\'s hint went', log.some(sample => sample.caption) && lateCaptions.length === 0, JSON.stringify({ captions: log.filter(sample => sample.caption).length, late: lateCaptions }));
        // (e) rest comes back within 16 s of each idle stretch's start (shown again, a move, a resume), till the next start, a hide or a pause. Step 4b's
        // hide isn't followed by a start: the facts it held, then its queued caption, take their turns first, by design.
        const starts = [shownAt, markAt('resume'), ...log.filter((sample, i) => i > 0 && sample.movesUsed !== log[i - 1].movesUsed).map(sample => sample.t)].filter(Boolean).sort((a, b) => a - b);
        const stops = [...starts, markAt('fact-hidden'), markAt('pause'), markAt('auto-off'), last?.t].filter(Boolean);
        const stretches = starts.map(start => ({ start, end: Math.min(...stops.filter(stop => stop > start)) })).filter(({ start, end }) => end - start >= 16_000);
        const noRest = stretches.filter(({ start }) => !log.some(sample => sample.line?.startsWith('rest:') && sample.t >= start && sample.t <= start + 16_000)).map(({ start, end }) => ({ start: start - log[0].t, end: end - log[0].t }));
        check('ux2 hints: invariant (e): the teaching line comes back within 16 s of each idle stretch\'s start', stretches.length >= 1 && noRest.length === 0, JSON.stringify({ stretches: stretches.length, noRest }));

        // ux7 witness: the intro waits for the match hint's full read, shows within 20 s of the line showing, and only once.
        const intro = steps.intro;
        const beforeIntro = intro ? log.filter(sample => sample.t >= shownAt && sample.t < intro.t) : [];
        const matchRead = beforeIntro.filter(sample => sample.line === 'rest:stage-match' && sample.visible && !sample.paused && !sample.dialog).length * 200;
        check('ux7 witness: the intro waits for the match hint\'s full read, then shows within 20 s',
          Boolean(intro && shownAt && intro.t - shownAt <= 20_000 && matchRead >= 4000 && says(intro.introText, 'witness')), JSON.stringify({ afterMs: intro && shownAt ? intro.t - shownAt : null, matchReadMs: matchRead, intro }));
        const introRuns = runs.filter(run => run.samples.some(sample => sample.intro));
        check('ux7 witness: the intro shows once on this page, then the line returns to a stage hint',
          introRuns.length === 1 && Boolean(steps.afterIntro), JSON.stringify({ runs: introRuns.length, after: steps.afterIntro }));
        // A hidden tab holds the line: the intro is still up when the tab shows again (9 s later, past its dwell), and gets
        // a full turn from there: the reading time of its words (`dwellMs` in StatusTicker.tsx), less 0.5 s for the sampling.
        const introTurn = Math.min(8000, Math.max(4000, 1500 + 300 * (intro?.introText ?? '').split(/\s+/).filter(Boolean).length));
        const tabHiddenAt = markAt('tab-hidden');
        const tabShownAt = markAt('tab-shown');
        const whileHidden = log.filter(sample => tabHiddenAt && tabShownAt && sample.t >= tabHiddenAt + 400 && sample.t < tabShownAt);
        const introAfter = tabShownAt ? log.filter(sample => sample.t >= tabShownAt) : [];
        const introLeft = introAfter.find(sample => !sample.intro)?.t ?? null;
        check('ux7 witness: while the tab is hidden the intro holds past its dwell, and gets a full turn once the tab shows',
          whileHidden.length >= 30 && whileHidden.every(sample => sample.intro) && Boolean(introAfter[0]?.intro) && introLeft !== null && introLeft - tabShownAt >= introTurn - 500,
          JSON.stringify({ hidden: whileHidden.length, introWhileHidden: whileHidden.filter(sample => sample.intro).length, introAtShow: introAfter[0]?.intro ?? null, introLeftMs: introLeft && tabShownAt ? introLeft - tabShownAt : null, introTurn }));
        // The notes drawer opened at 900 px, then the window grows to 1280 (no drawer there): the line moves on to a
        // non-event line within 18 s (a line's dwell is at most 8 s; the board's idle caption, an event, may come first).
        const wideAt = markAt('notes-wide');
        const afterWide = wideAt ? log.filter(sample => sample.t >= wideAt + 300) : [];
        const movedOn = afterWide.find(sample => sample.line && sample.line !== afterWide[0].line && !sample.line.startsWith('event:'));
        check('ux2 hints: notes opened at 900 px, then the window widened past lg: the drawer goes and the line moves on',
          Boolean(steps.notesOpened) && afterWide.length >= 60 && afterWide.every(sample => !sample.dialog) && Boolean(movedOn),
          JSON.stringify({ opened: steps.notesOpened, samples: afterWide.length, dialog: afterWide.some(sample => sample.dialog), lines: [...new Set(afterWide.map(sample => sample.line))], movedOnMs: movedOn ? movedOn.t - wideAt : null }));
        // [data-teach-live] says each teaching line the ticker rests on (match hint, intro), apart from 400 ms after a change.
        const changes = runs.map(run => run.samples[0].t);
        const settled = sample => !changes.some(t => sample.t >= t && sample.t < t + 400);
        const teaching = log.filter(sample => sample.line?.startsWith('rest:') && (sample.stageText || sample.introText) && settled(sample));
        const unsaid = teaching.filter(sample => sample.live !== (sample.introText ?? sample.stageText)).map(sample => ({ line: sample.line, live: sample.live }));
        check('ux7 witness: [data-teach-live] says each teaching line shown, the match hint and the intro among them',
          teaching.some(sample => sample.stage === 'match') && teaching.some(sample => sample.intro) && unsaid.length === 0, JSON.stringify({ teaching: teaching.length, unsaid: unsaid.slice(0, 5) }));
        report.hints = { steps, error: hints.error, marks, samples: log.length };
        writeFileSync(path.join(outDir, 'hint-block-log.json'), JSON.stringify({ marks, log }, null, 1));
        if (hints.error) console.log(`hint block: ${hints.error}`);
        console.log(`hint block: steer ${JSON.stringify({ ...steps.steer, played: undefined })}`);
      }

      const journalFinds = new Set();
      let previewChecked = false;
      let sparkleChecked = false;
      let scoutChecked = false;
      let hintChecked = false;
      let lastMove = null; // ux6: [data-moves]'s text with one move left ('' if it wasn't there)
      let notesChecked = false;
      let markShot = false;
      let calledShot = false;
      let autoBackChecked = false;
      // Which of the sort's rules this run really saw decide two rows (real boards, so a run must meet each).
      const sortSaw = { contradiction: false, matches: false, tie: false, ruledOut: false, hiddenWouldMove: false, frozenOutOfOrder: false };
      const noteSort = ({ rows, facts }) => {
        const place = id => rows.indexOf(id);
        for (const a of facts) for (const b of facts) {
          if (a.number >= b.number) continue; // a has the lower number, so it'd be above b if nothing else decided
          const flipped = place(a.id) > place(b.id);
          if (flipped && a.out && !b.out) sortSaw.ruledOut = true;
          if (a.out || b.out) continue;
          if (flipped && a.contradicted && !b.contradicted) sortSaw.contradiction = true;
          if (flipped && a.contradicted === b.contradicted && b.matches > a.matches) sortSaw.matches = true;
          if (!flipped && a.contradicted === b.contradicted && a.matches === b.matches && a.matches > 0) sortSaw.tie = true;
        }
        if (!sameList(sortFacts(facts), sortFacts(facts, fact => fact.cheat))) sortSaw.hiddenWouldMove = true;
      };
      let pagingShot = null;
      /** headerMisfits at each of `viewports` ([width, height, mobile?], tagged with it), then back to 390x844 with the board settled (as the layout checks above). */
      const headerMisfitsAcross = async (labels, viewports = HEADER_VIEWPORTS) => {
        const misfits = [];
        try {
          for (const [width, height, mobile] of viewports) {
            await setViewport(width, height, mobile);
            misfits.push(...(await evaluate(headerMisfits, labels)).map(m => ({ viewport: `${width}x${height}`, ...m })));
          }
        } finally {
          await setViewport(390, 844);
          await sleep(800);
        }
        return misfits;
      };
      const ringSamples = []; // the question rings as gems land, every move of every round
      for (let n = 1; n <= ROUNDS; n++) {
        const start = await evaluate(() => window.__cc.clue());
        const board = await evaluate(() => { const { pins, grid, movesUsed } = window.__cc.state(); return { pins, grid, movesUsed }; });
        const { pins } = board;
        const mysteryName = names.get(start.mysteryId);
        // Plan 055-2: every round starts with a witness gem the player can reach (not under a tile).
        const freeWitness = board.grid.reduce((sum, column, x) => sum + column.filter((gem, y) => gem === 'purple' && !pins.some(([[px, py]]) => px === x && py === y)).length, 0);
        check(`round ${n}: starting board has at least one witness gem on an unpinned cell`, board.movesUsed === 0 && start.movesUsed === 0 && freeWitness >= 1, JSON.stringify({ boardMoves: board.movesUsed, clueMoves: start.movesUsed, freeWitness }));
        check(`round ${n}: 5 suspects, the mystery among them, each pinned on the board`, start.suspects.length === 5 && start.suspects.includes(start.mysteryId)
          && start.suspects.every(id => pins.some(([, pin]) => pin === id)), JSON.stringify(pins));
        check(`round ${n}: starts with the rules' moves`, start.movesLeft === start.moves && start.status === 'playing', `${start.movesLeft} of ${start.moves}, ${start.status}`);
        const corner = ([x, y]) => (x === 0 || x === 6) && (y === 0 || y === 6);
        check(`round ${n}: tiles at least 3 apart and never in a corner`, pins.every(([a]) => !corner(a) && pins.every(([b]) => a === b || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) >= 3)));
        const screen = await evaluate(() => ({
          rows: [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')].map(row => Number(row.dataset.suspect)),
          columns: [...document.querySelectorAll('table[aria-label="Evidence"] th[data-tag]')].map(th => th.dataset.tag),
          caption: document.querySelector('table[aria-label="Evidence"] caption')?.textContent ?? '',
          matched: document.querySelectorAll('table[aria-label="Evidence"] tr[data-match]').length,
          named: [...document.querySelectorAll('table[aria-label="Evidence"] button[data-pill]')].filter(pill => /on camera/i.test(pill.getAttribute('aria-label'))).length,
        }));
        check(`round ${n}: the evidence grid has a row per suspect and a column per clue`, screen.rows.join() === start.suspects.join() && screen.columns.join() === start.orders.map(order => order.tag).join(), JSON.stringify(screen));
        // A yes/no trait's `no` is recorded, never asked (plan 055: trees:no).
        check(`round ${n}: no column asks a "no" value`, screen.columns.every(tag => !tag.endsWith(':no')), screen.columns.join());
        check(`round ${n}: the grid doesn't name the mystery while it's hidden`, screen.caption.startsWith('One of these 5 animals is on camera.') && !screen.caption.includes(mysteryName) && screen.matched === 0 && screen.named === 0, JSON.stringify({ caption: screen.caption, matched: screen.matched, named: screen.named }));
        const fitSizes = HEADER_VIEWPORTS.map(size => size.join('x')).join(', ');
        const misfitHeaders = await headerMisfitsAcross(null);
        check(`round ${n}: every evidence header fits two lines of its column at ${fitSizes}`, misfitHeaders.length === 0, JSON.stringify(misfitHeaders));
        const unasked = await evaluate(() => [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => th.querySelector('span.line-clamp-2')?.textContent.trim() ?? '').filter(label => !label.endsWith('?')));
        check(`ux3 labels: round ${n}: every evidence header reads as a question (ends in "?")`, unasked.length === 0, JSON.stringify(unasked));
        if (n === 1) {
          // ux3: every column label the game has (COLUMN_LABEL) is a question that fits two lines, phones and desktop.
          const labels = COLUMN_LABEL ? Object.values(COLUMN_LABEL) : null;
          check('ux3 labels: every COLUMN_LABEL value ends in "?"', Boolean(labels) && labels.every(label => label.endsWith('?')), JSON.stringify(labels?.filter(label => !label.endsWith('?')) ?? 'COLUMN_LABEL not exported'));
          const labelViewports = [...HEADER_VIEWPORTS, [1280, 800, false]];
          const misfitLabels = labels ? await headerMisfitsAcross(labels, labelViewports) : null;
          check(`ux3 labels: every COLUMN_LABEL value fits two lines of a column at ${labelViewports.map(([w, h]) => `${w}x${h}`).join(', ')}`, misfitLabels?.length === 0, JSON.stringify(misfitLabels ?? 'COLUMN_LABEL not exported'));
          const tags = FIXED_QUESTION_TAGS && REGIONS ? [...FIXED_QUESTION_TAGS, ...Object.keys(REGIONS).map(key => `region:${key}`)] : null;
          const unlabelled = tags && COLUMN_LABEL ? tags.filter(tag => !COLUMN_LABEL[tag]) : null;
          check('ux3 labels: every fixed question tag and every region has a column label', unlabelled?.length === 0, JSON.stringify(unlabelled ?? 'COLUMN_LABEL, FIXED_QUESTION_TAGS or REGIONS missing'));
        }
        if (n === 1) {
          // Tap an animal's tile: it's picked in the grid (its actions in the status line); tap again to drop it.
          const tile = await evaluate(async () => {
            const [[cell, id]] = window.__cc.state().pins;
            await window.__cc.tap(cell, { input: 'touch' });
            await new Promise(resolve => setTimeout(resolve, 200));
            return { cell, id, picked: window.__pill(id)?.getAttribute('aria-pressed') === 'true' };
          });
          await screenshot('02a-picked.png');
          const dropped = await evaluate(async ([cell, id]) => {
            await window.__cc.tap(cell, { input: 'touch' });
            await new Promise(resolve => setTimeout(resolve, 200));
            return window.__pill(id)?.getAttribute('aria-pressed') === 'false';
          }, [tile.cell, tile.id]);
          check('tapping an animal\'s tile picks it in the grid; tapping it again drops it', tile.picked && dropped, JSON.stringify({ ...tile, dropped }));
          // Plan 045: every suspect answer starts hidden; tapping one pencils a guess (yes, no, blank) that changes no rule.
          const pencil = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const grid = document.querySelector('table[aria-label="Evidence"]');
            const hidden = grid.querySelectorAll('tr[data-suspect] td[data-hidden]').length;
            const cell = grid.querySelector('tr[data-suspect] td[data-hidden]');
            const id = Number(cell.closest('tr').dataset.suspect);
            const tag = cell.dataset.tag;
            const at = () => grid.querySelector(`tr[data-suspect="${id}"] td[data-tag="${tag}"]`);
            const before = JSON.stringify({ ...window.__cc.clue(), pencil: null });
            const steps = [];
            for (let i = 0; i < 3; i++) { at().querySelector('button').click(); await wait(150); steps.push(at().dataset.pencil); }
            const clue = window.__cc.clue();
            return { hidden, steps, same: JSON.stringify({ ...clue, pencil: null }) === before, cleared: Object.keys(clue.pencil).length === 0, stillHidden: at().hasAttribute('data-hidden') };
          });
          check('every suspect answer starts hidden', pencil.hidden === 20, `${pencil.hidden} hidden`);
          check('tapping a hidden answer pencils yes, then no, then blank, and changes no rule', pencil.steps.join() === 'yes,no,' && pencil.same && pencil.cleared && pencil.stillHidden, JSON.stringify(pencil));
          // Holding an answer cell highlights it (no pencil) and glows its gem on the board next to that animal only; holding again clears both.
          const highlight = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const grid = document.querySelector('table[aria-label="Evidence"]');
            const first = grid.querySelector('tr[data-suspect] td[data-hidden]');
            const id = first.closest('tr').dataset.suspect;
            const tag = first.dataset.tag;
            const at = () => grid.querySelector(`tr[data-suspect="${id}"] td[data-tag="${tag}"]`);
            const gem = window.__cc.clue().orders.find(order => order.tag === tag).gem;
            // The board's last glow: this gem next to this animal only, nothing board-wide (the header gem stays plain).
            const glow = () => {
              const last = window.__cc.events(200).filter(e => e.name === 'clue-board-highlight').at(-1)?.payload;
              const near = last?.near.find(([other]) => String(other) === id)?.[1] ?? [];
              return { near: near.includes(gem), all: (last?.all.length ?? 0) > 0, header: Boolean(grid.querySelector(`th[data-tag="${tag}"] .ev-glow`)) };
            };
            const hold = async () => {
              const button = at().querySelector('button');
              const r = button.getBoundingClientRect();
              const opts = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, pointerType: 'touch' };
              const was = at().hasAttribute('data-highlight');
              button.dispatchEvent(new PointerEvent('pointerdown', opts));
              await window.__until(() => at().hasAttribute('data-highlight') !== was);
              const during = at().hasAttribute('data-highlight');
              button.dispatchEvent(new PointerEvent('pointerup', opts));
              button.click();
              await window.__until(() => window.__cc.clue().highlight.length === (was ? 0 : 1));
              await wait(200);
              return during;
            };
            const during = await hold();
            const on = { during, cell: at().dataset.highlight === 'true', glow: glow(), pencil: at().dataset.pencil, state: window.__cc.clue().highlight.join() };
            await hold();
            return { on, off: { cell: at().hasAttribute('data-highlight'), glow: glow(), pencil: at().dataset.pencil, state: window.__cc.clue().highlight.length }, key: `${id}:${tag}` };
          });
          check('holding an answer cell highlights it (before release) and glows its gem (no pencil); holding again clears it',
            highlight.on.during && highlight.on.cell && highlight.on.glow.near && !highlight.on.glow.all && !highlight.on.glow.header && highlight.on.pencil === '' && highlight.on.state === highlight.key
              && !highlight.off.cell && !highlight.off.glow.near && highlight.off.pencil === '' && highlight.off.state === 0,
            JSON.stringify(highlight));
          // Holding a question's gem up top highlights it and glows its gem board-wide; holding again clears it (opens no sheet).
          const column = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const head = document.querySelector('table[aria-label="Evidence"] thead th[data-tag]');
            const tag = head.dataset.tag;
            const gem = window.__cc.clue().orders.find(order => order.tag === tag).gem;
            const all = () => (window.__cc.events(200).filter(e => e.name === 'clue-board-highlight').at(-1)?.payload.all ?? []).includes(gem);
            const hold = async () => {
              const button = head.querySelector('button');
              const r = button.getBoundingClientRect();
              const opts = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, pointerType: 'touch' };
              const was = head.hasAttribute('data-highlight');
              button.dispatchEvent(new PointerEvent('pointerdown', opts));
              await window.__until(() => head.hasAttribute('data-highlight') !== was);
              button.dispatchEvent(new PointerEvent('pointerup', opts));
              button.click();
              await window.__until(() => window.__cc.clue().highlight.length === (was ? 0 : 1));
              await wait(200);
            };
            await hold();
            const on = { head: head.dataset.highlight === 'true', glow: Boolean(head.querySelector('.ev-glow')), all: all(), sheet: document.querySelectorAll('[role=dialog]').length };
            await hold();
            return { on, off: { head: head.hasAttribute('data-highlight'), all: all(), state: window.__cc.clue().highlight.length } };
          });
          check('holding a question gem highlights it and glows its gems board-wide (no sheet); holding again clears it',
            column.on.head && column.on.glow && column.on.all && column.on.sheet === 0 && !column.off.head && !column.off.all && column.off.state === 0, JSON.stringify(column));
          await screenshot('02a-hidden.png');
          // The field guide offers a pencil mark for each hidden answer.
          const guide = await evaluate(async () => {
            const row = document.querySelector('table[aria-label="Evidence"] tr[data-suspect]');
            await window.__holdPill(row.dataset.suspect);
            const notScouted = document.querySelectorAll('[role=dialog] button[data-pencil-guide="yes"]').length;
            return { hidden: row.querySelectorAll('td[data-hidden]').length, notScouted };
          });
          await sleep(1000); // its photo loads
          await screenshot('02d-field-guide.png');
          const onePage = await evaluate(() => { const box = document.querySelector('[role=dialog] [data-guide-signs]'); return { pages: Number(box?.dataset.guideSigns ?? 0), signs: box?.querySelectorAll('[data-sign-measure] [data-sign]').length ?? 0 }; });
          check('field guide: the 02d shot\'s sheet shows its signs', onePage.signs > 0 && onePage.pages >= 1, JSON.stringify(onePage));
          // Plan 055: the sheet during play, light and dark: its top, then scrolled to the guide's category rows.
          await inThemes(async mode => {
            for (const [shot, rows] of [['02d-field-guide', false], ['02e-field-guide-rows', true]]) {
              await evaluate(rows => {
                if (rows) document.querySelector('[role=dialog] [data-guide-cat] dt')?.scrollIntoView({ block: 'start' });
                else document.querySelector('[role=dialog] [data-guide-swipe]')?.scrollIntoView({ block: 'end' });
              }, rows);
              await sleep(300);
              await screenshot(`${shot}-${mode}.png`);
            }
          });
          await evaluate(() => document.querySelector('[role=dialog] [data-guide-swipe]')?.scrollIntoView({ block: 'end' }));
          await evaluate(async () => {
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            await new Promise(resolve => setTimeout(resolve, 250));
          });
          check('the field guide offers a pencil mark for each hidden answer', guide.hidden > 0 && guide.notScouted === guide.hidden, JSON.stringify(guide));
          // A long press on a row opens its field guide (and doesn't pick it); pencilling there keeps the guide open.
          const held = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const row = document.querySelector('table[aria-label="Evidence"] tr[data-suspect]');
            const id = row.dataset.suspect;
            await window.__holdPill(id);
            const dialog = document.querySelector('[role=dialog]');
            const opened = Boolean(dialog) && window.__pill(id).getAttribute('aria-pressed') === 'false';
            const tag = dialog?.querySelector('button[data-pencil-guide="yes"]') ? [...document.querySelectorAll(`table[aria-label="Evidence"] tr[data-suspect="${id}"] td[data-hidden]`)][0]?.dataset.tag : null;
            dialog?.querySelector('button[data-pencil-guide="yes"]')?.click();
            await wait(200);
            const cell = () => document.querySelector(`table[aria-label="Evidence"] tr[data-suspect="${id}"] td[data-tag="${tag}"]`);
            const pencilled = cell()?.dataset.pencil;
            const stillOpen = Boolean(document.querySelector('[role=dialog]'));
            document.querySelector('[role=dialog] button[data-pencil-guide="yes"]')?.click(); // again: clears it
            await wait(200);
            const cleared = cell()?.dataset.pencil;
            // The grid stays tappable under the guide: pencil there (the guide stays open), and another row switches the guide.
            cell()?.querySelector('button')?.click();
            await wait(200);
            const gridPencil = cell()?.dataset.pencil;
            const openAfterGrid = Boolean(document.querySelector('[role=dialog]'));
            cell()?.querySelector('button')?.click();
            cell()?.querySelector('button')?.click(); // yes -> no -> blank
            await wait(200);
            const other = [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')].find(tr => tr.dataset.suspect !== id);
            other.querySelector('th button').click();
            await wait(400);
            const switched = document.querySelector('[role=dialog] h2')?.textContent ?? '';
            const otherName = other.querySelector('th button').getAttribute('aria-label').replace(/^\d+: /, '').replace(/,.*$/, '');
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            await wait(300);
            if (other.querySelector('button[data-pill]').getAttribute('aria-pressed') === 'true') other.querySelector('button[data-pill]').click(); // drop the pick
            await wait(150);
            return { opened, tag, pencilled, stillOpen, cleared, gridPencil, openAfterGrid, switched, otherName };
          });
          check('a long press on an animal\'s row opens its field guide without picking it', held.opened, JSON.stringify(held));
          check('pencilling in the field guide marks the grid and keeps the guide open', held.pencilled === 'yes' && held.stillOpen && held.cleared === '', JSON.stringify(held));
          check('with the field guide open, pencilling in the grid keeps it open', held.gridPencil === 'yes' && held.openAfterGrid, JSON.stringify(held));
          check('with the field guide open, tapping another row switches the guide to that animal', held.switched.endsWith(held.otherName), JSON.stringify(held));
          // Plan 048: the field guide's photo row follows a sideways drag and flips past a quarter of its width; a short or
          // up-and-down drag doesn't; its numbers, a swipe on its title row and ←/→ switch animals too; neighbours' photos peek.
          const flip = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const heights = new Set();
            const current = () => {
              const h2 = document.querySelector('[role=dialog] h2');
              // drawer height / top of the scrolling body (the photo row sits at its top)
              heights.add(`${Math.round(h2.closest('.rounded-t-m').getBoundingClientRect().height)}/${Math.round(header().nextElementSibling.getBoundingClientRect().top)}`);
              return Number(document.querySelector('[role=dialog] [data-guide-number][aria-current]')?.dataset.guideNumber);
            };
            const drag = async (el, dx, dy = 0, stepMs = 16) => {
              const r = el.getBoundingClientRect();
              const x0 = r.left + r.width / 2, y0 = r.top + 30, steps = 10;
              const at = (type, f) => (type === 'pointerdown' ? el : window).dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x0 + dx * f, clientY: y0 + dy * f, pointerId: 7, pointerType: 'touch', isPrimary: true }));
              at('pointerdown', 0);
              for (let i = 1; i <= steps; i++) { at('pointermove', i / steps); await wait(stepMs); }
              el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x0 + dx, clientY: y0 + dy, pointerId: 7, pointerType: 'touch', isPrimary: true }));
              window.dispatchEvent(new PointerEvent('pointerup', { clientX: x0 + dx, clientY: y0 + dy, pointerId: 7, pointerType: 'touch', isPrimary: true }));
              await wait(450);
            };
            await window.__holdPill(document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').dataset.suspect);
            const row = () => document.querySelector('[role=dialog] [data-guide-swipe]');
            const header = () => document.querySelector('[role=dialog] h2').parentElement.parentElement;
            const neighbours = [2, 5].filter(number => window.__pill(window.__cc.clue().suspects[number - 1])?.querySelector('img')).length;
            const result = { start: current(), neighbours, peeks: row()?.querySelectorAll('[aria-hidden="true"] img').length ?? 0 };
            await drag(row(), -15, 0, 60); result.short = current();
            await drag(row(), -20, 160, 30); result.vertical = current();
            await drag(row(), -160); result.left = current();
            await drag(row(), 160); result.right = current();
            document.querySelector('[role=dialog] [data-guide-number="4"]').click(); await wait(300); result.tapped = current();
            await drag(header(), 120); result.header = current();
            document.querySelector('[role=dialog] [data-guide-number][aria-current]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(300); result.key = current();
            document.querySelector('[role=dialog] [data-guide-number="5"]').click(); await wait(300);
            document.querySelector('[role=dialog] [data-guide-number="5"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(300); result.wrapped = current();
            // The longest name in the content (30 chars) fits whole without moving the body.
            const name = document.querySelector('[role=dialog] [data-guide-name]');
            name.textContent = 'Yangtze Giant Softshell Turtle';
            current();
            result.longName = { clipped: name.scrollWidth > name.clientWidth || name.scrollHeight > name.clientHeight || header().scrollWidth > header().clientWidth };
            result.heights = [...heights];
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            await wait(300);
            const pressed = document.querySelector('table[aria-label="Evidence"] button[data-pill][aria-pressed="true"]');
            if (pressed) pressed.click(); // drop the pick the guide made
            await wait(150);
            return result;
          });
          check('field guide: a short or up-and-down drag of the photo row doesn\'t flip; a long one flips next/previous', flip.start === 1 && flip.short === 1 && flip.vertical === 1 && flip.left === 2 && flip.right === 1, JSON.stringify(flip));
          check('field guide: its numbers jump, a swipe on the title row flips, ←/→ flip and wrap 5 -> 1', flip.tapped === 4 && flip.header === 3 && flip.key === 4 && flip.wrapped === 1, JSON.stringify(flip));
          check('field guide: both neighbours\' photos peek at the sides', flip.peeks === flip.neighbours, JSON.stringify(flip));
          check('field guide: the drawer keeps one height and its photo row one place through all 5 and the longest name', flip.heights.length === 1, JSON.stringify(flip));
          check('field guide: the longest name shows whole', !flip.longName.clipped, JSON.stringify(flip));
          // Plan 058: each of the 5 guides, during play. Signs sit beside the photo in category groups (one icon each), none
          // hidden, none in the guide rows; the guide's own lines for a dealt question stay hidden (plan 045) while that
          // category's signs show.
          let sheetTiles = [];
          const sheets = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            // A category mark as the e2e sees it: its category and its icon's lucide-* class.
            window.__mark = el => { const mark = el.querySelector('[data-category-mark]'); return { cat: mark?.dataset.categoryMark ?? null, icon: [...(mark?.querySelector('svg')?.classList ?? [])].filter(c => c.startsWith('lucide-')).sort().join(' ') }; };
            // The open sheet's signs beside the photo: the measuring list (with chip offsets), the page showing (read once the
            // crossfade has left exactly one), whether it fits the box, the screen-reader list and the pause state.
            window.__signs = async () => {
              const box = () => document.querySelector('[role=dialog] [data-guide-signs]');
              if (!box()) return null;
              await window.__until(() => box().querySelectorAll('[data-sign-page]').length === 1);
              const b = box(), rect = b.getBoundingClientRect(), shown = b.querySelector('[data-sign-page]');
              const groupsOf = (ul, offsets) => [...ul.children].map(li => {
                const chips = [...li.querySelectorAll('[data-sign]')];
                return { cat: li.dataset.signGroup ?? null, first: li.firstElementChild?.dataset.categoryMark ?? null, marks: li.querySelectorAll('[data-category-mark]').length, icon: window.__mark(li).icon, tags: chips.map(chip => chip.dataset.sign), offsetHeight: li.offsetHeight, ...(offsets ? { boxes: chips.map(chip => ({ top: chip.offsetTop, height: chip.offsetHeight })) } : {}) };
              });
              const fits = [...shown.querySelectorAll('[data-sign]')].every(chip => {
                const r = chip.getBoundingClientRect();
                return r.top >= rect.top - 1 && r.bottom <= rect.bottom + 1 && r.left >= rect.left - 1 && r.right <= rect.right + 1 && r.height <= 2 * parseFloat(getComputedStyle(chip).lineHeight);
              });
              const button = b.querySelector('button[aria-label="Pause the signs"]');
              return {
                pages: Number(b.dataset.guideSigns), page: Number(shown.dataset.signPage), height: b.clientHeight,
                all: groupsOf(b.querySelector('[data-sign-measure]'), true), shown: groupsOf(shown, false), fits,
                sr: [...b.querySelectorAll('[data-sign-list] li')].map(li => li.textContent),
                counter: b.previousElementSibling?.querySelector('.font-data')?.textContent ?? null,
                pressed: button?.getAttribute('aria-pressed') ?? null, mark: Boolean(b.previousElementSibling?.querySelector('svg')),
              };
            };
            // Every page of the open sheet's signs, in page order: pause, then turn one page at a time (tap resumes and turns,
            // a second tap pauses again). A tap is pointerdown/up then click, so the photo row's drag guard lets it through.
            const pause = () => document.querySelector('[role=dialog] [data-guide-signs] button[aria-label="Pause the signs"]');
            const tap = el => { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); el.click(); };
            const turn = async () => { tap(pause()); await wait(50); tap(pause()); await wait(450); };
            window.__allPages = async () => {
              const first = await window.__signs();
              if (!first || first.pages < 2) return first ? [first] : [];
              tap(pause()); await wait(50);
              const read = [await window.__signs()];
              for (let k = 1; k < first.pages; k++) { await turn(); read.push(await window.__signs()); }
              return read.sort((a, b) => a.page - b.page);
            };
            // Pauses the open sheet's signs on page k (for a shot) and returns what shows.
            window.__signPage = async k => {
              if (pause().getAttribute('aria-pressed') !== 'true') { tap(pause()); await wait(50); }
              for (let i = 0; i < 5 && (await window.__signs()).page !== k; i++) await turn();
              const { page, pages, pressed, mark, counter } = await window.__signs();
              return { page, pages, pressed, mark, counter };
            };
            // Closes the field guide and drops the pick it made.
            window.__closeGuide = async () => {
              [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
              await wait(300);
              const pressed = document.querySelector('table[aria-label="Evidence"] button[data-pill][aria-pressed="true"]');
              if (pressed) pressed.click();
              await wait(150);
            };
            window.__tiles = [...document.querySelectorAll('table[aria-label="Evidence"] thead th[data-tag]')].map(th => ({ tag: th.dataset.tag, label: th.querySelector('button')?.getAttribute('aria-label') ?? '', ...window.__mark(th) }));
            await window.__holdPill(document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').dataset.suspect);
            const { suspects } = window.__cc.clue();
            const read = [];
            for (let i = 1; i <= suspects.length; i++) {
              document.querySelector(`[role=dialog] [data-guide-number="${i}"]`).click();
              await wait(300);
              const dialog = document.querySelector('[role=dialog]');
              const pages = await window.__allPages();
              read.push({
                id: suspects[i - 1],
                status: window.__cc.clue().status,
                pages,
                all: pages[0]?.all ?? [],
                sr: pages[0]?.sr ?? [],
                outside: [...dialog.querySelectorAll('[data-sign]')].filter(li => !li.closest('[data-guide-swipe] [data-guide-signs]')).length,
                rows: [...dialog.querySelectorAll('[data-guide-cat]')].map(row => ({ cat: row.dataset.guideCat, mark: row.querySelector('dt [data-category-mark]')?.dataset.categoryMark ?? null, lines: row.querySelectorAll('[data-guide-line]').length })),
                linePrefixes: [...dialog.querySelectorAll('[data-guide-line]')].flatMap(line => line.dataset.guideLine.split(' ').filter(Boolean)),
                answers: [...dialog.querySelectorAll('[data-answer-tag]')].map(li => ({ tag: li.dataset.answerTag, ...window.__mark(li) })),
                headings: [...dialog.querySelectorAll('[data-guide-cat] dt')].map(dt => window.__mark(dt)),
              });
            }
            await window.__closeGuide();
            return { read, tiles: window.__tiles };
          }).then(({ read, tiles }) => { sheetTiles = tiles; return read; });
          { const dealt = start.orders.map(order => order.tag.split(':')[0]);
            const groupOf = new Map();
            const bad = sheets.flatMap(sheet => {
              const shown = sheet.all.flatMap(group => group.tags).sort().join();
              // Its raw open tags less every broader sign one of them implies (one badge per fact).
              const raw = openTags.get(sheet.id) ?? [];
              const implied = new Set(raw.flatMap(tag => [...impliedBy(tag)]));
              const want = raw.filter(tag => !implied.has(tag)).sort().join();
              const problems = [];
              if (sheet.status !== 'playing') problems.push('not playing');
              if (sheet.outside > 0) problems.push(`${sheet.outside} outside the box beside the photo`);
              if (shown !== want) problems.push(`shown ${shown} != its signs ${want}`);
              problems.push(...signGroupProblems('all', sheet.all), ...sheet.pages.flatMap(page => signGroupProblems(`page ${page.page}`, page.shown)));
              for (const group of sheet.all) for (const tag of group.tags) {
                if (groupOf.has(tag) && groupOf.get(tag) !== group.cat) problems.push(`${tag} in ${group.cat} here, ${groupOf.get(tag)} elsewhere`);
                groupOf.set(tag, group.cat);
              }
              if (sheet.sr.length !== sheet.all.length || sheet.all.some((group, i) => !sheet.sr[i]?.startsWith(`${CATEGORY_WORD[group.cat]}: `))) problems.push(`screen-reader list ${JSON.stringify(sheet.sr)}`);
              for (const row of sheet.rows) if (row.mark !== row.cat || row.lines === 0) problems.push(`row ${row.cat}: mark ${row.mark}, ${row.lines} lines`);
              return problems.length ? [{ id: sheet.id, problems }] : [];
            });
            check('field guide: signs sit beside the photo, grouped in the guide\'s category order, one icon per group before its chips; none hidden, none in the guide rows', sheets.length === 5 && bad.length === 0, JSON.stringify(bad.length ? bad : sheets.map(sheet => [sheet.id, sheet.all.map(group => `${group.cat}:${group.tags.length}`).join(' '), `${sheet.pages.length} page(s)`])));
            const overflowing = sheets.flatMap(sheet => sheet.pages.filter(page => !page.fits).map(page => `${sheet.id} page ${page.page}`));
            check('field guide: the signs showing fit beside the photo, chips one line tall', overflowing.length === 0, JSON.stringify(overflowing));
            const leaked = sheets.flatMap(sheet => sheet.linePrefixes.filter(prefix => dealt.includes(prefix)).map(prefix => `${sheet.id}:${prefix}`));
            const bearing = sheets.flatMap(sheet => dealt.filter(prefix => sheet.all.some(group => group.cat === CATEGORY[prefix])).map(prefix => `${sheet.id}:${prefix}`));
            check('field guide: a dealt question\'s guide lines stay hidden while its category\'s signs show beside the photo', leaked.length === 0 && bearing.length > 0, JSON.stringify({ dealt, leaked, bearing }));
            // E3: each question tile, its "Its answers" row and its category's guide heading carry the same mark.
            const iconOf = new Map(sheets.flatMap(sheet => sheet.headings).filter(h => h.cat).map(h => [h.cat, h.icon]));
            const mismatched = sheetTiles.flatMap(tile => {
              const problems = [];
              if (tile.cat !== CATEGORY[tile.tag.split(':')[0]] || !tile.icon) problems.push(`tile ${tile.cat} ${tile.icon}`);
              if (!tile.label.startsWith(`${CATEGORY_WORD[tile.cat]}: `)) problems.push(`label "${tile.label}"`);
              for (const sheet of sheets) {
                const row = sheet.answers.find(answer => answer.tag === tile.tag);
                if (!row || row.cat !== tile.cat || row.icon !== tile.icon) problems.push(`${sheet.id} answer ${JSON.stringify(row)}`);
              }
              if (iconOf.has(tile.cat) && iconOf.get(tile.cat) !== tile.icon) problems.push(`heading ${iconOf.get(tile.cat)}`);
              return problems.length ? [{ tag: tile.tag, problems }] : [];
            });
            const headingMatches = sheetTiles.filter(tile => iconOf.get(tile.cat) === tile.icon).length;
            const headingsOneIcon = sheets.every(sheet => sheet.headings.every(h => !iconOf.has(h.cat) || iconOf.get(h.cat) === h.icon));
            // ...and each sign group beside the photo leads with that same icon.
            const tileIcon = new Map(sheetTiles.map(tile => [tile.cat, tile.icon]));
            const groups = sheets.flatMap(sheet => sheet.all.map(group => ({ id: sheet.id, ...group })));
            const groupMismatch = groups.filter(group => !group.icon || (tileIcon.has(group.cat) && tileIcon.get(group.cat) !== group.icon) || (iconOf.has(group.cat) && iconOf.get(group.cat) !== group.icon)).map(group => `${group.id} ${group.cat} ${group.icon}`);
            const groupMatches = groups.filter(group => tileIcon.get(group.cat) === group.icon).length;
            check('each question tile, its answer row, its guide heading and its sign group carry the same category icon', sheetTiles.length === start.orders.length && mismatched.length === 0 && headingsOneIcon && groupMismatch.length === 0, JSON.stringify({ mismatched, groupMismatch, tiles: sheetTiles.map(tile => [tile.tag, tile.cat, tile.icon]) }));
            // A guide hides the dealt questions' lines, so some deals show no heading or sign group in a tile's category.
            checkWhen('a question tile shares its icon with a guide heading and with a sign group', headingMatches > 0 && groupMatches > 0, true, JSON.stringify({ headingMatches, groupMatches })); }
          // Plan 058, paging. Every sheet's signs, read page by page from a fresh guide; `force` pins the box at w x h px
          // (re-split by its ResizeObserver) and lets go after.
          const guideSheets = force => evaluate(async force => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            await window.__holdPill(document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').dataset.suspect);
            const { suspects } = window.__cc.clue();
            const read = [];
            for (let i = 1; i <= suspects.length; i++) {
              document.querySelector(`[role=dialog] [data-guide-number="${i}"]`).click();
              await wait(300);
              const box = document.querySelector('[role=dialog] [data-guide-signs]');
              if (force && box) { Object.assign(box.style, { flex: 'none', width: `${force[0]}px`, height: `${force[1]}px` }); await wait(300); }
              const pages = await window.__allPages();
              if (force && box) box.removeAttribute('style');
              read.push({ id: suspects[i - 1], all: pages[0]?.all ?? [], pages });
            }
            await window.__closeGuide();
            return read;
          }, force);
          // The forced box: 3 chip lines tall (a line is --line-xs 16 px + gap-xxs 4 px: 3 lines 56 px, 4 lines 76 px), so a
          // 2-line group after a 2-line one moves whole; narrow enough that longer groups (4+ lines) split.
          const FORCED = [144, 64];
          const forced = await guideSheets(FORCED);
          { const bad = forced.flatMap(sheet => {
              const problems = pagingProblems(sheet);
              if (sheet.pages.some(page => page.height !== FORCED[1])) problems.push(`box ${sheet.pages.map(page => page.height).join()} px`);
              return problems.length ? [{ id: sheet.id, problems }] : [];
            });
            const paged = forced.filter(sheet => sheet.pages.length > 1);
            checkWhen('field guide: signs that don\'t fit split into pages; each part follows its icon, in category order, and fits; the pages together are the list, in order', paged.length > 0 || forced.length !== 5 || bad.length > 0, forced.length === 5 && paged.length > 0 && bad.length === 0, JSON.stringify(bad.length ? bad : forced.map(sheet => [sheet.id, sheet.pages.map(page => page.shown.map(group => `${group.cat}: ${group.tags.join(' · ')}`).join(' / ')).join(' | ')])));
            const breaks = paged.flatMap(pageBreaks);
            const count = kind => breaks.filter(b => b.kind === kind).length;
            checkWhen('field guide: a sign group that fits on a page starts the next page whole; a longer one breaks at a line and repeats its icon; no break comes early', (count('split') >= 1 && count('move') >= 1) || !breaks.every(b => b.ok), breaks.every(b => b.ok), JSON.stringify({ splits: count('split'), moves: count('move'), bad: breaks.filter(b => !b.ok).length, breaks })); }
          // P3: the sheet with the most signs, its box forced so it pages: the pages turn on their own; a tap pauses (the mark
          // shows, the page holds); another resumes and moves on. The next animal's box starts on page 1, not paused.
          const most = forced.reduce((best, sheet, i) => sheet.all.flatMap(group => group.tags).length > forced[best].all.flatMap(group => group.tags).length ? i : best, 0) + 1;
          const turns = await evaluate(async ({ most, force, wantPages }) => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const box = () => document.querySelector('[role=dialog] [data-guide-signs]');
            const shown = () => Number([...(box()?.querySelectorAll('[data-sign-page]') ?? [])].at(-1)?.dataset.signPage ?? 0);
            const button = () => box()?.querySelector('button[aria-label="Pause the signs"]');
            const state = () => ({ page: shown(), pressed: button()?.getAttribute('aria-pressed') ?? null, mark: Boolean(box()?.previousElementSibling?.querySelector('svg')) });
            const tap = el => { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); el.click(); };
            const number = i => { document.querySelector(`[role=dialog] [data-guide-number="${i}"]`).click(); return wait(300); };
            await window.__holdPill(document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').dataset.suspect);
            await number(most === 1 ? 2 : 1);
            await number(most); // a fresh mount: page 1, not paused
            Object.assign(box().style, { flex: 'none', width: `${force[0]}px`, height: `${force[1]}px` });
            // The sheet may page before the force too: wait for the forced split, then two frames so its ResizeObserver
            // re-split and the page timer's restart have committed before timing the turn.
            await window.__until(() => box().clientHeight === force[1] && Number(box().dataset.guideSigns) === wantPages);
            for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
            const result = { pages: Number(box().dataset.guideSigns), start: state() };
            // SIGN_PAGE_MS 5000 + the SMALL exit (160 ms) + scheduling headroom.
            result.turned = await window.__until(() => shown() === 2, 6200);
            tap(button()); await wait(100);
            result.paused = state();
            await wait(5600);
            result.held = state();
            tap(button());
            await window.__until(() => shown() !== result.held.page, 1000);
            result.resumed = state();
            box().removeAttribute('style');
            await number(most % 5 + 1);
            result.next = box() ? { page: shown(), pressedTrue: Boolean(box().querySelector('[aria-pressed="true"]')) } : null;
            await window.__closeGuide();
            return result;
          }, { most, force: FORCED, wantPages: forced[most - 1].pages.length });
          check('field guide: signs in pages turn on their own, a tap pauses them, another resumes and moves on', turns.pages > 1 && turns.start.page === 1 && turns.start.pressed === 'false' && turns.turned && turns.paused.pressed === 'true' && turns.paused.mark && turns.held.page === turns.paused.page && turns.resumed.pressed === 'false' && !turns.resumed.mark && turns.resumed.page !== turns.held.page && (!turns.next || (turns.next.page === 1 && !turns.next.pressedTrue)), JSON.stringify({ sheet: most, ...turns }));
          // S3: on a 320 px phone the natural box is narrower; long lists page there instead of overflowing.
          await sideNotesAt(320, 720, true);
          const narrow = await guideSheets(null);
          await sideNotesAt(...PHONE);
          { const bad = narrow.flatMap(sheet => { const problems = pagingProblems(sheet); return problems.length ? [{ id: sheet.id, problems }] : []; });
            check('field guide: on a 320 px phone the signs page instead of overflowing: every page fits, groups and icons as at 390, the pages together are the list', narrow.length === 5 && narrow.some(sheet => sheet.pages.length > 1) && bad.length === 0, JSON.stringify(bad.length ? bad : narrow.map(sheet => [sheet.id, sheet.pages.map(page => page.shown.map(group => `${group.cat}: ${group.tags.join(' · ')}`).join(' / ')).join(' | ')]))); }
          // A long press on a board tile opens the field guide too.
          const tileHeld = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const [[cell, id]] = window.__cc.state().pins;
            // Waits on what's on screen, not a fixed time: a busy machine opens the guide late, after a Close click.
            const until = async (ok, ms = 3000) => { for (const end = Date.now() + ms; !ok() && Date.now() < end;) await wait(50); return ok(); };
            await window.__cc.tap(cell, { input: 'touch', holdMs: 700 });
            await until(() => document.querySelector('[role=dialog] h2')?.textContent);
            const title = document.querySelector('[role=dialog] h2')?.textContent ?? '';
            const picked = window.__pill(id)?.getAttribute('aria-pressed') === 'true';
            [...document.querySelectorAll('[role=dialog] button')].find(b => b.getAttribute('aria-label') === 'Close')?.click();
            const closed = await until(() => !document.querySelector('[role=dialog]'));
            return { id, title, picked, closed, held: window.__cc.events(50).some(e => e.name === 'clue-board-tile-hold' && e.payload?.id === id) };
          });
          const slid = await evaluate(async () => {
            const id = window.__cc.clue().suspects[0];
            const gridHeight = () => Math.round(document.querySelector('table[aria-label="Evidence"]').getBoundingClientRect().height);
            const before = gridHeight();
            await window.__slidePill(id, 20);
            const short = window.__cc.clue().marked.includes(id);
            await window.__slidePill(id, 90, 60); // from the name, not the photo
            const fromName = window.__cc.clue().marked.includes(id);
            if (window.__pill(id).getAttribute('aria-pressed') === 'true') window.__pill(id).click();
            const dragged = await window.__slidePill(id, 120);
            const out = window.__cc.clue().marked.includes(id);
            const heightOut = gridHeight();
            await window.__slidePill(id, 120);
            const back = window.__cc.clue().marked.includes(id);
            return { short, fromName, out, back, dragged, picked: window.__pill(id).getAttribute('aria-pressed'), before, heightOut };
          });
          check('while dragged, an animal\'s photo follows the finger over its track', slid.dragged?.moved > 10 && slid.dragged?.track, JSON.stringify(slid.dragged));
          check('ruling an animal out doesn\'t change the grid\'s height (the board keeps its size)', slid.heightOut === slid.before, JSON.stringify(slid));
          check('dragging an animal\'s photo a little does nothing; from its name, nothing; all the way rules it out; again brings it back', !slid.short && !slid.fromName && slid.out && !slid.back && slid.picked === 'false', JSON.stringify(slid));
          check('a long press on a board tile opens that animal\'s field guide without picking it', tileHeld.held && tileHeld.title?.endsWith(names.get(tileHeld.id)) && !tileHeld.picked, JSON.stringify(tileHeld));
          check('its Close button closes that field guide (it would cover the board)', tileHeld.closed, JSON.stringify(tileHeld));
          // The live sort, on the real grid. Ruling out through the keyboard is what changes the order here: it needs no
          // finger, so a finger can be down elsewhere while it happens.
          const [a, b, c, d, e] = start.suspects;
          const sorting = await evaluate(async ([a, b, c, name]) => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const MOVE_MS = 500; // a row's slide and a margin
            const rows = window.__rows;
            const rowOf = id => document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + id + '"]');
            const tops = () => rows().map(id => rowOf(id).getBoundingClientRect().top);
            const result = { start: rows() };
            // Ruled out sinks, with its animation, its number and the keyboard's focus; a second sits below by number; both come back.
            window.__pill(a).focus();
            const pillA = window.__pill(a);
            window.__keyMark(a, true);
            let slid = false;
            for (const end = Date.now() + 300; Date.now() < end;) { await new Promise(resolve => requestAnimationFrame(resolve)); if (getComputedStyle(rowOf(a)).transform !== 'none') slid = true; }
            await wait(MOVE_MS);
            const atRest = tops();
            result.oneOut = { rows: rows(), slid, focusKept: document.activeElement === pillA && pillA.isConnected, inOrderOnScreen: atRest.every((top, i) => i === 0 || top > atRest[i - 1]), label: pillA.getAttribute('aria-label'), card: pillA.querySelector('.animal-card-num')?.textContent };
            window.__keyMark(b, true);
            await wait(MOVE_MS);
            result.twoOut = rows();
            window.__keyMark(b, false);
            await wait(MOVE_MS);
            // b now sits on a's old row. Everything still works on a row that moved.
            const cell = () => rowOf(b).querySelector('td[data-hidden]');
            const tag = cell().dataset.tag;
            const at = () => rowOf(b).querySelector('td[data-tag="' + tag + '"]');
            const before = rows();
            at().querySelector('button').click();
            await wait(200);
            result.moved = { first: before[0], pencil: at().dataset.pencil, afterPencil: rows() };
            at().querySelector('button').click();
            await wait(100);
            at().querySelector('button').click();
            await wait(200);
            result.moved.pencilCleared = at().dataset.pencil;
            const hold = async () => {
              const button = at().querySelector('button');
              const r = button.getBoundingClientRect();
              const opts = { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, pointerType: 'touch' };
              const was = at().hasAttribute('data-highlight');
              button.dispatchEvent(new PointerEvent('pointerdown', opts));
              await window.__until(() => at().hasAttribute('data-highlight') !== was);
              button.dispatchEvent(new PointerEvent('pointerup', opts));
              button.click();
              await wait(200);
            };
            await hold();
            result.moved.highlight = at().dataset.highlight === 'true';
            await hold();
            result.moved.highlightCleared = !at().hasAttribute('data-highlight');
            at().querySelector('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }));
            await wait(150);
            result.moved.keyHighlight = at().dataset.highlight === 'true';
            at().querySelector('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }));
            await wait(150);
            await window.__holdPill(b);
            result.moved.guide = { title: document.querySelector('[role=dialog] h2')?.textContent ?? '', number: document.querySelector('[role=dialog] [data-guide-number][aria-current]')?.dataset.guideNumber ?? null, wanted: name };
            [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
            await wait(300);
            result.moved.rows = rows();
            window.__keyMark(a, false);
            await wait(MOVE_MS);
            result.back = rows();
            // A finger down on another row holds the order until it lifts: a long press on a name, a photo slide, a hold on a cell.
            const fingerOn = async (press, lift, heldMs) => {
              const before = rows();
              press();
              await wait(50);
              window.__keyMark(b, true);
              await wait(heldMs);
              const held = rows();
              lift();
              await wait(MOVE_MS);
              const after = rows();
              window.__keyMark(b, false);
              await wait(MOVE_MS);
              return { before, held, after, back: rows() };
            };
            const pill = window.__pill(c);
            const box = pill.getBoundingClientRect();
            const pointer = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' }));
            const midY = box.top + box.height / 2;
            result.name = await fingerOn(() => pointer(pill, 'pointerdown', box.left + 60, midY), () => pointer(pill, 'pointerup', box.left + 60, midY), 650);
            [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
            await wait(300);
            const slidePill = window.__pill(c);
            const slideBox = slidePill.getBoundingClientRect();
            result.slide = await fingerOn(() => {
              pointer(slidePill, 'pointerdown', slideBox.left + 10, slideBox.top + slideBox.height / 2);
              pointer(slidePill, 'pointermove', slideBox.left + 26, slideBox.top + slideBox.height / 2); // short of ruling it out
            }, () => pointer(slidePill, 'pointerup', slideBox.left + 26, slideBox.top + slideBox.height / 2), 200);
            const hidden = rowOf(c).querySelector('td[data-hidden] button');
            const hiddenBox = hidden.getBoundingClientRect();
            result.cell = await fingerOn(() => pointer(hidden, 'pointerdown', hiddenBox.left + 5, hiddenBox.top + 5), () => pointer(hidden, 'pointerup', hiddenBox.left + 5, hiddenBox.top + 5), 200);
            result.marked = window.__cc.clue().marked;
            return result;
          }, [a, b, c, names.get(b)]);
          const card = start.suspects;
          check('the sort: ties keep the cards\' order at the start', sameList(sorting.start, card), JSON.stringify(sorting.start));
          check('the sort: a ruled-out animal sinks below the others, keeping its number and the keyboard\'s focus', sameList(sorting.oneOut.rows, [b, c, d, e, a]) && sorting.oneOut.focusKept && sorting.oneOut.inOrderOnScreen && sorting.oneOut.label.startsWith('1: ') && sorting.oneOut.card === '1', JSON.stringify(sorting.oneOut));
          check('the sort: a row slides to its new place', sorting.oneOut.slid, JSON.stringify(sorting.oneOut));
          check('the sort: two ruled out sit by number under the others', sameList(sorting.twoOut, [c, d, e, a, b]), JSON.stringify(sorting.twoOut));
          check('the sort: taking a mark back returns the row to its place', sameList(sorting.back, card), JSON.stringify(sorting.back));
          { const m = sorting.moved;
            check('a moved row still pencils, and a pencil guess moves no row', m.first === b && m.pencil === 'yes' && m.pencilCleared === '' && sameList(m.afterPencil, [b, c, d, e, a]), JSON.stringify(m));
            check('a moved row still highlights (hold, and H), which moves no row', m.highlight && m.highlightCleared && m.keyHighlight && sameList(m.rows, [b, c, d, e, a]), JSON.stringify(m));
            check('a moved row still opens its own field guide, on its own number', m.guide.title.endsWith(m.guide.wanted) && m.guide.number === '2', JSON.stringify(m.guide)); }
          for (const [what, seen] of [['a long press on a name', sorting.name], ['a photo slide', sorting.slide], ['a hold on a cell', sorting.cell]]) {
            check(`the sort: ${what} holds the order until the finger lifts, then applies it`, sameList(seen.held, seen.before) && sameList(seen.after, [a, c, d, e, b]) && sameList(seen.back, card), JSON.stringify(seen));
          }
          check('the sort tests leave nobody ruled out', sorting.marked.length === 0, JSON.stringify(sorting.marked));
          // A real finger (the browser's own touch, not a dispatched event). A long hold: the row stays under it, its guide opens, and lifting applies the order.
          const closeAndUnmark = async (bid, cid) => evaluate(async ([bid, cid]) => {
            [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
            if (window.__pill(cid).getAttribute('aria-pressed') === 'true') window.__pill(cid).click();
            window.__keyMark(bid, false);
            await new Promise(resolve => setTimeout(resolve, 500));
          }, [bid, cid]);
          const liftState = id => evaluate(id => ({ rows: window.__rows(), picked: window.__pill(id).getAttribute('aria-pressed'), guide: document.querySelector('[role=dialog] h2')?.textContent ?? null }), id);
          const point = await evaluate(id => { const r = window.__pill(id).getBoundingClientRect(); return { x: r.left + 60, y: r.top + r.height / 2 }; }, c);
          await page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
          await evaluate(id => window.__keyMark(id, true), b);
          await sleep(700);
          const underFinger = await evaluate(() => window.__rows());
          await page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await sleep(600);
          const heldUp = await liftState(c);
          check('the sort: under a real finger\'s long hold the row stays, its guide opens, and lifting applies the order', sameList(underFinger, card) && sameList(heldUp.rows, [a, c, d, e, b]) && heldUp.guide?.endsWith(names.get(c)), JSON.stringify({ underFinger, heldUp }));
          await closeAndUnmark(b, c);
          await sleep(300);
          // A quick tap with a new order waiting (it comes while the finger is down, and applies on the lift): the tap must still pick the animal under the finger.
          await evaluate(id => window.addEventListener('pointerdown', () => window.__keyMark(id, true), { once: true }), b);
          await Promise.all([
            page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] }),
            page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }),
          ]);
          await sleep(800);
          const tapped = await liftState(c);
          check('the sort: a quick tap picks the animal under the finger, though the rows re-order as it lifts', sameList(tapped.rows, [a, c, d, e, b]) && tapped.picked === 'true' && !tapped.guide, JSON.stringify(tapped));
          await closeAndUnmark(b, c);
          await sleep(300);
          // A press that lands while the rows are still sliding: the row stops under the finger, and lifting finishes the move.
          const midPress = await evaluate(async ([a, c]) => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
            const rowOf = id => document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + id + '"]');
            const top = id => rowOf(id).getBoundingClientRect().top;
            for (let tries = 0; tries < 5; tries++) {
              const from = top(c);
              const to = from - (rowOf(c).getBoundingClientRect().height + 2); // the slot above: a's sinking lifts c one row
              window.__keyMark(a, true);
              let mid = false;
              for (const end = Date.now() + 300; Date.now() < end && !mid;) {
                await frame();
                mid = top(c) < from - 1 && top(c) > to + 1;
              }
              if (!mid) { window.__keyMark(a, false); await wait(600); continue; }
              const pill = window.__pill(c);
              const box = pill.getBoundingClientRect();
              const at = (type, x, y) => pill.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' }));
              const [x, y] = [box.left + 60, box.top + box.height / 2];
              at('pointerdown', x, y);
              const pressedAt = top(c);
              const tops = [];
              for (const end = Date.now() + 350; Date.now() < end;) { await frame(); tops.push(top(c)); }
              at('pointerup', x, y);
              await wait(700);
              const after = top(c);
              [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
              const rows = window.__rows();
              window.__keyMark(a, false);
              await wait(600);
              return { tries, from, to, pressedAt, drift: Math.max(...tops.map(value => Math.abs(value - pressedAt))), after, rows, back: top(c) };
            }
            return null;
          }, [a, c]);
          check('the sort: a press during a row\'s slide stops it under the finger, and lifting finishes the move', Boolean(midPress) && midPress.drift <= 1 && Math.abs(midPress.after - midPress.to) <= 1 && sameList(midPress.rows, [b, c, d, e, a]) && Math.abs(midPress.back - midPress.from) <= 1, JSON.stringify(midPress));
          // A real click on a row that a waiting re-order moves in the DOM (taking a's mark back puts a first, so React re-inserts
          // every other row): the order applies after the click, which still lands on what was pressed.
          const clickWithReorderWaiting = async (where, type) => {
            // The click's spot is measured only once a's mark has re-ordered the rows and every slide has ended (a loaded
            // machine can still be sliding after 500 ms). If that never happens, the race isn't set up: no click is sent,
            // a's mark goes back, and the detail says why, so every check fed from here fails.
            const setup = await evaluate(async ([id, marked]) => {
              const markAt = performance.now();
              window.__keyMark(id, true);
              await new Promise(resolve => setTimeout(resolve, 500));
              const rowEls = () => [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect]')];
              const atRest = await window.__until(() => window.__rows().join() === marked.join() && rowEls().every(row => row.getAnimations().length === 0), 1000);
              const settleMs = Math.round(performance.now() - markAt);
              if (atRest) return { settleMs };
              const rows = window.__rows(), slides = rowEls().map(row => row.getAnimations().length);
              window.__keyMark(id, false);
              await new Promise(resolve => setTimeout(resolve, 500));
              return { failed: true, settleMs, rows, slides };
            }, [a, [b, c, d, e, a]]);
            if (setup.failed) return { setup: `rows not [${[b, c, d, e, a]}] at rest 1500 ms after the mark`, ...setup, picked: null, guide: null, pencil: null, tag: null };
            const spot = await evaluate(where => {
              const row = document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + where.id + '"]');
              const el = where.cell ? row.querySelector('td[data-hidden] button') : row.querySelector('button[data-pill]');
              const r = el.getBoundingClientRect();
              const x = r.left + (where.cell ? r.width / 2 : 60), y = r.top + r.height / 2;
              return { x, y, tag: row.querySelector('td[data-hidden]')?.dataset.tag, under: document.elementFromPoint(x, y)?.closest('tr')?.dataset.suspect ?? null };
            }, where);
            await evaluate(id => window.addEventListener('pointerdown', () => window.__keyMark(id, false), { once: true }), a);
            const point = { x: spot.x, y: spot.y };
            await Promise.all(type === 'touch' ? [
              page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] }),
              page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }),
            ] : [
              page('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', buttons: 1, clickCount: 1 }),
              page('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', buttons: 0, clickCount: 1 }),
            ]);
            await sleep(800);
            return evaluate(({ id, tag, settleMs, under }) => ({
              rows: window.__rows(), picked: window.__pill(id).getAttribute('aria-pressed'), guide: document.querySelector('[role=dialog] h2')?.textContent ?? null,
              pencil: document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + id + '"] td[data-tag="' + tag + '"]')?.dataset.pencil ?? null, tag,
              settleMs, under, pickedId: document.querySelector('table[aria-label="Evidence"] button[data-pill][aria-pressed="true"]')?.closest('tr')?.dataset.suspect ?? null,
            }), { id: where.id, tag: spot.tag, settleMs: setup.settleMs, under: spot.under });
          };
          const dropPick = id => evaluate(async id => { if (window.__pill(id).getAttribute('aria-pressed') === 'true') window.__pill(id).click(); await new Promise(resolve => setTimeout(resolve, 200)); }, id);
          const mouseName = await clickWithReorderWaiting({ id: c }, 'mouse');
          check('the sort: a mouse click on a name that a waiting re-order moves still picks that animal', sameList(mouseName.rows, card) && mouseName.picked === 'true' && !mouseName.guide, JSON.stringify(mouseName));
          await dropPick(c);
          const mouseCell = await clickWithReorderWaiting({ id: d, cell: true }, 'mouse');
          check('the sort: a mouse click on a hidden cell that a waiting re-order moves still pencils it', sameList(mouseCell.rows, card) && mouseCell.pencil === 'yes', JSON.stringify(mouseCell));
          if (!mouseCell.setup) await evaluate(async ({ id, tag }) => {
            for (let i = 0; i < 2; i++) {
              document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + id + '"] td[data-tag="' + tag + '"] button').click();
              await new Promise(resolve => setTimeout(resolve, 150));
            }
          }, { id: d, tag: mouseCell.tag });
          const touchName = await clickWithReorderWaiting({ id: e }, 'touch');
          check('the sort: a quick tap on a name that a waiting re-order moves still picks that animal', sameList(touchName.rows, card) && touchName.picked === 'true' && !touchName.guide, JSON.stringify(touchName));
          await dropPick(e);
        }
        // Plan 058: no round-1 sheet pages at 390 px, so the paging shots come from the first later round that deals one,
        // before its first move: both pages, light and dark, then the same sheet at 1280 px. It plays no move.
        if (n > 1 && !pagingShot) {
          const found = await evaluate(async () => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            await window.__holdPill(document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').dataset.suspect);
            const { suspects } = window.__cc.clue();
            for (let i = 1; i <= suspects.length; i++) {
              document.querySelector(`[role=dialog] [data-guide-number="${i}"]`).click();
              const pages = () => Number(document.querySelector('[role=dialog] [data-guide-signs]')?.dataset.guideSigns ?? 0);
              if (await window.__until(() => pages() > 1, 800)) return { id: suspects[i - 1], pages: pages() };
            }
            await window.__closeGuide();
            return null;
          });
          if (found) {
            const shots = {};
            await sleep(1000); // its photo loads
            await inThemes(async mode => {
              await evaluate(() => document.querySelector('[role=dialog] [data-guide-swipe]')?.scrollIntoView({ block: 'end' }));
              await sleep(300);
              for (const k of [1, 2]) {
                shots[`${k}-${mode}`] = await evaluate(k => window.__signPage(k), k);
                await screenshot(`02f-signs-page-${k}-${mode}.png`);
              }
            });
            await sideNotesAt(1280, 800, false);
            await evaluate(() => document.querySelector('[role=dialog] [data-guide-swipe]')?.scrollIntoView({ block: 'end' }));
            shots.desktop = await evaluate(async () => { await new Promise(resolve => setTimeout(resolve, 300)); return window.__signs().then(s => s && { page: s.page, pages: s.pages }); });
            await screenshot('02g-signs-desktop.png');
            await sideNotesAt(...PHONE);
            // Keyboard focus on the pause button (Shift+Tab away, Tab back, real keys): its ring must sit inside the box,
            // which clips its overflow (plan 058 audit).
            await evaluate(() => document.querySelector('[role=dialog] [data-guide-signs] button[aria-pressed]')?.focus());
            for (const modifiers of [8, 0]) for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers });
            await sleep(100);
            shots.focus = await evaluate(() => {
              const button = document.querySelector('[role=dialog] [data-guide-signs] button[aria-pressed]');
              const style = button && getComputedStyle(button);
              return button && { focused: document.activeElement === button, visible: button.matches(':focus-visible'), outline: style.outlineStyle, width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset) };
            });
            await screenshot('02h-signs-focus.png');
            // Astra code review: a photo-row drag leaves the drag guard set, which swallowed the pause button's keyboard
            // clicks too. Resume by tap, drag the row with a real mouse and bring it back (no flip), focus the button by
            // Tab, then Space pauses (the page holds 5.6 s) and Space again resumes and moves on.
            const sheetNow = () => evaluate(() => {
              const b = document.querySelector('[role=dialog] [data-guide-signs]'), button = b?.querySelector('button[aria-pressed]');
              return { name: document.querySelector('[role=dialog] [data-guide-name]')?.textContent ?? null, page: Number(b?.querySelector('[data-sign-page]')?.dataset.signPage ?? 0), pressed: button?.getAttribute('aria-pressed') ?? null, focused: Boolean(button && document.activeElement === button), x: document.querySelector('[role=dialog] [data-guide-swipe]')?.style.transform ?? '' };
            });
            await evaluate(async () => {
              const button = document.querySelector('[role=dialog] [data-guide-signs] button[aria-pressed]');
              if (button?.getAttribute('aria-pressed') === 'true') { button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); button.click(); }
              document.querySelector('[role=dialog] [data-guide-swipe]')?.scrollIntoView({ block: 'center' });
              await new Promise(resolve => setTimeout(resolve, 300));
            });
            const from = await evaluate(() => { const r = document.querySelector('[role=dialog] [data-guide-swipe] figure').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 3) }; });
            const drag = { before: await sheetNow() };
            const mouseAt = (type, dx) => page('Input.dispatchMouseEvent', { type, x: from.x + dx, y: from.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
            await mouseAt('mousePressed', 0);
            for (const dx of [5, 10, 15, 20, 25, 30]) { await mouseAt('mouseMoved', dx); await sleep(16); }
            drag.during = await sheetNow();
            for (const dx of [25, 20, 15, 10, 5, 0]) { await mouseAt('mouseMoved', dx); await sleep(16); }
            await mouseAt('mouseReleased', 0);
            await sleep(500);
            drag.after = await sheetNow();
            await evaluate(() => document.querySelector('[role=dialog] [data-guide-signs] button[aria-pressed]')?.focus());
            for (const modifiers of [8, 0]) for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers });
            const space = async () => { for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32, ...(type === 'keyDown' ? { text: ' ' } : {}) }); await sleep(100); };
            await space();
            drag.paused = await sheetNow();
            await sleep(5600);
            drag.held = await sheetNow();
            await space();
            await sleep(500);
            drag.resumed = await sheetNow();
            shots.keyboardAfterDrag = drag;
            // Astra code review: ←/→ from the pause button remounted the signs and dropped focus to the page, so the next
            // arrow did nothing. Tab to the pause button, then ArrowRight twice (real keys): each flips, focus stays in the sheet.
            const focusNow = () => evaluate(() => {
              const dialog = document.querySelector('[role=dialog]'), active = document.activeElement;
              return { name: dialog?.querySelector('[data-guide-name]')?.textContent ?? null, inSheet: Boolean(dialog && active && active !== document.body && dialog.contains(active)), on: active?.hasAttribute('aria-pressed') ? 'pause' : active?.hasAttribute('data-guide-swipe') ? 'row' : active?.tagName ?? null };
            });
            await evaluate(() => document.querySelector('[role=dialog] [data-guide-signs] button[aria-pressed]')?.focus());
            for (const modifiers of [8, 0]) for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers });
            const arrows = [await focusNow()];
            for (let i = 0; i < 2; i++) {
              for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
              await sleep(400);
              arrows.push(await focusNow());
            }
            shots.arrowsKeepFocus = arrows;
            await evaluate(() => window.__closeGuide());
            pagingShot = { round: n, animal: names.get(found.id), pages: found.pages, shots };
          }
        }
        // Pencil a guess in every hidden answer (yes, no, yes, ...), so scouting shows right and wrong guesses.
        const pencilled = await evaluate(async () => {
          const before = window.__rows();
          const cells = [...document.querySelectorAll('table[aria-label="Evidence"] tr[data-suspect] td[data-hidden]')];
          for (const [i, td] of cells.entries()) for (let tap = 0; tap <= i % 2; tap++) td.querySelector('button').click();
          await new Promise(resolve => setTimeout(resolve, 200));
          return { before, after: window.__rows(), ...window.__gridFacts() };
        });
        check(`round ${n}: a pencil guess in every hidden answer moves no row`, sameList(pencilled.before, pencilled.after), JSON.stringify(pencilled));
        const gridSize = { height: pencilled.height, board: pencilled.board };
        const trailBefore = start.trail;
        // Round 2 rules out the mystery (an escape); round 3 rules out nothing (out of moves, then names it: a find);
        // round 4 turns on Auto rule-out and marks nothing itself; others play carefully.
        const mode = n === 2 ? 'reckless' : n === 3 ? 'idle' : n === 4 ? 'auto' : 'careful';
        // Each round sets Auto rule-out through the menu on purpose (on for the auto round only), not by the default.
        const set = await autoSwitch(mode === 'auto');
        check(`round ${n}: Auto rule-out set ${mode === 'auto' ? 'on' : 'off'} through the menu for this round`, set.after === String(mode === 'auto'), JSON.stringify(set));
        let state = start;
        let moves = 0;
        let pinsBefore = pins;
        // Plan 053: the field guide's "It's this one!" asks first; Back leaves the round playing.
        if (mode === 'idle') {
          const asked = await evaluate(async id => {
            const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
            await window.__holdPill(id);
            const dialog = document.querySelector('[role=dialog]');
            dialog?.querySelector('button[data-name-it]')?.click();
            await wait(200);
            const confirm = document.querySelector('[role=dialog] [data-name-confirm]');
            const text = confirm?.innerText ?? '';
            [...(confirm?.querySelectorAll('button') ?? [])].find(button => button.textContent === 'Back')?.click();
            await wait(200);
            const back = Boolean(document.querySelector('[role=dialog] button[data-name-it]'));
            [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
            await wait(200);
            return { button: Boolean(dialog), text, back, status: window.__cc.clue().status };
          }, start.suspects.find(id => id !== start.mysteryId));
          check(`round ${n}: "It's this one!" asks first, warning it's one try`, /One try only/.test(asked.text), JSON.stringify(asked));
          check(`round ${n}: Back keeps the round playing, nobody named`, asked.back && asked.status === 'playing', JSON.stringify(asked));
        }
        while (state.status === 'playing' && moves < MAX_MOVES) {
          // Rule out, through the real grid (tap the name pill, then slide it right): careful, every suspect the
          // answers and notes so far rule out; reckless, the mystery itself; idle, nobody.
          const toMark = mode === 'careful' ? state.suspects.filter(id => !state.possible.includes(id))
            : mode === 'reckless' ? [state.mysteryId] : [];
          for (const id of toMark.filter(id => !state.marked.includes(id) && !state.released.includes(id))) {
            let marked = await evaluate(async id => {
              const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
              window.__pill(id)?.click();
              await wait(250);
              const picked = window.__cc.events(50).filter(e => e.name === 'clue-board-select').at(-1)?.payload?.id ?? null;
              await window.__slidePill(id, 120);
              const counter = document.querySelector('table[aria-label="Evidence"] caption')?.textContent ?? '';
              const clue = window.__cc.clue();
              const colors = other => [...document.querySelectorAll(`table[aria-label="Evidence"] tr[data-suspect="${other}"] :is([data-name], [data-word])`)].map(el => getComputedStyle(el).color);
              const still = clue.suspects.find(other => !clue.marked.includes(other) && !clue.released.includes(other));
              return { marked: clue.marked.includes(id), picked, counter, count: clue.marked.length, greys: [...new Set(colors(id))], name: still === undefined ? null : colors(still)[0] };
            }, id);
            check(`round ${n}: picking the ${names.get(id)}'s row tells the board to pulse its tile`, marked.picked === id, JSON.stringify(marked));
            check(`round ${n}: sliding the ${names.get(id)}'s name right rules it out`, marked.marked);
            check(`round ${n}: the grid counts the player's own marks`, marked.counter.includes(`${marked.count} ruled out`), marked.counter);
            check(`round ${n}: a ruled-out animal's row dims`, marked.greys.length === 1 && marked.greys[0] !== marked.name, JSON.stringify([marked.greys, marked.name]));
            marked = marked.marked;
            if (mode === 'reckless') check(`round ${n}: ruling out the mystery doesn't release it by itself`, (await evaluate(() => window.__cc.clue())).status === 'playing');
            if (marked && !markShot) { markShot = true; await sleep(400); await screenshot('02b-marked.png'); }
          }
          state = await evaluate(() => window.__cc.clue());
          // Once a run: tap a gem whose swap would release a marked animal, and see the preview outline it.
          if (!previewChecked) {
            const preview = await evaluate(async () => {
              const cc = window.__cc;
              const clue = cc.clue();
              const live = clue.marked.filter(id => !clue.released.includes(id));
              const move = cc.validMoves().find(candidate => cc.touchedBy(candidate).some(id => live.includes(id)));
              if (!move) return null;
              await cc.tap(move.from, { input: 'touch' });
              const shown = cc.state().preview;
              await cc.tap(move.from, { input: 'touch' }); // tap again: drop it
              return { shown, expected: cc.touchedBy(move).filter(id => live.includes(id)), after: cc.state().preview };
            });
            if (preview) {
              previewChecked = true;
              check(`round ${n}: tapping a gem outlines the marked animals its swap would release`, preview.expected.every(id => preview.shown.includes(id)) && preview.after.length === 0, JSON.stringify(preview));
            }
          }
          // Once a run: tap a gem whose swap would scout a hidden answer, and see the question gems over that animal only.
          if (!scoutChecked) {
            const scout = await evaluate(async () => {
              const cc = window.__cc;
              const clue = cc.clue();
              const hidden = (id, gem) => !clue.marked.includes(id) && clue.orders.some(order => order.gem === gem && !order.seen[clue.suspects.indexOf(id)]);
              const move = cc.validMoves().find(candidate => cc.nearColorsBy(candidate).some(([id, colors]) => colors.some(gem => hidden(id, gem))));
              if (!move) return null;
              const expected = [];
              for (const to of [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => [move.from[0] + dx, move.from[1] + dy])) {
                for (const [id, colors] of cc.nearColorsBy({ from: move.from, to })) for (const gem of colors) if (hidden(id, gem)) expected.push(`${id}:${gem}`);
              }
              await cc.tap(move.from, { input: 'touch' });
              const shown = cc.state().scout.flatMap(([id, gems]) => gems.map(gem => `${id}:${gem}`));
              await cc.tap(move.from, { input: 'touch' });
              return { shown: [...new Set(shown)].sort(), expected: [...new Set(expected)].sort(), after: cc.state().scout };
            });
            if (scout) {
              scoutChecked = true;
              check(`round ${n}: tapping a gem shows the hidden answers its swap would scout, on unmarked animals only`, JSON.stringify(scout.shown) === JSON.stringify(scout.expected) && scout.after.length === 0, JSON.stringify(scout));
            }
          }
          // Once a run: left idle, the board outlines a swap: one that releases a marked animal if any, else one that scouts, else any; a tap hides it.
          if (!hintChecked) {
            const hint = await evaluate(async () => {
              const cc = window.__cc;
              // ux2 caption: the status line's lines meanwhile (data-line), then its caption of the hint and the hint's going.
              const ticker = () => document.querySelector('button[aria-label="Pause the clue line"]');
              const line = () => ticker()?.querySelector('[data-line]')?.dataset.line ?? null;
              const captioned = () => Boolean(ticker()?.querySelector('[data-caption]')?.getClientRects().length);
              const events = new Set();
              for (let i = 0; i < 200 && !cc.state().hint; i++) {
                if (line()?.startsWith('event:')) events.add(line());
                await new Promise(resolve => setTimeout(resolve, 100)); // HINT_MS is 8 s
              }
              const shown = cc.state().hint;
              if (!shown) return { shown };
              const hintAt = Date.now();
              let captionMs = null;
              for (; Date.now() - hintAt <= 1500; await new Promise(resolve => setTimeout(resolve, 50))) if (captioned()) { captionMs = Date.now() - hintAt; break; }
              if (line()?.startsWith('event:')) events.add(line()); // the caption's own line counts as shown before the tap
              const clue = cc.clue();
              const rank = move => {
                const near = cc.nearColorsBy(move);
                return near.some(([id]) => clue.marked.includes(id)) ? 2
                  : near.some(([id, colors]) => colors.some(gem => clue.orders.some(order => order.gem === gem && !order.seen[clue.suspects.indexOf(id)]))) ? 1 : 0;
              };
              const valid = cc.validMoves().some(move => JSON.stringify([move.from, move.to]) === JSON.stringify([shown.from, shown.to]));
              const best = Math.max(...cc.validMoves().map(rank));
              const tapAt = Date.now();
              const afterTap = [];
              const sampler = setInterval(() => afterTap.push({ ms: Date.now() - tapAt, line: line(), caption: captioned() }), 50);
              await cc.tap(shown.from, { input: 'touch' });
              const after = cc.state().hint;
              while (Date.now() - tapAt < 600) await new Promise(resolve => setTimeout(resolve, 50));
              clearInterval(sampler);
              afterTap.push({ ms: Date.now() - tapAt, line: line(), caption: captioned() });
              await cc.tap(shown.from, { input: 'touch' });
              const backTo = afterTap.filter(sample => sample.line !== afterTap[0].line && events.has(sample.line)).map(sample => sample.line);
              return { shown, valid, rank: rank(shown), best, after, caption: { captionMs, events: [...events], clearedBy600: !afterTap.at(-1).caption, backTo, samples: afterTap.length } };
            });
            hintChecked = true;
            check(`round ${n}: left idle, the board hints the most useful kind of swap, and a tap hides it`, Boolean(hint.shown) && hint.valid && hint.rank === hint.best && hint.after === null, JSON.stringify({ ...hint, caption: undefined }));
            // ux2 caption: computed in the same read; its own check, so the baseline's hint check above stays as it was.
            check(`ux2 hints: round ${n}: the idle hint's caption shows within 1.5 s, is gone 600 ms after the tap that hides the hint, and no earlier event comes back`,
              Boolean(hint.caption && hint.caption.captionMs !== null && hint.caption.clearedBy600 && hint.caption.backTo.length === 0), JSON.stringify(hint.caption ?? null));
          }
          const before = state;
          const result = await evaluate(async () => {
            const cc = window.__cc;
            const clue = cc.clue();
            const live = new Set(clue.marked.filter(id => !clue.released.includes(id)));
            const useful = new Set(clue.orders.filter(order => !order.answer).map(order => order.gem));
            // What a move's own clear would scout: each unmarked animal's hidden answers for the colors cleared next to it.
            const scouts = move => cc.nearColorsBy(move).filter(([id]) => !clue.marked.includes(id) && !clue.released.includes(id)).flatMap(([id, colors]) =>
              clue.orders.filter(order => colors.includes(order.gem) && !order.seen[clue.suspects.indexOf(id)]).map(order => `${id}:${order.tag}`));
            // (Reckless aims at its marked animal, the mystery, the same way: a clear next to it.)
            const value = move => 10 * cc.touchedBy(move).filter(id => live.has(id)).length + 2 * scouts(move).length + (move.colors.some(color => useful.has(color)) ? 3 : 0) + move.largest;
            const moves = cc.validMoves();
            if (moves.length === 0) return null;
            const move = moves.reduce((best, candidate) => (value(candidate) > value(best) ? candidate : best));
            const expected = scouts(move);
            window.__watchRows();
            window.__watchRings();
            // Evidence (plan board-e2e S3): when each right guess turns right, starts and stops sparkling, read once per mutation batch.
            const keysOf = selector => [...document.querySelectorAll('table[aria-label="Evidence"] ' + selector)].map(td => `${td.closest('tr').dataset.suspect}:${td.dataset.tag}`);
            const seen = {};
            const note = () => {
              const now = Date.now();
              const right = new Set(keysOf('[data-guess="right"]'));
              const lit = new Set(keysOf('[data-guess="right"]:has(.ev-sparkle)'));
              for (const key of new Set([...right, ...lit, ...Object.keys(seen)])) {
                const at = (seen[key] ??= { right: null, on: null, off: null });
                if (right.has(key)) at.right ??= now;
                if (lit.has(key)) at.on ??= now;
                else if (at.on !== null) at.off ??= now;
              }
            };
            note();
            const watch = new MutationObserver(note);
            watch.observe(document.querySelector('table[aria-label="Evidence"]'), { subtree: true, childList: true, attributes: true, attributeFilter: ['data-guess'] });
            window.__dragStart = Date.now();
            const drag = await cc.drag(move, { input: 'touch', timeoutMs: 30_000 });
            await new Promise(resolve => setTimeout(resolve, 150));
            const { pins, view } = cc.state();
            const grid = document.querySelector('table[aria-label="Evidence"]');
            const orders = [...grid.querySelectorAll('thead th[data-tag]')].map(th => ({ tag: th.dataset.tag, have: Number(th.dataset.have), answer: th.dataset.answer || null }));
            const misses = grid.querySelectorAll('[data-miss]').length;
            const cells = [...grid.querySelectorAll('tr[data-suspect] td[data-tag]')].map(td => ({
              id: Number(td.closest('tr').dataset.suspect), tag: td.dataset.tag, hidden: td.hasAttribute('data-hidden'),
              yes: td.dataset.yes ?? null, ...window.__cellWords(td), guess: td.dataset.guess ?? null,
            }));
            if (watch.takeRecords().length > 0) note();
            const readAt = Date.now();
            watch.disconnect();
            // A right guess sparkles if it does at the read, or if it sparkled its whole life before it: a slow move can
            // settle after the sparkle has ended (plan board-e2e, S). A sparkle that is shorter, late or absent still fails.
            const SPARKLE_MS = 3000; // mirror of .ev-sparkle's ev-sparkle-fade 3s in src/styles/globals.css; change both
            const lived = Object.keys(seen).filter(key => seen[key].on !== null && seen[key].off !== null && seen[key].off - seen[key].on >= SPARKLE_MS);
            const sparkling = [...new Set([...keysOf('[data-guess="right"]:has(.ev-sparkle)'), ...lived])];
            const gemsAt = cc.events(1e6).filter(e => e.name === 'gems-matched' && e.at >= window.__dragStart).map(e => e.at);
            return { counted: drag.counted, timedOut: drag.timedOut, blocked: drag.blocked ?? null, pins, view, orders, misses, cells, sparkling, expected, clue: cc.clue(), spark: { gemsAt, readAt, seen } };
          });
          if (!result) break;
          moves++;
          state = result.clue;
          const rest = await evaluate(async () => {
            await window.__gridRest();
            const changes = window.__stopWatchingRows();
            const settledAt = window.__cc.events(1e6).filter(e => e.name === 'clue-board-settled' && e.at >= window.__dragStart).at(0)?.at ?? null;
            const facts = window.__gridFacts();
            await new Promise(res => setTimeout(res, 750)); // the last ring's 700 ms read (after the grid is read at the landing)
            return { changes, settledAt, rings: window.__stopWatchingRings(), ...facts };
          });
          ringSamples.push(...rest.rings.map(sample => ({ round: n, move: moves, ...sample })));
          // When the move ends the round, the mystery's row rises to the top, gems or no gems; the other four keep their order.
          const reveals = change => state.status !== 'playing' && change.to === [state.mysteryId, ...change.from.split(',').filter(id => Number(id) !== state.mysteryId)].join();
          check(`round ${n} move ${moves}: no row moves until the move has settled and its gems have landed`, rest.changes.every(change => (rest.settledAt === null || change.at >= rest.settledAt) && (!change.flying || reveals(change))), JSON.stringify({ settledAt: rest.settledAt, changes: rest.changes }));
          if (rest.rows && (state.status === 'playing' || state.status === 'out-of-moves')) {
            noteSort(rest);
            check(`round ${n} move ${moves}: the rows sort by what shows: ruled out below, no contradiction above, more matches higher, then the card's number`, sameList(rest.rows, sortFacts(rest.facts)), JSON.stringify({ rows: rest.rows, facts: rest.facts }));
            check(`round ${n} move ${moves}: every row keeps its animal's number`, rest.numbers.every(row => row.card === row.want && row.label === row.want), JSON.stringify(rest.numbers));
            check(`round ${n} move ${moves}: sorting keeps the grid's height and the board's size`, rest.height === gridSize.height && sameList(rest.board, gridSize.board), JSON.stringify({ was: gridSize, now: { height: rest.height, board: rest.board } }));
          }
          check(`round ${n} move ${moves}: settles`, !result.timedOut);
          check(`round ${n} move ${moves}: nothing on screen covers the board`, !result.blocked, result.blocked ?? '');
          if (result.counted) check(`round ${n} move ${moves}: uses exactly one move`, state.movesLeft === before.movesLeft - 1, `${before.movesLeft} -> ${state.movesLeft}`);
          // ux6: the first time a move leaves one move, the corner says so in the singular.
          if (state.movesLeft === 1 && lastMove === null) {
            lastMove = await evaluate(async () => {
              const moves = () => document.querySelector('[data-moves]');
              await window.__until(() => /^\s*1\b/.test(moves()?.textContent ?? ''), 1500);
              return moves()?.textContent.replace(/\s+/g, ' ').trim() ?? null;
            }).catch(() => null) ?? '';
          }
          check(`round ${n} move ${moves}: only ruled-out animals leave the board`, state.released.every(id => state.marked.includes(id)), JSON.stringify({ released: state.released, marked: state.marked }));
          check(`round ${n} move ${moves}: the mystery leaves only by escaping, which loses the round`,
            !state.released.includes(state.mysteryId) || (state.status === 'lost' && state.lostBy === 'escaped'));
          // Plan 047: an escape is decided once the move is done, so every release in it (steps too) is counted.
          check(`round ${n} move ${moves}: released animals are gone from the board`, result.pins.length === 5 - state.released.length, JSON.stringify({ pins: result.pins, released: state.released }));
          // Plan 047: an unmarked card never moves; a marked one still on the board took one step its way (or waited behind another card).
          const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
          const cellOf = (list, id) => list.find(([, other]) => other === id)?.[0];
          const strays = result.pins.filter(([cell, id]) => {
            const was = cellOf(pinsBefore, id);
            if (!before.marked.includes(id)) return cell[0] !== was[0] || cell[1] !== was[1];
            const [dx, dy] = STEP[before.headings[id]];
            const stepped = cell[0] === was[0] + dx && cell[1] === was[1] + dy;
            const waited = cell[0] === was[0] && cell[1] === was[1]
              && [...pinsBefore, ...result.pins].some(([[x, y], other]) => other !== id && x === was[0] + dx && y === was[1] + dy);
            return !stepped && !waited;
          });
          check(`round ${n} move ${moves}: unmarked cards stay put; marked ones step one cell their way (or wait behind a card)`, strays.length === 0, JSON.stringify({ strays, before: pinsBefore, headings: before.headings }));
          pinsBefore = result.pins;
          check(`round ${n} move ${moves}: the view shows a tile exactly on each pinned cell`, result.view.every((column, x) => column.every((key, y) => (key === 'tile') === result.pins.some(([[px, py]]) => px === x && py === y))));
          check(`round ${n} move ${moves}: the questions' heads match the rules`, state.orders.every(order => {
            const cell = result.orders.find(candidate => candidate.tag === order.tag);
            return cell && cell.have === order.have && cell.answer === order.answer;
          }), JSON.stringify(result.orders));
          check(`round ${n} move ${moves}: during play no cell is marked as a mismatch`, result.misses === 0, `${result.misses} cells`);
          // Auto rule-out: after the move, every suspect whose shown answer differs from a shown camera answer is marked, and
          // nobody else is (the player marked nobody); off, the game marks nobody.
          const shownMiss = state.suspects.filter((id, i) => state.orders.some(order => order.answer && order.seen[i] && order.row[i] !== (order.answer === 'yes')));
          if (mode === 'auto' && state.status === 'playing') check(`round ${n} move ${moves}: auto rule-out marks exactly the animals a shown answer rules out`, state.marked.slice().sort().join() === shownMiss.slice().sort().join(), JSON.stringify({ marked: state.marked, shownMiss }));
          if (mode === 'auto') check(`round ${n} move ${moves}: auto rule-out never marks the mystery`, !state.marked.includes(state.mysteryId));
          // Ruling an auto-marked animal back in: it stays out (it still doesn't match), and the game says why.
          const back = state.marked.find(id => !state.released.includes(id));
          if (mode === 'auto' && !autoBackChecked && state.status === 'playing' && back !== undefined) {
            autoBackChecked = true;
            const again = await evaluate(async (id, staysOut) => {
              const since = Date.now();
              await window.__slidePill(id, 120);
              await new Promise(resolve => setTimeout(resolve, 300));
              const flicker = window.__cc.events(1e6).some(e => e.at >= since && e.name === 'clue-board-marks' && !e.payload.marked.includes(id));
              return { marked: window.__cc.clue().marked.includes(id), flicker, said: document.body.innerText.includes(staysOut) };
            }, back, STAYS_OUT);
            check(`round ${n}: with Auto rule-out, an animal ruled back in stays out (never unmarked on the board) and the game says why`, again.marked && !again.flicker && again.said, JSON.stringify({ back, ...again }));
            state = await evaluate(() => window.__cc.clue());
          }
          if (mode === 'idle') check(`round ${n} move ${moves}: with Auto rule-out off, the game marks nobody`, state.marked.length === 0, JSON.stringify(state.marked));
          // Plan 045: the move's own clear scouts exactly the hidden answers next to unmarked animals in the colors it
          // cleared there (cascades scout nothing), and a hidden answer is nowhere in the page.
          const seenKeys = clue => new Set(clue.orders.flatMap(order => clue.suspects.filter((_id, i) => order.seen[i]).map(id => `${id}:${order.tag}`)));
          const was = seenKeys(before);
          const scouted = [...seenKeys(state)].filter(key => !was.has(key)).sort();
          if (result.counted) check(`round ${n} move ${moves}: the move scouts exactly the answers next to unmarked animals in its colors`, scouted.join() === [...result.expected].sort().join(), JSON.stringify({ scouted, expected: result.expected }));
          // Found/lost starts the answer reveal immediately, before the end card opens.
          // Out of moves still allows naming, so its unscouted answers must stay hidden.
          const revealed = state.status === 'found' || state.status === 'lost';
          const leaks = result.cells.filter(cell => {
            const order = state.orders.find(candidate => candidate.tag === cell.tag);
            const i = state.suspects.indexOf(cell.id);
            const visible = revealed || order.seen[i];
            return cell.hidden ? visible || cell.yes !== null || cell.tells : !visible || cell.yes !== String(order.row[i]) || cell.word !== (order.row[i] ? 'Yes' : 'No');
          });
          check(`round ${n} move ${moves}: ${revealed ? 'the ended round reveals the answers' : 'the grid shows exactly the scouted answers, and no hidden one'}`, result.cells.length > 0 && leaks.length === 0, JSON.stringify({ status: state.status, leaks: leaks.slice(0, 3) }));
          // A scouted cell with a pencilled guess says whether it was right (gold check) or wrong; a hidden one says nothing.
          const misjudged = result.cells.filter(cell => {
            const order = state.orders.find(candidate => candidate.tag === cell.tag);
            const guess = state.pencil[`${cell.id}:${cell.tag}`];
            const expected = cell.hidden || !guess ? null : (guess === 'yes') === order.row[state.suspects.indexOf(cell.id)] ? 'right' : 'wrong';
            return cell.guess !== expected;
          });
          check(`round ${n} move ${moves}: each scouted guess shows right or wrong, and no hidden one does`, misjudged.length === 0, JSON.stringify(misjudged.slice(0, 3)));
          const calledNow = scouted.filter(key => {
            const [id, tag] = [Number(key.split(':')[0]), key.slice(key.indexOf(':') + 1)];
            const guess = state.pencil[key];
            return guess && (guess === 'yes') === state.orders.find(order => order.tag === tag).row[state.suspects.indexOf(id)];
          });
          // Older sparkles stay mounted, so look at the cells just called. The end-of-round reveal shows none.
          // Evidence (plan board-e2e S3): ms from the move's first clear; phases = every clear of the move.
          const sparkleTimes = ({ gemsAt, readAt, seen }, keys, settledAt) => {
            const rel = t => (t == null || gemsAt[0] == null ? null : t - gemsAt[0]);
            return { phases: gemsAt.map(rel), ms: Object.fromEntries(keys.map(key => [key, { right: rel(seen[key]?.right), on: rel(seen[key]?.on), off: rel(seen[key]?.off), read: rel(readAt), settled: rel(settledAt) }])) };
          };
          if (calledNow.length > 0 && !revealed) {
            sparkleChecked = true;
            check(`round ${n} move ${moves}: a right guess just scouted sparkles`, calledNow.every(key => result.sparkling.includes(key)), JSON.stringify({ sparkling: result.sparkling, calledNow, ...sparkleTimes(result.spark, calledNow, rest.settledAt) }));
          }
          if (calledNow.length > 0 && !calledShot) { calledShot = true; await screenshot('03-called-it.png'); }
          if (!notesChecked && state.notes > 0) {
            notesChecked = true;
            const notes = await evaluate(async () => {
              const book = document.querySelector('button[data-flight-target="notes"]');
              const pulse = book?.querySelector('.ev-unread')?.getAnimations().find(animation => animation.animationName === 'ev-unread');
              const at = pulse?.currentTime;
              await new Promise(resolve => setTimeout(resolve, 80));
              const corner = { found: Boolean(book), count: book?.dataset.notes ?? null, label: book?.getAttribute('aria-label') ?? '', flash: pulse?.playState === 'running' && pulse.currentTime > at };
              book?.click();
              await new Promise(resolve => setTimeout(resolve, 250));
              const text = document.querySelector('[role=dialog]')?.innerText ?? '';
              const marks = [...document.querySelectorAll('[role=dialog] ol > li')].map(li => [...li.querySelectorAll('[data-category-mark]')].map(mark => mark.dataset.categoryMark));
              const sentences = window.__cc.signWitness();
              const witness = window.__cc.clue().witness;
              // Each note: its sign's standard sentence, then [mark] chip (or chip)* in the label row.
              const items = [...document.querySelectorAll('[role=dialog] ol > li[data-witness-sign]')].map((li, i) => {
                const sign = li.dataset.witnessSign;
                const [sentence, label] = li.querySelectorAll(':scope > p');
                const shown = sentence?.textContent?.trim() ?? '';
                const also = witness[i]?.also ?? [];
                const chips = [...(label?.querySelectorAll('[data-sign]') ?? [])].map(chip => chip.dataset.sign);
                const ors = [...(label?.querySelectorAll(':scope > span') ?? [])].filter(span => span.textContent.trim() === 'or').length;
                const ok = shown === sentences[sign] && shown === witness[i]?.text && witness[i]?.sign === sign
                  && chips.join() === [sign, ...also].join() && ors === also.length && li.querySelectorAll('[data-category-mark]').length === 1;
                return { sign, ok, shown, standard: sentences[sign] ?? null, chips, ors, also };
              });
              [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close')?.click();
              return { text, marks, items, witnessCount: witness.length, ...corner };
            });
            check(`round ${n}: a witness note says how many of the 5 field guides agree`, /of 5\s+field guides say this too/.test(notes.text), notes.text.slice(0, 120));
            check(`round ${n}: each witness note carries exactly one category mark`, notes.marks.length === state.notes && notes.marks.every(cats => cats.length === 1), JSON.stringify(notes.marks));
            check(`round ${n}: each witness note shows its sign's standard sentence (signWitness) with its sign chip, an "or" chip per also sign, one category mark, and no ____`,
              notes.items.length === state.notes && notes.witnessCount === state.notes && notes.items.every(item => item.ok) && !notes.text.includes('____'),
              JSON.stringify({ notes: state.notes, witness: notes.witnessCount, items: notes.items, blanks: notes.text.includes('____') }));
            check(`round ${n}: the notes button opens the witness notes, counts them and pulses`, notes.found && notes.count === String(state.notes) && notes.label.includes(`${state.notes} witness note`) && notes.flash, JSON.stringify({ ...notes, text: undefined, marks: undefined }));
            await screenshot('02c-notes.png');
          }
        }
        // Out of moves: a last name. Right finds it (one star, no heart lost).
        if (state.status === 'out-of-moves') {
          await screenshot(`03-round-${n}-out-of-moves.png`);
          const pickName = names.get(mode === 'idle' ? state.mysteryId : state.possible[0]);
          const named = await evaluate(async pickName => {
            const sheet = document.querySelector('[aria-label="Out of moves"]');
            const buttons = [...(sheet?.querySelectorAll('button') ?? [])];
            (buttons.find(b => b.textContent.endsWith(pickName)) ?? buttons[0])?.click();
            await new Promise(resolve => setTimeout(resolve, 300));
            return { sheet: Boolean(sheet), clue: window.__cc.clue() };
          }, pickName);
          check(`round ${n}: out of moves, the name sheet shows`, named.sheet);
          state = named.clue;
          const right = state.logTail.some(entry => entry.kind === 'named' && entry.correct);
          check(`round ${n}: out of moves, a right name finds it, with one star (two with a Sharp eye, plan 054)`, !right || (state.status === 'found' && state.end?.stars === (state.sharp ? 2 : 1)), `${state.status} ${state.end?.stars} sharp ${state.sharp}`);
          check(`round ${n}: out of moves, a wrong name loses the round`, right || (state.status === 'lost' && state.lostBy === 'wrong-name'), `${state.status} ${state.lostBy}`);
        }
        const end = state.end;
        check(`round ${n}: the round ends`, Boolean(end), state.status);
        if (mode === 'reckless') check(`round ${n}: releasing the ruled-out mystery loses the round (it escapes)`, state.status === 'lost' && state.lostBy === 'escaped', `${state.status} ${state.lostBy}`);
        if (mode === 'auto') check(`round ${n}: the rule-back-in check ran`, autoBackChecked);
        if (mode === 'auto') {
          check(`round ${n}: with Auto rule-out, the mystery never escapes`, state.lostBy !== 'escaped', `${state.status} ${state.lostBy}`);
          // Back off: the resume and rise sections below run with it off (every other round set it off too).
          const toggled = await autoSwitch(false);
          check(`round ${n}: the Auto rule-out switch turns back off`, toggled.before === 'true' && toggled.after === 'false', JSON.stringify(toggled));
        }
        if (mode === 'idle') check(`round ${n}: with nobody ruled out, nothing leaves, the moves run out, and naming it right finds it`, state.released.length === 0 && state.movesLeft === 0 && state.status === 'found', JSON.stringify({ released: state.released, status: state.status }));
        check(`round ${n}: the trail moves on: a find, or one heart less`, end?.outcome === 'found'
          ? state.trail.finds === trailBefore.finds + 1 && state.trail.hearts === trailBefore.hearts
          : state.trail.hearts === trailBefore.hearts - 1, JSON.stringify({ before: trailBefore, after: state.trail }));
        if (end?.outcome === 'found') journalFinds.add(start.mysteryId);
        // The mystery's row rises to the top of the table and is outlined before the card opens.
        await waitFor(() => document.querySelector('table tr[data-suspect][data-match]') && true, 'the mystery\'s row rising to the top', 10_000);
        await screenshot(`04-round-${n}-landed.png`);
        const reveal = await waitFor(() => {
          const sheet = document.querySelector('section[aria-labelledby="end-title"]');
          return sheet ? { name: sheet.querySelector('#end-title > :last-child')?.textContent ?? '', text: sheet.innerText.replace(/\s+/g, ' '), tree: Object.fromEntries([...sheet.querySelectorAll('[data-page-section="classification"] [data-page-row]')].map(row => [row.dataset.pageRow, row.querySelector('dd').textContent.toLowerCase()])), focused: document.activeElement?.id ?? '' } : null;
        }, 'the round-end card', 10_000);
        check(`round ${n}: the round-end card names the mystery`, reveal.name === mysteryName, reveal.name);
        check(`round ${n}: focus moves to the round-end card's name`, reveal.focused === 'end-title', reveal.focused);
        const landed = await evaluate(() => {
          const matched = [...document.querySelectorAll('table tr[data-suspect][data-match]')];
          return { matched: matched.map(row => Number(row.dataset.suspect)), first: Number(document.querySelector('table tr[data-suspect]')?.dataset.suspect), name: matched[0]?.querySelector('button')?.getAttribute('aria-label') ?? '' };
        });
        check(`round ${n}: the mystery's row rises to the top (it alone is outlined, and its name starts "On camera")`, sameList(landed.matched, [start.mysteryId]) && landed.first === start.mysteryId && landed.name.startsWith('On camera: '), JSON.stringify(landed));
        check(`round ${n}: the round-end card says the camera saw that animal's number`, reveal.text.includes(`The camera saw #${start.suspects.indexOf(start.mysteryId) + 1}`), reveal.text.slice(0, 120));
        const { className, taxonOrder, family, genus } = poolSpecies.get(start.mysteryId);
        const ranks = { class: className, order: taxonOrder, family, genus };
        check(`round ${n}: the round-end card shows that animal's family tree`, Object.keys(reveal.tree).join() === Object.keys(ranks).join() && Object.entries(ranks).every(([rank, latin]) => reveal.tree[rank].includes(latin.toLowerCase())), JSON.stringify({ tree: reveal.tree, ranks }));
        // The game's own grid turns into the replay (plan 052): the mystery's row outlined, and red exactly where an earned answer rules a suspect out.
        const replay = await evaluate(() => {
          const grid = document.querySelector('table[aria-label="How the evidence lined up"]');
          if (!grid) return null;
          const answers = Object.fromEntries([...grid.querySelectorAll('thead th[data-tag]')].map(th => [th.dataset.tag, th.dataset.answer || null]));
          const cells = [...grid.querySelectorAll('tr[data-suspect] td[data-tag]')];
          const wrong = cells.filter(td => td.hasAttribute('data-miss') !== (answers[td.dataset.tag] !== null && (td.dataset.yes === 'true') !== (answers[td.dataset.tag] === 'yes')));
          const clue = window.__cc.clue();
          const truth = cells.map(td => {
            const id = Number(td.closest('tr').dataset.suspect);
            const guess = clue.pencil[`${id}:${td.dataset.tag}`];
            return { shown: td.dataset.guess ?? null, expected: guess ? ((guess === 'yes') === (td.dataset.yes === 'true') ? 'right' : 'wrong') : null };
          });
          // Every pencilled guess counts, the mystery's too.
          const all = clue.suspects.flatMap((id, i) => clue.orders.flatMap(order => {
            const guess = clue.pencil[`${id}:${order.tag}`];
            return guess ? [(guess === 'yes') === order.row[i]] : [];
          }));
          const tally = `${all.filter(Boolean).length}/${all.length}`;
          return {
            match: grid.querySelector('tr[data-match]')?.dataset.suspect ?? '', misses: grid.querySelectorAll('[data-miss]').length, wrong: wrong.length, hidden: grid.querySelectorAll('[data-hidden]').length,
            guessesWrong: truth.filter(cell => cell.shown !== cell.expected).length, tally, shownTally: document.querySelector('[data-guesses]')?.dataset.guesses ?? null,
            rows: [...grid.querySelectorAll('tr[data-suspect]')].map(row => Number(row.dataset.suspect)),
          };
        });
        check(`round ${n}: the round-end card replays the grid, red where an earned answer rules an animal out`, Boolean(replay) && replay.wrong === 0 && replay.hidden === 0 && replay.match === String(start.mysteryId), JSON.stringify(replay));
        // The order froze when the mystery's row began to rise, and stayed through the rise and onto the round-end card.
        const rowsAt = await evaluate(() => ({ end: window.__endRows, last: window.__lastLiveRows, moved: window.__movedInRise }));
        const endRows = (rowsAt.end ?? []).filter(id => id !== start.mysteryId);
        check(`round ${n}: the order freezes when the round ends`, rowsAt.end !== null && !rowsAt.moved && sameList(rowsAt.last, [start.mysteryId, ...endRows]), JSON.stringify(rowsAt));
        check(`round ${n}: the round-end card keeps the order the round ended on, the mystery first`, Boolean(replay) && rowsAt.end !== null && sameList(replay.rows, [start.mysteryId, ...endRows]), JSON.stringify({ rows: replay?.rows, endRows }));
        if (rowsAt.end !== null && !sameList(endRows, start.suspects.filter(id => id !== start.mysteryId))) sortSaw.frozenOutOfOrder = true;
        check(`round ${n}: the round-end card marks every guess right or wrong and counts them`, Boolean(replay) && replay.guessesWrong === 0 && replay.tally === replay.shownTally, JSON.stringify(replay));
        const below = await evaluate(() => {
          const grid = document.querySelector('table[aria-label="How the evidence lined up"]')?.getBoundingClientRect();
          const card = document.querySelector('section[aria-labelledby="end-title"]')?.getBoundingClientRect();
          return grid && card ? { gridBottom: Math.round(grid.bottom), cardTop: Math.round(card.top) } : null;
        });
        check(`round ${n}: the round-end card covers the board only, the replay grid stays in view`, Boolean(below) && below.cardTop >= below.gridBottom - 1, JSON.stringify(below));
        await sleep(1500); // the photo pops in
        await screenshot(`04-round-${n}-end.png`);
        await checkSources(`round ${n}`, CARD);
        if (state.notes > 0) {
          const field = await evaluate(() => {
            const section = document.querySelector('section[aria-labelledby="end-title"] [data-page-section="notes"]'); // open since checkSources
            return {
              witness: window.__cc.clue().witness,
              items: [...(section?.querySelectorAll('[data-field-note]') ?? [])].map(li => li.textContent?.trim() ?? ''),
              sectionText: section?.innerText ?? '',
            };
          });
          check(`round ${n}: reveal Field notes show the hand-written sentence behind each collected witness note, with no blanks`,
            field.witness.length === state.notes && field.witness.every(entry => entry.behind.length > 0 && field.items.some(text => entry.behind.some(b => text.startsWith(b)))) && !field.sectionText.includes('____'),
            JSON.stringify(field));
        }
        const review = await reviewHidesFacts();
        check(`round ${n}: sources: while the card is open the status line shows no "Clue n of m" and there are no side notes`, review.ticker && review.clue === null && !review.sideNotes, JSON.stringify(review));
        if (n === 1) {
          // At 390 px the side notes are never drawn, so the review check needs a desktop width once.
          const desk = await sideNotesAt(1280, 800, false);
          await sideNotesAt(...PHONE);
          check('sources: at 1280 px, the round-end card open, there are no side notes', desk.wide && !desk.sideNotes, JSON.stringify(desk));
        }
        report.rounds.push({
          round: start.roundNo, mysteryId: start.mysteryId, mystery: mysteryName, suspects: start.suspects.map(id => names.get(id)),
          outcome: end?.outcome, lostBy: state.lostBy, stars: end?.stars, points: end?.points, movesUsed: state.movesUsed,
          answers: state.orders.filter(order => order.answer).length, notes: state.notes, scouted: state.orders.reduce((sum, order) => sum + order.seen.filter(Boolean).length, 0), marked: state.marked.length, released: state.released.length,
          trail: state.trail, score: state.score,
        });
        console.log(`  round ${n}: ${mysteryName} ${end?.outcome ?? '?'}${state.lostBy ? ` (${state.lostBy})` : ''}, ${state.movesUsed} moves, ${state.orders.filter(order => order.answer).length} answers, ${state.notes} notes, +${end?.points ?? 0}`);
        if (n < ROUNDS) {
          await evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Next animal' || b.textContent.trim() === 'New trail')?.click());
          await waitFor(round => window.__cc.clue().roundNo === round && window.__cc.clue().status === 'playing' && window.__cc.state().ready && window.__cc.state().pins.length === 5, 'the next round', 20_000, n + 1);
          await sleep(800);
        }
      }
      { const bad = ringSamples.filter(sample => !sample.ok);
        const worst = ringSamples.flatMap(sample => sample.ratios ?? []).reduce((min, r) => Math.min(min, r), Infinity);
        check('ux3 ring: as each gem lands, its question\'s ring grows, its filled part at >= 3:1 on the track and the track on the page, light and dark (150 and 700 ms)', ringSamples.length > 0 && bad.length === 0, JSON.stringify({ samples: ringSamples.length, worst, bad: bad.slice(0, 5) })); }
      { const shown = pagingShot && ['light', 'dark'].every(mode => [1, 2].every(k => { const shot = pagingShot.shots[`${k}-${mode}`]; return shot.page === k && shot.pages > 1 && shot.pressed === 'true' && shot.mark && shot.counter === `${k}/${shot.pages}`; }));
        checkWhen('field guide: a sheet whose signs page at 390 px was found and shot (both pages, light and dark, and at 1280 px)', Boolean(pagingShot), Boolean(shown && pagingShot?.shots.desktop), JSON.stringify(pagingShot));
        const focus = pagingShot?.shots.focus;
        checkWhen('field guide: the signs\' pause button shows its keyboard focus ring inside the box', Boolean(pagingShot), Boolean(focus?.focused && focus.visible && focus.outline !== 'none' && focus.width > 0 && focus.offset + focus.width <= 0), JSON.stringify(focus ?? null));
        const kd = pagingShot?.shots.keyboardAfterDrag;
        checkWhen('field guide: signs keyboard pause after drag: after a photo-row drag (no flip), Space on the pause button pauses the pages and Space again resumes them', Boolean(pagingShot), Boolean(kd && kd.before.pressed === 'false' && kd.during.x && kd.during.x !== 'none' && !/translateX\(0px\)/.test(kd.during.x) && kd.after.name === kd.before.name && kd.paused.focused && kd.paused.pressed === 'true' && kd.held.pressed === 'true' && kd.held.page === kd.paused.page && kd.resumed.pressed === 'false' && kd.resumed.page !== kd.held.page && kd.resumed.name === kd.before.name), JSON.stringify(kd ?? null));
        const ak = pagingShot?.shots.arrowsKeepFocus;
        checkWhen('field guide: signs arrows keep focus: from the pause button, ArrowRight twice shows the next animal each time and focus stays in the sheet', Boolean(pagingShot), Boolean(ak && ak.length === 3 && ak[0].on === 'pause' && ak.every(at => at.inSheet) && new Set(ak.map(at => at.name)).size === 3), JSON.stringify(ak ?? null)); }
      checkWhen('the release preview was checked at least once', previewChecked, true);
      checkWhen('a right guess\'s sparkle was checked at least once', sparkleChecked, true);
      checkWhen('the scouting preview was checked at least once', scoutChecked, true);
      checkWhen('the idle hint was checked at least once', hintChecked, true);
      checkWhen('ux6 top bar: a move left one move, and the top bar read "1 move left"', lastMove !== null, lastMove === '1 move left', JSON.stringify(lastMove));
      checkWhen('the run collected and checked a witness note', notesChecked, true);
      report.sortSaw = sortSaw;
      checkWhen('the sort: a run sees a contradiction sink an animal below a higher-numbered one', sortSaw.contradiction, true, JSON.stringify(sortSaw));
      checkWhen('the sort: a run sees more matches lift an animal above a lower-numbered one', sortSaw.matches, true, JSON.stringify(sortSaw));
      checkWhen('the sort: a run sees a tie (same matches, none contradicted) kept in the cards\' order', sortSaw.tie, true, JSON.stringify(sortSaw));
      checkWhen('the sort: a run sees a ruled-out animal sit below a higher-numbered one', sortSaw.ruledOut, true, JSON.stringify(sortSaw));
      checkWhen('the sort: a run reaches a board where hidden answers would change the order, and they don\'t', sortSaw.hiddenWouldMove, true, JSON.stringify(sortSaw));
      checkWhen('the sort: a run freezes a sorted order at a round\'s end', sortSaw.frozenOutOfOrder, true, JSON.stringify(sortSaw));

      // 3. The Field Journal lists the finds (and right names at the end of moves).
      // Opens it from the menu and reads its "N of M animals identified" line.
      const fieldJournalText = () => evaluate(async () => {
        document.querySelector('button[aria-label="Menu"]')?.click();
        await new Promise(resolve => setTimeout(resolve, 250));
        [...document.querySelectorAll('[role=dialog] button')].find(b => b.textContent === 'Field journal')?.click();
        await new Promise(resolve => setTimeout(resolve, 1200));
        return document.querySelector('[role=dialog] #journal-title')?.nextElementSibling?.textContent ?? '';
      });
      /** Opens the page of the first row matching `selector` in the open journal; false when there is none. */
      const openPageOf = selector => evaluate(async selector => {
        const row = document.querySelector(`[role=dialog] ${selector}`);
        row?.click();
        await new Promise(resolve => setTimeout(resolve, 300));
        return Boolean(row);
      }, selector);
      const journal = await fieldJournalText();
      check('the journal counts the animals found (by release or by name)', journal.startsWith(`${journalFinds.size} of`), `${journal} (expected ${journalFinds.size})`);
      await screenshot('05-journal.png');
      let journalSources = await openPageOf('[data-tile]') ? await checkSources('journal', JOURNAL) : 0;

      // 4. Resume: a game without ?seed= is saved for the tab; a reload picks it up (marks, pencil, released animals, gems, toys).
      await goto(`${BASE}/`); // the globe starts the next game fresh
      await goto(`${BASE}/explore/?place=${encodeURIComponent(place.key)}`);
      const boardReady = () => window.__cc?.clue?.() && window.__cc.state().ready;
      await waitFor(boardReady, 'the unseeded board', 60_000);
      check('coming from the globe starts a new round 1', await evaluate(() => window.__cc.clue().roundNo === 1 && window.__cc.clue().movesLeft === window.__cc.clue().moves));
      // URL seeds disable saving. Bootstrap a repeatable fresh deal through the saved seed instead:
      // a different requested place discards the saved round, while retaining its seed.
      await waitFor(() => sessionStorage.getItem('cc:explore:game'), 'the initial save');
      await evaluate(seed => {
        const saved = JSON.parse(sessionStorage.getItem('cc:explore:game'));
        saved.seed = seed;
        saved.requested = null;
        sessionStorage.setItem('cc:explore:game', JSON.stringify(saved));
      }, RESUME_SEED);
      await page('Page.reload');
      await waitFor(() => document.readyState === 'complete', 'the resume fixture reload');
      await waitFor(boardReady, 'the repeatable resume board', 60_000);
      await evaluate(() => window.__cc.speed(4));
      await sleep(1500);
      check('the resume fixture starts a fresh round with its fixed seed', await evaluate(seed => window.__cc.clue().seed === seed && window.__cc.clue().movesUsed === 0, RESUME_SEED));
      const played = await evaluate(async () => {
        const cc = window.__cc;
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        const first = cc.clue();
        const marked = first.suspects.find(id => id !== first.mysteryId);
        await window.__slidePill(marked, 120);
        // Aim at the marked animal until it's released, and make big matches until a toy is on the board (up to 20 moves).
        const hasToy = () => cc.state().toys.flat().some(Boolean);
        for (let i = 0; i < 20 && (!cc.clue().released.includes(marked) || !hasToy()) && cc.clue().status === 'playing'; i++) {
          const moves = cc.validMoves();
          if (!moves.length) break;
          const released = cc.clue().released.includes(marked);
          const move = (!released && moves.find(candidate => cc.touchedBy(candidate).includes(marked)))
            || moves.reduce((best, candidate) => (candidate.largest > best.largest ? candidate : best));
          await cc.drag(move, { input: 'touch', timeoutMs: 30_000 });
          await wait(150);
        }
        // Plan 047: rule out another look-alike and play one move, so a card stands where it walked to.
        // A card whose first step stays on the board (one on an edge walking out would just leave).
        const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
        // A cascade after its step can release it before the reload; then try another card (up to 3).
        let walked = null;
        for (let tries = 0; tries < 3 && !walked?.to; tries++) {
          let walker = null;
          for (const id of cc.clue().suspects.filter(other => other !== first.mysteryId && !cc.clue().released.includes(other) && !cc.clue().marked.includes(other))) {
            if (cc.clue().status !== 'playing') break;
            await window.__slidePill(id, 120);
            const [x, y] = cc.state().pins.find(([, other]) => other === id)[0];
            const [dx, dy] = STEP[cc.clue().headings[id]];
            if (x + dx >= 0 && x + dx < 7 && y + dy >= 0 && y + dy < 7) { walker = id; break; }
            await window.__slidePill(id, 120); // back
          }
          if (!walker) break;
          const from = cc.state().pins.find(([, id]) => id === walker)?.[0];
          const moves = cc.validMoves().filter(candidate => !cc.touchedBy(candidate).includes(walker));
          if (moves.length) await cc.drag(moves[0], { input: 'touch', timeoutMs: 30_000 });
          await wait(150);
          const to = cc.state().pins.find(([, id]) => id === walker)?.[0] ?? null;
          walked = { id: walker, from, to };
        }
        const cell = document.querySelector('table[aria-label="Evidence"] tr[data-suspect] td[data-hidden] button');
        cell?.click();
        await wait(400); // the save effect runs
        const { grid, toys, pins } = cc.state();
        return { clue: cc.clue(), grid, toys, pins, walked };
      });
      report.resume = { seed: played.clue.seed, status: played.clue.status, walked: played.walked, movesUsed: played.clue.movesUsed, marked: played.clue.marked, released: played.clue.released, pencil: played.clue.pencil, toys: played.toys.flat().filter(Boolean).length };
      await screenshot('06-before-reload.png');
      // A released walker is a setup failure, not a persistence bug. Retrying on random boards
      // used to release every look-alike and win before the journal baseline was captured.
      const readyToResume = played.clue.status === 'playing' && played.walked?.to && JSON.stringify(played.walked.to) !== JSON.stringify(played.walked.from);
      check('the resume setup leaves a walked card in a playing round', readyToResume, JSON.stringify(report.resume));
      if (!readyToResume) throw new Error(`Resume setup failed (seed ${played.clue.seed}); see report.resume`);
      await page('Page.reload');
      await waitFor(() => document.readyState === 'complete', 'the reload');
      await waitFor(boardReady, 'the resumed board', 60_000);
      await sleep(1500);
      const resumed = await evaluate(() => { const { grid, toys, pins } = window.__cc.state(); return { clue: window.__cc.clue(), grid, toys, pins }; });
      await screenshot('06-after-reload.png');
      const resumedRows = await evaluate(async () => { await window.__gridRest(); return window.__gridFacts(); });
      check('a reload draws the rows sorted, by the same rule', sameList(resumedRows.rows, sortFacts(resumedRows.facts)) && resumedRows.numbers.every(row => row.card === row.want && row.label === row.want), JSON.stringify(resumedRows));
      const toyCount = played.toys.flat().filter(Boolean).length;
      check('a reload resumes the round: rules, marks, pencil, moves, score', JSON.stringify(resumed.clue) === JSON.stringify(played.clue), JSON.stringify({ before: played.clue.movesLeft, after: resumed.clue.movesLeft }));
      check('a reload resumes the board: gems and toys', JSON.stringify(resumed.grid) === JSON.stringify(played.grid) && JSON.stringify(resumed.toys) === JSON.stringify(played.toys), `${toyCount} toys`);
      check('a reload keeps every card in place: walked ones where they walked to (plan 047), released ones off the board', JSON.stringify(resumed.pins) === JSON.stringify(played.pins), JSON.stringify({ walked: played.walked, released: played.clue.released, pins: resumed.pins.length }));
      // Play the round out, then reload on its end card: the journal doesn't count the find twice.
      await evaluate(() => window.__cc.speed(4));
      const journalBefore = await evaluate(() => localStorage.getItem('clue-match:journal:v1'));
      await evaluate(async () => {
        const cc = window.__cc;
        for (let i = 0; i < 40 && cc.clue().status === 'playing'; i++) {
          const moves = cc.validMoves();
          if (!moves.length) break;
          await cc.drag(moves[0], { input: 'touch', timeoutMs: 30_000 });
          await new Promise(resolve => setTimeout(resolve, 150));
        }
        if (cc.clue().status !== 'out-of-moves') throw new Error(`Expected resumed round out of moves, got ${cc.clue().status}`);
      });
      // Wait for the actual choice, not a guessed animation delay; a missing choice must fail here.
      const mysteryName = names.get(resumed.clue.mysteryId);
      await waitFor(name => [...(document.querySelector('[aria-label="Out of moves"]')?.querySelectorAll('button') ?? [])].some(b => b.textContent.endsWith(name)), 'the resumed round name choice', 20_000, mysteryName);
      await evaluate(name => [...document.querySelector('[aria-label="Out of moves"]').querySelectorAll('button')].find(b => b.textContent.endsWith(name)).click(), mysteryName);
      await waitFor(() => window.__cc.clue().end, 'the resumed round to end', 20_000);
      await sleep(1000);
      const ended = await evaluate(() => ({ end: window.__cc.clue().end, journal: localStorage.getItem('clue-match:journal:v1') }));
      const replayRows = () => waitFor(() => { const rows = window.__reviewRows(); return rows.length > 0 && rows; }, 'the round-end replay', 20_000);
      const savedRowOrder = () => evaluate(() => JSON.parse(sessionStorage.getItem('cc:explore:game'))?.rowOrder?.ids ?? []);
      const beforeEndReload = await replayRows();
      check('the round-end order is saved with the game, the mystery first', beforeEndReload.length === 5 && beforeEndReload[0] === resumed.clue.mysteryId && sameList(await savedRowOrder(), beforeEndReload), JSON.stringify({ saved: await savedRowOrder(), shown: beforeEndReload }));
      await page('Page.reload');
      await waitFor(() => document.readyState === 'complete', 'the reload');
      await waitFor(boardReady, 'the resumed end card', 60_000);
      await sleep(1500);
      const afterEnd = await evaluate(() => ({ end: window.__cc.clue().end, journal: localStorage.getItem('clue-match:journal:v1') }));
      await screenshot('06-end-after-reload.png');
      const afterEndReload = await replayRows();
      check('a reload on the round-end card keeps the order on screen', sameList(afterEndReload, beforeEndReload), JSON.stringify({ before: beforeEndReload, after: afterEndReload }));
      // The saved order is what draws it, not the same order worked out again: a reversed save shows reversed (the mystery, last in
      // it, rises to the top again).
      await evaluate(() => {
        const saved = JSON.parse(sessionStorage.getItem('cc:explore:game'));
        saved.rowOrder?.ids.reverse();
        sessionStorage.setItem('cc:explore:game', JSON.stringify(saved));
      });
      const saved = await savedRowOrder();
      const reversed = [resumed.clue.mysteryId, ...saved.filter(id => id !== resumed.clue.mysteryId)];
      await page('Page.reload');
      await waitFor(() => document.readyState === 'complete', 'the reload');
      await waitFor(boardReady, 'the resumed end card', 60_000);
      const fromSave = await replayRows();
      check('a reload draws the round-end order from the save', saved.at(-1) === resumed.clue.mysteryId && reversed.length === 5 && sameList(fromSave, reversed), JSON.stringify({ saved, reversed, shown: fromSave }));
      // Plan 055: a save whose witness notes the content would no longer deal (here a note on the retired tag tree_dweller,
      // as an old-content save holds) isn't resumed: a fresh round 1 is dealt from the saved seed.
      const staleSeed = await evaluate(() => {
        const saved = JSON.parse(sessionStorage.getItem('cc:explore:game'));
        saved.session.round.notesLeft.push({ sign: 'tree_dweller', text: 'It sleeps high in the trees.', fits: 2, also: [] });
        sessionStorage.setItem('cc:explore:game', JSON.stringify(saved));
        return saved.seed;
      });
      await page('Page.reload');
      await waitFor(() => document.readyState === 'complete', 'the reload');
      await waitFor(boardReady, 'the board after a stale save', 60_000);
      const afterStale = await evaluate(() => { const clue = window.__cc.clue(); return { end: clue.end, movesUsed: clue.movesUsed, roundNo: clue.roundNo, seed: clue.seed }; });
      check('a save whose witness notes no longer fit the content deals a fresh round, not a resume', afterStale.end === null && afterStale.movesUsed === 0 && afterStale.roundNo === 1 && afterStale.seed === staleSeed, JSON.stringify({ ...afterStale, staleSeed }));
      // Audit A16: a save today's code can't resume (a field it writes is gone, or the guard throws on it) is dropped, and
      // round 1 is dealt from its seed, once. Both cases start from the fresh round 1 the stale save just dealt; each sets
      // score 7 so a resume can't pass for a fresh deal.
      const freshSave = await waitFor(seed => {
        const saved = JSON.parse(sessionStorage.getItem('cc:explore:game') ?? 'null');
        return saved?.seed === seed && saved.session.roundNo === 1 && saved.session.end === null && saved.session.round.movesUsed === 0
          && !saved.session.round.notesLeft.some(note => note.sign === 'tree_dweller') && saved;
      }, 'the fresh round 1 save', 10_000, staleSeed).catch(() => null);
      const brokenSaves = [
        ['trail', 'a save missing session.trail (a field today\'s code writes) is dropped for a fresh round 1'],
        ['round.orders', 'a save missing session.round.orders (its check throws) is dropped for a fresh round 1'],
      ];
      for (const [field, name] of brokenSaves) {
        let ok = false, detail = '';
        const errorsBefore = report.consoleErrors.length;
        try {
          if (!freshSave) throw new Error('no fresh round 1 save to start from');
          await evaluate(({ base, field }) => {
            const saved = structuredClone(base);
            saved.session.score = 7;
            const keys = field.split('.');
            delete keys.slice(0, -1).reduce((at, key) => at[key], saved.session)[keys.at(-1)];
            sessionStorage.setItem('cc:explore:game', JSON.stringify(saved));
          }, { base: freshSave, field });
          await page('Page.reload');
          await waitFor(() => document.readyState === 'complete', 'the reload');
          const shown = await waitFor(() => (window.__cc?.clue?.() && window.__cc.state().ready && 'board') || (document.body.innerText.includes('Could not load the animals') && 'load error'), 'the board or the load error', 30_000);
          const holds = field => {
            const saved = JSON.parse(sessionStorage.getItem('cc:explore:game') ?? 'null');
            return saved?.session && field.split('.').reduce((at, key) => at?.[key], saved.session) !== undefined;
          };
          await waitFor(holds, 'the save to hold the field again', 10_000, field).catch(() => null);
          const after = await evaluate(field => {
            const clue = window.__cc?.clue?.() ?? null;
            const saved = JSON.parse(sessionStorage.getItem('cc:explore:game') ?? 'null');
            return {
              clue: clue && { roundNo: clue.roundNo, movesUsed: clue.movesUsed, score: clue.score, seed: clue.seed, mysteryId: clue.mysteryId, suspects: clue.suspects },
              saved: saved?.session ? { roundNo: saved.session.roundNo, score: saved.session.score, holds: field.split('.').reduce((at, key) => at?.[key], saved.session) !== undefined } : null,
            };
          }, field);
          const newErrors = report.consoleErrors.slice(errorsBefore);
          const { clue } = after;
          ok = shown === 'board' && clue?.roundNo === 1 && clue.movesUsed === 0 && clue.score === 0 && clue.seed === freshSave.seed
            && clue.mysteryId === freshSave.session.round.mysteryId && sameList(clue.suspects, freshSave.session.round.suspects)
            && after.saved?.roundNo === 1 && after.saved.score === 0 && after.saved.holds && newErrors.length === 0;
          detail = JSON.stringify({ shown, ...after, newErrors: newErrors.slice(0, 2) });
        } catch (error) {
          const text = await evaluate(() => document.body?.innerText.slice(0, 200) ?? '').catch(() => '');
          detail = JSON.stringify({ error: error.message, text, newErrors: report.consoleErrors.slice(errorsBefore, errorsBefore + 2) });
        }
        check(name, ok, detail);
      }
      const solves = raw => Object.values(JSON.parse(raw ?? '{}')).find(entry => entry.commonName === mysteryName)?.timesSolved ?? 0;
      check('the resumed round, named right, is written to the journal once', ended.end?.outcome === 'found' && solves(ended.journal) === solves(journalBefore) + 1, JSON.stringify({ mysteryName, before: solves(journalBefore), after: solves(ended.journal), outcome: ended.end?.outcome }));
      check('a reload on the round-end card resumes it without writing the journal again', Boolean(ended.end) && JSON.stringify(afterEnd.end) === JSON.stringify(ended.end) && afterEnd.journal === ended.journal, JSON.stringify({ ended: ended.end?.outcome ?? null, after: afterEnd.end?.outcome ?? null, sameJournal: afterEnd.journal === ended.journal }));

      // Back on the globe: each animal found has its range drawn and an emoji marker.
      await goto(`${BASE}/`);
      const found = Object.keys(JSON.parse(afterEnd.journal ?? '{}')).length;
      const markers = await waitFor(n => document.querySelectorAll('.maplibregl-marker').length >= n && document.querySelectorAll('.maplibregl-marker').length, 'the globe markers', 30_000, found).catch(() => 0);
      check('the globe marks each animal found', found > 0 && markers === found, `${markers} markers, ${found} in the journal`);
      await sleep(1500);
      await screenshot('07-globe-found.png');

      // A round that ends with rows mid-slide, a finger holding a slide paused, or a press just after the end: the row's
      // slide finishes where it was going, with no jump, and only then does it rise from its real slot to the top.
      // A wrong name ends it, so the journal and globe above stand.
      for (const [label, ending] of [['sliding', 'running'], ['held paused', 'paused'], ['pressed just after the end', 'late']]) {
        await goto(`${BASE}/explore/?seed=${SEED}&place=${encodeURIComponent(report.place.key)}`);
        await waitFor(boardReady, 'a fresh board', 60_000);
        await sleep(1500);
        const rise = await evaluate(async ending => {
          const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
          const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
          const { mysteryId, suspects } = window.__cc.clue();
          const rows = window.__rows();
          const moved = rows.at(-1) === mysteryId ? rows[0] : mysteryId; // ruling out the mystery sinks its row the furthest
          const wrong = suspects.find(id => id !== mysteryId && id !== moved);
          await window.__holdPill(wrong);
          document.querySelector('[role=dialog] button[data-name-it]')?.click();
          await wait(200);
          const yes = [...(document.querySelector('[role=dialog] [data-name-confirm]')?.querySelectorAll('button') ?? [])].find(button => button.textContent !== 'Back');
          const mysteryRow = () => document.querySelector('table[aria-label="Evidence"] tr[data-suspect="' + mysteryId + '"]');
          window.__keyMark(moved, true);
          await frame();
          await frame();
          const finger = { bubbles: true, pointerId: 77, pointerType: 'touch' };
          const press = () => mysteryRow().querySelector('td').dispatchEvent(new PointerEvent('pointerdown', finger));
          if (ending === 'paused') { press(); await frame(); }
          const slide = mysteryRow().getAnimations().find(animation => animation.effect?.getKeyframes().some(keyframe => keyframe.transform?.startsWith('translateY')));
          const before = slide?.playState ?? null;
          const samples = [];
          const sample = () => {
            const row = mysteryRow();
            if (row) samples.push({ top: row.getBoundingClientRect().top, rising: row.classList.contains('z-30') });
          };
          sample();
          yes?.click();
          if (ending === 'late') { await frame(); press(); }
          let atRise = null;
          for (let i = 0; i < 400 && !document.querySelector('tr[data-suspect][data-match]'); i++) {
            await frame();
            sample();
            if (atRise === null && samples.at(-1)?.rising) atRise = slide?.playState ?? null;
          }
          const first = document.querySelector('table[aria-label="Evidence"] tr[data-suspect]').getBoundingClientRect();
          window.dispatchEvent(new PointerEvent('pointerup', finger));
          const rising = samples.filter(now => now.rising);
          const tops = samples.map(now => Math.round(now.top));
          return { before, atRise, first: Math.round(first.top), tops: tops.filter((_top, i) => i < 4 || i % 8 === 0 || i === tops.length - 1), rose: rising.length > 5, neverDown: rising.every((now, i) => i === 0 || now.top <= rising[i - 1].top + 1), end: Math.round(rising.at(-1)?.top ?? -1), matched: mysteryRow().hasAttribute('data-match'), row: Math.round(first.height) };
        }, ending);
        check(`the sort: this test catches the rows ${label} as the round ends`, rise.before === (ending === 'paused' ? 'paused' : 'running'), JSON.stringify(rise));
        check(`the sort: a round ending with rows ${label}: the slide finishes, not cut short, before the rise starts`, rise.atRise === 'finished', JSON.stringify(rise));
        check(`the sort: a round ending with rows ${label}: the mystery's row rises without dropping`, rise.rose && rise.neverDown, JSON.stringify(rise));
        // The last frame sampled comes just before the rise lands, further short the slower the frames. Half a row still
        // tells the first row from its neighbor.
        check(`the sort: a round ending with rows ${label}: the mystery's row ends at the top of the table`, rise.matched && Math.abs(rise.end - rise.first) < rise.row / 2, JSON.stringify(rise));
      }

      // Plan 054: a right name scores the pencil marks once an animal is ruled out. One pencil on a look-alike's first
      // question (another look-alike's too, wrong, for 'mixed'), then `out` look-alikes ruled out and "It's this one!" on
      // `named`: right with 1 out (bonus = weight x 1 category x 4 still in x 2), right with 3 out (x 2 still in), right
      // and wrong pencils in one column (0), nobody out (no bonus), and a look-alike named (lost, no bonus). 'sharp':
      // every look-alike's first two questions pencilled right, 1 out: the bonus caps at 50, a second star, a Sharp eye
      // badge on the card and in the journal. 'taken back': 3 out, then 2 brought back before the name: the multiplier
      // stays the fewest still in (2), not 4 (054-1). A single pencil never earns Sharp eye (it needs 4, 054-1).
      const WEIGHT = { body: 1, habitat: 2, range: 2, habits: 3, life: 3 };
      for (const [scenario, out] of [['right', 1], ['right, 3 out', 3], ['mixed', 1], ['nobody out', 0], ['wrong animal', 1], ['sharp', 1], ['taken back', 3]]) {
        await goto(`${BASE}/explore/?seed=${SEED}&place=${encodeURIComponent(report.place.key)}`);
        await waitFor(boardReady, 'a fresh board', 60_000);
        await sleep(1500);
        const named = await evaluate(async ({ scenario, out }) => {
          const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
          const start = window.__cc.clue();
          const journalBefore = localStorage.getItem('clue-match:journal:v1');
          const { mysteryId, suspects, orders } = start;
          const others = suspects.filter(id => id !== mysteryId);
          const tag = orders[0].tag;
          const truth = (id, column = 0) => orders[column].row[suspects.indexOf(id)];
          // A hidden cell's taps: one pencils yes, two pencil no.
          const pencil = async (id, yes, column = 0) => {
            for (let tap = 0; tap < (yes ? 1 : 2); tap++) {
              document.querySelector(`table[aria-label="Evidence"] tr[data-suspect="${id}"] td[data-tag="${orders[column].tag}"] button`).click();
              await wait(150);
            }
          };
          if (scenario === 'sharp') { for (const id of others) for (const column of [0, 1]) await pencil(id, truth(id, column), column); }
          else await pencil(others[0], truth(others[0]));
          if (scenario === 'mixed') await pencil(others[1], !truth(others[1]));
          for (const id of others.slice(0, out)) { window.__keyMark(id, true); await wait(250); }
          if (scenario === 'taken back') for (const id of others.slice(1, 3)) { window.__keyMark(id, false); await wait(250); }
          const text = await window.__nameIt(scenario === 'wrong animal' ? others[3] : mysteryId);
          return { text, tag, streak: start.streak, clue: window.__cc.clue(), journalBefore };
        }, { scenario, out });
        const scored = out > 0;
        check(`pencil bonus (${scenario}): the name's ask ${scored ? 'mentions' : "doesn't mention"} the pencil bonus`, /One try only/.test(named.text) && /pencil marks/.test(named.text) === scored, named.text);
        const state = named.clue;
        if (scenario === 'wrong animal') {
          check('pencil bonus (wrong animal): a wrong name loses the round, no bonus', state.status === 'lost' && state.lostBy === 'wrong-name' && state.pencilBonus === null, JSON.stringify({ status: state.status, lostBy: state.lostBy, pencilBonus: state.pencilBonus }));
          continue;
        }
        const weight = WEIGHT[CATEGORY[named.tag.slice(0, named.tag.indexOf(':'))]];
        // 'sharp': at least 4 look-alikes x 2 cells x weight 1, x 4 still in x 2: well over the cap.
        const expected = !scored ? null : scenario === 'sharp' ? 50 : scenario === 'mixed' ? 0 : Math.min(50, weight * (5 - out) * 2);
        const sharp = scenario === 'sharp';
        check(`pencil bonus (${scenario}): finds it, ${sharp ? 'two stars (Sharp eye)' : 'one star'}, bonus ${expected}`, state.status === 'found' && state.end?.stars === (sharp ? 2 : 1) && state.sharp === sharp && state.pencilBonus === expected, JSON.stringify({ status: state.status, stars: state.end?.stars, sharp: state.sharp, pencilBonus: state.pencilBonus, tag: named.tag }));
        // A find by name: the star's 50 plus streak, no moves left (plan 053), plus the bonus.
        const streakPoints = Math.min(100, named.streak * 10);
        check(`pencil bonus (${scenario}): in the round's points (${sharp ? 100 : 50} + streak ${streakPoints} + ${expected ?? 0})`, state.end?.points === (sharp ? 100 : 50) + streakPoints + (expected ?? 0), JSON.stringify({ points: state.end?.points, streak: named.streak }));
        const card = await waitFor(() => {
          const sheet = document.querySelector('section[aria-labelledby="end-title"]');
          return sheet ? { bonus: sheet.querySelector('[data-pencil-bonus]')?.getAttribute('data-pencil-bonus') ?? null, sharp: Boolean(sheet.querySelector('[data-sharp-eye]')) } : null;
        }, 'the round-end card', 10_000);
        check(`pencil bonus (${scenario}): the round-end card ${scored ? 'shows the bonus' : 'shows no bonus'}${sharp ? ' and the Sharp eye' : ''}`, card.bonus === (expected === null ? null : String(expected)) && card.sharp === sharp, JSON.stringify(card));
        const mystery = poolSpecies.get(state.mysteryId).scientificName;
        const eyes = raw => JSON.parse(raw ?? '{}')[mystery]?.sharpEyes ?? 0;
        const journalAfter = await evaluate(() => localStorage.getItem('clue-match:journal:v1'));
        check(`pencil bonus (${scenario}): the journal ${sharp ? 'adds a Sharp eye badge' : 'adds no badge'} to that animal`, eyes(journalAfter) === eyes(named.journalBefore) + (sharp ? 1 : 0), JSON.stringify({ before: eyes(named.journalBefore), after: eyes(journalAfter) }));
        if (scenario === 'sharp') {
          await fieldJournalText();
          const inList = await evaluate(() => Boolean(document.querySelector('[role=dialog] [data-tile] [data-sharp-eyes]')));
          await openPageOf('[data-tile]:has([data-sharp-eyes])');
          const onPage = await evaluate(() => Boolean(document.querySelector('[role=dialog] [data-animal-page] [data-sharp-eyes]')));
          check('pencil bonus (sharp): the Field Journal shows the Sharp eye badge', inList && onPage, JSON.stringify({ inList, onPage }));
          await screenshot('09-journal-sharp-eye.png');
          journalSources += await checkSources('journal (sharp eye)', JOURNAL);
          await screenshot('11-journal-sources-open.png');
        }
        if (scenario === 'right') await screenshot('08-pencil-bonus-end.png');
      }

      check('sources: the journal showed a fact list with sources', journalSources > 0, `${journalSources} lists`);

      // An AmphibiaWeb-sourced animal's card cites it in full (CC BY-NC). Whatever the database holds: the pool names the
      // animals, the continent with the most of them is played, and the first seed that deals one as the mystery is named.
      const probeStart = Date.now();
      const amphibia = await evaluate(async () => {
        const pool = await (await fetch('/api/clue-game/pool/')).json();
        const { places } = await (await fetch('/api/places/')).json();
        const ids = [...new Set(pool.facts.filter(fact => fact.source?.url && new URL(fact.source.url).hostname.endsWith('amphibiaweb.org') && pool.citations?.[fact.source.url]).map(fact => fact.speciesId))];
        const [place] = places.filter(candidate => candidate.kind === 'continent')
          .map(candidate => ({ key: candidate.key, ids: candidate.speciesIds.filter(id => ids.includes(id)) }))
          .filter(candidate => candidate.ids.length > 0).sort((a, b) => b.ids.length - a.ids.length);
        return { ids, place: place ?? null };
      });
      check('sources: the pool has AmphibiaWeb-sourced facts with their citations, on a continent', Boolean(amphibia.place), JSON.stringify(amphibia));
      if (amphibia.place) {
        let hit = null;
        for (let seed = 1; seed <= 40 && !hit; seed++) {
          await evaluate(() => { sessionStorage.removeItem('cc:explore:game'); localStorage.clear(); });
          await goto(`${BASE}/explore/?seed=${seed}&place=${encodeURIComponent(amphibia.place.key)}`);
          const mysteryId = await waitFor(() => window.__cc?.clue?.()?.mysteryId ?? null, 'a dealt round', 60_000);
          if (amphibia.place.ids.includes(mysteryId)) hit = { seed, mysteryId };
        }
        const probeMs = Date.now() - probeStart;
        report.sources = { amphibiaweb: { seed: hit?.seed ?? null, place: amphibia.place.key, speciesId: hit?.mysteryId ?? null, probeMs } };
        console.log(`  sources: AmphibiaWeb probe ${probeMs} ms, seed ${hit?.seed ?? 'none'}`);
        check('sources: a seed (1..40) deals an AmphibiaWeb-sourced animal as the mystery', Boolean(hit), JSON.stringify(report.sources.amphibiaweb));
        if (hit) {
          await waitFor(boardReady, 'a fresh board', 60_000);
          await sleep(1500);
          // The control for the review check: during play at 1280 px the side notes are drawn.
          const playing = await sideNotesAt(1280, 800, false);
          await sideNotesAt(...PHONE);
          check('sources: at 1280 px during play the side notes are drawn (control for the review check)', playing.wide && playing.sideNotes, JSON.stringify(playing));
          await evaluate(id => window.__nameIt(id), hit.mysteryId);
          await waitFor(selector => document.querySelector(selector) && true, 'the round-end card', 10_000, CARD);
          await sleep(1500);
          await checkSources('AmphibiaWeb card', CARD);
          const entry = await evaluate(selector => {
            const li = [...document.querySelectorAll(`${selector} [data-source-entry]`)].find(item => [...item.querySelectorAll('a')].some(a => new URL(a.href).hostname.endsWith('amphibiaweb.org')));
            return li?.textContent.replace(/\s+/g, ' ') ?? null;
          }, CARD);
          check('sources: the AmphibiaWeb entry cites AmphibiaWeb, CC BY-NC, reworded', Boolean(entry) && entry.includes('AmphibiaWeb') && entry.includes('License: CC BY-NC') && entry.includes('Reworded for this game.'), entry ?? 'no entry links to amphibiaweb.org');
          // Closed and open, light and dark; the theme as it was afterwards.
          await inThemes(async mode => {
            for (const open of [false, true]) {
              await evaluate(({ selector, open }) => {
                const details = document.querySelector(`${selector} details[data-sources]`);
                details.open = open;
                const entry = [...details.querySelectorAll('[data-source-entry]')].find(item => [...item.querySelectorAll('a')].some(a => new URL(a.href).hostname.endsWith('amphibiaweb.org')));
                (open ? entry : details).scrollIntoView({ block: 'nearest' });
              }, { selector: CARD, open });
              await sleep(300);
              await screenshot(`10-sources-${open ? 'open' : 'closed'}-${mode}.png`);
            }
          });
        }
      }

      // The pre-2026-11 journal fixture: the D14 checks and the stored-journal check at the end load it.
      const oldJournalRaw = readFileSync(path.join(process.cwd(), 'tests/clueGame/old-journal.json'), 'utf8');
      // Plan 2026-11-14-rules-cleanup (D14). Last, on their own loads, so the checks above keep their counts.
      // A ?seed= game is never resumed, so its find is always recorded.
      {
        const fresh = `${BASE}/explore/?seed=${SEED}&place=${encodeURIComponent(report.place.key)}`;
        // A game on a continent needs the pool, not the place list (once only used for sightings on the globe).
        const from = requests.length;
        await goto(fresh);
        await waitFor(boardReady, 'a dealt round', 60_000);
        await sleep(1500);
        const paths = requests.slice(from).map(url => new URL(url).pathname);
        check('a game on a continent asks nothing of /api/places/', paths.some(p => p.startsWith('/api/clue-game/pool')) && !paths.some(p => p.startsWith('/api/places')), JSON.stringify(paths.filter(p => p.startsWith('/api/'))));

        // A journal saved before 2026-11 (with sightings, one malformed, and an unknown field) keeps every find.
        const oldJournal = JSON.parse(oldJournalRaw);
        const oldNames = Object.keys(oldJournal);
        const poolNames = new Set([...poolSpecies.values()].map(species => species.scientificName));
        const notInPool = oldNames.filter(name => !poolNames.has(name));
        await evaluate(raw => { sessionStorage.removeItem('cc:explore:game'); localStorage.clear(); localStorage.setItem('clue-match:journal:v1', raw); }, oldJournalRaw);
        await goto(fresh);
        await waitFor(boardReady, 'a dealt round', 60_000);
        await sleep(1500);
        const listed = await fieldJournalText();
        check('an old journal (saved before 2026-11) loads every find: the Field Journal counts all of them', oldNames.length >= 3 && notInPool.length === 0 && listed.startsWith(`${oldNames.length} of`), JSON.stringify({ listed, names: oldNames, notInPool }));
        // Same seed, same deal: a fresh load closes the journal without touching storage.
        await goto(fresh);
        await waitFor(boardReady, 'a dealt round', 60_000);
        await sleep(1500);
        const { mysteryId: oldJournalMystery } = await evaluate(() => window.__cc.clue());
        await evaluate(id => window.__nameIt(id), oldJournalMystery);
        await waitFor(selector => document.querySelector(selector) && true, 'the round-end card', 10_000, CARD);
        await sleep(1000);
        const afterFind = JSON.parse(await evaluate(() => localStorage.getItem('clue-match:journal:v1')) ?? '{}');
        const foundName = poolSpecies.get(oldJournalMystery).scientificName;
        const FIELDS = ['timesSolved', 'bestMoves', 'firstSolvedAt', 'lastSolvedAt', 'className', 'sharpEyes'];
        const changed = oldNames.flatMap(name => {
          const before = oldJournal[name], after = afterFind[name];
          if (!after) return [`${name}: missing`];
          const fields = name === foundName ? ['firstSolvedAt'] : FIELDS;
          return fields.filter(field => before[field] !== after[field]).map(field => `${name}: ${field} ${before[field]} -> ${after[field]}`);
        });
        if ((afterFind[foundName]?.timesSolved ?? 0) !== (oldJournal[foundName]?.timesSolved ?? 0) + 1) changed.push(`${foundName} (found): timesSolved ${oldJournal[foundName]?.timesSolved ?? 0} -> ${afterFind[foundName]?.timesSolved}`);
        check('after a find, every old journal entry is kept unchanged (the find counted once)', changed.length === 0, JSON.stringify({ found: foundName, changed }));
      }

      // Audit A17: two tabs share localStorage, and each saves the journal and the bests. A save merges into what storage
      // holds, so a find saved before, the other tab's find and a best set in the other tab are all kept. The seeds are
      // probed (the mysteries follow the content): `a` is seed 1, `b` the first seed with another mystery.
      {
        const names = ['two tabs: a find in each tab is kept, with the find saved before', 'two tabs: a best set in the other tab is kept', 'two tabs: the first tab\'s Field Journal shows the other tab\'s find after its own save'];
        const results = names.map(() => ({ ok: false, detail: '' }));
        const errorsBefore = report.consoleErrors.length;
        let second = null;
        try {
          const at = seed => `${BASE}/explore/?seed=${seed}&place=${encodeURIComponent(report.place.key)}`;
          let a = null, b = null;
          for (let seed = 1; seed <= 40 && !b; seed++) {
            await goto(at(seed));
            const { mysteryId, suspects } = await waitFor(() => window.__cc?.clue?.() ?? null, 'a dealt round', 60_000);
            if (!a) a = { seed, mysteryId, suspects };
            else if (mysteryId !== a.mysteryId) b = { seed, mysteryId };
          }
          if (!b) throw new Error(`no seed in 2..40 deals a mystery other than seed 1's`);
          const xId = a.suspects.find(id => id !== a.mysteryId && id !== b.mysteryId);
          const xSpecies = poolSpecies.get(xId);
          const x = {
            scientificName: xSpecies.scientificName, commonName: xSpecies.name, timesSolved: 2, bestMoves: 12,
            firstSolvedAt: '2026-10-02T08:00:00.000Z', lastSolvedAt: '2026-10-09T08:00:00.000Z', ...(xSpecies.className ? { className: xSpecies.className } : {}),
          };
          report.twoTabs = { a: a.seed, b: b.seed, mysteries: [a.mysteryId, b.mysteryId], x: xId };
          await evaluate(x => {
            localStorage.setItem('clue-match:journal:v1', JSON.stringify({ [x.scientificName]: x }));
            localStorage.setItem('clue-match:records:v1', JSON.stringify({ bestScore: 10, bestStreak: 1 }));
          }, x);
          await goto(at(a.seed));
          await waitFor(boardReady, 'tab A\'s board', 60_000);
          await sleep(1500);
          // Tab B: its own page, set up as A, its console watched too.
          second = await openPage(browser);
          watched.add(second.sessionId);
          await setUpPage(second.page);
          await second.page('Page.bringToFront');
          await second.page('Page.navigate', { url: at(b.seed) });
          await second.waitFor(() => document.readyState === 'complete' && document.visibilityState === 'visible', 'tab B to load in front');
          await second.waitFor(boardReady, 'tab B\'s board', 60_000);
          await sleep(1500);
          await second.evaluate(id => window.__nameIt(id), b.mysteryId);
          await second.waitFor(selector => document.querySelector(selector) && true, 'tab B\'s round-end card', 10_000, CARD);
          await sleep(1000);
          // A best set in tab B after its find.
          await second.evaluate(() => localStorage.setItem('clue-match:records:v1', JSON.stringify({ bestScore: 9999, bestStreak: 99 })));
          await page('Page.bringToFront');
          await waitFor(() => document.visibilityState === 'visible', 'tab A in front', 10_000);
          await evaluate(id => window.__nameIt(id), a.mysteryId);
          await waitFor(selector => document.querySelector(selector) && true, 'tab A\'s round-end card', 10_000, CARD);
          await sleep(1000);
          const stored = await evaluate(() => ({ journal: JSON.parse(localStorage.getItem('clue-match:journal:v1') ?? '{}'), records: JSON.parse(localStorage.getItem('clue-match:records:v1') ?? 'null') }));
          const listed = await fieldJournalText();
          const newErrors = report.consoleErrors.slice(errorsBefore);
          const nameA = poolSpecies.get(a.mysteryId).scientificName, nameB = poolSpecies.get(b.mysteryId).scientificName;
          const keys = Object.keys(stored.journal);
          const xStored = stored.journal[x.scientificName];
          const xKept = Boolean(xStored) && Object.keys(xStored).length === Object.keys(x).length && Object.entries(x).every(([field, value]) => xStored[field] === value);
          results[0] = {
            ok: keys.length === 3 && xKept && stored.journal[nameA]?.timesSolved === 1 && stored.journal[nameB]?.timesSolved === 1 && newErrors.length === 0,
            detail: JSON.stringify({ keys, x: xStored ?? null, a: stored.journal[nameA]?.timesSolved ?? null, b: stored.journal[nameB]?.timesSolved ?? null, newErrors: newErrors.slice(0, 2) }),
          };
          results[1] = { ok: stored.records?.bestScore === 9999 && stored.records?.bestStreak === 99, detail: JSON.stringify(stored.records) };
          results[2] = { ok: listed.startsWith('3 of'), detail: listed };
        } catch (error) {
          const detail = JSON.stringify({ error: error.message, twoTabs: report.twoTabs ?? null, newErrors: report.consoleErrors.slice(errorsBefore, errorsBefore + 2) });
          for (const result of results) result.detail = detail;
        } finally {
          if (second) await browser.send('Target.closeTarget', { targetId: second.targetId }).catch(() => {});
        }
        names.forEach((name, i) => check(name, results[i].ok, results[i].detail));
      }

      // A journal stored before this change is counted on the globe and left as stored (nothing on the globe writes it).
      {
        const n = Object.keys(JSON.parse(oldJournalRaw)).length;
        await evaluate(raw => localStorage.setItem('clue-match:journal:v1', raw), oldJournalRaw);
        await goto(`${BASE}/`);
        await waitFor(() => /^\d+ of \d+ animals found$/.test(document.querySelector('header p')?.textContent ?? ''), 'the globe\'s count', 30_000);
        await sleep(3000);
        const { header, stored } = await evaluate(() => ({ header: document.querySelector('header p').textContent, stored: localStorage.getItem('clue-match:journal:v1') }));
        check('a journal stored before this change is counted on the globe and kept as stored', header.startsWith(`${n} of `) && stored === oldJournalRaw, JSON.stringify({ header, n, kept: stored === oldJournalRaw }));
      }

      // Anywhere (no place). The app: block below runs on the game this leaves.
      report.anywhereLoad = await loadTimes({ page, evaluate, waitFor }, 'Anywhere', `${BASE}/explore/?seed=${SEED}`);

      // Plan 2026-12-15-cc-android-install: Chrome can install the game as a full-screen app (the manifest, its icons, the head
      // tags), and under a camera inset nothing sits under the camera while the board stays as big as in a tab. Headless Chrome
      // can't emulate display-mode, so insets on an ordinary page stand in for the installed app and the tab's Full screen
      // switch. Runs on the Anywhere game the block above leaves, then one globe load; sizes change in place.
      {
        const t0 = Date.now();
        const sizes = {}, globe = {};
        const NO_INSETS = { top: 0, left: 0, bottom: 0, right: 0 };
        const setInsets = ({ top, left, bottom, right }) => page('Emulation.setSafeAreaInsetsOverride', { insets: { top, left, bottom, right, topMax: top, leftMax: left, bottomMax: bottom, rightMax: right } });
        // Each change: the insets, then the size, then Phaser's refit (as the gem-floor loop waits).
        const sizeTo = async (width, height, insets) => { await setInsets(insets); await setViewport(width, height); await sleep(800); };
        const TOOLBAR = 56; // Chrome's address bar in a tab, CSS px
        const STANDING = { top: 51, left: 0, bottom: 48, right: 0 }; // camera and three-button bar (Pixel 6a, Chrome issue 407420295)
        const APP_SIZES = [
          { name: '411x914', w: 411, h: 914, insets: STANDING, tab: [411, 914 - 51 - TOOLBAR - 48], overlays: true, shots: true },
          { name: '390x844', w: 390, h: 844, insets: STANDING, tab: [390, 844 - 51 - TOOLBAR - 48] },
          { name: '360x640', w: 360, h: 640, insets: STANDING, tab: [360, 640 - 51 - TOOLBAR - 48], overlays: true },
          // On its side: the camera on the left, the buttons on the right; only the journal pads a side among the layers.
          { name: '914x411 on its side', w: 914, h: 411, insets: { top: 24, left: 51, bottom: 0, right: 48 }, tab: [914 - 48, 411 - 24 - TOOLBAR], journalOnly: true },
        ];
        const closed = async what => { await waitFor(() => !document.querySelector('[role=dialog]'), what, 5000); await sleep(400); };
        const noneUnder = async (what, root, size) => {
          const under = await evaluate(underInsets, root, size.insets);
          check(`app: at ${size.name} nothing in ${what} sits under the insets`, under.length === 0, JSON.stringify(under.slice(0, 3)));
          return under;
        };
        const measure = () => evaluate(() => {
          const board = document.querySelector('section[aria-label="Game board"]').getBoundingClientRect();
          const [left, right] = [window.__cc.cellCenter(0, 0), window.__cc.cellCenter(1, 0)];
          const round = n => Math.round(n * 10) / 10;
          return { board: round(Math.min(board.width, board.height)), bottom: round(board.bottom), gem: round(right.x - left.x), padTop: getComputedStyle(document.querySelector('main')).paddingTop };
        });
        // (b) What Chrome says about installing the page, and the head tags it reads.
        const installable = async (where, THEME) => {
          const manifest = await page('Page.getAppManifest');
          check(`app: on ${where} Chrome reads /manifest.webmanifest without errors`, manifest.url === `${BASE}/manifest.webmanifest` && manifest.errors.length === 0, JSON.stringify({ url: manifest.url, errors: manifest.errors }));
          const { installabilityErrors } = await page('Page.getInstallabilityErrors');
          check(`app: on ${where} Chrome finds the page installable`, installabilityErrors.length === 0, JSON.stringify(installabilityErrors));
          const head = await evaluate(() => ({
            manifests: [...document.querySelectorAll('link[rel="manifest"]')].map(link => link.getAttribute('href')),
            colors: [...document.querySelectorAll('meta[name="theme-color"]')].map(meta => ({ media: meta.getAttribute('media'), content: meta.getAttribute('content') })),
            viewport: document.querySelector('meta[name="viewport"]')?.content ?? null,
          }));
          check(`app: on ${where} one manifest link`, head.manifests.length === 1 && head.manifests[0] === '/manifest.webmanifest', JSON.stringify(head.manifests));
          check(`app: on ${where} two theme-color metas, light and dark, from THEME_COLORS`, Boolean(THEME) && head.colors.length === 2 && ['light', 'dark'].every(mode => head.colors.some(color => color.media === `(prefers-color-scheme: ${mode})` && color.content === THEME[mode])), JSON.stringify(head.colors));
          check(`app: on ${where} the viewport covers the screen (viewport-fit=cover)`, /viewport-fit=cover/.test(head.viewport ?? ''), String(head.viewport));
        };
        try {
          // (a) From Node: the manifest and its icons. A missing file fails its own check and the block goes on.
          const THEME = (await importSrc('lib/theme.ts'))?.THEME_COLORS ?? null;
          const res = await fetch(`${BASE}/manifest.webmanifest`);
          const type = res.headers.get('content-type') ?? '';
          check('app: /manifest.webmanifest answers 200 as application/manifest+json', res.ok && /^application\/manifest\+json/.test(type), `${res.status} ${type}`);
          const manifest = res.ok ? await res.json() : null;
          check('app: the manifest opens in full screen, with id, start_url and scope /', manifest?.display === 'fullscreen' && [manifest.id, manifest.start_url, manifest.scope].every(value => value === '/'), JSON.stringify(manifest && { display: manifest.display, id: manifest.id, start_url: manifest.start_url, scope: manifest.scope }));
          check('app: the manifest\'s theme and background colours are THEME_COLORS.dark', Boolean(THEME) && manifest?.theme_color === THEME.dark && manifest?.background_color === THEME.dark, JSON.stringify({ dark: THEME?.dark ?? null, theme_color: manifest?.theme_color, background_color: manifest?.background_color }));
          const ICONS = [['/icons/app-192.png', '192x192', null], ['/icons/app-512.png', '512x512', null], ['/icons/app-maskable-512.png', '512x512', 'maskable']];
          check('app: the manifest lists exactly the 192, 512 and maskable 512 icons', JSON.stringify(manifest?.icons?.map(icon => [icon.src, icon.sizes, icon.type, icon.purpose ?? null])) === JSON.stringify(ICONS.map(([src, size, purpose]) => [src, size, 'image/png', purpose])), JSON.stringify(manifest?.icons ?? null));
          for (const [src, size, purpose] of ICONS) {
            const icon = await fetch(`${BASE}${src}`);
            const iconType = icon.headers.get('content-type');
            // Decoded in the page only when it's there, so a missing icon adds no failed request to the page's list.
            const seen = icon.ok ? await evaluate(async src => {
              const bitmap = await createImageBitmap(await (await fetch(src)).blob());
              const canvas = new OffscreenCanvas(bitmap.width, bitmap.height), context = canvas.getContext('2d');
              context.drawImage(bitmap, 0, 0);
              const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
              let clear = 0;
              for (let i = 3; i < data.length; i += 4) if (data[i] < 255) clear++;
              return { size: `${bitmap.width}x${bitmap.height}`, clear };
            }, src) : null;
            check(`app: ${src} answers 200 as image/png and decodes at ${size}${purpose ? ' with no transparent pixel' : ''}`, icon.ok && iconType === 'image/png' && seen?.size === size && (!purpose || seen.clear === 0), JSON.stringify({ status: icon.status, type: iconType, ...seen }));
          }

          // The game: the Anywhere block's page, checked so a change there fails here rather than measuring something else.
          await waitFor(() => location.pathname === '/explore/' && window.__cc?.state().ready && window.__cc.state().pins.length === 5 && Boolean(document.querySelector('section[aria-label="Game board"]')), 'the Anywhere game for the app: block', 30_000);
          await installable('/explore/', THEME);
          // (c) Per size: the board in a tab (no insets, the bars' height off the screen), then in the app (the insets, the
          // whole screen). The tab's main must pad nothing, or a leftover inset would shrink the tab and "app >= tab" pass on nothing.
          for (const size of APP_SIZES) {
            await sizeTo(...size.tab, NO_INSETS);
            const tab = await measure();
            await sizeTo(size.w, size.h, size.insets);
            const app = await measure();
            sizes[size.name] = { insets: size.insets, tab: { viewport: size.tab, ...tab }, app };
            check(`app: at ${size.name} the game's main pads the top inset (${size.insets.top} px)`, app.padTop === `${size.insets.top}px`, app.padTop);
            sizes[size.name].underMain = await noneUnder('the game', 'main', size);
            check(`app: at ${size.name} the board ends above the bottom inset`, app.bottom <= size.h - size.insets.bottom + 0.5, `${app.bottom} <= ${size.h - size.insets.bottom}`);
            check(`app: at ${size.name} the board and its gems are no smaller than in a ${size.tab.join('x')} tab`, tab.padTop === '0px' && app.board >= tab.board - 0.5 && app.gem >= tab.gem - 0.5, JSON.stringify({ tab, app }));
            if (size.shots) await screenshot('12-app-game.png');
            // The layers that reach the top edge, each opened as a player does; a layer that didn't open throws (no [role=dialog]).
            if (size.overlays) {
              await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
              await sleep(500); // past the drawer's 280 ms motion
              await noneUnder('the menu', '[role=dialog]:has(nav[aria-label="Go to"])', size);
              await evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find(button => button.getAttribute('aria-label') === 'Close').click());
              await closed('the menu to close');
            }
            if (size.overlays || size.journalOnly) {
              await fieldJournalText();
              await noneUnder('the journal', '[role=dialog][aria-labelledby="journal-title"]', size);
              if (size.shots) await screenshot('12-app-journal.png');
              await evaluate(() => document.querySelector('button[aria-label="Close journal"]').click());
              await closed('the journal to close');
            }
            if (size.overlays) {
              await howTo(true);
              await evaluate(() => { document.querySelector('[aria-labelledby="animal-how-title"] details[data-more-tips]').open = true; }); // its tallest
              await sleep(300);
              await noneUnder('How to play', '[role=dialog][aria-labelledby="animal-how-title"]', size);
              if (size.shots) await screenshot('12-app-howto.png');
              await evaluate(() => [...document.querySelectorAll('[aria-labelledby="animal-how-title"] button')].find(button => button.textContent.trim() === 'Let\'s play').click());
              await closed('How to play to close');
            }
          }

          // The globe: goto can return on the old document, and the globe renders after hydration.
          await goto(`${BASE}/`);
          await waitFor(() => location.pathname === '/' && document.querySelectorAll('ul button').length > 0 && Boolean(document.querySelector('canvas')), 'the globe for the app: block', 30_000);
          await installable('/', THEME);
          for (const size of APP_SIZES) {
            await sizeTo(size.w, size.h, size.insets);
            globe[size.name] = await noneUnder('the globe', 'main', size);
            if (size.shots) await screenshot('12-app-globe.png');
          }
          check('app: the install and inset checks ran to the end', true);
        } catch (error) {
          check('app: the install and inset checks ran to the end', false, error.message);
        } finally {
          report.app = { sizes, globe, seconds: Math.round((Date.now() - t0) / 1000) };
          console.log(`app block: ${report.app.seconds} s`);
          await setInsets(NO_INSETS);
          await setViewport(390, 844);
        }
      }
    };
    if (PARTS.includes('game')) await checkGame();

    // Blocks in files of their own, each in browser contexts of its own. The game's page is done: left running, it slows them.
    await page('Page.navigate', { url: 'about:blank' });
    if (PARTS.includes('chapter')) await checkChapters({ browser, base: BASE, seed: SEED, setUpPage, watch: id => watched.add(id), importSrc, bundleSrc, loadTimes, check, report, screenshot });
    if (PARTS.includes('panel')) await checkPanel({ browser, base: BASE, seed: SEED, setUpPage, watch: id => watched.add(id), hints: roundHint, importSrc, check, report, screenshot });
    if (PARTS.includes('journal')) await checkJournal({ browser, base: BASE, seed: SEED, setUpPage, watch: id => watched.add(id), importSrc, check, report, screenshot });
    if (PARTS.includes('requests')) await checkRequests({ browser, base: BASE, seed: SEED, setUpPage, watch: id => watched.add(id), importSrc, check, report, screenshot });

    check('no console errors', report.consoleErrors.length === 0, report.consoleErrors.slice(0, 3).join(' | '));
    check('no failed requests', report.failedRequests.length === 0, report.failedRequests.slice(0, 3).join(' | '));
    check('no request goes to Clerk', clerkRequests.length === 0, `${clerkRequests.length}: ${clerkRequests.slice(0, 3).join(' | ')}`);
    // From Node, so neither reaches the page's request lists.
    const login = await fetch(`${BASE}/login/`, { redirect: 'manual' });
    check('/login/ redirects to the globe', login.status === 308 && login.headers.get('location') === '/', `${login.status} ${login.headers.get('location')}`);
    const journalRoute = await fetch(`${BASE}/api/clue-game/journal/`);
    check('the journal route is gone', journalRoute.status === 404, String(journalRoute.status));
    // Plan 2026-11-20 S12: the globe and the rounds agree on the 10 Indonesian animals. Indonesian New Guinea (IDP) is
    // Oceania, the rest of Indonesia (IDN) is Asia. From Node too.
    {
      const IDN_IDS = [5, 12, 17, 24, 25, 27, 28, 40, 44, 67];
      const IDP_IDS = [17, 27, 67];
      const ASIA_IDN_IDS = [5, 12, 24, 25, 28, 40, 44];
      const getJson = async route => {
        try {
          const res = await fetch(`${BASE}${route}`);
          check(`idn: ${route} answers 200`, res.ok, String(res.status));
          return res.ok ? await res.json() : null;
        } catch (error) {
          check(`idn: ${route} answers 200`, false, error.message);
          return null;
        }
      };
      const places = await getJson('/api/places/');
      const pool = await getJson('/api/clue-game/pool/');
      if (places && pool) {
        const continents = places.places.filter(place => place.kind === 'continent');
        report.idn = IDN_IDS.map(id => ({
          id,
          name: pool.species.find(species => species.id === id)?.commonName ?? null,
          globeContinents: continents.filter(place => place.speciesIds.includes(id)).map(place => place.key).sort(),
          poolCountries: [...new Set(pool.clues.filter(clue => clue.speciesId === id).flatMap(clue => clue.compareTags).filter(tag => tag.startsWith('country:')))].sort(),
        }));
        const row = id => report.idn.find(r => r.id === id);
        const onGlobe = (key, ids, wanted) => ids.filter(id => row(id).globeContinents.includes(key) !== wanted);
        const badOceania = [...onGlobe('continent:oceania', IDP_IDS, true), ...onGlobe('continent:oceania', ASIA_IDN_IDS, false)];
        check('idn: globe continent:oceania holds the IDP animals (17, 27, 67) and none of the Asian ones', badOceania.length === 0, JSON.stringify(badOceania.map(row)));
        const badAsia = [...onGlobe('continent:asia', ASIA_IDN_IDS, true), ...onGlobe('continent:asia', IDP_IDS, false)];
        check('idn: globe continent:asia holds the 7 Asian IDN animals and none of the IDP ones', badAsia.length === 0, JSON.stringify(badAsia.map(row)));
        const tagged = (ids, has, lacks) => ids.filter(id => !row(id).poolCountries.includes(has) || row(id).poolCountries.includes(lacks));
        const badIdp = tagged(IDP_IDS, 'country:idp', 'country:idn');
        check('idn: pool tags 17, 27, 67 country:idp and not country:idn', badIdp.length === 0, JSON.stringify(badIdp.map(row)));
        const badIdn = tagged(ASIA_IDN_IDS, 'country:idn', 'country:idp');
        check('idn: pool tags the 7 Asian IDN animals country:idn and not country:idp', badIdn.length === 0, JSON.stringify(badIdn.map(row)));
      }
    }
  } finally {
    await close();
  }
}

main()
  .catch(error => {
    report.error = error.message;
    check('run completed', false, error.message);
  })
  .finally(() => {
    report.finishedAt = new Date().toISOString();
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
    const failed = report.checks.filter(result => !result.ok);
    const kinds = Map.groupBy(failed, result => kind(result.name));
    if (failed.length) console.log(`First failure: ${failed[0].name}${failed[0].detail ? `\n  ${failed[0].detail}` : ''}`);
    for (const [, results] of [...kinds].slice(0, 8)) console.log(`  FAIL ${results[0].name}${results.length > 1 ? ` (x${results.length})` : ''}`);
    if (report.notReached.length) console.log(`${report.notReached.length} cases not reached on this deal (listed in report.json)`);
    pruneArtifacts();
    console.log(`${report.checks.length - failed.length}/${report.checks.length} checks passed. Artifact: ${path.relative(process.cwd(), outDir)}/`);
    process.exitCode = failed.length ? 1 : 0;
  });
