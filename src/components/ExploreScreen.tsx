// /explore/: a chapter's run when the address names one (`?chapter=`, which wins over `?place=`), else the continent game.
// Both come in one script, so no step of a run loads its own.
import { useState } from 'react';
import { chapterByKey } from '@/clueGame/chapters';
import { AnimalGame } from '@/components/animalBoard/AnimalGame';
import { ChapterNotice } from '@/components/chapter/ChapterNotice';
import { ChapterPlay } from '@/components/chapter/ChapterPlay';
import { urlParam } from '@/lib/urlParam';

export function ExploreScreen() {
  const [key] = useState(() => urlParam('chapter'));
  if (key === null) return <AnimalGame />;
  const chapter = chapterByKey(key);
  // A key that names no chapter, or nothing, is a mistake to show, not a continent game.
  return chapter ? <ChapterPlay chapter={chapter} /> : <ChapterNotice />;
}
