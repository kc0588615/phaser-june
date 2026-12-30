import { useCallback, useEffect, useRef, useState } from 'react';
import {
  JOURNAL_STORAGE_KEY, NO_RECORDS, RECORDS_STORAGE_KEY, mergeJournals, parseJournal, parseRecords, saveRecords, saveSolve, updateRecords,
  type Journal, type Records,
} from '@/clueGame/journal';
import { readDevice, readUnsaved, writeDevice } from '@/lib/deviceStorage';

const keptJournal = () => mergeJournals(parseJournal(readUnsaved(JOURNAL_STORAGE_KEY)), parseJournal(readDevice(JOURNAL_STORAGE_KEY)));
const keptRecords = () => {
  const { bestScore: score, bestStreak: streak } = parseRecords(readUnsaved(RECORDS_STORAGE_KEY));
  return updateRecords(parseRecords(readDevice(RECORDS_STORAGE_KEY)), { score, streak });
};

/**
 * The Field Journal and personal bests in localStorage. Storage can be
 * unavailable (private mode); play still works, and finds last the visit, on
 * every screen (`readUnsaved`). Every save merges into what
 * storage holds at that moment, so another tab's finds and bests are kept
 * (no storage listener: this tab shows them after its own next save).
 */
export function useJournal() {
  const [journal, setJournal] = useState<Journal>({});
  const [records, setRecords] = useState<Records>(NO_RECORDS);
  // The tab's copy, read outside state updaters (React may run those twice) and current before a re-render.
  const journalRef = useRef<Journal>({});
  const recordsRef = useRef<Records>(NO_RECORDS);
  const showJournal = useCallback((next: Journal) => { journalRef.current = next; setJournal(next); }, []);
  const showRecords = useCallback((next: Records) => { recordsRef.current = next; setRecords(next); }, []);

  useEffect(() => {
    showJournal(keptJournal());
    showRecords(keptRecords());
  }, [showJournal, showRecords]);

  /** Whether this device holds no find of this animal right now, another tab's included. */
  const isNew = useCallback((scientificName: string) => !mergeJournals(journalRef.current, keptJournal())[scientificName], []);

  const record = useCallback((
    species: { scientificName: string; commonName: string; className?: string | null },
    moves: number,
    /** The trail's score so far; null for a round outside a trail, which leaves the personal bests alone. */
    trail: { score: number; streak: number } | null,
    sharp = false,
  ) => {
    const nextJournal = saveSolve(keptJournal(), journalRef.current, species, moves, new Date().toISOString(), sharp);
    writeDevice(JOURNAL_STORAGE_KEY, nextJournal);
    showJournal(nextJournal);
    if (!trail) return;
    const nextRecords = saveRecords(keptRecords(), recordsRef.current, trail);
    writeDevice(RECORDS_STORAGE_KEY, nextRecords);
    showRecords(nextRecords);
  }, [showJournal, showRecords]);

  return { journal, records, isNew, record };
}
