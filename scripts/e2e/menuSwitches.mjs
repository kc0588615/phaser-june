// The menu's switches, as drawn: a thumb says on or off by where it stands, so it must show on its track, and the track
// on the menu. Part of `journal`, in its lap `units`, while one switch at least is on and one off.
import { inBothThemes } from '../axe.mjs';
import { contrast } from '../contrast.mjs';

/** WCAG 2.2 AA, 1.4.11: what tells a control's state. */
const CONTRAST_MIN = 3;

/** On a game's screen with nothing open: opens its menu and leaves it closed, in the light theme. Each switch's contrasts, in both themes. */
export async function checkMenuSwitches({ tab, check, screenshot }) {
  const { evaluate, waitFor } = tab, seen = [];
  await evaluate(() => document.querySelector('button[aria-label="Menu"]').click());
  await waitFor(() => Boolean(document.querySelector('[role=switch]')), 'the menu\'s switches', 5000);
  await inBothThemes(tab, async theme => {
    const drawn = await evaluate(() => {
      const hex = color => `#${color.match(/\d+/g).slice(0, 3).map(part => Number(part).toString(16).padStart(2, '0')).join('')}`;
      /** The first color painted at or behind an element. */
      const fill = el => { const color = getComputedStyle(el).backgroundColor; return color === 'rgba(0, 0, 0, 0)' ? fill(el.parentElement) : hex(color); };
      return [...document.querySelectorAll('[role=switch]')].map(row => {
        const track = row.querySelector('[aria-hidden]');
        return { name: row.textContent, on: row.getAttribute('aria-checked') === 'true', thumb: fill(track.firstElementChild), track: fill(track), menu: fill(row) };
      });
    });
    seen.push(...drawn.map(({ name, on, thumb, track, menu }) => ({ theme, name, on, thumbOnTrack: contrast(thumb, track), trackOnMenu: contrast(track, menu) })));
    await screenshot(`41-units-menu-${theme}.png`, tab);
  });
  await evaluate(() => {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('[role=dialog] button[aria-label="Close"]').click();
  });
  await waitFor(() => !document.querySelector('[role=switch]'), 'the menu to close', 5000);
  const states = new Set(seen.map(({ theme, on }) => `${theme} ${on ? 'on' : 'off'}`));
  const faint = seen.filter(({ thumbOnTrack, trackOnMenu }) => Math.min(thumbOnTrack, trackOnMenu) < CONTRAST_MIN);
  check(`journal: each switch in the menu can be seen, on and off, in both themes: its thumb on the track and the track on the menu at least ${CONTRAST_MIN} to 1`, states.size === 4 && faint.length === 0, JSON.stringify({ states: [...states], faint }));
  return seen;
}
