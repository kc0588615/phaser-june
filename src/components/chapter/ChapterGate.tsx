// What stands before a chapter's screens on both its pages: loading, a failed load, or a chapter closed because it no
// longer matches its records. Open, it hands the animals on.
import type { ReactNode } from 'react';
import { textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';
import { POOL_LOAD_ERROR, type CluePool } from '@/clueGame/pool';
import { ChapterNotice } from './ChapterNotice';
import { ChapterPage } from './ChapterPage';
import { useChapter } from './useChapter';

export function ChapterGate({ chapter, children }: { chapter: Chapter; children: (pool: CluePool) => ReactNode }) {
  const content = useChapter(chapter);
  if (content.status === 'open') return children(content.pool);
  if (content.status === 'closed') return <ChapterNotice name={textOf(chapter, 'chapter.name')} text={textOf(chapter, 'chapter.updating')} globe={textOf(chapter, 'nav.globe')} />;
  return (
    <ChapterPage chapter={chapter}>
      <h1 className="m-0 text-l font-heavy">{textOf(chapter, 'chapter.name')}</h1>
      {content.status === 'failed'
        ? <p className="m-0 rounded-xs bg-error-transparent p-s text-m" role="alert">{POOL_LOAD_ERROR}</p>
        : <p className="m-0 text-m text-neutral-7" role="status">{textOf(chapter, 'chapter.loading')}</p>}
    </ChapterPage>
  );
}
