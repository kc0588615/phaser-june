// The badges earned in a chapter's final match, on this device only (for the visit when it can't be written). Each level
// has a key of its own that is only ever set, so two tabs can't take a badge from each other.
import { bestBadge } from '@/clueGame/chapterMatch';
import type { BadgeLevel, Chapter } from '@/clueGame/chapters';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

const badgeKey = ({ key }: Chapter, level: BadgeLevel): string => `critter-connect:badge:v1:${key}:${level}`;

const isEarned = (key: string): boolean => [readDevice(key), readUnsaved(key)].includes('true');

export const addBadge = (chapter: Chapter, level: BadgeLevel): void => writeDevice(badgeKey(chapter, level), true);

/** The best badge ever earned, or null. */
export const readBestBadge = (chapter: Chapter): BadgeLevel | null =>
  bestBadge(chapter, chapter.badges.map(({ level }) => level).filter(level => isEarned(badgeKey(chapter, level))));
