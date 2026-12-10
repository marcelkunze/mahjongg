export type Language = 'de' | 'en';

export type ThemeId = 'jade' | 'obsidian' | 'sakura' | 'imperial';

export type Suit =
  | 'dots'
  | 'bamboo'
  | 'characters'
  | 'winds'
  | 'dragons'
  | 'flowers'
  | 'seasons';

export interface TileFace {
  /** Unique deck index 0..143 */
  readonly deckIndex: number;
  /** Visual face key, e.g. 'dots-1', 'wind-east', 'flower-plum' */
  readonly faceId: string;
  /** Tiles with identical matchGroup can be paired (flowers share 'flowers', seasons share 'seasons') */
  readonly matchGroup: string;
  readonly suit: Suit;
  readonly rank: number;
  readonly cornerLabel: string;
  readonly nameEn: string;
  readonly nameDe: string;
}

/**
 * 3D half-tile grid coordinate.
 * Each tile occupies [x, x + 2) horizontally and [y, y + 2) vertically on layer z.
 */
export interface GridSlot {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface BoardTile {
  readonly id: number;
  readonly slot: GridSlot;
  face: TileFace;
  removed: boolean;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LayoutDefinition {
  readonly id: string;
  readonly nameEn: string;
  readonly nameDe: string;
  readonly descriptionEn: string;
  readonly descriptionDe: string;
  readonly difficulty: Difficulty;
  readonly slots: readonly GridSlot[];
}

export interface MoveRecord {
  readonly tileAId: number;
  readonly tileBId: number;
  readonly timestampMs: number;
}

export interface ScoreEntry {
  readonly id: string;
  readonly layoutId: string;
  readonly timeSeconds: number;
  readonly hintsUsed: number;
  readonly shufflesUsed: number;
  readonly completedAtIso: string;
}

export interface UserSettings {
  readonly language: Language;
  readonly theme: ThemeId;
  readonly layoutId: string;
  readonly soundEnabled: boolean;
  readonly highlightFreeTiles: boolean;
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'stuck' | 'won';
