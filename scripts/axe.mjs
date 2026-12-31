// axe-core in a tab, shared by the game's e2e (scripts/e2e/chapter.mjs) and the website's (scripts/e2e-site.mjs).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const AXE_SOURCE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** WCAG 2.2 AA. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Runs `run(theme)` in light and in dark, each once its colors have settled. */
export async function inBothThemes({ evaluate }, run) {
  for (const theme of ['light', 'dark']) {
    await evaluate(async theme => {
      document.documentElement.dataset.theme = theme;
      await Promise.allSettled(document.getAnimations().filter(motion => motion instanceof CSSTransition).map(motion => motion.finished));
    }, theme);
    await run(theme);
  }
}

/** Runs axe's rules for `tags` on the tab's page as it stands, or on `only` a part of it: how many passed, and the violations. The dev server's own badge isn't the page. */
export async function runAxe(tab, tags, only = 'html') {
  await tab.page('Runtime.evaluate', { expression: AXE_SOURCE });
  return tab.evaluate(async (tags, only) => {
    // The game's status line fades each message in, whenever one is due: caught halfway, its text is too pale. What counts is the text once it is there.
    const settled = new CSSStyleSheet();
    settled.replaceSync('.ev-fade { animation-duration: 0s !important; }');
    document.adoptedStyleSheets.push(settled);
    const result = await window.axe.run({ include: [only], exclude: ['nextjs-portal'] }, { runOnly: { type: 'tag', values: tags } })
      .finally(() => { document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== settled); });
    return { passes: result.passes.length, violations: result.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map(node => node.target.join(' ')) })) };
  }, tags, only);
}
