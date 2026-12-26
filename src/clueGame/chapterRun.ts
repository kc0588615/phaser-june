// A chapter's run: its rounds in order, each a primer, a board and a review. Where a run stands is one number, and its
// mysteries come from its seed, so a reload needs nothing else. Pure: the screens keep the record.
import type { Chapter } from '@/clueGame/chapters';
import { hash32, isSeed, mulberry32, shuffled } from '@/lib/seededRng';

const STAGES = ['primer', 'board', 'review'] as const;
export type Stage = (typeof STAGES)[number];

/** `at`: 0 is round 1's primer, 1 its board, 2 its review, 3 round 2's primer. */
export interface Run { v: 1; chapter: string; seed: number; at: number }

const stepsOf = (chapter: Chapter): number => chapter.rounds.length * STAGES.length;

export const newRun = (chapter: Chapter, seed: number): Run => ({ v: 1, chapter: chapter.key, seed, at: 0 });

/** The saved run when it fits today's chapter, else null. */
export function fitRun(saved: unknown, chapter: Chapter): Run | null {
  if (!saved || typeof saved !== 'object') return null;
  const { v, chapter: key, seed, at } = saved as Record<string, unknown>;
  if (v !== 1 || key !== chapter.key || !isSeed(seed) || !Number.isInteger(at)) return null;
  const step = at as number;
  return step >= 0 && step < stepsOf(chapter) ? { v, chapter: chapter.key, seed, at: step } : null;
}

/** `round` counts from 0. */
export const stepOf = ({ at }: Run): { round: number; stage: Stage } => ({ round: Math.floor(at / STAGES.length), stage: STAGES[at % STAGES.length] });

/** The run one step on; null after the last review, where it ends. */
export const advance = (run: Run, chapter: Chapter): Run | null => (run.at + 1 < stepsOf(chapter) ? { ...run, at: run.at + 1 } : null);

/** Each round's mystery, always the same for a seed: no animal twice in a run. */
export function mysteriesOf(chapter: Chapter, seed: number): string[] {
  return chapter.rounds.reduce<string[]>((taken, { animals }, round) => {
    const mystery = shuffled(animals, mulberry32(hash32(`${seed}:mystery:${round}`))).find(animal => !taken.includes(animal));
    if (!mystery) throw new Error(`Chapter ${chapter.key}: round ${round + 1} has no animal left to be the mystery`);
    return [...taken, mystery];
  }, []);
}
