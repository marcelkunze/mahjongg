import { describe, expect, it } from 'vitest';
import { findAvailableMoves, generateSolvableBoard, isSlotFree } from '../src/board';
import { HINT_PENALTY_SECONDS, MahjonggGame, SHUFFLE_PENALTY_SECONDS } from '../src/game';
import { formatTime } from '../src/i18n';
import { LAYOUTS, validateLayoutGeometry } from '../src/layouts';
import { ScoreEntrySchema, UserSettingsSchema } from '../src/storage';
import { renderTileSvg } from '../src/tileArtwork';
import { createFullDeck, createPairedDeck, facesMatch, TOTAL_TILES } from '../src/tileset';
import { GridSlot } from '../src/types';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return (): number => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('144-Tile Deck & Matching Rules', () => {
  it('builds a traditional 144-tile deck with 72 valid pairs', () => {
    const deck = createFullDeck();
    expect(deck).toHaveLength(TOTAL_TILES);

    const pairs = createPairedDeck(createSeededRng(42));
    expect(pairs).toHaveLength(72);
    for (const [a, b] of pairs) {
      expect(facesMatch(a, b)).toBe(true);
    }
  });

  it('matches any two distinct flowers and any two distinct seasons, and renders SVGs for every face', () => {
    const deck = createFullDeck();
    const flowers = deck.filter((f) => f.suit === 'flowers');
    const seasons = deck.filter((f) => f.suit === 'seasons');
    expect(flowers).toHaveLength(4);
    expect(seasons).toHaveLength(4);
    expect(facesMatch(flowers[0]!, flowers[3]!)).toBe(true);
    expect(facesMatch(seasons[1]!, seasons[2]!)).toBe(true);
    expect(facesMatch(flowers[0]!, seasons[0]!)).toBe(false);
    expect(facesMatch(flowers[0]!, flowers[0]!)).toBe(false);

    for (const face of deck) {
      const svg = renderTileSvg(face);
      expect(svg).toContain('<svg');
    }
  });
});

describe('10 Classic GNOME Mahjongg Layouts', () => {
  it('has 10 layouts each containing exactly 144 non-overlapping tiles', () => {
    expect(LAYOUTS).toHaveLength(10);
    for (const layout of LAYOUTS) {
      const check = validateLayoutGeometry(layout);
      expect(check, `Layout ${layout.id} invalid: ${check.reason ?? ''}`).toEqual({ valid: true });
    }
  });
});

describe('3D Half-Tile Blocking Geometry & Solvable Generator', () => {
  it('blocks tiles covered from above (including half-tile offsets) or sandwiched left and right', () => {
    const slots: GridSlot[] = [
      { x: 0, y: 0, z: 0 }, // 0: left edge (free unless covered)
      { x: 2, y: 0, z: 0 }, // 1: sandwiched between x=0 and x=4
      { x: 4, y: 0, z: 0 }, // 2: right edge, but covered by half-offset z=1 tile at (3,0,1)
      { x: 3, y: 0, z: 1 }, // 3: top tile covering half of slot 1 and half of slot 2
    ];
    const active = [true, true, true, true];

    expect(isSlotFree(0, slots, active)).toBe(true);
    expect(isSlotFree(1, slots, active)).toBe(false);
    expect(isSlotFree(2, slots, active)).toBe(false);
    expect(isSlotFree(3, slots, active)).toBe(true);

    // Once top tile (3) is removed, slot 2 becomes free on its right edge, while slot 1 stays sandwiched
    active[3] = false;
    expect(isSlotFree(2, slots, active)).toBe(true);
    expect(isSlotFree(1, slots, active)).toBe(false);
  });

  it('generates guaranteed-solvable deals across all 10 layouts', () => {
    const rng = createSeededRng(2026);
    for (const layout of LAYOUTS) {
      const tiles = generateSolvableBoard(layout, rng);
      expect(tiles).toHaveLength(144);
      expect(findAvailableMoves(tiles).length).toBeGreaterThan(0);
    }
  });
});

describe('MahjonggGame Engine & Zod Schemas', () => {
  it('supports matching, undo/redo, hints with +30s penalty, shuffle with +60s penalty, and pause', () => {
    const game = new MahjonggGame('taipei', createSeededRng(99));
    expect(game.getStatus()).toBe('playing');
    expect(game.getRemainingCount()).toBe(144);

    const hint = game.requestHint();
    expect(hint).not.toBeNull();
    expect(game.getTotalSeconds()).toBe(HINT_PENALTY_SECONDS);
    expect(game.getHintsUsed()).toBe(1);

    const [aId, bId] = hint!;
    expect(game.selectTile(aId, 1000).kind).toBe('selected');
    const matchRes = game.selectTile(bId, 2000);
    expect(matchRes.kind).toBe('matched');
    expect(game.getRemainingCount()).toBe(142);

    // Undo and Redo
    expect(game.canUndo()).toBe(true);
    game.undo();
    expect(game.getRemainingCount()).toBe(144);
    expect(game.canRedo()).toBe(true);
    game.redo();
    expect(game.getRemainingCount()).toBe(142);

    // Pause blocks tile selection and timer ticks
    game.togglePause();
    expect(game.getStatus()).toBe('paused');
    expect(game.tickSecond()).toBe(false);
    expect(game.selectTile(0).kind).toBe('ignored');
    game.togglePause();
    expect(game.getStatus()).toBe('playing');

    // Shuffle adds penalty and preserves remaining count
    expect(game.shuffleBoard()).toBe(true);
    expect(game.getRemainingCount()).toBe(142);
    expect(game.getTotalSeconds()).toBe(HINT_PENALTY_SECONDS + SHUFFLE_PENALTY_SECONDS);
  });

  it('validates persisted settings and score entries with Zod and formats timer strings', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(125)).toBe('02:05');

    expect(
      UserSettingsSchema.safeParse({
        language: 'de',
        theme: 'jade',
        layoutId: 'taipei',
        soundEnabled: true,
        highlightFreeTiles: false,
      }).success,
    ).toBe(true);

    expect(
      UserSettingsSchema.safeParse({
        language: 'fr',
        theme: 'unknown',
      }).success,
    ).toBe(false);

    expect(
      ScoreEntrySchema.safeParse({
        id: 'score-1',
        layoutId: 'red-dragon',
        timeSeconds: 214,
        hintsUsed: 1,
        shufflesUsed: 0,
        completedAtIso: '2026-12-10T15:00:00.000Z',
      }).success,
    ).toBe(true);
  });
});
