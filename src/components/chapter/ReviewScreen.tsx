// /review/: the home of the chapter the address names (`?chapter=`). Any other key goes to the old chapter's screen.
import { useState } from 'react';
import { chapterByKey } from '@/clueGame/chapters';
import { urlParam } from '@/lib/urlParam';
import { ChapterGate } from './ChapterGate';
import { ChapterHome } from './ChapterHome';
import { OldReviewScreen } from './OldReviewScreen';

export function ReviewScreen() {
  const [chapter] = useState(() => chapterByKey(urlParam('chapter')));
  if (!chapter) return <OldReviewScreen />;
  return <ChapterGate chapter={chapter}>{pool => <ChapterHome chapter={chapter} pool={pool} />}</ChapterGate>;
}
