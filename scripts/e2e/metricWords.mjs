// Which texts on a page hold a metric measurement, and which a US one, for the parts that turn on "Pounds and feet". The
// metric pattern looks for the unit's word alone, without a number, and shares nothing with src/clueGame/units.ts: a way of
// writing a measurement that the converter doesn't know must still be found here.

/** Where the app keeps the switch. Written out, not imported: a renamed key would lose what players chose. */
export const UNITS_KEY = 'critter-connect:us-units:v1';

/** As whole words, and not after an apostrophe ("I'm", "can’t"). */
const METRIC_WORD = String.raw`°C(?!\p{L})|(?<![\p{L}'’])(?:km/h|kmh|[cmk]?m[²³23]?|[mk]?g|t|[mc]?[lL]|ha|(?:kilo|centi|milli)?(?:met(?:er|re)|gram|lit(?:er|re))s?|kilos?|tonnes?|metric tons?|hectares?|Celsius)(?!\p{L})`;
const US_WORD = String.raw`\d[ -]?(?:million )?(?:lb|oz|inch(?:es)?|feet|foot|miles?|mph|yards|acres|quarts|gallons|square (?:feet|miles)|°F)(?!\p{L})`;

const metric = new RegExp(METRIC_WORD, 'u'), us = new RegExp(US_WORD, 'u');
export const isMetric = text => metric.test(text);
export const isUs = text => us.test(text);
/** A count or a weight for each area ("per hectare"): it may stay metric, whole. */
export const isRate = text => /\b(?:per|each) (?:square kilomet(?:er|re)|hectare)\b/.test(text);

/** The face of the size questions' large band (S, M, L, XL), a text of its own beside the question: a letter, not liters. */
const LARGE_FACE = 'L';

/** In the page: from here on, every text that holds a metric word, wherever it stands: text, drawn text, and what only a screen reader gets. Quoted texts
 *  (citations, photo credits) are left out. `__units.metric()`: those so far; `__units.usIn(selector)`: the US texts there
 *  now; `__units.textOf(selector)`: all its texts, but for the face. */
const watch = (metricWord, usWord, face) => {
  const QUOTED = '[data-sources], [data-source-entry], [data-credits], [data-map-credit], figcaption, script, style, nextjs-portal';
  const SAID = ['aria-label', 'alt', 'title', 'aria-description', 'aria-valuetext', 'placeholder'];
  const metric = new RegExp(metricWord, 'u'), us = new RegExp(usWord, 'u'), found = new Map();
  /** Every text in and under a node, with its place. */
  const textsIn = node => {
    const all = node.nodeType === Node.ELEMENT_NODE ? [node, ...node.querySelectorAll('*')] : [node];
    return all.flatMap(at => {
      if (at.nodeType === Node.TEXT_NODE) return at.parentElement?.closest(QUOTED) ? [] : [[at.data, at.parentElement?.tagName ?? 'removed']];
      if (at.nodeType !== Node.ELEMENT_NODE || at.closest(QUOTED)) return [];
      return [...SAID.flatMap(name => (at.hasAttribute(name) ? [[at.getAttribute(name), `${at.tagName} ${name}`]] : [])), ...[...at.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(text => [text.data, at.tagName])];
    });
  };
  const look = node => { for (const [text, where] of textsIn(node)) if (text.trim() !== face && metric.test(text)) found.set(text.trim(), where); };
  const lookAt = changes => { for (const { type, target, addedNodes } of changes) for (const node of type === 'childList' ? addedNodes : [target]) look(node); };
  window.__units?.stop();
  const observer = new MutationObserver(lookAt);
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: SAID });
  look(document.documentElement);
  window.__units = {
    metric: () => { lookAt(observer.takeRecords()); return [...found].map(([text, where]) => `${where}: ${text}`); },
    textOf: selector => [...document.querySelectorAll(selector)].flatMap(textsIn).filter(([text]) => text.trim() !== face).map(([text]) => text).join(''),
    usIn: selector => [...document.querySelectorAll(selector)].flatMap(textsIn).map(([text]) => text.trim()).filter(text => us.test(text)),
    stop: () => observer.disconnect(),
  };
};

/** Starts the watch in a tab; a load ends it. */
export const watchUnits = ({ evaluate }) => evaluate(watch, METRIC_WORD, US_WORD, LARGE_FACE);
/** What the watch has found so far. */
export const metricSeen = ({ evaluate }) => evaluate(() => window.__units.metric());
/** The US texts in `selector` once there is one; none after `timeoutMs`. */
export const usIn = ({ waitFor }, selector, timeoutMs = 4000) => waitFor(selector => { const texts = window.__units.usIn(selector); return texts.length > 0 && texts; }, `a US measurement in ${selector}`, timeoutMs, selector).catch(() => []);
