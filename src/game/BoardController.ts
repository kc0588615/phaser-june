// BoardController: pointer and keyboard input, and the move loop. A move swaps a
// gem with a neighbor: swipe from a gem toward its neighbor, or tap a gem, then
// a neighbor. A swap that makes a match is made, then each explode phase (the
// move's, then every cascade) is reported and animated; any other swap slides
// back and costs nothing. On the keyboard, arrows move a cursor and Shift+arrows
// swap its gem that way; Escape drops a tapped gem. After HINT_MS with no input
// the board outlines a swap (the idle hint). The player never moves an animal's card
// (plan 046): swiping one, or swapping a gem into one, wiggles it on its pin (a nudge).
// Plan 047: after the move settles, the marked cards the scene names step one cell
// each (each step settling before the next), then reward toys go down. Rules live in
// BoardModel, visuals in BoardView; the scene says what a match means.
import Phaser from 'phaser';
import { isNeighbor, toyMakers, type BoardModel, type Cell, type ExplodePhase, type Move, type Special } from './BoardModel';
import type { BoardKey } from './EventBus';
import type { BoardView, TilePreview } from './BoardView';
import { sfx } from './sfx';
import type { BoardLayout } from './squareLayout';
import { GRID_COLS, GRID_ROWS, HOLD_MS, SWIPE_THRESHOLD } from './constants';

export interface BoardHooks {
    /**
     * Each explode phase, before it animates: the move's (cascade false), then each cascade. Returns the pinned animals
     * to release (plan 044): they hop off once the phase has fallen, and gems drop into their cells.
     */
    onPhase(phase: ExplodePhase, cascade: boolean): number[] | void;
    /** The swap the idle hint shows; null for none. */
    hint?(): Move | null;
    /** The idle hint's outline went away. */
    hintHidden?(): void;
    /** A gem was picked: the animals a swap from it would release, and the answers it would scout (the preview). */
    preview?(cell: Cell): TilePreview;
    /** An animal's tile was tapped (plan 044). */
    tileTap?(cell: Cell): void;
    /** An animal's tile was long-pressed (plan 045: its field guide). */
    tileHold?(cell: Cell): void;
    /** The player tried to move an animal's card (plan 046). */
    nudge?(cell: Cell): void;
    /** Plan 047: the marked cards to step after the move, in order, each with its step. */
    walkers?(): Array<[id: number, step: readonly [dx: number, dy: number]]>;
    /** Plan 047: a card's step was taken, blocked by another card, or took it off the edge (it's unpinned). */
    stepped?(id: number, kind: 'moved' | 'blocked' | 'left'): void;
    /** Plan 047: once the steps are done, the reward toys to put down. */
    rewards?(): Array<[Cell, Special]>;
    /** Plan 047: the move's steps are done and these rewards went down (a card or witness gem on the cell blocks one). */
    rewarded?(placed: Array<[Cell, Special]>): void;
    /** The move and every cascade have settled. */
    onMoveResolved(): void;
    /** What a keyboard action did, in words (for screen readers). */
    announce(text: string, cell?: Cell): void;
}

const ARROWS: Partial<Record<BoardKey, [dx: number, dy: number]>> = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const WAYS: Record<string, string> = { '-1,0': 'left', '1,0': 'right', '0,-1': 'up', '0,1': 'down' };

/** How long the board waits with no input before the idle hint, in ms (owner, 2026-10-13: longer than the genre's ~5 s, since players stop to read the grid). */
export const HINT_MS = 8000;

/** A pointer pressed on a gem, not yet a swipe or a tap. */
interface Press {
    cell: Cell;
    pointerX: number;
    pointerY: number;
}

