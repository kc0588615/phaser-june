// The frame of a chapter's screens: the way back to the globe, the screen, and its one button, which stays in view
// however long the screen is. The page itself can't scroll (globals.css), so the frame has a scroller. `relative` keeps
// hidden words (sr-only) in it: placed on the page, they made that taller, and moving the focus could then scroll it away.
import type { ReactNode } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Globe2 } from 'lucide-react';
import { textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';

/** A literal width: max-w-xl would be the spacing step xl. */
const COLUMN = 'mx-auto flex max-w-[36rem] flex-col';

/** `title`: the screen's, before the chapter's name in the browser tab. `aside`: a control across from the way back. `action`: the button. Give each step its own `key`, so it starts at its top. */
export function ChapterPage({ chapter, title, aside, action, children }: { chapter: Chapter; title?: string; aside?: ReactNode; action?: ReactNode; children: ReactNode }) {
  const name = `${textOf(chapter, 'chapter.name')} · Critter Connect`;
  return (
    <>
      <Head><title>{title ? `${title}: ${name}` : name}</title></Head>
      <main className="flex h-dvh flex-col bg-neutral-1 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-neutral-10">
        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain" data-scroller>
          <div className={`${COLUMN} gap-m px-m pb-l pt-xs`}>
            <div className="-mx-s -mb-s flex justify-between">
              {/* No prefetch: nothing is asked for until the player taps. */}
              <Link href="/" prefetch={false} className="btn btn-ghost px-s">
                <Globe2 className="h-5 w-5" aria-hidden="true" /> {textOf(chapter, 'nav.globe')}
              </Link>
              {aside}
            </div>
            {children}
          </div>
        </div>
        {action && <div className="step-action shrink-0 py-s shadow-[inset_0_1px_0_0_var(--neutral-4)]"><div className={`${COLUMN} px-m`}>{action}</div></div>}
      </main>
    </>
  );
}
