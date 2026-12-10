import {
  BoardTile,
  GameStatus,
  LayoutDefinition,
  MoveRecord,
  TileFace,
} from './types';
import {
  findAvailableMoves,
  generateSolvableBoard,
  getFreeTileIds,
  isTileFree,
  shuffleRemainingTiles,
} from './board';
import { getLayoutById } from './layouts';
import { facesMatch } from './tileset';

export const HINT_PENALTY_SECONDS = 30;
export const SHUFFLE_PENALTY_SECONDS = 60;
export const COMBO_WINDOW_MS = 4500;

export type SelectOutcome =
  | { readonly kind: 'ignored' }
  | { readonly kind: 'blocked'; readonly tileId: number }
  | { readonly kind: 'selected'; readonly tileId: number }
  | { readonly kind: 'deselected'; readonly tileId: number }
  | { readonly kind: 'switched'; readonly tileId: number }
  | {
      readonly kind: 'matched';
      readonly tileAId: number;
      readonly tileBId: number;
      readonly combo: number;
      readonly status: GameStatus;
    };

export class MahjonggGame {
  private layout: LayoutDefinition;
  private tiles: BoardTile[] = [];
  private initialDealFaces: TileFace[] = [];
  private undoStack: MoveRecord[] = [];
  private redoStack: MoveRecord[] = [];
  private selectedTileId: number | null = null;
  private hintPair: [number, number] | null = null;
  private status: GameStatus = 'idle';
  private elapsedSeconds = 0;
  private penaltySeconds = 0;
  private hintsUsed = 0;
  private shufflesUsed = 0;
  private comboCount = 0;
  private lastMatchTimestampMs = 0;
  private readonly rng: () => number;

  public constructor(initialLayoutId = 'taipei', rng: () => number = Math.random) {
    this.rng = rng;
    this.layout = getLayoutById(initialLayoutId);
    this.startNewGame(initialLayoutId);
  }

  public startNewGame(layoutId?: string): void {
    if (layoutId) {
      this.layout = getLayoutById(layoutId);
    }
    this.tiles = generateSolvableBoard(this.layout, this.rng);
    this.initialDealFaces = this.tiles.map((t) => t.face);
    this.resetSessionState();
  }

  public restartCurrentDeal(): void {
    this.tiles = this.layout.slots.map(
      (slot, id): BoardTile => ({
        id,
        slot,
        face: this.initialDealFaces[id]!,
        removed: false,
      }),
    );
    this.resetSessionState();
  }

  private resetSessionState(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.selectedTileId = null;
    this.hintPair = null;
    this.elapsedSeconds = 0;
    this.penaltySeconds = 0;
    this.hintsUsed = 0;
    this.shufflesUsed = 0;
    this.comboCount = 0;
    this.lastMatchTimestampMs = 0;
    this.status = findAvailableMoves(this.tiles).length > 0 ? 'playing' : 'stuck';
  }

  public getLayout(): LayoutDefinition {
    return this.layout;
  }

  public getTiles(): readonly BoardTile[] {
    return this.tiles;
  }

  public getStatus(): GameStatus {
    return this.status;
  }

  public getSelectedTileId(): number | null {
    return this.selectedTileId;
  }

  public getHintPair(): [number, number] | null {
    return this.hintPair;
  }

  public getRemainingCount(): number {
    let count = 0;
    for (const tile of this.tiles) {
      if (!tile.removed) {
        count += 1;
      }
    }
    return count;
  }

  public getAvailableMoves(): Array<[number, number]> {
    return findAvailableMoves(this.tiles);
  }

  public getFreeTileIds(): Set<number> {
    return getFreeTileIds(this.tiles);
  }

  public getTotalSeconds(): number {
    return this.elapsedSeconds + this.penaltySeconds;
  }

  public getHintsUsed(): number {
    return this.hintsUsed;
  }

  public getShufflesUsed(): number {
    return this.shufflesUsed;
  }

  public getComboCount(): number {
    return this.comboCount;
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0 && (this.status === 'playing' || this.status === 'stuck');
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0 && (this.status === 'playing' || this.status === 'stuck');
  }

  public tickSecond(): boolean {
    if (this.status !== 'playing') {
      return false;
    }
    this.elapsedSeconds += 1;
    return true;
  }

  public togglePause(): GameStatus {
    if (this.status === 'playing') {
      this.status = 'paused';
      this.selectedTileId = null;
      this.hintPair = null;
    } else if (this.status === 'paused') {
      this.status = findAvailableMoves(this.tiles).length > 0 ? 'playing' : 'stuck';
    }
    return this.status;
  }

  public setPaused(paused: boolean): GameStatus {
    if (paused && this.status === 'playing') {
      this.status = 'paused';
      this.selectedTileId = null;
      this.hintPair = null;
    } else if (!paused && this.status === 'paused') {
      this.status = findAvailableMoves(this.tiles).length > 0 ? 'playing' : 'stuck';
    }
    return this.status;
  }