export class BoardController {
    /** The board has sprites. */
    ready = false;
    /** The page stopped accepting moves (between rounds). */
    locked = false;
    private resolving = false;
    private press: Press | null = null;
    /**
     * A pointer pressed on an animal tile: a tap when let go, a long press (`held`) once HOLD_MS passes, a nudge once it
     * moves like a swipe. `swapFrom`: a tapped gem next to it, so letting go is a swap into the card (a nudge), not a tap.
     */
    private tilePress: { cell: Cell; timer: Phaser.Time.TimerEvent; held: boolean; nudged: boolean; pointerX: number; pointerY: number; swapFrom: Cell | null } | null = null;
    /** Keyboard cursor, and the gem a tap picked (outlined the same way). */
    private cursor: Cell = [Math.floor(GRID_COLS / 2), Math.floor(GRID_ROWS / 2)];
    /** The cursor's gem was tapped and waits for a neighbor tap. */
    private picked = false;
    /** Bumped for each new board, so a move still animating on the old one stops instead of playing on the new one. */
    private board = 0;
    private hintTimer: Phaser.Time.TimerEvent | null = null;

    /** Listens to the scene's pointer; Phaser drops the listeners when the scene shuts down. */
    constructor(
        private readonly scene: Phaser.Scene,
        private readonly model: BoardModel,
        private readonly view: BoardView,
        private layout: BoardLayout,
        private readonly hooks: BoardHooks,
    ) {
        scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
        scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove, this);
        scene.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
        scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUp, this);
    }

    get canMove(): boolean { return this.ready && !this.locked && !this.resolving; }
    get isResolving(): boolean { return this.resolving; }
    get isDragging(): boolean { return this.press !== null; }

    setLayout(layout: BoardLayout): void { this.layout = layout; }

    /** The player did something (or the board changed): hide the idle hint and start its wait again. */
    activity(): void {
        this.hintTimer?.remove();
        if (this.view.hintShown()) this.hooks.hintHidden?.();
        this.view.showHint(null);
        this.hintTimer = this.scene.time.delayedCall(HINT_MS, () => {
            if (!this.canMove || this.picked || this.press || this.tilePress) this.activity();
            else this.view.showHint(this.hooks.hint?.() ?? null);
        });
    }

    /** A new board: forget any press or tapped gem, and stop a move still animating on the old board. */
    resetInput(): void {
        this.activity();
        this.board++;
        this.press = null;
        this.tilePress?.timer.remove();
        this.tilePress = null;
        this.drop();
    }

    private onPointerDown(pointer: Phaser.Input.Pointer): void {
        const { gemSize, offset } = this.layout;
        const cell: Cell = [Math.floor((pointer.x - offset.x) / gemSize), Math.floor((pointer.y - offset.y) / gemSize)];
        this.activity();
        if (!this.model.onBoard(cell)) return;
        if (this.model.isPinned(cell)) { // an animal tile is never swapped; tapping it picks the animal, even mid-move
            if (!this.ready) return;
            this.tilePress?.timer.remove();
            const tilePress = {
                cell, held: false, nudged: false, pointerX: pointer.x, pointerY: pointer.y,
                swapFrom: this.picked && isNeighbor(this.cursor, cell) ? this.cursor : null, // a tapped gem, then the card next to it
                timer: this.scene.time.delayedCall(HOLD_MS, () => { tilePress.held = true; this.hooks.tileHold?.(cell); }),
            };
            this.tilePress = tilePress;
            return;
        }
        if (!this.canMove) return;
        if (!this.picked) this.view.hideCursor(); // the keyboard cursor, from earlier keyboard play
        this.press = { cell, pointerX: pointer.x, pointerY: pointer.y };
    }

    /** Past the threshold, a press becomes a swipe: swap toward the neighbor that way. On a card, a nudge. */
    private onPointerMove(pointer: Phaser.Input.Pointer): void {
        const tilePress = this.tilePress;
        if (tilePress && !tilePress.held && !tilePress.nudged && pointer.isDown
            && Math.max(Math.abs(pointer.x - tilePress.pointerX), Math.abs(pointer.y - tilePress.pointerY)) >= this.layout.gemSize * SWIPE_THRESHOLD) {
            tilePress.nudged = true; // a swipe, never a tap, even mid-move when it does nothing
            tilePress.timer.remove();
            if (this.canMove) this.nudge(tilePress.cell);
            return;
        }
        const press = this.press;
        if (!press) return;
        if (!pointer.isDown) {
            this.onPointerUp(); // released outside our events
            return;
        }
        const dx = pointer.x - press.pointerX;
        const dy = pointer.y - press.pointerY;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < this.layout.gemSize * SWIPE_THRESHOLD) return;
        this.press = null;
        this.drop();
        const [x, y] = press.cell;
        const to: Cell = Math.abs(dx) > Math.abs(dy) ? [x + Math.sign(dx), y] : [x, y + Math.sign(dy)];
        void this.trySwap({ from: press.cell, to });
    }

    /** A press that never became a swipe is a tap. On an animal tile, a tap unless it became a long press or a nudge (or follows a tapped gem next to it). */
    private onPointerUp(): void {
        const tilePress = this.tilePress;
        if (tilePress) {
            this.tilePress = null;
            tilePress.timer.remove();
            if (tilePress.held || tilePress.nudged) return;
            const from = tilePress.swapFrom;
            if (from && this.picked && this.canMove && from[0] === this.cursor[0] && from[1] === this.cursor[1]) {
                this.drop();
                this.nudge(tilePress.cell, from);
            } else {
                this.hooks.tileTap?.(tilePress.cell);
            }
            return;
        }
        const press = this.press;
        this.press = null;
        if (press && this.canMove) void this.tap(press.cell);
    }

    /** Tap a gem to pick it, then a neighbor to swap them. Tapping it again, or a gem further away, picks again. */
    private async tap(cell: Cell): Promise<void> {
        if (this.picked && isNeighbor(this.cursor, cell)) {
            const from = this.cursor;
            this.drop();
            await this.trySwap({ from, to: cell });
        } else if (this.picked && cell[0] === this.cursor[0] && cell[1] === this.cursor[1]) {
            this.drop();
        } else {
            this.cursor = cell;
            this.picked = true;
            this.view.showCursor(...cell);
            this.view.showReach(this.model.getToys()[cell[0]]?.[cell[1]] === 'bomb' ? cell : null);
            this.view.showPreview(this.hooks.preview?.(cell) ?? { release: [], scout: [] });
        }
    }

    /** Marks or hidden answers changed: redo the preview of the picked gem. */
    refreshPreview(): void {
        if (this.picked) this.view.showPreview(this.hooks.preview?.(this.cursor) ?? { release: [], scout: [] });
    }

    private drop(): void {
        if (!this.picked) return;
        this.picked = false;
        this.view.hideCursor();
        this.view.showReach(null);
        this.view.clearPreview();
    }

    /** A key pressed on the focused board. */
    async key(key: BoardKey, shift: boolean): Promise<void> {
        if (!this.ready || this.press) return;
        this.activity();
        const arrow = ARROWS[key];
        if (arrow && shift) {
            this.drop();
            this.view.showCursor(...this.cursor);
            const [x, y] = this.cursor;
            const to: Cell = [x + arrow[0], y + arrow[1]];
            if (!this.model.onBoard(to)) {
                this.hooks.announce('Edge of the board');
                return;
            }
            const swapped = await this.trySwap({ from: this.cursor, to });
            if (swapped) this.hooks.announce(`Swapped ${WAYS[arrow.join()]}`);
        } else if (arrow) {
            this.drop();
            const [x, y] = this.cursor;
            this.cursor = [clamp(x + arrow[0], GRID_COLS), clamp(y + arrow[1], GRID_ROWS)];
            this.view.showCursor(...this.cursor);
            this.hooks.announce(`Row ${this.cursor[1] + 1}, column ${this.cursor[0] + 1}`, this.cursor);
        } else if (key === 'Escape' && this.picked) {
            this.drop();
            this.hooks.announce('Gem dropped');
        }
    }

    /** Make a swap that matches (or sets a toy off), or show one that doesn't sliding back. True when the move was made. */
    private async trySwap(move: Move): Promise<boolean> {
        if (!this.canMove || !this.model.onBoard(move.to)) return false;
        if (this.model.isPinned(move.to)) {
            this.nudge(move.to, this.model.isPinned(move.from) ? undefined : move.from);
            this.hooks.announce('Pinned in place', move.to);
            return false;
        }
        if (this.model.isPinned(move.from)) {
            this.nudge(move.from);
            this.hooks.announce('Pinned in place', move.from);
            return false;
        }
        if (!this.model.canSwap(move)) {
            sfx.swapBack();
            this.resolving = true;
            try {
                await this.view.animateSwapBack(move);
            } finally {
                this.resolving = false;
            }
            this.view.refreshGlow(); // a highlight set mid-swap lit the swapped gems
            this.hooks.announce('No match that way');
            return false;
        }
        await this.resolve(move);
        return true;
    }

    /** A try at moving an animal's card: it wiggles on its pin, and a gem swapped into it (`from`) bumps back. */
    private nudge(card: Cell, from?: Cell): void {
        if (from) this.view.bumpGem(from, card);
        this.view.wiggleTile(card);
        sfx.pinned();
        this.hooks.nudge?.(card);
    }

    /**
     * Swap, then animate each explode phase; then (plan 047) each marked card steps and its cascades settle, and reward
     * toys go down. A new board mid-move (the next round) ends it at the next pause; a lock (the round ended) skips the
     * steps left.
     */
    private async resolve(move: Move): Promise<void> {
        this.resolving = true;
        const board = this.board;
        const replaced = () => board !== this.board;
        try {
            await this.view.animateSwap(move);
            if (replaced()) return;
            if (!await this.settle(this.model.nextPhase(move), false, replaced)) return;
            for (const [id, step] of this.hooks.walkers?.() ?? []) {
                if (this.locked) break;
                const from = this.model.pinnedCells().find(([, other]) => other === id)?.[0];
                if (!from) continue; // released earlier this move
                const result = this.model.stepPin(id, step);
                this.hooks.stepped?.(id, result.kind);
                if (result.kind === 'blocked') continue;
                if (result.kind === 'left') {
                    await this.view.releaseTiles([id]);
                    if (replaced()) return;
                    await this.view.animateFalls(result.refills);
                } else {
                    await this.view.stepTile(id, [from[0] + step[0], from[1] + step[1]]);
                }
                if (replaced()) return;
                if (!await this.settle(this.model.nextPhase(), true, replaced)) return;
            }
            const rewards = (this.hooks.rewards?.() ?? []).filter(([cell, special]) => this.model.placeToy(cell, special));
            const grid = this.model.getGrid();
            this.view.showToys(rewards.map(([cell, special]) => ({ cell, special, gemType: grid[cell[0]][cell[1]] })));
            this.hooks.rewarded?.(rewards);
        } catch (error) {
            console.error('[BoardController] Move failed; redrawing the board:', error);
            this.view.createBoard(this.model.getGrid(), this.model.getToys());
        } finally {
            this.resolving = false;
            this.activity();
            this.hooks.onMoveResolved();
        }
    }

    /** Animate a phase and its cascades (`cascade`: the first is one too). False when a new board replaced this one. */
    private async settle(first: ExplodePhase, cascade: boolean, replaced: () => boolean): Promise<boolean> {
        for (let phase = first; phase.cleared.length > 0; cascade = true) {
            const released = this.hooks.onPhase(phase, cascade) ?? [];
            if (phase.fired.length > 0) await this.view.animateFires(phase.fired);
            if (replaced()) return false;
            await this.view.animateExplosions(phase.cleared, toyMakers(phase));
            if (replaced()) return false;
            this.view.showToys(phase.made);
            await this.view.animateFalls(phase.refills);
            if (replaced()) return false;
            if (released.length > 0) {
                const refills = this.model.unpin(released);
                await this.view.releaseTiles(released);
                if (replaced()) return false;
                await this.view.animateFalls(refills);
                if (replaced()) return false;
            }
            phase = this.model.nextPhase();
        }
        return true;
    }
}

const clamp = (value: number, length: number) => Math.min(length - 1, Math.max(0, value));
