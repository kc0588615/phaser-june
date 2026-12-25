// An animal of a chapter as its screens show it, before a board and after: photo, name and its one difference, always in
// the same words. After the board also what it is easy to confuse with.
import { copyId, textOf } from '@/clueGame/chapterCopy';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { CARD_PHOTO_PX } from '@/clueGame/speciesInfo';
import { SuspectPhoto } from '@/components/animalBoard/AnimalCard';

/** Where the cards show. `round` counts from 0. */
export interface CardPlace { chapter: Chapter; pool: CluePool; round: number; stage: 'primer' | 'review' }

/** `label`: a line over the name. `upright`: the photo on top, for two side by side. */
export function ChapterCard({ chapter, pool, round, stage, animal, label, upright = false }: CardPlace & { animal: string; label?: string; upright?: boolean }) {
  const species = animalNamed(pool, animal);
  const like = stage === 'review' ? chapter.rounds[round].lookAlikes[animal]?.like : undefined;
  return (
    <div className={`flex h-full overflow-hidden rounded-s bg-neutral-2 ${upright ? 'flex-col' : ''}`} data-card={animal}>
      {/* The photo fills its box whatever its shape, and never sizes it. */}
      <div className={`relative shrink-0 bg-neutral-3 ${upright ? 'aspect-[4/3] w-full' : 'min-h-[84px] w-28'}`}>
        {chapter.animals[animal].photo
          ? <div className="absolute inset-0"><SuspectPhoto species={species} size={CARD_PHOTO_PX} loaded alt={textOf(chapter, copyId.photo(animal))} /></div>
          : <p className="m-0 grid h-full place-items-center p-xs text-center text-xs text-neutral-8" data-no-photo>{textOf(chapter, 'photo.none')}</p>}
      </div>
      <div className={`flex min-w-0 flex-col gap-xxs px-s py-xs ${upright ? '' : 'justify-center'}`}>
        {label && <p className="m-0 text-xs text-neutral-7" data-label>{label}</p>}
        <p className="m-0 text-m font-heavy [overflow-wrap:anywhere]">{species?.commonName ?? animal}</p>
        <p className="m-0 text-s text-neutral-9" data-signature>{textOf(chapter, copyId.signature(animal))}</p>
        {like && <p className="m-0 text-s text-neutral-7" data-look-alike>{textOf(chapter, copyId.lookAlike(round, animal), { name: animalNamed(pool, like)?.commonName ?? like })}</p>}
      </div>
    </div>
  );
}

/** The animals' cards, in the order given. Twins that are both among them share one frame, side by side. */
export function ChapterCards({ animals, ...place }: CardPlace & { animals: readonly string[] }) {
  const { chapter, round, stage } = place;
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
                  <li key={twin}><ChapterCard {...place} animal={twin} upright label={stage === 'primer' && !board.includes(twin) ? textOf(chapter, 'primer.offBoard') : undefined} /></li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
