// How the last match went, at the top of the chapter's home: how many are right, what that earned, and each miss with its
// own trait beside the one the player chose.
import { copyId, textOf } from '@/clueGame/chapterCopy';
import { badgeFor, misses, score, type Match } from '@/clueGame/chapterMatch';
import type { BadgeLevel, Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import { CardFrame } from './ChapterCard';
import { StepHeading } from './StepHeading';

/** What this attempt earned, or the better badge that stays; then how far the next one is, unless an earlier attempt has it already. */
function verdictOf(chapter: Chapter, right: number, best: BadgeLevel | null): string[] {
  const level = badgeFor(chapter, right);
  if (best && best !== level) return [textOf(chapter, `kept:${best}`)];
  const next = chapter.badges.find(({ least }) => least > right);
  return [
    level ? textOf(chapter, `earned:${level}`) : textOf(chapter, 'result.noBadge'),
    next ? textOf(chapter, `next:${next.level}`, { n: next.least - right }) : textOf(chapter, 'result.allRight'),
  ];
}

/** `best`: the best badge on this device, this attempt's included. */
export function MatchResult({ chapter, match, best }: { chapter: Chapter; match: Match; best: BadgeLevel | null }) {
  const right = score(match);
  return (
    <header className="flex flex-col gap-xxs" data-screen="home" data-result={right}>
      <StepHeading note={textOf(chapter, 'home.lastMatch')}>{textOf(chapter, 'result.score', { right, total: Object.keys(chapter.animals).length })}</StepHeading>
      {verdictOf(chapter, right, best).map((line, i) => <p key={line} className={`m-0 ${i === 0 ? 'text-m font-medium' : 'text-s text-neutral-8'}`} data-verdict>{line}</p>)}
    </header>
  );
}

/** Nothing when all are right. */
export function MatchMisses({ chapter, pool, match }: { chapter: Chapter; pool: CluePool; match: Match }) {
  const wrong = misses(chapter, match);
  if (wrong.length === 0) return null;
  return (
    <section className="flex flex-col gap-xs" aria-labelledby="match-misses">
      <h2 id="match-misses" className="m-0 text-m font-heavy">{textOf(chapter, 'result.misses')}</h2>
      <ul className="m-0 flex list-none flex-col gap-xs p-0">
        {wrong.map(({ animal, chose }) => (
          <li key={animal} data-miss={animal}>
            <CardFrame chapter={chapter} pool={pool} animal={animal}>
              <TraitLine label={textOf(chapter, 'result.own')} trait={textOf(chapter, copyId.signature(animal))} />
              <TraitLine label={textOf(chapter, 'result.chose')} trait={textOf(chapter, copyId.signature(chose))} />
            </CardFrame>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TraitLine({ label, trait }: { label: string; trait: string }) {
  return <p className="m-0 text-s text-neutral-9" data-trait-line><span className="block text-xs text-neutral-7">{label} </span>{trait}</p>;
}
