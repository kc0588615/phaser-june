// The review's place, kept for this tab (sessionStorage), so a reload shows the same step, orders and answers. Options are
// saved by scientific name and reasons by tag, never by their place on screen. Storage can be unavailable.
import type { Chapter, QuizQuestion } from '@/clueGame/oldChapters';
import { optionsOf } from '@/clueGame/oldChapterRules';

const KEY = 'cc:review';

/** `reason`: the answer to "How can you tell?", a reason's tag. */
export interface Answer { option: string; reason?: string }

export interface Review {
  v: 1;
  chapter: string;
  /** New for each attempt: what questionOrder shuffles with. */
  seed: number;
  /** 0 is *Read*, 1 to n the questions, n + 1 the end. */
  step: number;
  /** One per answered question. */
  picks: readonly Answer[];
}

export const newReview = (chapter: Chapter): Review => ({ v: 1, chapter: chapter.key, seed: Math.floor(Math.random() * 2 ** 32), step: 0, picks: [] });

/** Whether nothing is left to answer: a question with reasons takes two picks. */
export const isAnswered = (question: QuizQuestion, pick: Answer | undefined): boolean => Boolean(pick) && (!question.reasons || pick?.reason !== undefined);

function isPickOf(question: QuizQuestion, value: unknown): value is Answer {
  if (!value || typeof value !== 'object') return false;
  const { option, reason } = value as Record<string, unknown>;
  const { reasons } = question;
  const tags = reasons ? [reasons.right.tag, ...reasons.wrong.map(wrong => wrong.tag)] : [];
  return optionsOf(question).some(name => name === option) && (reason === undefined || tags.some(tag => tag === reason));
}

/** The saved review when it fits today's chapter: its step exists, every question before it is answered, and at most the step's own is too. Null otherwise. */
export function fitReview(saved: unknown, { key, quiz }: Chapter): Review | null {
  if (!saved || typeof saved !== 'object') return null;
  const { v, chapter, seed, step, picks } = saved as Record<string, unknown>;
  if (v !== 1 || chapter !== key || !Number.isInteger(seed) || !Number.isInteger(step) || !Array.isArray(picks)) return null;
  const at = step as number;
  if (at < 0 || at > quiz.length + 1) return null;
  const before = Math.max(0, at - 1);
  if (picks.length < before || picks.length > Math.min(at, quiz.length)) return null;
  if (!picks.every((pick, i) => isPickOf(quiz[i], pick) && (i >= before || isAnswered(quiz[i], pick)))) return null;
  return { v, chapter: key, seed: seed as number, step: at, picks };
}

/** Where this tab left the chapter's review, or a new one at *Read*. */
export function readReview(chapter: Chapter): Review {
  try {
    return fitReview(JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null'), chapter) ?? newReview(chapter);
  } catch {
    return newReview(chapter);
  }
}

export function writeReview(review: Review): void {
  try { window.sessionStorage.setItem(KEY, JSON.stringify(review)); } catch { /* starts at *Read* after a reload */ }
}

/** The next visit starts at *Read*. */
export function clearSavedReview(): void {
  try { window.sessionStorage.removeItem(KEY); } catch { /* nothing saved */ }
}
