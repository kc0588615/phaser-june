// After a round's board, won or lost: the mystery beside the animal it is easiest to confuse with, then the round's other
// cards. Each animal shows once; when the mystery is one of the twins, the pair on top is the twins.
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { metIn } from '@/clueGame/chapterRules';
import type { Chapter } from '@/clueGame/chapters';
import { animalNamed, type CluePool } from '@/clueGame/pool';
import { ChapterCard, ChapterCards, type CardPlace } from './ChapterCard';
import { ChapterPage } from './ChapterPage';
import { StepHeading } from './StepHeading';

/** `round` counts from 0. */
export function RoundReview({ chapter, pool, round: index, mystery, onNext }: { chapter: Chapter; pool: CluePool; round: number; mystery: string; onNext: () => void }) {
  const round = chapter.rounds[index];
  const n = index + 1;
  const { like } = round.lookAlikes[mystery];
  const place: CardPlace = { chapter, pool, round: index, stage: 'review' };
  return (
    <ChapterPage
      chapter={chapter}
      title={textOf(chapter, 'title.review', { n })}
      action={(
        <button type="button" onClick={onNext} className="btn btn-primary min-h-xxl text-m" data-next>
          {n < chapter.rounds.length ? textOf(chapter, 'review.next', { n: n + 1 }) : textOf(chapter, 'review.toMatch')}
        </button>
      )}
    >
      <header data-screen="review">
        <StepHeading note={textOf(chapter, 'round.progress', { n, total: chapter.rounds.length })}>
          {textOf(chapter, 'review.mystery', { name: animalNamed(pool, mystery)?.commonName ?? mystery })}
        </StepHeading>
      </header>
      <ul className="m-0 grid list-none grid-cols-2 gap-xs p-0" data-mystery-pair>
        <li><ChapterCard {...place} animal={mystery} upright /></li>
        <li><ChapterCard {...place} animal={like} upright label={textOf(chapter, 'review.lookAlike')} /></li>
      </ul>
      <section className="flex flex-col gap-xs" aria-labelledby="review-others">
        <h2 id="review-others" className="m-0 text-m font-heavy">{textOf(chapter, 'review.others')}</h2>
        <ChapterCards {...place} animals={metIn(round).filter(animal => animal !== mystery && animal !== like)} />
      </section>
      {round.note && <p className="m-0 text-s text-neutral-8" data-note>{textOf(chapter, copyId.note(index))}</p>}
    </ChapterPage>
  );
}
