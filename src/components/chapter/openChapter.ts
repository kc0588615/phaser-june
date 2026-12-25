// Opens a chapter on either of its pages, /explore/ and /review/: one check, so a chapter that can't be played can't be
// reviewed either.
import { checkChapter } from '@/clueGame/oldChapterRules';
import type { Chapter } from '@/clueGame/oldChapters';
import type { CluePool } from '@/clueGame/pool';
import type { Book } from '@/clueGame/questionMatch';

/** The chapter's suspect sets, or null when it no longer matches the content; the console then says why. */
export function openChapter(chapter: Chapter, pool: CluePool, book: Book): number[][] | null {
  const { problems, sets } = checkChapter(chapter, pool, book);
  if (problems.length === 0) return sets;
  console.error(`[Chapter] "${chapter.key}" doesn't match the content:\n${problems.join('\n')}`);
  return null;
}