  public selectTile(tileId: number, nowMs: number = Date.now()): SelectOutcome {
    if (this.status !== 'playing' && this.status !== 'stuck') {
      return { kind: 'ignored' };
    }
    const target = this.tiles[tileId];
    if (!target || target.removed) {
      return { kind: 'ignored' };
    }

    if (!isTileFree(tileId, this.tiles)) {
      return { kind: 'blocked', tileId };
    }

    // Keep partner hint glowing while clicking the first hinted tile
    if (this.hintPair && this.hintPair[0] !== tileId && this.hintPair[1] !== tileId) {
      this.hintPair = null;
    }

    if (this.selectedTileId === null) {
      this.selectedTileId = tileId;
      return { kind: 'selected', tileId };
    }

    if (this.selectedTileId === tileId) {
      this.selectedTileId = null;
      return { kind: 'deselected', tileId };
    }

    const firstTile = this.tiles[this.selectedTileId]!;
    if (facesMatch(firstTile.face, target.face)) {
      const tileAId = firstTile.id;
      const tileBId = target.id;
      firstTile.removed = true;
      target.removed = true;
      this.selectedTileId = null;
      this.hintPair = null;
      this.undoStack.push({ tileAId, tileBId, timestampMs: nowMs });
      this.redoStack = [];

      if (this.lastMatchTimestampMs > 0 && nowMs - this.lastMatchTimestampMs <= COMBO_WINDOW_MS) {
        this.comboCount += 1;
      } else {
        this.comboCount = 1;
      }
      this.lastMatchTimestampMs = nowMs;

      this.recomputePlayability();
      return {
        kind: 'matched',
        tileAId,
        tileBId,
        combo: this.comboCount,
        status: this.status,
      };
    }

    // Non-matching free tile: smoothly switch selection to the newly clicked tile (GNOME behavior)
    this.selectedTileId = tileId;
    return { kind: 'switched', tileId };
  }

  public undo(): MoveRecord | null {
    if (!this.canUndo()) {
      return null;
    }
    const last = this.undoStack.pop()!;
    this.tiles[last.tileAId]!.removed = false;
    this.tiles[last.tileBId]!.removed = false;
    this.redoStack.push(last);
    this.selectedTileId = null;
    this.hintPair = null;
    this.comboCount = 0;
    this.recomputePlayability();
    return last;
  }

  public redo(): MoveRecord | null {
    if (!this.canRedo()) {
      return null;
    }
    const next = this.redoStack.pop()!;
    this.tiles[next.tileAId]!.removed = true;
    this.tiles[next.tileBId]!.removed = true;
    this.undoStack.push(next);
    this.selectedTileId = null;
    this.hintPair = null;
    this.recomputePlayability();
    return next;
  }

  public requestHint(): [number, number] | null {
    if (this.status !== 'playing') {
      return null;
    }
    const moves = findAvailableMoves(this.tiles);
    if (moves.length === 0) {
      this.status = 'stuck';
      return null;
    }

    // Cycle through available hints if repeatedly clicked, or pick highest-layer pair
    const sorted = [...moves].sort((m1, m2) => {
      const z1 = this.tiles[m1[0]]!.slot.z + this.tiles[m1[1]]!.slot.z;
      const z2 = this.tiles[m2[0]]!.slot.z + this.tiles[m2[1]]!.slot.z;
      return z2 - z1;
    });

    let chosen = sorted[0]!;
    if (this.hintPair) {
      const currentIdx = sorted.findIndex(
        ([a, b]) => a === this.hintPair![0] && b === this.hintPair![1],
      );
      if (currentIdx >= 0) {
        chosen = sorted[(currentIdx + 1) % sorted.length]!;
      }
    }

    this.hintPair = chosen;
    this.selectedTileId = null;
    this.hintsUsed += 1;
    this.penaltySeconds += HINT_PENALTY_SECONDS;
    return chosen;
  }

  public shuffleBoard(): boolean {
    if (this.status !== 'playing' && this.status !== 'stuck') {
      return false;
    }
    if (this.getRemainingCount() === 0) {
      return false;
    }
    this.tiles = shuffleRemainingTiles(this.tiles, this.rng);
    // Shuffling invalidates previous undo/redo face positions
    this.undoStack = [];
    this.redoStack = [];
    this.selectedTileId = null;
    this.hintPair = null;
    this.comboCount = 0;
    this.shufflesUsed += 1;
    this.penaltySeconds += SHUFFLE_PENALTY_SECONDS;
    this.recomputePlayability();
    return true;
  }

  private recomputePlayability(): void {
    if (this.getRemainingCount() === 0) {
      this.status = 'won';
      return;
    }
    const moves = findAvailableMoves(this.tiles);
    this.status = moves.length > 0 ? 'playing' : 'stuck';
  }
}
