// The whole screen when a chapter can't open: the address names no chapter (nothing given), or the chapter no longer
// matches its records, so nothing unproved is shown. Also when it names no animal group (`text`).
import Head from 'next/head';
import Link from 'next/link';
import Wordmark from '@/components/Wordmark';

/** `name`, `text` and `globe` (the way back) are the chapter's own words. An address that names none has only these. */
export function ChapterNotice({ name, text = 'There\'s no chapter by that name.', globe = 'Back to the globe' }: { name?: string; text?: string; globe?: string }) {
  return (
    <>
      <Head><title>{name ? `${name} · Critter Connect` : 'Critter Connect'}</title></Head>
      <main className="flex h-dvh flex-col items-center justify-center gap-m overflow-y-auto bg-neutral-1 p-l text-center text-neutral-10">
        <h1 className="m-0 leading-none"><Wordmark /></h1>
        <p className="m-0 text-m" role="alert">{text}</p>
        <Link href="/" className="btn btn-primary">{globe}</Link>
      </main>
    </>
  );
}
