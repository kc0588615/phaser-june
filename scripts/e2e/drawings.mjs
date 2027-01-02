// The page of drawings (plan 2026-12-31-cc-continent-panel): every picture the app draws for a question or a witness note,
// in one place. The entries come from the app's own lists, drawn by the app's own component, so none can be left out. Maps
// and weight bars aren't on it. In `outDir`:
//   drawings.png              every picture with its word; a question open, yes and no
//   drawings-small-grey.png   the same, small as on a phone, in grey
// and, to test whether a picture says its word to someone who isn't told it (the plan's "How a drawing is tested"), for each group:
//   drawings-blind-<group>.png, drawings-blind-small-<group>.png   numbered, shuffled by the seed, each its own way
//   drawings-blind-small-no-<group>.png, drawings-blind-small-yes-<group>.png   its questions, small and grey, answered: the hardest to read
//   drawings-words-<group>.txt   the group's words and five that have no picture
//   drawings-key.json            the answers: never give it to a reader
// The e2e's `panel` part calls it. Alone, without a server: node scripts/e2e/drawings.mjs <folder> <seed>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage, startBrowser } from '../cdp.mjs';
import { contrast } from '../contrast.mjs';
import { bundleSrc } from './bundleSrc.mjs';

/** A reader names a group at a time: a sheet of them all would be shrunk when an agent opens it. */
const GROUP_OF = { body: 'body', habits: 'habits', habitat: 'places', range: 'places', life: 'life' };
/** Five words for each group's list that have no picture, so the last ones can't be guessed. None says nearly the same as a word that has one, or may get one. */
const NO_PICTURE = {
  body: ['horns', 'tusks', 'big ears', 'ringed tail', 'hooves'],
  habits: ['fish eater', 'glider', 'fast runner', 'uses tools', 'hangs upside down'],
  places: ['leaf litter', 'fog drinker', 'borrowed burrows', 'prairie dog towns', 'hollow logs'],
  life: ['pouch', 'foam nest', 'cub mane', 'striped young', 'rain breeder'],
};
/** An agent opens a picture this large as it is. */
const SHEET_MAX = 1400;
/** WCAG 2.2 AA for a mark that carries the meaning, and for letters. */
const CONTRAST_MIN = 3, LETTERS_MIN = 4.5;
/** Heights in CSS px. Small: a note in the panel's strip, a question in the smallest panel. */
const FULL = { note: 150, question: 150 }, SMALL = { note: 28, question: 40 };

const STYLE = `
  body { margin: 0; background: #fff; color: #222; font: 14px/1.3 sans-serif; }
  main { padding: 12px; width: max-content; }
  h2 { margin: 16px 0 8px; font-size: 20px; }
  .cells { display: grid; gap: 12px; }
  figure { margin: 0; }
  figcaption { margin-top: 4px; }
  .row { display: flex; gap: 6px; }
  .picture svg { display: block; width: 100%; height: 100%; }
  .grey { filter: grayscale(1); }
  .numbered { display: flex; gap: 6px; align-items: start; }
  .numbered b { min-width: 1.6em; text-align: right; }`;
const escaped = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cells = (columns, list) => `<div class="cells" style="grid-template-columns: repeat(${columns}, max-content)">${list.join('')}</div>`;

