/** In the page: whether the scroller scrolls sideways, and what in it stands out past its edge. */
export const tooWide = selector => {
  const scroller = document.querySelector(selector);
  const edge = scroller.getBoundingClientRect().right;
  return { scrolls: scroller.scrollWidth > scroller.clientWidth, over: [...scroller.querySelectorAll('*')].filter(el => !el.closest('.sr-only') && el.getBoundingClientRect().right > edge + 0.5).map(el => el.outerHTML.slice(0, 80)).slice(0, 3) };
};
