// The whole screen when a chapter can't open: the address names no chapter (`chapter` null), or the chapter no longer
// matches its records (oldChapterRules.ts checkChapter), so nothing unproved is shown.
import Head from 'next/head';
import Link from 'next/link';
import type { Chapter } from '@/clueGame/oldChapters';
import Wordmark from '@/components/Wordmark';

export function ChapterNotice({ chapter }: { chapter: Chapter | null }) {
  return (
    <>
      <Head><title>{chapter ? `${chapter.name} · Critter Connect` : 'Critter Connect'}</title></Head>
      <main className="flex h-dvh flex-col items-center justify-center gap-m overflow-y-auto bg-neutral-1 p-l text-center text-neutral-10">
        <h1 className="m-0 leading-none"><Wordmark /></h1>
        <p className="m-0 text-m" role="alert">{chapter ? `${chapter.name} is being updated. Try again soon.` : 'There\'s no chapter by that name.'}</p>
        <Link href="/" className="btn btn-primary">Back to the globe</Link>
      </main>
    </>
  );
}
