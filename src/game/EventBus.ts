// EventBus — the single bridge between React (the Clue Match page) and Phaser
// (the board). Neither side imports the other; they only emit and listen to
// the events typed in `EventPayloads`:
//
//   board -> page  'current-scene-ready'  the board scene started (send setup)
//   page  -> board 'clue-board-setup'     a round's board: seed, gem colors, pinned animals (plan 044)
//   page  -> board 'clue-board-lock'      stop or resume accepting moves
//   board -> page  'gems-matched'         groups cleared in one explode phase
//   page  -> board 'clue-board-key'       a key pressed on the focused board
//   board -> page  'clue-board-announce'  what a keyboard action did, for screen readers
//   page  -> board 'clue-board-marks'     the pinned animals the player ruled out (plan 044)
//   board -> page  'clue-board-settled'   a move and its cascades finished
//   page  -> board 'clue-board-select'    the animal picked in the evidence grid (its tile pulses)
//   board -> page  'clue-board-tile'      the player tapped an animal's tile
//   board -> page  'clue-board-tile-hold' the player long-pressed an animal's tile (its field guide)
//   page  -> board 'clue-board-unscouted' each animal's question gems whose answer is still hidden (plan 045); each order's gems still needed (053-1)
//   board -> page  'clue-board-nudge'     the player tried to move an animal's card (it's pinned; plan 046)
//   page  -> board 'clue-board-answer'    the mystery's answer to a question just landed in the grid (plan 046)
//   board -> page  'clue-board-walked'    a ruled-out animal walked off the edge (plan 047)
//   page  -> board 'clue-board-highlight' gems to glow: a held column's color board-wide, a held cell's next to its animal
//   board -> page  'clue-board-hint'      the idle hint outlined a swap, and what it does (the status line captions it); null when it hides
import Phaser from 'phaser';
import type { Heading } from '@/clueGame/animalBoard';
import type { Cell, Grid, RareGem, Toys } from './BoardModel';
import type { GemType } from './constants';

/** How a released animal's card leaves the board (plan 046), from how the animal moves. */
export type PinExit = 'fly' | 'swim' | 'dig' | 'walk';

/**
 * An animal pinned on the board (plan 044): its cell, id, name, its number in the evidence grid, and how its card leaves
 * when released (default walk). `label` stands in until its photo is there, or for good without one.
 */
export interface BoardPin { cell: [x: number, y: number]; id: number; label: string; name: string; tag?: number; exit?: PinExit }

export interface EventPayloads {
    'current-scene-ready': Phaser.Scene;
    /**
     * Every group cleared in one explode phase (the player's move or a cascade); `blast`: gems a toy cleared outside any
     * match. `released`: the marked animals the phase's clear released.
     * `from`: where each color cleared, in page (client) pixels, for the gem that flies to the evidence grid (plan 044).
     */
    'gems-matched': {
        groups: Array<{ gemType: GemType; size: number; blast?: boolean }>; cascade: boolean; released?: number[];
        /** Plan 045: each touched animal with the gem colors cleared next to it (scouting). */
        nearColors?: Array<[number, GemType[]]>;
        from?: Array<{ gemType: GemType; x: number; y: number }>;
    };
    /**
     * `rare`: a gem that never matches by itself and is collected by a match next to it (the witness gem). `pins`: animals
     * pinned on the board. `photos`: every animal's of the round, also those that have left: the board asks for them all,
     * or its requests would tell who is left. `faces`: a picture (emoji) drawn on each gem color this round (plan 044
     * graybox); `labels`: what a screen reader calls each gem color this round; `board`: a saved board to resume instead
     * of the seeded one.
     * `escapes`: the mystery's id, only so its card bolts off if it's released (plan 046); the board decides no rules.
     * `wander` (plan 047): marked animals step after each move; `toy`: a release by the move's own run leaves a line toy.
     */
    'clue-board-setup': { seed: number; allowedGemTypes: GemType[]; rare?: RareGem; pins?: BoardPin[]; photos?: Array<[id: number, url: string]>; faces?: Partial<Record<GemType, string>>; labels?: Partial<Record<GemType, string>>; board?: { grid: Grid; toys: Toys }; escapes?: number; wander?: { toy: boolean }; toyScout?: boolean;
        /** Rules 053-1: the gems a double adds to each clue order it hits (the board calls it out). */
        double?: number };
    'clue-board-lock': { locked: boolean };
    /** Arrows move the cursor; with Shift they swap its gem that way; Escape drops a tapped gem. */
    'clue-board-key': { key: BoardKey; shift: boolean };
    'clue-board-announce': string;
    /** `headings` (plan 047): the way each marked animal walks. */
    'clue-board-marks': { marked: number[]; headings?: Partial<Record<number, Heading>> };
    /** The board as it settled, with where the animals stand (saved so the game can resume). */
    'clue-board-settled': { grid: Grid; toys: Toys; pins: Array<[Cell, number]> };
    'clue-board-select': { id: number | null };
    'clue-board-tile': { id: number };
    'clue-board-tile-hold': { id: number };
    /** Plan 045: per animal, the gem colors of the questions whose answer it still hides (the scouting preview). */
    /** `room`: gems each clue order still needs, so a double's "+N" shows only what it adds (rules 053-1). */
    'clue-board-unscouted': { unscouted: Array<[id: number, gems: GemType[]]>; room?: Partial<Record<GemType, number>> };
    /** Plan 046: a swipe on an animal's card, or a gem swapped into one. The card wiggles on its pin. */
    'clue-board-nudge': { id: number };
    /** Plan 046: the mystery's answer to a question just stamped in the grid; on Yes the board acts it out (answerEffects.ts). */
    'clue-board-answer': { tag: string; yes: boolean };
    /** Plan 047: a marked animal stepped off the board's edge (released, or the mystery escapes). */
    'clue-board-walked': { id: number };
    /** `all`: colors that glow everywhere; `near`: per animal, colors that glow only next to its card. */
    'clue-board-highlight': { all: GemType[]; near: Array<[id: number, gems: GemType[]]> };
    /** The idle hint's swap: `release` clears next to an animal the player ruled out, `scout` shows a hidden answer, else `swap`; null: its outline went away. */
    'clue-board-hint': { why: 'release' | 'scout' | 'swap' | null };
}

export type BoardKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Escape';

class TypedEventBus extends Phaser.Events.EventEmitter {
    emit<K extends keyof EventPayloads>(event: K, ...args: [EventPayloads[K]]): boolean {
        return super.emit(event, ...args);
    }

    on<K extends keyof EventPayloads>(event: K, fn: (arg: EventPayloads[K]) => void, context?: unknown): this {
        return super.on(event, fn, context);
    }

    off<K extends keyof EventPayloads>(event: K, fn?: (arg: EventPayloads[K]) => void, context?: unknown): this {
        return super.off(event, fn, context);
    }
}

export const EventBus = new TypedEventBus();
