// Real key presses, as the browser gets them from a keyboard.
const CODES = { Tab: 9, Enter: 13, Escape: 27, End: 35, Home: 36, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };

/** For one tab (`openPage`). */
export function keysOf({ page, evaluate }) {
  const press = async (key, { shift = false } = {}) => {
    for (const type of ['keyDown', 'keyUp']) await page('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: CODES[key], modifiers: shift ? 8 : 0, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) });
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
