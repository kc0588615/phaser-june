// /explore/: what the address asks for. `?chapter=` is a chapter's run and wins over `?group=`, an animal group's rounds,
// which wins over `?place=`, a continent's; with none of them the rounds come from everywhere.
// All come in one script, so no step of a run loads its own.
import { useState } from 'react';
import { chapterByKey } from '@/clueGame/chapters';
import { isRoundGroup } from '@/clueGame/origin';
import { continentOf } from '@/clueGame/regions';
import { AnimalGame } from '@/components/animalBoard/AnimalGame';
import { ChapterNotice } from '@/components/chapter/ChapterNotice';
import { ChapterPlay } from '@/components/chapter/ChapterPlay';
import { urlParam } from '@/lib/urlParam';

export function ExploreScreen() {
  const [asked] = useState(() => ({ chapter: urlParam('chapter'), group: urlParam('group'), place: urlParam('place') }));
  // A key that names no chapter or no group, or nothing, is a mistake to show, not another game.
  if (asked.chapter !== null) {
    const chapter = chapterByKey(asked.chapter);
    return chapter ? <ChapterPlay chapter={chapter} /> : <ChapterNotice />;
  }
  if (asked.group !== null) return isRoundGroup(asked.group) ? <AnimalGame asked={asked.group} /> : <ChapterNotice text="There's no animal group by that name." />;
  return <AnimalGame asked={continentOf(asked.place)} />;
}
