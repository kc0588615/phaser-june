// Metric measurements in a text as US ones, for a player who turned them on. The records and the questions stay metric, as
// their sources are: a text is converted only as it is shown. Weights from 1 up keep two figures, as they are read beside the
// size questions' limits; the rest is rounder ("15 to 24 cm" -> "6 to 9 inches"). Under 1, one figure is enough, but for
// pounds: 0.22 lb is a limit. Both ends of a range take one unit. A rate per area ("155 tonnes per hectare") stays as written. Pure.

interface Unit { name: string; one?: string; per: number }
const OUNCES: Unit = { name: 'oz', per: 1 / 28.3495 }, POUNDS: Unit = { name: 'lb', per: 1 / 453.592 }; // from grams
const INCHES: Unit = { name: 'inches', one: 'inch', per: 1 / 2.54 }, FEET: Unit = { name: 'feet', one: 'foot', per: 1 / 30.48 }, MILES: Unit = { name: 'miles', one: 'mile', per: 1 / 160934.4 }; // from centimeters

/** Each metric unit: how many of the base its US units are counted from, and which of those suits the largest value. */
const METRIC: ReadonlyArray<{ word: RegExp; base: number; pick: (most: number) => Unit }> = [
  { word: /^(g|grams?)$/, base: 1, pick: most => (most < 450 ? OUNCES : POUNDS) },
  { word: /^kg$/, base: 1000, pick: () => POUNDS },
  { word: /^mm$/, base: 0.1, pick: () => INCHES },
  { word: /^cm$/, base: 1, pick: most => (most < 200 ? INCHES : FEET) },
  { word: /^(m|met(er|re)s?)$/, base: 100, pick: () => FEET },
  { word: /^(km|kilomet(er|re)s?)$/, base: 100000, pick: () => MILES },
  { word: /^km\/h$/, base: 1, pick: () => ({ name: 'mph', per: 0.621371 }) },
  { word: /^(m²|square (m|met(er|re)s?))$/, base: 1, pick: () => ({ name: 'square feet', per: 10.7639 }) },
  { word: /^(km²|square (km|kilomet(er|re)s?))$/, base: 1, pick: () => ({ name: 'square miles', per: 0.386102 }) },
  { word: /^hectares?$/, base: 1, pick: () => ({ name: 'acres', per: 2.47105 }) },
  { word: /^(L|lit(er|re)s)$/, base: 1, pick: most => (most < 10 ? { name: 'quarts', per: 1.05669 } : { name: 'gallons', per: 0.264172 }) },
];

const NUMBER = '\\d[\\d,]*(?:\\.\\d+)?';
/** One number, or two joined ("15 to 24", "0.1–2", "over 2, up to 30"), perhaps in millions, then the unit. A square or cubic unit not listed here stays metric, whole. */
const MEASURE = new RegExp(`(${NUMBER})(?:( to | or | and |–|, up to )(${NUMBER}))?( million)? ?(k?m²|square (?:km|m|kilomet(?:er|re)s?|met(?:er|re)s?)|kg|km/h|km|cm|mm|grams?|g|m|kilomet(?:er|re)s?|met(?:er|re)s?|hectares?|L|lit(?:er|re)s|°C)(?![\\w/²³])`, 'g');

/** Measurements written in words, first: what is left has digits. */
const IN_WORDS: ReadonlyArray<[RegExp, string]> = [
  [/\d[\d.]* km \(a mile\)/g, '1 mile'],
  [/\ba kilomet(?:er|re)\b/g, '0.6 miles'],
  [/\b(?:a|one) met(?:er|re)\b/g, '3 feet'],
  [/\b(few|several|few hundred) met(?:er|re)s\b/g, '$1 yards'],
  [/\bfor kilomet(?:er|re)s\b/g, 'for miles'],
  [/\bone hectare\b/g, '2.5 acres'],
  // A unit said once for a later range too.
  [/(\d (square kilomet(?:er|re)s), but can be anywhere from \d+ to \d+)(?=\.)/g, '$1 $2'],
];

const valueOf = (text: string): number => Number(text.replaceAll(',', ''));
const figures = (value: number, count: number): number => Number(value.toPrecision(count));
const isNearWhole = (value: number): boolean => value < 100 && Math.round(value) > 0 && (value >= 5 || Math.abs(value - Math.round(value)) <= 0.03 * value);
const shown = (value: number): string => value.toLocaleString('en-US', { maximumFractionDigits: 3 });

export function inUsUnits(text: string): string {
  const spelled = IN_WORDS.reduce((words, [from, to]) => words.replace(from, to), text);
  return spelled.replace(MEASURE, (_, first: string, joint: string | undefined, second: string | undefined, million: string | undefined, word: string, at: number) => {
    const ends = second === undefined ? [first] : [first, second];
    const join = (values: string[]) => values.join(joint ?? '');
    if (word === '°C') {
      // A change of 5 °C is 9 °F; a temperature of 5 °C is 41 °F.
      const zero = /changes by( only)? $/.test(spelled.slice(0, at)) ? 0 : 32;
      return `${join(ends.map(end => String(Math.round(valueOf(end) * 1.8 + zero))))} °F`;
    }
    const metric = METRIC.find(unit => unit.word.test(word));
    if (!metric) throw new Error(`no US unit for "${word}"`);
    const bases = ends.map(end => valueOf(end) * metric.base);
    const unit = metric.pick(Math.max(...bases));
    const exact = bases.map(base => base * unit.per);
    const isWeight = unit === OUNCES || unit === POUNDS;
    const rounded = (more: number) => exact.map(value => figures(value, (value < 1 && unit !== POUNDS ? 1 : 2) + more));
    const usual = rounded(0).map((value, i) => (!isWeight && isNearWhole(exact[i]) ? Math.round(exact[i]) : value));
    // Two ends that round to one number keep a figure more.
    const values = (usual.length === 2 && usual[0] === usual[1] ? rounded(1) : usual).map(shown);
    if (million) return `${join(values)}${million} ${unit.name}`;
    // "A 20 km fence" -> "A 12-mile fence".
    if (unit.one && /\b[Aa] $/.test(spelled.slice(0, at))) return `${join(values)}-${unit.one}`;
    return `${join(values)} ${unit.one && values.at(-1) === '1' ? unit.one : unit.name}`;
  });
}
