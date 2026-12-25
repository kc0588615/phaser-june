// The animal board page's state (plan 044): loads the pool (and the continent from
// ?place=, or the chapter from ?chapter=), deals each round from the session seed, runs the session reducer, and
// wires the board over the EventBus (setup with tiles and faces, marks, clears,
// settled moves, lock, the answers each animal still hides; plan 047: which way marked animals walk, and the ones
// that walked off). The game in progress is saved for this tab between moves and resumed on the next load (savedGame.ts).
// With a `ChapterBoard` it plays that one board instead: nothing comes from the address, and there is no next round.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  ANIMAL_RULES, BOARD_GEMS, PEBBLE_GEM, WITNESS_GEM, doubleOf, headingOf, newAnimalRound, newTrail, pickSuspectSet, roundStillFits, shownMismatch, shownMismatches, tileCells, travelOf,
  type AnimalRound,
} from '@/clueGame/animalBoard';
import { chapterByKey } from '@/clueGame/oldChapters';
import { animalDebugSummary, animalSessionReducer, liveHighlights } from '@/clueGame/animalSession';
import { clueFace } from '@/clueGame/clueFaces';
import { MIN_PLACE_ANIMALS } from '@/clueGame/places';
import { POOL_LOAD_ERROR, POOL_URL, type CluePool, type PoolSpecies } from '@/clueGame/pool';
import { makeBook, poolFor, type Animal, type Book } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { continentOf, type ContinentKey } from '@/clueGame/regions';
import { photoAt, speciesBadge } from '@/clueGame/speciesInfo';
import { GRID_COLS, GRID_ROWS, type GemType } from '@/game/constants';
import { EventBus, type BoardPin, type EventPayloads } from '@/game/EventBus';
import { setDebugClueSource } from '@/game/debugBridge';
import { getJson } from '@/lib/getJson';
import { hash32, isSeed, mulberry32 } from '@/lib/seededRng';
import { urlParam } from '@/lib/urlParam';
import { openChapter } from '@/components/chapter/openChapter';
import { isAutoRuleOutOn, setAutoRuleOutOn } from './autoRuleOut';
import { clearSavedGame, fitsShape, readSavedGame, writeSavedGame, type SavedBoard, type SavedRowOrder } from './savedGame';

/** One ready-made board of a chapter: who is on it, who is the mystery and what the gems ask. */
export interface ChapterBoard {
  /** Where this tab keeps the board. */
  saveKey: string;
  /** With the animals, decides the board's gems. */
  seed: number;
  suspects: number[];
  mysteryId: number;
  /** The questions' tags, in the order of their gems. */
  questions: string[];
  title: string;
  /** "Round 1 of 3": where the board stands, in the place of the trail. */
  progress: string;
  /** The address that plays the same run again. */
  replayPath: string;
  /** What a lost round, a wrong last name and the button after the round say, where the continent game speaks of its trail. */
  text: { lost: string; outOfMoves: string; next: string };
  onDone: () => void;
}

/** `?seed=N` replays a session: same trails, same boards (never saved or resumed). */
function urlSeed(): number | null {
  const fromUrl = Number(urlParam('seed'));
  return isSeed(fromUrl) ? fromUrl : null;
}

interface Content {
  pool: CluePool;
  animals: Animal[];
  book: Book;
  continent: ContinentKey | null;
  /** The suspect sets rounds are dealt from: the chapter's, the given board's, or one per seed animal (seeds that can't make one are left out). */
  sets: number[][];
}

interface Dealt { round: AnimalRound; boardSeed: number }

/** Whether a saved round is this very deal: the same animals, mystery and questions. */
const isSameDeal = (saved: AnimalRound, dealt: AnimalRound): boolean =>
  saved.mysteryId === dealt.mysteryId && saved.suspects.join() === dealt.suspects.join()
  && saved.orders.map(order => order.tag).join() === dealt.orders.map(order => order.tag).join();