/** The app's drawings: `entries` in the order of its lists; `draw(entry, id, look)` as markup, `id` its own on the page. */
async function appDrawings() {
  return import(await bundleSrc({ stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
    import { renderToStaticMarkup } from 'react-dom/server.browser';
    import { COLUMN_LABEL, categoryOf, traitLabel } from '@/clueGame/questionMatch';
    import { DRAWN_SIGNS, pictureOfQuestion, pictureOfSign } from '@/clueGame/roundPanel';
    import { signCategory, signPhrase } from '@/clueGame/signs';
    import { CluePicture } from '@/components/animalBoard/CluePicture';
    export { CLUE_GEMS } from '@/clueGame/animalBoard';
    export { FACE_EDGE, FACE_INK } from '@/game/faceGlyphs';
    export { PAINT } from '@/components/animalBoard/RegionMap';
    export { GROUND_LINES, SCENE_PAINT } from '@/components/animalBoard/tagDrawings';
    export { mulberry32, shuffled } from '@/lib/seededRng';

    const questions = Object.keys(COLUMN_LABEL).map(tag => ({ key: tag, kind: 'question', word: traitLabel(tag).replaceAll('\\u00ad', ''), category: categoryOf(tag), picture: pictureOfQuestion(tag) }));
    const notes = DRAWN_SIGNS.map(sign => ({ key: sign, kind: 'note', word: signPhrase(sign), category: signCategory(sign), picture: pictureOfSign(sign) }));
    export const entries = [...questions.filter(({ picture }) => !['map', 'weight', 'mark'].includes(picture.kind)), ...notes];
    /** What a question without a drawing shows, for the page: the first of them. */
    export const undrawn = questions.find(({ picture }) => picture.kind === 'mark');
    export const draw = ({ kind, picture }, id, { state = 'open', compact = false } = {}) => renderToStaticMarkup(
      kind === 'note' ? <CluePicture picture={picture} name={null} /> : <CluePicture picture={picture} state={state} earlier={[]} compact={compact} name="" />, { identifierPrefix: id });` } }));
}

/** `tab`: a page of its own. `screenshot(name, tab)` saves what the tab shows in `outDir`. */
export async function checkDrawings({ tab: { page, evaluate }, tab, seed, outDir, check, report, screenshot }) {
  const { entries, undrawn, draw, GROUND_LINES, SCENE_PAINT, PAINT, CLUE_GEMS, FACE_EDGE, FACE_INK, mulberry32, shuffled } = await appDrawings();
  const groupOf = ({ category }) => GROUP_OF[category];
  const groups = [...new Set(Object.values(GROUP_OF))].map(name => ({ name, drawn: entries.filter(entry => groupOf(entry) === name) })).filter(({ drawn }) => drawn.length > 0);

  let drawn = 0;
  const picture = (entry, { heights, grey = false, ...look }) => {
    const height = heights[entry.kind], width = entry.kind === 'note' ? height : height * 4 / 3;
    return `<div class="picture${grey ? ' grey' : ''}" style="width: ${width}px; height: ${height}px">${draw(entry, `p${drawn++}-`, look)}</div>`;
  };
  /** Shows `html` whole and saves it; gives its size in the PNG's px. */
  const save = async (name, html, deviceScaleFactor = 1) => {
    const [width, height] = await evaluate((style, html) => {
      document.documentElement.innerHTML = `<head><style>${style}</style></head><body><main>${html}</main></body>`;
      const { width, height } = document.querySelector('main').getBoundingClientRect();
      return [width, height].map(Math.ceil);
    }, STYLE, html);
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false });
    await screenshot(name, tab);
    return [width, height].map(side => side * deviceScaleFactor);
  };

  // With words.
  const inFull = entry => `<figure><div class="row">${(entry.kind === 'note' ? ['open'] : ['open', 'yes', 'no']).map(state => picture(entry, { heights: FULL, state })).join('')}</div><figcaption>${escaped(entry.word)}</figcaption></figure>`;
  const inSmall = entry => `<figure class="numbered">${picture(entry, { heights: SMALL, compact: true, grey: true })}<figcaption>${escaped(entry.word)}</figcaption></figure>`;
  const ofKind = (list, kind) => list.filter(entry => entry.kind === kind);
  await save('drawings.png', groups.map(({ name, drawn: list }) => `<h2>${name}</h2>${cells(2, ofKind(list, 'question').map(inFull))}<br>${cells(7, ofKind(list, 'note').map(inFull))}`).join('')
    + (undrawn ? `<h2>a question without a drawing</h2>${inFull(undrawn)}` : ''));
  await save('drawings-small-grey.png', groups.map(({ name, drawn: list }) => `<h2>${name}</h2>${cells(4, list.map(inSmall))}`).join(''), 2);

  // Without: a reader's sheets.
  const random = mulberry32(seed);
  const numbered = (list, look) => list.map((entry, i) => `<div class="numbered"><b>${i + 1}</b>${picture(entry, look)}</div>`);
  const answers = list => Object.fromEntries(list.map((entry, i) => [i + 1, listed(entry.word)]));
  const listed = word => word.toLowerCase(); // a question's word starts with a capital, a sign's doesn't: the list doesn't tell which is which
  const key = { seed, groups: {} }, sheets = {};
  for (const { name, drawn: list } of groups) {
    const [full, small] = [shuffled(list, random), shuffled(list, random)];
    sheets[name] = await save(`drawings-blind-${name}.png`, cells(5, numbered(full, { heights: FULL })));
    sheets[`${name}, small`] = await save(`drawings-blind-small-${name}.png`, cells(5, numbered(small, { heights: SMALL, compact: true, grey: true })), 2);
    const answered = Object.fromEntries(['no', 'yes'].map(state => [state, shuffled(ofKind(list, 'question'), random)]));
    for (const [state, asked] of Object.entries(answered)) {
      sheets[`${name}, small, ${state}`] = await save(`drawings-blind-small-${state}-${name}.png`, cells(5, numbered(asked, { heights: SMALL, compact: true, grey: true, state })), 2);
    }
    const words = list.map(({ word }) => listed(word));
    writeFileSync(path.join(outDir, `drawings-words-${name}.txt`), `${[...words, ...NO_PICTURE[name]].sort().join('\n')}\n`);
    key.groups[name] = { full: answers(full), small: answers(small), smallNo: answers(answered.no), smallYes: answers(answered.yes) };
    check(`drawings: ${name}: every word has one picture, and the five others none`, new Set([...words, ...NO_PICTURE[name]]).size === words.length + 5, JSON.stringify(words));
  }
  writeFileSync(path.join(outDir, 'drawings-key.json'), `${JSON.stringify(key, null, 2)}\n`);
  check(`drawings: a reader's sheet is at most ${SHEET_MAX} px on a side`, Object.values(sheets).every(sides => Math.max(...sides) <= SHEET_MAX), JSON.stringify(sheets));

  const markup = Map.groupBy(entries, entry => draw(entry, 'same-'));
  const twins = [...markup.values()].filter(list => list.length > 1).map(list => list.map(({ key }) => key));
  check('drawings: no two have the same picture', entries.length > 0 && twins.length === 0, JSON.stringify(twins));

  const gemColours = CLUE_GEMS.flatMap(gem => [...readFileSync(`public/assets/evidence/${gem}.svg`, 'utf8').matchAll(/stop-color="(#\w{6})"/g)].map(([, colour]) => [`${gem} ${colour}`, colour]));
  const onGems = ink => gemColours.map(([name, colour]) => [name, contrast(ink, colour)]);
  const contrasts = {
    grounds: Object.entries(GROUND_LINES).flatMap(([ground, { fill, line }]) => [[`${ground} on its fill`, contrast(line, fill)], [`${ground} on the paper`, contrast(line, PAINT.paper)]]),
    scenes: [['wave on water', contrast(SCENE_PAINT.wave, PAINT.water)], ...Object.entries({ water: PAINT.water, earth: SCENE_PAINT.earth, rock: SCENE_PAINT.rock }).map(([name, fill]) => [`ink on ${name}`, contrast(PAINT.ink, fill)])],
  };
  const readable = (what, pairs, least) => {
    const faint = pairs.filter(([, ratio]) => !(ratio >= least));
    check(`drawings: ${what} at least ${least} to 1 on what is behind them`, pairs.length > 0 && faint.length === 0, JSON.stringify(faint));
  };
  for (const [kind, pairs] of Object.entries(contrasts)) readable(`the ${kind}' lines are`, pairs, CONTRAST_MIN);
  const faces = { letters: onGems(FACE_INK), edge: onGems(FACE_EDGE) };
  check('drawings: every clue gem has its colours in its file', CLUE_GEMS.every(gem => gemColours.some(([name]) => name.startsWith(gem))), JSON.stringify(gemColours));
  readable("the letters on the gems' faces are", faces.letters, LETTERS_MIN);
  readable("the edges of the gems' emoji are", faces.edge, CONTRAST_MIN);
  const rounded = pairs => Object.fromEntries(pairs.map(([name, ratio]) => [name, Math.round(ratio * 100) / 100]));
  report.drawings = { groups: Object.fromEntries(groups.map(({ name, drawn: list }) => [name, list.map(entry => entry.key)])), sheets, grounds: rounded(contrasts.grounds), scenes: rounded(contrasts.scenes), faces: { letters: rounded(faces.letters), edge: rounded(faces.edge) } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [outDir, seed] = [process.argv[2], Number(process.argv[3])];
  if (!outDir || !Number.isInteger(seed)) throw new Error('usage: node scripts/e2e/drawings.mjs <folder> <seed>');
  mkdirSync(outDir, { recursive: true });
  const report = {}, failed = [];
  const { browser, close } = await startBrowser();
  try {
    await checkDrawings({
      tab: await openPage(browser), seed, outDir, report,
      check: (name, ok, detail = '') => { if (!ok) failed.push(`${name}: ${detail}`); },
      screenshot: async (name, { page }) => writeFileSync(path.join(outDir, name), Buffer.from((await page('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
    });
  } finally {
    await close();
  }
  console.log(JSON.stringify(report.drawings, null, 2));
  for (const line of failed) console.error(`FAIL ${line}`);
  process.exitCode = failed.length ? 1 : 0;
}
