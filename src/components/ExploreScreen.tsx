// /explore/: a chapter's run when the address names one (`?chapter=`, which wins over `?place=`), else the continent game.
// Both come in one script, so no step of a run loads its own.
import { useState } from 'react';
import { chapterByKey } from '@/clueGame/chapters';
import { AnimalGame } from '@/components/animalBoard/AnimalGame';
import { ChapterPlay } from '@/components/chapter/ChapterPlay';
import { urlParam } from '@/lib/urlParam';

export function ExploreScreen() {
  const [chapter] = useState(() => chapterByKey(urlParam('chapter')));
  return chapter ? <ChapterPlay chapter={chapter} /> : <AnimalGame />;
}
