// The animal board page's state (plan 044): loads the pool, deals each round from what the address
// asked for (`asked`) and the session seed, runs the session reducer, and
// wires the board over the EventBus (setup with tiles and faces, marks, clears,
// settled moves, lock, the answers each animal still hides; plan 047: which way marked animals walk, and the ones
// that walked off). The game in progress is saved for this tab between moves and resumed on the next load (savedGame.ts).
// With a `ChapterBoard` it plays that one board instead: nothing comes from the address, and there is no next round.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  ANIMAL_RULES, BOARD_GEMS, PEBBLE_GEM, WITNESS_GEM, doubleOf, headingOf, newAnimalRound, newTrail, roundStillFits, shownMismatch, shownMismatches, tileCells, travelOf,
  type AnimalRound,
} from '@/clueGame/animalBoard';
import { animalDebugSummary, animalSessionReducer, liveHighlights } from '@/clueGame/animalSession';
import { clueFace } from '@/clueGame/clueFaces';
import { boardSeedOf, dealRound, dealerFor, rngAfter, type Dealer, type DealtRound } from '@/clueGame/dealer';
import { continentIn, type Origin } from '@/clueGame/origin';
import { POOL_LOAD_ERROR, POOL_URL, type CluePool, type PoolSpecies } from '@/clueGame/pool';
import { makeBook, type Animal, type Book } from '@/clueGame/questionMatch';
import { animalsFromPool } from '@/clueGame/questionMatchContent';
import { photoAt, speciesBadge } from '@/clueGame/speciesInfo';
import { GRID_COLS, GRID_ROWS, type GemType } from '@/game/constants';
import { EventBus, type BoardPin, type EventPayloads } from '@/game/EventBus';
import { setDebugClueSource } from '@/game/debugBridge';
import { getJson } from '@/lib/getJson';
import { isSeed, mulberry32, randomSeed } from '@/lib/seededRng';
import { urlSeed } from '@/lib/urlParam';
import { isAutoRuleOutOn, setAutoRuleOutOn } from './autoRuleOut';
import { clearSavedGame, endFits, fitsShape, readSavedGame, writeSavedGame, type SavedBoard, type SavedRowOrder } from './savedGame';

/** One ready-made board of a chapter: who is on it, who is the mystery and what the gems ask. */
export interface ChapterBoard {
  /** The chapter's key. */
  chapter: string;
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
  /** What a lost round, a wrong last name and the button after the round say, where the other game speaks of its trail. */
  text: { lost: string; outOfMoves: string; next: string };
  onDone: () => void;
}

/** A chapter board's own lines; null in a game with a trail, whose hearts, score and points then show. */
export type ChapterText = ChapterBoard['text'] | null;

interface Content {
  pool: CluePool;
  animals: Animal[];
  book: Book;
  /** What deals the rounds; null for a given board. */
  dealer: Dealer | null;
}

/** Whether a saved round is this very deal: the same animals, mystery and questions. */
const isSameDeal = (saved: AnimalRound, dealt: AnimalRound): boolean =>
  saved.mysteryId === dealt.mysteryId && saved.suspects.join() === dealt.suspects.join()
  && saved.orders.map(order => order.tag).join() === dealt.orders.map(order => order.tag).join();

/** What a game's rounds are dealt from, which for a continent with too few animals isn't what was asked for. Null for a given board. */
const originOf = (content: Content | null): Origin => content?.dealer?.origin ?? null;

