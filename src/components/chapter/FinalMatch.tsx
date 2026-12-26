// One screen of a chapter's final match: tap a trait, then its animal. A filled animal shows its trait's number, and a tap
// on it takes the trait back. The match itself is the caller's; the picked trait lasts only while the screen is open.
import { useId, useState } from 'react';
import { Check, Pointer } from 'lucide-react';
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { isFull, matchOrder, place, type Match } from '@/clueGame/chapterMatch';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { ChapterPhoto } from './ChapterCard';
import { ChapterCredits } from './ChapterCredits';
import { ChapterPage } from './ChapterPage';
import { StepHeading } from './StepHeading';

const CHIP = 'grid h-6 w-6 shrink-0 place-items-center rounded-full text-s font-heavy';

/** Give each screen of each match its own `key`: it starts at its top, with nothing picked. */
export function FinalMatch({ chapter, pool, match, onChange, onHandIn, onStop }: {
  chapter: Chapter;
  pool: CluePool;
  match: Match;
  onChange: (match: Match) => void;
  onHandIn: () => void;
  onStop: () => void;
}) {
  const id = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [news, setNews] = useState(() => textOf(chapter, 'match.how'));
  const screen = match.handedIn;
  const placed = match.placed[screen];
  const { animals, traits } = matchOrder(chapter, match, screen);
  const nameOf = (animal: string): string => animalNamed(pool, animal)?.commonName ?? animal;
  const numberOf = (trait: string): number => traits.indexOf(trait) + 1;

  const onTrait = (trait: string) => {
    const isLetGo = picked === trait;
    setPicked(isLetGo ? null : trait);
    setNews(textOf(chapter, isLetGo ? 'match.unpicked' : 'match.picked', { trait: numberOf(trait) }));
  };
  const onAnimal = (animal: string) => {
    const trait = picked ?? placed[animal];
    if (!trait) {
      setNews(textOf(chapter, 'match.how'));
      return;
    }
    const next = place(chapter, match, picked, animal);
    const left = animals.length - Object.keys(next.placed[screen]).length;
    const line = picked === null ? 'match.takenBack' : left > 0 ? 'match.placed' : 'match.full';
    setNews(textOf(chapter, line, { trait: numberOf(trait), name: nameOf(animal), left }));
    setPicked(null);
    onChange(next);
  };

  return (
    <ChapterPage
      chapter={chapter}
      title={textOf(chapter, 'title.match')}
      aside={<button type="button" onClick={onStop} className="btn btn-ghost px-s" data-stop>{textOf(chapter, 'match.stop')}</button>}
      action={(
        <div className="flex items-center gap-s">
          <p id={`${id}-final`} className="m-0 min-w-0 flex-1 text-s text-neutral-8">{textOf(chapter, 'match.final')}</p>
          <button type="button" disabled={!isFull(chapter, match)} onClick={onHandIn} aria-describedby={`${id}-final`} className="btn btn-primary min-h-xxl shrink-0 text-m" data-hand-in>{textOf(chapter, 'match.handIn')}</button>
        </div>
      )}
    >
      <div className="flex flex-col gap-xs">
        <header data-screen="match">
          <StepHeading note={textOf(chapter, 'match.progress', { n: screen + 1, total: chapter.match.length })}>{textOf(chapter, 'match.title')}</StepHeading>
          {/* Two lines high at least, so what is under it seldom moves between two taps. */}
          <p className="m-0 min-h-[2lh] text-s text-neutral-9" role="status" data-news>{news}</p>
        </header>
        <ul className="m-0 grid list-none grid-cols-3 gap-xs p-0" aria-label={textOf(chapter, 'match.animals')}>
          {animals.map((animal, i) => {
            const trait = placed[animal];
            return (
              <li key={animal}>
                <button
                  // The edge lies over the photo, so a white one has it too.
                  type="button" onClick={() => onAnimal(animal)} aria-labelledby={`${id}-name-${i} ${id}-state-${i}`} aria-describedby={`${id}-photo-${i}`}
                  className="relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-s border-0 bg-neutral-2 p-0 text-neutral-10 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--control-edge)] hover:bg-neutral-3" data-animal={animal}
                >
                  {/* Higher where the tile is wider, or a head is cut off. The padding keeps the "no photo" line clear of the number; a photo ignores it. */}
                  <span id={`${id}-photo-${i}`} className="relative block h-18 w-full shrink-0 bg-neutral-3 sm:h-24 pt-m"><ChapterPhoto chapter={chapter} pool={pool} animal={animal} /></span>
                  <span id={`${id}-name-${i}`} className="grid w-full flex-1 place-items-center px-xxs py-xxs text-center text-xs font-medium [overflow-wrap:anywhere]">{nameOf(animal)}</span>
                  <span id={`${id}-state-${i}`} className="sr-only">{trait ? textOf(chapter, 'match.trait', { trait: numberOf(trait) }) : textOf(chapter, 'match.noTrait')}</span>
                  {trait && <span className={`${CHIP} absolute right-xxs top-xxs bg-color-1 text-neutral-1`} aria-hidden="true" data-number>{numberOf(trait)}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ol className="m-0 flex list-none flex-col gap-xxs p-0" aria-label={textOf(chapter, 'match.traits')}>
          {traits.map(trait => {
            const isPicked = picked === trait;
            const owner = animals.find(animal => placed[animal] === trait);
            return (
              <li key={trait}>
                <button
                  type="button" onClick={() => onTrait(trait)} aria-pressed={isPicked}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center gap-xs rounded-s border-0 px-xs py-0 text-left text-s text-neutral-10 ${isPicked ? 'bg-color-1-transparent shadow-[inset_0_0_0_3px_var(--color-1)]' : 'bg-neutral-1 shadow-[inset_0_0_0_1px_var(--control-edge)] hover:bg-neutral-2'}`} data-trait={trait}
                >
                  <span className={`${CHIP} ${owner ? 'bg-color-1 text-neutral-1' : 'bg-neutral-3 text-neutral-10'}`}>{numberOf(trait)}</span>
                  <span className="min-w-0 flex-1">{textOf(chapter, copyId.signature(trait))}</span>
                  {owner && <span className="sr-only">{textOf(chapter, 'match.goesTo', { name: nameOf(owner) })}</span>}
                  {isPicked ? <Pointer className="h-5 w-5 shrink-0" aria-hidden="true" /> : owner && <Check className="h-5 w-5 shrink-0 text-color-1" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <ChapterCredits chapter={chapter} pool={pool} animals={chapter.match[screen]} />
    </ChapterPage>
  );
}
