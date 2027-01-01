// The badges earned in a chapter's final match, on this device only (for the visit when it can't be written). Each level
// has a key of its own that is only ever set, so two tabs can't take a badge from each other. By the chapter's key: the
// globe shows a badge too, and loads no chapter.
import { BADGE_LEVELS, bestBadge } from '@/clueGame/chapterMatch';
import type { BadgeLevel } from '@/clueGame/chapters';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

const badgeKey = (chapter: string, level: BadgeLevel): string => `critter-connect:badge:v1:${chapter}:${level}`;

const isEarned = (key: string): boolean => [readDevice(key), readUnsaved(key)].includes('true');

export const addBadge = (chapter: string, level: BadgeLevel): void => writeDevice(badgeKey(chapter, level), true);

/** The best badge ever earned, or null. */
export const readBestBadge = (chapter: string): BadgeLevel | null => bestBadge(BADGE_LEVELS.filter(level => isEarned(badgeKey(chapter, level))));
