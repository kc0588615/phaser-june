// The last line of a chapter's screens, closed: who took the photos on it, then every page its lines rest on.
import { textOf } from '@/clueGame/chapterCopy';
import { lineSources, oncePerUrl } from '@/clueGame/chapterRules';
import type { Chapter, Facts } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import type { Source } from '@/clueGame/questionMatch';
import { SourceEntries } from '@/components/clueGame/SourceList';
import { PhotoCredit } from '@/components/clueGame/SpeciesPortrait';

/** `animals`: those on screen, with photo and signature. `facts`: what its other lines rest on. `shown`: the pages of what else it draws from the records. */
export function ChapterCredits({ chapter, pool, animals, facts = [], shown = [] }: { chapter: Chapter; pool: CluePool; animals: readonly string[]; facts?: readonly Facts[]; shown?: readonly Source[] }) {
  const all = [...facts, ...animals.map(animal => chapter.animals[animal].signature)];
  const sources = oncePerUrl([...lineSources(chapter, pool, all.flatMap(({ claims }) => claims), all.flatMap(({ pages }) => pages)), ...shown]);
  return (
    <details data-credits>
      <summary className="cursor-pointer rounded-s py-s text-s font-medium text-neutral-10">{textOf(chapter, 'credits.open')}</summary>
      <ul className="m-0 mb-s flex list-none flex-col gap-xxs p-0 text-xxs text-neutral-8">
        {animals.map(animal => {
          const species = animalNamed(pool, animal);
          return species?.photo && <li key={animal} className="p-xxs" data-photo-credit={animal}>{species.commonName} · <PhotoCredit photo={species.photo} /></li>;
        })}
      </ul>
      <SourceEntries sources={sources} citations={pool.citations} />
    </details>
  );
}
