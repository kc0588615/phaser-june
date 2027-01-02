// The category dots on one page (plan 2027-01-01-cc-guess-dots): `dots.png` in the run's folder. The app's own component with the app's
// own styles, empty, partway and full, in both sizes of the grid's corner, light and dark.
import { inBothThemes } from '../axe.mjs';
import { bundleSrc } from './bundleSrc.mjs';
import { DOTS, PER_DOT } from './categoryDots.mjs';

/** The corner's width on a 360 px phone and on a 390 px one: small dots and large ones. */
const WIDTHS = [118, 148];
const evenly = steps => Object.fromEntries(Object.keys(DOTS).map(category => [category, steps]));
const STATES = [['empty', evenly(0)], ['partway', evenly(1)], ['full', evenly(PER_DOT)], ['mixed', { body: 1, habits: 2, habitat: 2, range: 0, life: 1 }]];
const WIDTH = 420, HEIGHT = 190, SCALE = 3;

/** The app's own dots, as markup. By React's production build: the other warns about `useLayoutEffect` on a server, with this whole bundle's address in each warning, 2 MB on one line, and CI's log hangs on it. */
const appDots = async () => (await import(await bundleSrc({ define: { 'process.env.NODE_ENV': '"production"' }, stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import { CategoryDots } from '@/components/animalBoard/CategoryDots';
  export const draw = dots => renderToStaticMarkup(<CategoryDots dots={dots} />);` } }))).draw;

/** `tab`: on a page of the app, for its styles. It is left showing the pictures: load another page after. */
export async function shootDots({ tab: { page, evaluate }, tab, check, screenshot }) {
  const draw = await appDots();
  const row = ([name, level]) => `<b>${name}</b>${WIDTHS.map(width => `<div style="width: ${width}px; container-type: inline-size">${draw({ level, sets: 0 })}</div>`).join('')}`;
  await page('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
  await evaluate(html => { document.body.innerHTML = html; }, `<main style="display: grid; grid-template-columns: repeat(3, max-content); gap: 16px 24px; align-items: center; padding: 16px">${STATES.map(row).join('')}</main>`);
  const shots = [], sizes = {};
  await inBothThemes(tab, async theme => {
    sizes[theme] = await evaluate(() => [...document.querySelectorAll('[data-category-dots]')].map(root => [...new Set([...root.querySelectorAll('[data-category-dot]')].map(dot => dot.getBoundingClientRect().width))].join()));
    shots.push((await page('Page.captureScreenshot', { format: 'png' })).data);
  });
  check('guesses: the page of dots: every state in both sizes and both themes', shots.length === 2 && Object.values(sizes).every(list => list.join(' ') === STATES.map(() => '20 24').join(' ')), JSON.stringify(sizes));
  await page('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: 2 * HEIGHT, deviceScaleFactor: SCALE, mobile: false });
  await evaluate(async shots => {
    document.body.innerHTML = shots.map(shot => `<img style="display: block; width: 100%" src="data:image/png;base64,${shot}">`).join('');
    await Promise.all([...document.images].map(image => image.decode()));
  }, shots);
  await screenshot('dots.png', tab);
}
