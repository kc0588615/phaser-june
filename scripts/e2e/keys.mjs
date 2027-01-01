// Real key presses, as the browser gets them from a keyboard.
const CODES = { Backspace: 8, Tab: 9, Enter: 13, Escape: 27, End: 35, Home: 36, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Delete: 46 };
/** What the browser is told of a key: a named one above, a letter, or a space. */
const keyOf = key => (key === ' ' ? { code: 'Space', windowsVirtualKeyCode: 32, text: ' ' }
  : key.length === 1 ? { code: `Key${key.toUpperCase()}`, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0), text: key }
  : { code: key, windowsVirtualKeyCode: CODES[key], ...(key === 'Enter' ? { text: '\r' } : {}) });

/** For one tab (`openPage`). */
export function keysOf({ page, evaluate }) {
  const press = async (key, { shift = false, ctrl = false } = {}) => {
    const { text, ...named } = keyOf(key);
    for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key, ...named, modifiers: (ctrl ? 2 : 0) + (shift ? 8 : 0), ...(text && !ctrl && type === 'keyDown' ? { text } : {}) });
  };
  /** Tab until the focus is on what matches; false after `most`. */
  const tabTo = async (selector, { shift = false, most = 12 } = {}) => {
    for (let n = 0; n < most; n++) {
      await press('Tab', { shift });
      if (await evaluate(selector => document.activeElement.matches(selector), selector)) return true;
    }
    return false;
  };
  return { press, tabTo };
}
