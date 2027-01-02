// The field journal's "Category dots": the five as they stand, the full sets, and how they fill. They count only answers the
// grid has already shown, so a running round keeps nothing of them back.
import { RIGHT_PER_DOT, type Dots } from '@/clueGame/categoryDots';
import { CategoryDots } from '@/components/animalBoard/CategoryDots';

export function JournalDots({ dots }: { dots: Dots }) {
  const { sets } = dots;
  return (
    <section aria-labelledby="journal-dots" className="@container flex flex-col gap-s rounded-s bg-neutral-2 p-s" data-journal-dots>
      <div className="flex flex-wrap items-baseline justify-between gap-x-s pt-xs">
        <h3 id="journal-dots" className="m-0 text-s font-medium text-neutral-10">Category dots</h3>
        <p className="m-0 text-s text-neutral-7" data-full-sets>{sets === 0 ? 'No full set yet' : `${sets} full ${sets === 1 ? 'set' : 'sets'}`}</p>
      </div>
      <CategoryDots dots={dots} words />
      <p className="m-0 text-xs text-neutral-7">Guess an animal&apos;s answer, then scout it. {RIGHT_PER_DOT} right guesses fill a dot, five full dots make a set. Not every place asks about all five.</p>
    </section>
  );
}
