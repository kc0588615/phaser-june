// /review/: the chapter the address names (`?chapter=`): its open final match, else its home.
import { useState } from 'react';
import { badgeFor, handIn, isOver, score, type Match } from '@/clueGame/chapterMatch';
import { chapterByKey, type Chapter } from '@/clueGame/chapters';
import type { CluePool } from '@/clueGame/pool';
import type { Book } from '@/clueGame/questionMatch';
import { urlParam } from '@/lib/urlParam';
import { ChapterGate } from './ChapterGate';
import { ChapterHome } from './ChapterHome';
import { ChapterNotice } from './ChapterNotice';
import { FinalMatch } from './FinalMatch';
import { addBadge } from './savedBadges';
import { clearMatch, openMatch, readMatch, writeMatch } from './savedChapter';

export function ReviewScreen() {
  const [chapter] = useState(() => chapterByKey(urlParam('chapter')));
  if (!chapter) return <ChapterNotice />;
  return <ChapterGate chapter={chapter}>{(pool, book) => <MatchOrHome chapter={chapter} pool={pool} book={book} />}</ChapterGate>;
}

function MatchOrHome({ chapter, pool, book }: { chapter: Chapter; pool: CluePool; book: Book }) {
  const [match, setMatch] = useState(() => readMatch(chapter));
  const keep = (next: Match) => {
    writeMatch(next);
    setMatch(next);
  };
  const start = () => {
    openMatch(chapter);
    setMatch(readMatch(chapter));
  };
  const stop = () => {
    clearMatch();
    setMatch(null);
  };
  if (!match || isOver(chapter, match)) return <ChapterHome chapter={chapter} pool={pool} book={book} result={match} onMatch={start} />;
  const onHandIn = () => {
    const next = handIn(chapter, match);
    const level = isOver(chapter, next) ? badgeFor(chapter, score(next)) : null;
    // The badge first: a match kept as handed in must never be without it.
    if (level) addBadge(chapter.key, level);
    keep(next);
  };
  return <FinalMatch key={`${match.seed}:${match.handedIn}`} chapter={chapter} pool={pool} match={match} onChange={keep} onHandIn={onHandIn} onStop={stop} />;
}
