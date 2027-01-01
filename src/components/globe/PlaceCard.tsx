import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, Play } from 'lucide-react';
import { movesPerFind, tallyOf, type FinishedRound } from '@/clueGame/averages';
import type { BadgeLevel } from '@/clueGame/chapters';
import { MIN_PLACE_ANIMALS, type PlaceAnimal } from '@/clueGame/places';
import { speciesBadge } from '@/clueGame/speciesInfo';
import { readBestBadge } from '@/components/chapter/savedBadges';
import type { Choice } from './choices';

const BADGE_NAME: Record<BadgeLevel, string> = { bronze: 'Bronze badge', silver: 'Silver badge', gold: 'Gold badge' };

/** "12 of 15 rounds found, 12.4 moves per find." The second half needs a find. */
function roundsLine(rounds: readonly FinishedRound[]): string {
  const tally = tallyOf(rounds), moves = movesPerFind(tally);
  const found = `${tally.found} of ${tally.played} ${tally.played === 1 ? 'round' : 'rounds'} found`;
  return moves === null ? `${found}.` : `${found}, ${moves} ${moves === '1' ? 'move' : 'moves'} per find.`;
}

const WORDS = {
  Continent: { here: 'live here', list: 'Animals that live here', back: 'Back to all places' },
  'Animal group': { here: 'in this group', list: 'Animals in this group', back: 'Back to all groups' },
} as const;

/** Some of a chapter's animals are never its mystery, so its card promises no "all", and says that finds from any game count. */
function findsLine(found: number, chapter: string | null): string {
  if (chapter !== null) return found > 0 ? `You've found ${found}, in any game.` : 'None found yet.';
  return found > 0 ? `You've found ${found}.` : 'Find them all!';
}

/** The picked continent or group: its animals (named once found), how the player's rounds from here went, its chapter's best badge, and the button to play. */
export function PlaceCard({ choice: { kind, name, animals, rounds, isOpen, chapter }, isFound, onBack, onStart }: {
  choice: Choice;
  isFound: (animal: PlaceAnimal) => boolean;
  onBack: () => void;
  onStart: () => void;
}) {
  const words = WORDS[kind];
  const found = animals.filter(isFound).length;
  const [badge] = useState(() => chapter && readBestBadge(chapter));
  // The row that opened it is gone: without this the keyboard would start over at the top of the page.
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-s overflow-y-auto overscroll-contain px-s pb-[max(var(--space-s),env(safe-area-inset-bottom))]" data-choice>
      <div className="flex items-start gap-xxs">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-icon -ml-xs shrink-0" aria-label={words.back}>
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1 pt-xxs">
          <h2 ref={title} tabIndex={-1} className="m-0 font-brand text-l font-heavy text-neutral-10 outline-none!">{name}</h2>
          <p className="m-0 text-xs text-neutral-7">{kind}</p>
          {badge && (
            <p className="m-0 mt-xxs flex items-center gap-xxs text-s font-medium text-neutral-10" data-badge={badge}>
              <Award className="h-5 w-5 shrink-0 text-color-1" aria-hidden="true" /> {BADGE_NAME[badge]}
            </p>
          )}
        </div>
        {/* Phones: play sits by the name, above the fold; wider screens keep it at the bottom. */}
        {isOpen && (
          <button type="button" onClick={onStart} className="btn btn-primary shrink-0 md:hidden">
            <Play className="h-4 w-4" aria-hidden="true" /> Play
          </button>
        )}
      </div>

      <section aria-label={words.list}>
        <p className="m-0 text-s text-neutral-8">
          <b className="font-medium text-neutral-10">{animals.length} animals</b> {words.here}. {findsLine(found, chapter)}
        </p>
        {rounds.length > 0 && <p className="m-0 text-s text-neutral-8" data-rounds-here>{roundsLine(rounds)}</p>}
        <ul className="m-0 mt-xs flex list-none flex-wrap gap-xxs p-0">
          {animals.map(animal => isFound(animal) ? (
            <li key={animal.id} className="flex items-center gap-xxs rounded-full bg-option-badge py-xxs pl-xxs pr-xs text-xs font-medium text-on-option-badge">
              <span aria-hidden="true">{speciesBadge(animal)}</span>{animal.commonName}
            </li>
          ) : (
            <li key={animal.id} className="grid h-7 w-7 place-items-center rounded-full bg-neutral-3 text-xs font-medium text-neutral-7" aria-label="An animal you haven't found yet">?</li>
          ))}
        </ul>
      </section>

      {isOpen ? (
        <button type="button" onClick={onStart} className="btn btn-primary mt-auto hidden w-full shrink-0 md:inline-flex">
          <Play className="h-4 w-4" aria-hidden="true" /> Play {name}
        </button>
      ) : (
        <p className="mt-auto m-0 rounded-s bg-neutral-2 p-s text-center text-s text-neutral-7">Coming soon: a round needs at least {MIN_PLACE_ANIMALS} animals from here, and more are on the way.</p>
      )}
    </div>
  );
}