/** `asked`: what to deal from; null for a given board too. `chapterBoard` is read once: a caller gives each board its own React `key`. */
export function useAnimalSession(asked: Origin, chapterBoard?: ChapterBoard) {
  const [given] = useState(chapterBoard);
  const saveKey = given?.saveKey;
  // `?seed=N` replays a session: same trails, same boards (never saved or resumed).
  const [replay] = useState(() => (given ? null : urlSeed()));
  const [saved] = useState(() => (replay || typeof window === 'undefined' ? null : readSavedGame(saveKey)));
  const [seed] = useState(() => given?.seed ?? replay ?? (isSeed(saved?.seed) ? saved.seed : null) ?? randomSeed());
  const [content, setContent] = useState<Content | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [session, dispatch] = useReducer(animalSessionReducer, null);
  const sessionRef = useRef(session);
  useEffect(() => { sessionRef.current = session; }, [session]);
  const [board, setBoard] = useState<SavedBoard | null>(null);
  const [rowOrder, setRowOrder] = useState<SavedRowOrder | null>(null);
  /** The number of the last round whose find was the animal's first (savedGame.ts). */
  const [firstFind, setFirstFind] = useState<number | null>(null);
  /** When this play of the round was dealt (savedGame.ts). */
  const [startedAt, setStartedAt] = useState(0);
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

  /** A round: the given one, or one dealt. `recent`: the mysteries so far; `last`: the questions of the round before. */
  const deal = useCallback(({ book, dealer }: Content, roundNo: number, recent: readonly number[], last: readonly string[]): DealtRound => {
    if (given) return { round: newAnimalRound(book, ANIMAL_RULES, { ...given, place: null }), boardSeed: boardSeedOf(seed, roundNo, given.suspects) };
    return dealRound(book, ANIMAL_RULES, dealer!, { seed, roundNo, recent, last }, rng.current);
  }, [seed, given]);

  useEffect(() => {
    if (sessionRef.current) return; // a dev hot reload re-runs effects; keep the session
    let cancelled = false;
    (async () => {
      let data: Content, first: DealtRound;
      try { // the network and the content; never touches the save
        const pool = await getJson<CluePool>(POOL_URL);
        const animals = animalsFromPool(pool);
        if (cancelled) return;
        const book = makeBook(animals);
        const dealer = given ? null : dealerFor(book, asked, ANIMAL_RULES);
        if (dealer?.sets.length === 0) {
          setLoadError('Not enough animals that can be told apart yet.');
          return;
        }
        data = { pool, animals, book, dealer };
        first = deal(data, 1, [], []); // once, before the guard: deal advances rng.current, and a dropped save plays this deal
      } catch (error) {
        console.error('[AnimalBoard] Failed to load the animals:', error);
        if (!cancelled) setLoadError(POOL_LOAD_ERROR);
        return;
      }
      setContent(data);
      const load = { type: 'load' as const, book: data.book, ...first, trail: newTrail(ANIMAL_RULES) };
      if (saved) {
        try { // only the guard, the shape and end checks and the restore: a save that throws or doesn't fit is dropped
          const sameBoard = !given || (saved.seed === seed && isSameDeal(saved.session.round, first.round));
          const origin = originOf(data);
          if (sameBoard && saved.requested === asked && saved.session.round.place === continentIn(origin) && saved.session.round.rules.version === ANIMAL_RULES.version && roundStillFits(data.book, saved.session.round, origin)) {
            const { book: _book, ...fresh } = animalSessionReducer(null, load)!;
            if (!fitsShape(saved.session, fresh)) throw new Error("a field today's code writes is missing");
            if (!endFits(saved.session)) throw new Error("its end doesn't match its round");
            rng.current = rngAfter(seed, saved.session.roundNo);
            setBoard(saved.board);
            setRowOrder(saved.rowOrder ?? null);
            setFirstFind(saved.firstFind ?? null);
            setStartedAt(saved.startedAt ?? 0);
            if (saved.session.end) setRecordedRound(saved.session.roundNo);
            dispatch({ type: 'restore', session: { ...saved.session, book: data.book } });
            return;
          }
        } catch (error) {
          clearSavedGame(saveKey);
          console.warn('[AnimalBoard] Dropped a saved game that no longer fits; a new game starts:', error);
        }
      }
      setStartedAt(Date.now());
      dispatch(load);
    })();
    return () => { cancelled = true; };
  }, [asked, deal, saved, seed, given, saveKey]);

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
    writeSavedGame({ v: 1, seed, requested: asked, session: rest, board: board?.roundNo === session.roundNo ? board : null, rowOrder, firstFind, startedAt }, saveKey);
  }, [session, board, rowOrder, firstFind, startedAt, seed, asked, replay, saveKey]);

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
        label: species ? speciesBadge(species) : '?', tag: i + 1,
        exit: animal ? travelOf(animal) : 'walk',
      };
    }).filter(pin => !round.released.includes(pin.id));
    const photos = round.suspects.flatMap((id): Array<[number, string]> => {
      const photo = speciesById.current.get(id)?.photo;
      return photo ? [[id, photoAt(photo.url, 120)]] : [];
    });
    const faces: Partial<Record<GemType, string>> = { [PEBBLE_GEM]: '' };
    const labels: Partial<Record<GemType, string>> = { [PEBBLE_GEM]: 'pebble', [WITNESS_GEM]: 'witness gem' };
    for (const order of round.orders) {
      faces[order.gem] = clueFace(order.tag);
      labels[order.gem] = order.short;
    }
    EventBus.emit('clue-board-setup', { seed: boardSeed, allowedGemTypes: [...BOARD_GEMS], rare: { type: WITNESS_GEM, chance: round.rules.witnessChance, atLeast: round.rules.startWitness }, pins, photos, faces, labels, board: resumeBoard ?? undefined, escapes: round.mysteryId,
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
  const pencil = useCallback((cells: readonly string[], value: 'yes' | 'no' | null) => dispatch({ type: 'pencil', cells, value }), []);
  const highlight = useCallback((id: number | null, tag: string) => dispatch({ type: 'highlight', id, tag }), []);
  const nextRound = useCallback(() => {
    const current = sessionRef.current;
    if (!current?.end || !content) return;
    const dealt = deal(content, current.roundNo + 1, current.history, current.round.orders.map(order => order.tag));
    setStartedAt(Date.now());
    if (current.trail.over) dispatch({ type: 'new-trail', ...dealt, trail: newTrail(ANIMAL_RULES) });
    else dispatch({ type: 'next', ...dealt });
  }, [content, deal]);

  return {
    session, loadError, seed, rules: ANIMAL_RULES, recordedRound,
    /** The board as it last settled (or was restored), read-only: the status line looks for witness gems on it. */
    board,
    pool: content?.pool ?? null,
    /** What the rounds are dealt from; null until the animals are there, and for a given board. */
    origin: originOf(content),
    markSuspect, name, nextRound, pencil, highlight, autoRuleOut, toggleAutoRuleOut, rowOrder, setRowOrder, firstFind, setFirstFind, startedAt,
  };
}
