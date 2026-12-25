// One question of a chapter's quiz: one tap answers, for good. Then every name shows, the right answer and the player's
// are marked, and the explanation follows with its sources. A question with reasons asks "How can you tell?" in between.
// Drawn from props; its photos are asked for by OldReviewScreen, all at once, so showing one asks for nothing.
import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { questionOrder, questionSources } from '@/clueGame/oldChapterRules';
import type { Chapter } from '@/clueGame/oldChapters';
import type { CluePool, PoolSpecies } from '@/clueGame/pool';
import { photoAt } from '@/clueGame/speciesInfo';
import { SourceList } from '@/components/clueGame/SourceList';
import { PhotoCredit } from '@/components/clueGame/SpeciesPortrait';
import { usePicture } from '@/lib/pictures';
import { isAnswered, type Answer } from './savedReview';
import { StepHeading } from './StepHeading';

type Photo = NonNullable<PoolSpecies['photo']>;

/** The address of an option's photo, for `loadPictures`. */
export const quizPhotoUrl = (photo: Photo): string => photoAt(photo.url, 500);

const CHOICE = 'w-full cursor-pointer rounded-s border-0 bg-neutral-2 p-0 text-left text-m text-neutral-10 shadow-[0_0_0_1px_var(--control-edge)] transition-colors hover:not-aria-disabled:bg-neutral-3 aria-disabled:cursor-default';

/** `index`: the question's place in the quiz, from 0. `onPick` gets the whole pick so far. */
export function QuizQuestion({ chapter, pool, index, seed, pick, onPick, onNext }: {
  chapter: Chapter;
  pool: CluePool;
  index: number;
  seed: number;
  pick: Answer | undefined;
  onPick: (pick: Answer) => void;
  onNext: () => void;
}) {
  const id = useId();
  const optionResult = useRef<HTMLParagraphElement>(null);
  const reasonResult = useRef<HTMLParagraphElement>(null);
  const question = chapter.quiz[index];
  const { right, reasons, photosOnly, why } = question;
  const order = questionOrder(question, seed, index);
  const speciesOf = (name: string) => pool.species.find(species => species.scientificName === name)!; // openChapter has checked them
  const rightReason = reasons?.right.tag;
  /** Focus goes to the result, which has to be on the page first. */
  const answer = (next: Answer, result: RefObject<HTMLParagraphElement>) => {
    flushSync(() => onPick(next));
    result.current?.focus();
  };
  const nameOf = (name: string) => speciesOf(name).commonName;

  return (
    <>
      <StepHeading note={`${chapter.name} · Question ${index + 1} of ${chapter.quiz.length}`} id={`${id}-ask`}>{question.ask}</StepHeading>
      <div role="group" aria-labelledby={`${id}-ask`} className="flex flex-col gap-s" data-options>
        {order.options.map(option => {
          const { commonName, photo } = speciesOf(option);
          const described = photosOnly?.[option].alt;
          return (
            <div key={option}>
              <button type="button" aria-disabled={Boolean(pick)} onClick={pick ? undefined : () => answer({ option }, optionResult)} className={`flex items-center overflow-hidden ${CHOICE} ${pick ? markClass(option, right, pick.option) : ''}`} data-option={option}>
                <OptionPhoto photo={photo!} alt={described ?? ''} />
                <span className="min-w-0 flex-1 p-s [overflow-wrap:anywhere]">
                  {(pick || !described) && <span className="block font-medium">{commonName}</span>}
                  {pick && <Mark value={option} right={right} picked={pick.option} />}
                </span>
              </button>
              <p className="m-0 text-xs [&>a]:inline-block [&>a]:py-xxs"><PhotoCredit photo={photo!} /></p>
            </div>
          );
        })}
      </div>
      {pick && (
        <Result at={optionResult}>
          {pick.option === right ? `Right: that's the ${nameOf(right)}.` : `That's the ${nameOf(pick.option)}. The right answer is the ${nameOf(right)}.`}
        </Result>
      )}
      {pick && rightReason && (
        <>
          <h2 id={`${id}-reason`} className="m-0 text-m font-heavy">How can you tell?</h2>
          <div role="group" aria-labelledby={`${id}-reason`} className="flex flex-col gap-s" data-reasons>
            {order.reasons.map(({ tag, text }) => (
              <button key={tag} type="button" aria-disabled={Boolean(pick.reason)} onClick={pick.reason ? undefined : () => answer({ ...pick, reason: tag }, reasonResult)} className={`${CHOICE} min-h-xxl px-m! py-s! ${pick.reason ? markClass(tag, rightReason, pick.reason) : ''}`} data-reason={tag}>
                {text}
                {pick.reason && <Mark value={tag} right={rightReason} picked={pick.reason} />}
              </button>
            ))}
          </div>
          {pick.reason && <Result at={reasonResult}>{pick.reason === rightReason ? 'Right.' : 'True, but of every animal here.'}</Result>}
        </>
      )}
      {isAnswered(question, pick) && (
        <>
          <p className="m-0 text-m text-neutral-9" data-why>{why.text}</p>
          <button type="button" onClick={onNext} className="btn btn-primary min-h-xxl text-m" data-next>{index + 1 < chapter.quiz.length ? 'Next question' : 'Finish the quiz'}</button>
          <SourceList sources={questionSources(chapter, pool, question)} citations={pool.citations} />
        </>
      )}
    </>
  );
}

/** Whole, never cropped: what the question asks about may be at its edge. Until the picture is there its description shows: one tap answers for good. */
function OptionPhoto({ photo, alt }: { photo: Photo; alt: string }) {
  const picture = usePicture(quizPhotoUrl(photo));
  return (
    <span className="grid aspect-[3/2] w-3/5 shrink-0 place-items-center bg-neutral-3">
      {picture
        // eslint-disable-next-line @next/next/no-img-element -- a blob: address, already loaded
        ? <img src={picture} alt={alt} decoding="async" draggable={false} className="h-full w-full object-contain" />
        : <span className="p-xs text-s">{alt}</span>}
    </span>
  );
}

const markClass = (value: string, right: string, picked: string): string => (value === right ? 'ev-match' : value === picked ? 'ev-clash' : '');

function Mark({ value, right, picked }: { value: string; right: string; picked: string }) {
  if (value !== right && value !== picked) return null;
  return <span className="block text-s font-heavy" data-mark><span aria-hidden="true">{value === right ? '✓' : '✗'}</span> {value === right ? 'Right answer' : 'Your answer'}</span>;
}

/** No live region: it takes focus, so a screen reader would say it twice. */
function Result({ at, children }: { at: RefObject<HTMLParagraphElement>; children: ReactNode }) {
  return <p ref={at} tabIndex={-1} className="m-0 text-m font-medium outline-none!" data-result>{children}</p>;
}
