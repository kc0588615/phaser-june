// Opens a chapter on either of its pages: loads the animals, checks that every line still holds (chapterRules.ts), and
// asks for all its photos at once, in the chapter's order, whatever the player has done, so the requests tell nothing of it.
import { useEffect, useState } from 'react';
import { checkChapter } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import { POOL_URL, animalNamed, type CluePool } from '@/clueGame/pool';
import { makeBook, type Book } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { cardPhotoUrls } from '@/clueGame/speciesInfo';
import { getJson } from '@/lib/getJson';
import { loadPictures } from '@/lib/pictures';

/** `book`: the records the board plays by. `closed`: it no longer matches the content; the console says why. */
export type ChapterContent = { status: 'loading' | 'failed' | 'closed' } | { status: 'open'; pool: CluePool; book: Book };

export function useChapter(chapter: Chapter): ChapterContent {
  const [content, setContent] = useState<ChapterContent>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    getJson<CluePool>(POOL_URL)
      .then(pool => {
        if (cancelled) return;
        const book = makeBook(animalsFromPool(pool));
        const problems = checkChapter(chapter, pool, book);
        if (problems.length > 0) {
          console.error(`[Chapter] "${chapter.key}" doesn't match the content:\n${problems.join('\n')}`);
          setContent({ status: 'closed' });
          return;
        }
        loadPictures(cardPhotoUrls(Object.keys(chapter.animals).map(animal => animalNamed(pool, animal))));
        setContent({ status: 'open', pool, book });
      })
      .catch(error => {
        console.error('[Chapter] Failed to load the animals:', error);
        if (!cancelled) setContent({ status: 'failed' });
      });
    return () => { cancelled = true; };
  }, [chapter]);
  return content;
}
