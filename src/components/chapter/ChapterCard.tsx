// An animal of a chapter as its screens show it. Before a board and after: photo, name and its one difference, always in
// the same words; after it also what it is easy to confuse with. The final match draws its photo and its misses from here.
import type { ReactNode } from 'react';
import { copyId, textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { CARD_PHOTO_PX } from '@/clueGame/speciesInfo';
import { SuspectPhoto } from '@/components/animalBoard/AnimalCard';

/** Where the cards show. `round` counts from 0. */
export interface CardPlace { chapter: Chapter; pool: CluePool; round: number; stage: 'primer' | 'review' }

interface OneAnimal { chapter: Chapter; pool: CluePool; animal: string }

/** The animal's photo, or the line that says there is none. It fills its box, which the caller places and sizes, whatever its shape. */
export function ChapterPhoto({ chapter, pool, animal }: OneAnimal) {
  return chapter.animals[animal].photo
    ? <span className="absolute inset-0"><SuspectPhoto species={animalNamed(pool, animal)} size={CARD_PHOTO_PX} loaded alt={textOf(chapter, copyId.photo(animal))} /></span>
    : <span className="grid h-full place-items-center p-xs text-center text-xs text-neutral-8" data-no-photo>{textOf(chapter, 'photo.none')}</span>;
}

/** Photo and name, and under it what the card says. The photo keeps its shape in a tall card: cropped, it would lose the head or tail its line is about. `label`: a line over the name. `upright`: the photo on top, for two side by side. */
export function CardFrame({ chapter, pool, animal, label, upright = false, children }: OneAnimal & { label?: string; upright?: boolean; children: ReactNode }) {
  return (
    <div className={`flex h-full overflow-hidden rounded-s bg-neutral-2 ${upright ? 'flex-col' : ''}`} data-card={animal}>
      <div className={`relative aspect-[4/3] shrink-0 bg-neutral-3 ${upright ? 'w-full' : 'm-xxs w-28 self-start overflow-hidden rounded-xs'}`}><ChapterPhoto chapter={chapter} pool={pool} animal={animal} /></div>
      <div className={`flex min-w-0 flex-col gap-xxs px-s py-xs ${upright ? '' : 'justify-center'}`}>
        {label && <p className="m-0 text-xs text-neutral-7" data-label>{label}</p>}
        <p className="m-0 text-m font-heavy [overflow-wrap:anywhere]">{animalNamed(pool, animal)?.commonName ?? animal}</p>
        {children}
      </div>
    </div>
  );
}

/** `label` and `upright` as in CardFrame. */
export function ChapterCard({ chapter, pool, round, stage, animal, label, upright }: CardPlace & { animal: string; label?: string; upright?: boolean }) {
  const like = stage === 'review' ? chapter.rounds[round].lookAlikes[animal]?.like : undefined;
  return (
    <CardFrame chapter={chapter} pool={pool} animal={animal} label={label} upright={upright}>
      <p className="m-0 text-s text-neutral-9" data-signature>{textOf(chapter, copyId.signature(animal))}</p>
      {like && <p className="m-0 text-s text-neutral-7" data-look-alike>{textOf(chapter, copyId.lookAlike(round, animal), { name: animalNamed(pool, like)?.commonName ?? like })}</p>}
    </CardFrame>
  );
}

/** The animals' cards, in the order given. Twins that are both among them share one frame, side by side, and the one that isn't on the board is marked so. */
export function ChapterCards({ animals, ...place }: CardPlace & { animals: readonly string[] }) {
  const { chapter, round } = place;
  const { animals: board, twins } = chapter.rounds[round];
  const pair = twins?.every(twin => animals.includes(twin)) ? twins : null;
  return (
    <ul className="m-0 flex list-none flex-col gap-xs p-0">
      {animals.filter(animal => animal !== pair?.[1]).map(animal => (
        <li key={animal}>
          {animal !== pair?.[0] ? <ChapterCard {...place} animal={animal} /> : (
            <div className="flex flex-col gap-xs rounded-s p-xs shadow-[inset_0_0_0_1px_var(--control-edge)]" data-twins>
              <p className="m-0 px-xxs text-s font-medium">{textOf(chapter, 'primer.twins')}</p>
              <ul className="m-0 grid list-none grid-cols-2 gap-xs p-0">
                {pair.map(twin => (
                  <li key={twin}><ChapterCard {...place} animal={twin} upright label={!board.includes(twin) ? textOf(chapter, 'primer.offBoard') : undefined} /></li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
