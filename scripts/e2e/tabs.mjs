// What a check does to a tab itself: bring it to the front, and make its storage refuse.

/** Chrome draws only the tab in front, so a board plays in no other. */
export const inFront = async ({ page, waitFor }) => { await page('Page.bringToFront'); await waitFor(() => document.visibilityState === 'visible', 'the tab in front', 10_000); };

/** Until the page goes or `__allowStorage()`, its storage takes nothing under this prefix. */
export const refuseStorage = ({ evaluate }, prefix) => evaluate(prefix => {
  const set = Storage.prototype.setItem;
  window.__allowStorage = () => { Storage.prototype.setItem = set; };
  Storage.prototype.setItem = function setItem(key, text) {
    if (String(key).startsWith(prefix)) throw new DOMException('full', 'QuotaExceededError');
    set.call(this, key, text);
  };
}, prefix);
