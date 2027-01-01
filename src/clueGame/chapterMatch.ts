// A chapter's final match: every animal to its trait, a screen at a time, and the badge for how many are right. A trait
// goes by the animal it belongs to, so a pair is right when both names are the same. Pure: the screens keep the record.
// What the rules don't allow leaves the match as it was.
import type { BadgeLevel, Chapter } from '@/clueGame/chapters';
import { hash32, isSeed, mulberry32, shuffled } from '@/lib/seededRng';

/** One screen: animal → whose trait the player gave it. */
type Placed = Readonly<Record<string, string>>;

/** `handedIn`: how many screens are, so also the index of the open one. */
export interface Match { v: 1; chapter: string; seed: number; placed: readonly Placed[]; handedIn: number }

export const newMatch = (chapter: Chapter, seed: number): Match => ({ v: 1, chapter: chapter.key, seed, placed: chapter.match.map(() => ({})), handedIn: 0 });

/** Whether every animal of the screen has a trait. */
const isFilled = (screen: readonly string[], placed: Placed): boolean => screen.every(animal => Object.hasOwn(placed, animal));

/** Whether a saved screen holds only its own animals and traits, each trait once. */
function isPlacedOn(screen: readonly string[], value: unknown): value is Placed {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const traits: unknown[] = Object.values(value);
  return Object.keys(value).every(animal => screen.includes(animal))
    && traits.every(trait => screen.some(animal => animal === trait)) && new Set(traits).size === traits.length;
}

/** The saved match when it fits today's chapter: screens handed in are full, and those after the open one empty. Null otherwise. */
export function fitMatch(saved: unknown, chapter: Chapter): Match | null {
  if (!saved || typeof saved !== 'object') return null;
  const { v, chapter: key, seed, placed, handedIn } = saved as Record<string, unknown>;
  if (v !== 1 || key !== chapter.key || !isSeed(seed) || !Number.isInteger(handedIn) || !Array.isArray(placed)) return null;
  const screens = chapter.match;
  const open = handedIn as number;
  if (open < 0 || open > screens.length || placed.length !== screens.length) return null;
  const fits = screens.every((screen, i) => {
    const value: unknown = placed[i];
    return isPlacedOn(screen, value) && (i >= open || isFilled(screen, value)) && (i <= open || Object.keys(value).length === 0);
  });
  return fits ? { v, chapter: chapter.key, seed, placed, handedIn: open } : null;
}

/** A screen's animals and traits in the order this attempt shows them, never the same one: that would give the answers. */
export function matchOrder(chapter: Chapter, { seed }: Match, screen: number): { animals: string[]; traits: string[] } {
  const order = (what: string): string[] => shuffled(chapter.match[screen], mulberry32(hash32(`${seed}:${screen}:${what}`)));
  const animals = order('animals');
  const traits = order('traits');
  return { animals, traits: traits.every((trait, i) => trait === animals[i]) ? [...traits.slice(1), traits[0]] : traits };
}

/** Gives an animal of the open screen a trait, which leaves the animal that had it; null takes its trait back. */
export function place(chapter: Chapter, match: Match, trait: string | null, animal: string): Match {
  const screen = chapter.match[match.handedIn] ?? []; // none is open once all are handed in
  if (!screen.includes(animal) || (trait !== null && !screen.includes(trait))) return match;
  const others = Object.entries(match.placed[match.handedIn]).filter(([other, theirs]) => other !== animal && theirs !== trait);
  const placed = Object.fromEntries(trait === null ? others : [...others, [animal, trait]]);
  return { ...match, placed: match.placed.map((before, i) => (i === match.handedIn ? placed : before)) };
}

export const isOver = (chapter: Chapter, match: Match): boolean => match.handedIn === chapter.match.length;

/** Whether the open screen can be handed in. */
export const isFull = (chapter: Chapter, match: Match): boolean => !isOver(chapter, match) && isFilled(chapter.match[match.handedIn], match.placed[match.handedIn]);

export const handIn = (chapter: Chapter, match: Match): Match => (isFull(chapter, match) ? { ...match, handedIn: match.handedIn + 1 } : match);

/** How many are right on the screens handed in. */
export const score = ({ placed, handedIn }: Match): number =>
  placed.slice(0, handedIn).flatMap(screen => Object.entries(screen)).filter(([animal, trait]) => animal === trait).length;

/** The wrong ones on the screens handed in, in the chapter's order. `chose`: whose trait the player gave it. */
export const misses = (chapter: Chapter, { placed, handedIn }: Match): Array<{ animal: string; chose: string }> =>
  chapter.match.slice(0, handedIn).flatMap((screen, i) => screen.map(animal => ({ animal, chose: placed[i][animal] }))).filter(({ animal, chose }) => animal !== chose);

/** The badge for a finished attempt with this many right, or null. */
export const badgeFor = (chapter: Chapter, right: number): BadgeLevel | null => chapter.badges.filter(({ least }) => right >= least).at(-1)?.level ?? null;

/** Every chapter's badges, each harder than the last. */
export const BADGE_LEVELS: readonly BadgeLevel[] = ['bronze', 'silver', 'gold'];

/** The highest of the levels ever earned, or null. */
export const bestBadge = (earned: readonly string[]): BadgeLevel | null => BADGE_LEVELS.findLast(level => earned.includes(level)) ?? null;