/** `chapterBoard` is read once: a caller gives each board its own React `key`. */
export function useAnimalSession(chapterBoard?: ChapterBoard) {
  const [given] = useState(chapterBoard);
  const saveKey = given?.saveKey;
  const [replay] = useState(() => (given ? null : urlSeed()));
  const [saved] = useState(() => (replay || typeof window === 'undefined' ? null : readSavedGame(saveKey)));
  const [seed] = useState(() => given?.seed ?? replay ?? (isSeed(saved?.seed) ? saved.seed : null) ?? Math.floor(Math.random() * 0xffff_fffe) + 1);
  // `?chapter=` wins over `?place=`. One that names no chapter, or nothing, is a mistake to show, not a continent game.
  const [chapterKey] = useState(() => (given ? null : urlParam('chapter')));
  const [chapter] = useState(() => chapterByKey(chapterKey));
  const [requested] = useState<ContinentKey | null>(() => (given || chapterKey !== null ? null : continentOf(urlParam('place'))));
  const [blocked, setBlocked] = useState(chapterKey !== null && !chapter);
  const [content, setContent] = useState<Content | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [session, dispatch] = useReducer(animalSessionReducer, null);
  const sessionRef = useRef(session);
  useEffect(() => { sessionRef.current = session; }, [session]);
  const [board, setBoard] = useState<SavedBoard | null>(null);
  const [rowOrder, setRowOrder] = useState<SavedRowOrder | null>(null);
  const boardRef = useRef(board);
  useEffect(() => { boardRef.current = board; }, [board]);
  /** A resumed round that had already ended (its journal entry is already written). */
  const [recordedRound, setRecordedRound] = useState<number | null>(null);
  const rng = useRef(mulberry32(seed));
  /** A move is playing out on the board (its first clear came in, it hasn't settled): nothing is saved meanwhile. */
  const moving = useRef(false);
  const [sceneGeneration, setSceneGeneration] = useState(0);
  const [autoRuleOut, setAutoRuleOut] = useState(isAutoRuleOutOn); // client only (explore.tsx: ssr: false)
  const toggleAutoRuleOut = useCallback(() => { setAutoRuleOutOn(!autoRuleOut); setAutoRuleOut(!autoRuleOut); }, [autoRuleOut]);
  const autoRef = useRef(autoRuleOut);
  useEffect(() => { autoRef.current = autoRuleOut; }, [autoRuleOut]);

  /** A random set, and a mystery uniformly among it (not a recent one). */
  const draw = useCallback((sets: readonly number[][], recent: readonly number[]) => {
    let suspects = sets[0];
    let mysteryId = suspects[0];
    for (let tries = 0; tries < 30; tries++) {
      suspects = sets[Math.floor(rng.current() * sets.length)];
      mysteryId = suspects[Math.floor(rng.current() * suspects.length)];
      if (!recent.slice(-8).includes(mysteryId)) break;
    }
    return { suspects, mysteryId };
  }, []);
  /** A round, the given one or one drawn from the sets; its board comes from the set alone. */
  const deal = useCallback((data: Content, roundNo: number, recent: readonly number[]): Dealt => {
    const { suspects, mysteryId } = given ?? draw(data.sets, recent);
    const boardSeed = hash32(`044:${seed}:${roundNo}:${suspects.join(',')}`);
    return { round: newAnimalRound(data.book, ANIMAL_RULES, { suspects, mysteryId, place: data.continent, questions: given?.questions }), boardSeed };
  }, [seed, given, draw]);

  useEffect(() => {
    if (blocked || sessionRef.current) return; // a dev hot reload re-runs effects; keep the session
    let cancelled = false;
    (async () => {
      let data: Content, first: Dealt;
      try { // the network and the content; never touches the save
        const pool = await getJson<CluePool>(POOL_URL);
        const animals = animalsFromPool(pool);
        if (cancelled) return;
        const onContinent = requested ? poolFor(animals, requested) : [];
        const continent = onContinent.length >= MIN_PLACE_ANIMALS ? requested : null;
        const ids = continent ? onContinent : poolFor(animals, null);
        const book = makeBook(animals);
        let sets: number[][];
        if (given) {
          sets = [given.suspects];
        } else if (chapter) {
          const opened = openChapter(chapter, pool, book);
          if (!opened) {
            setBlocked(true);
            return;
          }
          sets = opened;
        } else {
          sets = ids.flatMap(id => { const set = pickSuspectSet(book, ids, id, ANIMAL_RULES, continent); return set ? [set] : []; });
        }
        if (sets.length === 0) {
          setLoadError('Not enough animals that can be told apart yet.');
          return;
        }
        data = { pool, animals, book, continent, sets };
        first = deal(data, 1, []); // once, before the guard: deal advances rng.current, and a dropped save plays this deal
      } catch (error) {
        console.error('[AnimalBoard] Failed to load the animals:', error);
        if (!cancelled) setLoadError(POOL_LOAD_ERROR);
        return;
      }
      setContent(data);
      const load = { type: 'load' as const, book: data.book, ...first, trail: newTrail(ANIMAL_RULES) };
      if (saved) {
        try { // only the guard, the shape check and the restore: a save that throws or doesn't fit is dropped
          const sameMode = (saved.chapter ?? null) === (chapter?.key ?? null) && (!chapter || data.sets.some(set => set.join() === saved.session.round.suspects.join()));
          const sameBoard = !given || (saved.seed === seed && isSameDeal(saved.session.round, first.round));
          if (sameMode && sameBoard && saved.requested === requested && saved.session.round.place === data.continent && saved.session.round.rules.version === ANIMAL_RULES.version && roundStillFits(data.book, saved.session.round)) {
            const { book: _book, ...fresh } = animalSessionReducer(null, load)!;
            if (!fitsShape(saved.session, fresh)) throw new Error("a field today's code writes is missing");
            // Later rounds don't replay the uninterrupted session exactly; they just shouldn't repeat round 1's deal.
            rng.current = mulberry32(hash32(`${seed}:${saved.session.roundNo}`));
            setBoard(saved.board);
            setRowOrder(saved.rowOrder ?? null);
            if (saved.session.end) setRecordedRound(saved.session.roundNo);
            dispatch({ type: 'restore', session: { ...saved.session, book: data.book } });
            return;
          }
        } catch (error) {
          clearSavedGame(saveKey);
          console.warn('[AnimalBoard] Dropped a saved game that no longer fits; a new game starts:', error);
        }
      }
      dispatch(load);
    })();
    return () => { cancelled = true; };
  }, [requested, chapter, blocked, deal, saved, seed, given, saveKey]);

  useEffect(() => {
    const onSceneReady = () => setSceneGeneration(generation => generation + 1);
    const onMatched = ({ groups, cascade, released = [], nearColors = [] }: EventPayloads['gems-matched']) => {
      const collected: Partial<Record<GemType, number>> = {};
      let witness = 0;
      for (const group of groups) {
        if (group.gemType === WITNESS_GEM) witness += group.size;
        else collected[group.gemType] = (collected[group.gemType] ?? 0) + group.size;
      }
      if (!cascade) moving.current = true;
      dispatch({ type: 'matched', collected, witness, released, cascade, nearColors, double: doubleOf(groups) });
    };
    const onWalked = ({ id }: EventPayloads['clue-board-walked']) => dispatch({ type: 'walked', id });
    const onSettled = ({ grid, toys, pins }: EventPayloads['clue-board-settled']) => {
      moving.current = false;
      setBoard({ roundNo: sessionRef.current?.roundNo ?? 0, grid, toys, pins });
      dispatch({ type: 'settled' });
    };
    EventBus.on('current-scene-ready', onSceneReady);
    EventBus.on('gems-matched', onMatched);
    EventBus.on('clue-board-walked', onWalked);
    EventBus.on('clue-board-settled', onSettled);
    return () => {
      EventBus.off('current-scene-ready', onSceneReady);
      EventBus.off('gems-matched', onMatched);
      EventBus.off('clue-board-walked', onWalked);
      EventBus.off('clue-board-settled', onSettled);
    };
  }, []);

  // Save after every change between moves (marks too), with the board as it settled: a tab closed mid-move resumes
  // before that move, rules and board alike.
  useEffect(() => {
    if (!session || replay || moving.current) return;
    const { book: _book, ...rest } = session;
    writeSavedGame({ v: 1, seed, requested, chapter: chapter?.key ?? null, session: rest, board: board?.roundNo === session.roundNo ? board : null, rowOrder }, saveKey);
  }, [session, board, rowOrder, seed, requested, chapter, replay, saveKey]);

  // A fresh board for every round: the tiles, this round's faces, and no marks (or the saved board, released animals gone).
  const roundNo = session?.roundNo;
  const speciesById = useRef(new Map<number, PoolSpecies>());
  useEffect(() => { speciesById.current = new Map((content?.pool.species ?? []).map(species => [species.id, species])); }, [content]);
  useEffect(() => {
    const current = sessionRef.current;
    if (sceneGeneration === 0 || !roundNo || !current) return;
    const { round, boardSeed } = current;
    const resumeBoard = boardRef.current?.roundNo === current.roundNo ? boardRef.current : null;
    // A resumed board has the animals where they walked to (plan 047); a fresh one where the deal put them.
    const dealt = tileCells(GRID_COLS, GRID_ROWS, round.suspects.length, mulberry32(boardSeed))!;
    const cells = round.suspects.map((id, i) => resumeBoard?.pins?.find(([, other]) => other === id)?.[0] ?? dealt[i]);
    const pins: BoardPin[] = round.suspects.map((id, i) => {
      const species = speciesById.current.get(id);
      const animal = current.book.byId.get(id);
      return {
        cell: cells[i], id, name: animal?.name ?? 'animal',
        photo: species?.photo ? photoAt(species.photo.url, 120) : null, label: species ? speciesBadge(species) : '?', tag: i + 1,
        exit: animal ? travelOf(animal) : 'walk',
      };
    }).filter(pin => !round.released.includes(pin.id));
    const faces: Partial<Record<GemType, string>> = { [PEBBLE_GEM]: '' };
    const labels: Partial<Record<GemType, string>> = { [PEBBLE_GEM]: 'pebble', [WITNESS_GEM]: 'witness gem' };
    for (const order of round.orders) {
      faces[order.gem] = clueFace(order.tag);
      labels[order.gem] = order.short;
    }
    EventBus.emit('clue-board-setup', { seed: boardSeed, allowedGemTypes: [...BOARD_GEMS], rare: { type: WITNESS_GEM, chance: round.rules.witnessChance, atLeast: round.rules.startWitness }, pins, faces, labels, board: resumeBoard ?? undefined, escapes: round.mysteryId,
      ...(round.rules.wander ? { wander: { toy: round.rules.wanderToy } } : {}), ...(round.rules.toyScout ? { toyScout: true } : {}),
      ...(round.rules.doubleBonus > 0 ? { double: round.rules.doubleBonus } : {}) });
    EventBus.emit('clue-board-marks', { marked: [] });
  }, [sceneGeneration, roundNo]);

  // The board releases what the rules have marked, and walks them the way they were marked to (plan 047).
  const marked = session?.round.marked;
  const headings = session?.round.headings;
  useEffect(() => {
    if (sceneGeneration === 0 || !marked) return;
    EventBus.emit('clue-board-marks', { marked, headings });
  }, [sceneGeneration, marked, headings]);

  // The scouting preview needs each animal's still-hidden answers (their questions' gems, never the answers).
  const orders = session?.round.orders;
  useEffect(() => {
    const current = sessionRef.current;
    if (sceneGeneration === 0 || !orders || !current) return;
    const unscouted = current.round.suspects.map((id, i): [number, GemType[]] => [id, orders.filter(order => !order.seen[i]).map(order => order.gem)]);
    const room = Object.fromEntries(orders.map(order => [order.gem, current.round.rules.orderSize - order.have]));
    EventBus.emit('clue-board-unscouted', { unscouted, room });
  }, [sceneGeneration, orders]);

  // Highlighted gems glow on the board: a held question gem's color everywhere, a held cell's next to its animal.
  const round = session?.round;
  const highlights = session?.highlight;
  useEffect(() => {
    if (sceneGeneration === 0 || !round || !highlights) return;
    const all: GemType[] = [];
    const near = new Map<number, GemType[]>();
    for (const key of liveHighlights(round, highlights)) {
      const at = key.indexOf(':');
      const gem = round.orders.find(order => order.tag === key.slice(at + 1))?.gem;
      if (!gem) continue;
      if (key.slice(0, at) === '*') all.push(gem);
      else { const id = Number(key.slice(0, at)); near.set(id, [...(near.get(id) ?? []), gem]); }
    }
    EventBus.emit('clue-board-highlight', { all, near: [...near] });
  }, [sceneGeneration, round, highlights]);

  // The board takes moves only while the round is playing.
  const status = session?.round.status;
  useEffect(() => {
    if (sceneGeneration === 0 || !status) return;
    EventBus.emit('clue-board-lock', { locked: status !== 'playing' });
  }, [sceneGeneration, status]);

  useEffect(() => setDebugClueSource(() => sessionRef.current ? animalDebugSummary(sessionRef.current, seed) : null), [seed]);

  /**
   * Ruling out fixes the way the card walks, from where it stands (an unmarked card stands where the last move left it).
   * False when nothing changed: with Auto rule-out on, an animal with a shown mismatch can't be ruled back in.
   */
  const markSuspect = useCallback((id: number, ruledOut: boolean): boolean => {
    const current = sessionRef.current;
    const animal = current?.book.byId.get(id);
    if (!ruledOut && autoRef.current && current && shownMismatch(current.round, id)) return false;
    if (!current || !animal || !ruledOut || !current.round.rules.wander) { dispatch({ type: 'mark', id, ruledOut }); return true; }
    const settled = boardRef.current?.roundNo === current.roundNo ? boardRef.current.pins?.find(([, other]) => other === id)?.[0] : undefined;
    const cell = settled ?? tileCells(GRID_COLS, GRID_ROWS, current.round.suspects.length, mulberry32(current.boardSeed))![current.round.suspects.indexOf(id)];
    dispatch({ type: 'mark', id, ruledOut, heading: headingOf(travelOf(animal), cell, GRID_COLS) });
    return true;
  }, []);
  // Auto rule-out (on unless the player turned it off): between moves, mark every suspect whose shown answer differs from a shown camera answer.
  // `board` is set on every settle (the session often isn't), so this runs once each move is done.
  useEffect(() => {
    if (!autoRuleOut || !session || moving.current || session.round.status !== 'playing') return;
    for (const id of shownMismatches(session.round)) markSuspect(id, true);
  }, [autoRuleOut, session, board, markSuspect]);
  const name = useCallback((id: number | null) => dispatch({ type: 'name', id }), []);
  const pencil = useCallback((id: number, tag: string, value: 'yes' | 'no' | null) => dispatch({ type: 'pencil', id, tag, value }), []);
  const highlight = useCallback((id: number | null, tag: string) => dispatch({ type: 'highlight', id, tag }), []);
  const nextRound = useCallback(() => {
    const current = sessionRef.current;
    if (!current?.end || !content) return;
    const dealt = deal(content, current.roundNo + 1, current.history);
    if (current.trail.over) dispatch({ type: 'new-trail', ...dealt, trail: newTrail(ANIMAL_RULES) });
    else dispatch({ type: 'next', ...dealt });
  }, [content, deal]);

  return {
    session, loadError, seed, rules: ANIMAL_RULES, recordedRound,
    /** The board as it last settled (or was restored), read-only: the status line looks for witness gems on it. */
    board,
    pool: content?.pool ?? null,
    continent: content?.continent ?? null,
    chapter,
    /** The chapter can't open: no such chapter, or it no longer matches the content. */
    blocked,
    markSuspect, name, nextRound, pencil, highlight, autoRuleOut, toggleAutoRuleOut, rowOrder, setRowOrder,
  };
}
