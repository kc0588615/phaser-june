// The mystery animal's profile after a round's board: every recorded trait across all five clue categories (marking
// which categories the board asked about), followed by up to two cited notes when present.
import { useId } from 'react';
import type { Profile } from '@/clueGame/chapterCompare';
import { textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';
import { traitLabel } from '@/clueGame/questionMatch';
import { CategoryMark } from '@/components/animalBoard/CategoryMark';
import { useUnits } from '@/components/clueGame/useUnits';

export function MysteryProfile({ chapter, profile }: { chapter: Chapter; profile: Profile }) {
  const headingId = useId();
  const inUnits = useUnits();
  return (
    <section data-profile aria-labelledby={headingId} className="flex flex-col gap-xs">
      <h2 id={headingId} className="m-0 text-m font-heavy">{textOf(chapter, 'profile.title')}</h2>
      <div className="flex flex-col gap-xs rounded-s bg-neutral-2 p-s">
        <dl className="m-0 flex flex-col gap-xs">
          {profile.categories.map(({ category, asked, traits }) => (
            <div
              key={category}
              data-category={category}
              data-asked={asked ? '' : undefined}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-xs"
            >
              <dt className="flex flex-col items-start text-xs font-regular text-neutral-7">
                <CategoryMark category={category} small />
                {asked && (
                  <span className="rounded-xs bg-color-1-transparent px-xxs text-xxs font-heavy text-neutral-10 shadow-[inset_0_0_0_1px_var(--color-1)]">
                    {textOf(chapter, 'profile.asked')}
                  </span>
                )}
              </dt>
              <dd className="m-0 min-w-0">
                {traits.length > 0 ? (
                  <ul className="m-0 flex list-none flex-wrap gap-xxs p-0">
                    {traits.map(({ tag }) => (
                      <li key={tag} data-trait-tag={tag} className="rounded-xs bg-neutral-3 px-xs text-xs font-medium text-neutral-10 tabular-nums">
                        {inUnits(traitLabel(tag))}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span data-empty className="block text-xs text-neutral-7">{textOf(chapter, 'compare.none')}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {profile.notes.length > 0 && (
          <div className="flex flex-col gap-xxs pt-xs shadow-[inset_0_1px_0_0_var(--neutral-4)]">
            <h3 className="m-0 text-xs font-medium uppercase text-neutral-7">{textOf(chapter, 'profile.notes')}</h3>
            <ul className="m-0 flex list-none flex-col gap-xxs p-0">
              {profile.notes.map(note => (
                <li key={note.text} data-trivia className="text-s text-neutral-9">{inUnits(note.text)}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
