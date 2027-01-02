// The edge round the gems' emoji, read from what is drawn (plan 2027-01-02-cc-picture-pairs, S5): every emoji face on each
// clue gem, by the app's own FaceIcon, at the grid's smallest size. Each point of a glyph's outline needs something within
// NEAR px of it, the edge or the emoji itself, that stands out from the bare gem at that same place. No server: the styles
// are Tailwind's own for FaceIcon's classes, the gems the files in public/. Called by drawings.mjs. `gem-faces.png` is what was read.
import { readFileSync } from 'node:fs';
import { compile } from 'tailwindcss';
import { bundleSrc } from './bundleSrc.mjs';

/** As the open column's head draws it (QuestionHead.tsx), on a phone's screen. */
const SIZE = 19, CLASSES = 'h-[19px] w-[19px] text-[10px]', SCALE = 3, GAP = 5;
/** WCAG 2.2 AA for a mark that carries the meaning. */
const CONTRAST_MIN = 3;
/** How far from the outline to look, in px of the screenshot: under one CSS px. */
const NEAR = 2;
/** The least share of a mark's outline that must stand out. The faintest has 0.94; the rest is room for another version of the emoji font. */
const SHARE_MIN = 0.9;

const appFaces = async () => import(await bundleSrc({ stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import { COLUMN_LABEL } from '@/clueGame/questionMatch';
  import { clueFace } from '@/clueGame/clueFaces';
  import { faceMarks } from '@/game/faceGlyphs';
  import { FaceIcon } from '@/components/animalBoard/FaceIcon';
  export { CLUE_GEMS } from '@/clueGame/animalBoard';
  export const emojiFaces = [...new Set(Object.keys(COLUMN_LABEL).map(clueFace))].filter(face => !faceMarks(face).some(mark => mark.letters));
  export const marksOf = face => faceMarks(face).length;
  export const icon = (gem, face, className) => renderToStaticMarkup(<FaceIcon gem={gem} face={face} className={className} />);` } }));

/** In the page. `shots`: PNGs of the same place, see-through where nothing is drawn: the bare gems, the gems with their faces, and
 *  each mark alone without its edge. `cells`: where to read, in px of the PNGs. Gives for each cell the share of each mark's outline that stands out, null for no mark. */
export async function outlineShares(shots, cells, near, least) {
  const pixels = async png => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, image.width, image.height);
  };
  const [bare, faced, ...marks] = await Promise.all([shots.bare, shots.faced, ...shots.marks].map(pixels));
  const { width } = bare;
  const part = value => { const c = value / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const light = ({ data }, i) => 0.2126 * part(data[i]) + 0.7152 * part(data[i + 1]) + 0.0722 * part(data[i + 2]);
  const standsOut = i => { const [hi, lo] = [light(bare, i), light(faced, i)].sort((a, b) => b - a); return (hi + 0.05) / (lo + 0.05) >= least; };
  const onGem = i => bare.data[i + 3] > 250;
  const inMark = (mark, i) => mark.data[i + 3] > 127;
  return cells.map(cell => {
    const at = (x, y) => (x < cell.x || y < cell.y || x >= cell.x + cell.width || y >= cell.y + cell.height ? -1 : (y * width + x) * 4);
    return marks.map(mark => {
      let points = 0, clear = 0;
      for (let y = cell.y; y < cell.y + cell.height; y++) for (let x = cell.x; x < cell.x + cell.width; x++) {
        const i = at(x, y);
        // Just outside the glyph, on the gem, and not where the face's other mark is.
        if (inMark(mark, i) || !onGem(i) || marks.some(other => inMark(other, i))) continue;
        if (![at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some(j => j >= 0 && inMark(mark, j))) continue;
        points++;
        let found = false;
        for (let dy = -near; dy <= near && !found; dy++) for (let dx = -near; dx <= near && !found; dx++) {
          const j = dx * dx + dy * dy <= near * near ? at(x + dx, y + dy) : -1;
          found = j >= 0 && onGem(j) && standsOut(j);
        }
        if (found) clear++;
      }
      return points ? clear / points : null;
    });
  });
}

/** `tab`: a page of its own, left showing the faces. */
export async function checkGemFaces({ tab: { page, evaluate }, tab, check, report, screenshot }) {
  const { CLUE_GEMS, emojiFaces, marksOf, icon } = await appFaces();
  const file = gem => `data:image/svg+xml;base64,${readFileSync(`public/assets/evidence/${gem}.svg`).toString('base64')}`;
  const list = CLUE_GEMS.flatMap(gem => emojiFaces.map(face => ({ gem, face })));
  const html = list.map(({ gem, face }) => icon(gem, face, CLASSES).replace(`/assets/evidence/${gem}.svg`, file(gem))).join('');
  const classes = [...html.matchAll(/class="([^"]*)"/g)].flatMap(([, names]) => names.split(/\s+/));
  const styles = (await compile('@theme { --spacing: 0.25rem; } @tailwind utilities;')).build([...new Set(classes)]);
  const own = `body { margin: 0; } main { display: grid; grid-template-columns: repeat(${emojiFaces.length}, ${SIZE}px); gap: ${GAP}px; padding: ${GAP}px; width: max-content; }
    .bare main > span > span { visibility: hidden; }
    .alone main img { visibility: hidden; } .alone main > span > span > span { visibility: hidden; text-shadow: none !important; }
    .alone-1 main > span > span > span:nth-child(1), .alone-2 main > span > span > span:nth-child(2) { visibility: visible !important; }`;
  const { width, height, cells } = await evaluate(async (styles, html, scale) => {
    document.documentElement.innerHTML = `<head><style>${styles}</style></head><body><main>${html}</main></body>`;
    await Promise.all([...document.images].map(image => image.decode()));
    const { width, height } = document.querySelector('main').getBoundingClientRect();
    return { width, height, cells: [...document.querySelectorAll('main > span')].map(cell => { const { x, y, width, height } = cell.getBoundingClientRect(); return { x: x * scale, y: y * scale, width: width * scale, height: height * scale }; }) };
  }, `${styles}${own}`, html, SCALE);
  await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: SCALE, mobile: false });
  await page('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const shot = async className => {
    await evaluate(className => { document.body.className = className; }, className);
    return (await page('Page.captureScreenshot', { format: 'png' })).data;
  };
  const shots = { bare: await shot('bare'), faced: await shot(''), marks: [await shot('alone alone-1'), await shot('alone alone-2')] };
  await page('Emulation.setDefaultBackgroundColorOverride', {});
  await evaluate(() => { document.body.className = ''; });
  await screenshot('gem-faces.png', tab);

  const shares = (await evaluate(outlineShares, shots, cells, NEAR, CONTRAST_MIN)).map((marks, i) => ({ ...list[i], marks }));
  const unread = shares.filter(({ face, marks }) => marks.filter(share => share !== null).length !== marksOf(face));
  check('drawings: every emoji face was read on every gem, each of its marks', shares.length > 0 && unread.length === 0, JSON.stringify(unread));
  const faint = shares.filter(({ marks }) => marks.some(share => share !== null && share < SHARE_MIN)).map(({ gem, face, marks }) => `${gem} ${face} ${marks.map(share => share?.toFixed(2)).join(' ')}`);
  check(`drawings: an emoji on a gem stands out from it at least ${CONTRAST_MIN} to 1 along ${SHARE_MIN * 100}% of its outline or more`, faint.length === 0, `${faint.length} of ${shares.length}: ${faint.join(', ')}`);
  report.gemFaces = Object.fromEntries(CLUE_GEMS.map(gem => [gem, Object.fromEntries(shares.filter(share => share.gem === gem).map(({ face, marks }) => [face, marks.filter(share => share !== null).map(share => Math.round(share * 100) / 100)]))]));
}
