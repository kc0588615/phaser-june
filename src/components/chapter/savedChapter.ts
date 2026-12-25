// What this tab keeps of a chapter (tabStorage.ts): the run and the final match, each under a key of its own, and the
// name of the slot its board is saved in (savedGame.ts). One of each per tab, whatever the chapter.
import { fitMatch, isOver, newMatch, type Match } from '@/clueGame/chapterMatch';
import { fitRun, newRun, type Run } from '@/clueGame/chapterRun';
import type { Chapter } from '@/clueGame/chapters';
import { randomSeed } from '@/lib/seededRng';
import { clearTab, readTabJson, writeTab } from '@/lib/tabStorage';

const RUN_KEY = 'cc:chapter:run';
const MATCH_KEY = 'cc:chapter:match';
export const BOARD_KEY = 'cc:chapter:board';

/** The chapter's unfinished run in this tab, or null. */
export const openRun = (chapter: Chapter): Run | null => fitRun(readTabJson(RUN_KEY), chapter);

/** The chapter's open run, or a new one. A `seed` names a run: another open one isn't it. */
export function readRun(chapter: Chapter, seed: number | null): Run {
  const open = openRun(chapter);
  return open && (seed === null || open.seed === seed) ? open : newRun(chapter, seed ?? randomSeed());
}

export const writeRun = (run: Run): void => writeTab(RUN_KEY, run);

export const clearRun = (): void => clearTab(RUN_KEY);

/** The chapter's match in this tab, open or handed in, or null. */
export const readMatch = (chapter: Chapter): Match | null => fitMatch(readTabJson(MATCH_KEY), chapter);

export const writeMatch = (match: Match): void => writeTab(MATCH_KEY, match);

export const clearMatch = (): void => clearTab(MATCH_KEY);

/** Starts a match, unless one is open: that one goes on. */
export function openMatch(chapter: Chapter): void {
  const saved = readMatch(chapter);
  if (!saved || isOver(chapter, saved)) writeMatch(newMatch(chapter, randomSeed()));
}
