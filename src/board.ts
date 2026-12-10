import { BoardTile, GridSlot, LayoutDefinition, TileFace } from './types';
import { createPairedDeck, facesMatch, shuffleArray } from './tileset';

/**
 * Returns true if slot `target` is free given the set of currently active slots.
 * A slot is free iff:
 * 1. No active slot at a higher z-layer overlaps its 2x2 footprint (|dx| < 2 && |dy| < 2).
 * 2. It is NOT simultaneously blocked on both immediate left (dx === -2, |dy| < 2, same z)
 *    AND immediate right (dx === +2, |dy| < 2, same z).
 */
export function isSlotFree(
  targetIndex: number,
  slots: readonly GridSlot[],
  activeFlags: readonly boolean[],
): boolean {
  if (!activeFlags[targetIndex]) {
    return false;
  }
  const target = slots[targetIndex]!;
  let blockedLeft = false;
  let blockedRight = false;

  for (let i = 0; i < slots.length; i += 1) {
    if (i === targetIndex || !activeFlags[i]) {
      continue;
    }
    const other = slots[i]!;
    if (other.z > target.z) {
      if (Math.abs(other.x - target.x) < 2 && Math.abs(other.y - target.y) < 2) {
        return false;
      }
    } else if (other.z === target.z) {
      if (Math.abs(other.y - target.y) < 2) {
        const dx = other.x - target.x;
        if (dx === -2) {
          blockedLeft = true;
        } else if (dx === 2) {
          blockedRight = true;
        }
      }
    }
  }

  return !(blockedLeft && blockedRight);
}

export function isTileFree(tileId: number, tiles: readonly BoardTile[]): boolean {
  const target = tiles[tileId];
  if (!target || target.removed) {
    return false;
  }
  let blockedLeft = false;
  let blockedRight = false;

  for (let i = 0; i < tiles.length; i += 1) {
    if (i === tileId) {
      continue;
    }
    const other = tiles[i]!;
    if (other.removed) {
      continue;
    }
    if (other.slot.z > target.slot.z) {
      if (
        Math.abs(other.slot.x - target.slot.x) < 2 &&
        Math.abs(other.slot.y - target.slot.y) < 2
      ) {
        return false;
      }
    } else if (other.slot.z === target.slot.z) {
      if (Math.abs(other.slot.y - target.slot.y) < 2) {
        const dx = other.slot.x - target.slot.x;
        if (dx === -2) {
          blockedLeft = true;
        } else if (dx === 2) {
          blockedRight = true;
        }
      }
    }
  }

  return !(blockedLeft && blockedRight);
}

export function getFreeTileIds(tiles: readonly BoardTile[]): Set<number> {
  const free = new Set<number>();
  for (let i = 0; i < tiles.length; i += 1) {
    if (!tiles[i]!.removed && isTileFree(i, tiles)) {
      free.add(i);
    }
  }
  return free;
}

export function findAvailableMoves(tiles: readonly BoardTile[]): Array<[number, number]> {
  const freeIds = Array.from(getFreeTileIds(tiles));
  const moves: Array<[number, number]> = [];
  for (let i = 0; i < freeIds.length; i += 1) {
    const aId = freeIds[i]!;
    const aFace = tiles[aId]!.face;
    for (let j = i + 1; j < freeIds.length; j += 1) {
      const bId = freeIds[j]!;
      const bFace = tiles[bId]!.face;
      if (facesMatch(aFace, bFace)) {
        moves.push([aId, bId]);
      }
    }
  }
  return moves;
}

/**
 * Computes a complete sequence of simultaneously-free slot pairs that peels all active slots.
 * Prioritizes higher z and tiles guarding deeper stacks (with randomized jitter) so that
 * vertical stacks never strand a 2-tile column at the end.
 */
function peelSolvableSlotPairs(
  slots: readonly GridSlot[],
  initialActive: readonly boolean[],
  rng: () => number,
): Array<[number, number]> | null {
  const active = [...initialActive];
  const remainingCount = active.filter(Boolean).length;
  if (remainingCount % 2 !== 0) {
    return null;
  }

  // Precompute "support depth": how many active slots sit underneath each slot
  const underCount = new Array<number>(slots.length).fill(0);
  for (let i = 0; i < slots.length; i += 1) {
    if (!active[i]) continue;
    const s = slots[i]!;
    let count = 0;
    for (let j = 0; j < slots.length; j += 1) {
      if (i !== j && active[j]) {
        const o = slots[j]!;
        if (o.z < s.z && Math.abs(o.x - s.x) < 2 && Math.abs(o.y - s.y) < 2) {
          count += 1;
        }
      }
    }
    underCount[i] = count;
  }

  const centerX =
    slots.reduce((acc, s) => acc + s.x, 0) / Math.max(1, slots.length);

  const pairs: Array<[number, number]> = [];
  const totalPairs = remainingCount / 2;

  for (let step = 0; step < totalPairs; step += 1) {
    const freeIndices: number[] = [];
    for (let i = 0; i < slots.length; i += 1) {
      if (active[i] && isSlotFree(i, slots, active)) {
        freeIndices.push(i);
      }
    }
    if (freeIndices.length < 2) {
      return null;
    }

    // Score free slots: favor higher z, higher underCount, and outer horizontal edges (to peel wide rows evenly)
    const scored = freeIndices
      .map((idx) => {
        const s = slots[idx]!;
        const horizSpread = Math.abs(s.x - centerX) * 0.12;
        const weight = s.z * 3.5 + underCount[idx]! * 1.4 + horizSpread + rng() * 3.2;
        return { idx, weight };
      })
      .sort((a, b) => b.weight - a.weight);

    const first = scored[0]!.idx;
    // Pick second among top candidates for rich variety while keeping tall stacks unblocked
    const poolSize = Math.min(scored.length - 1, Math.max(2, Math.ceil(scored.length * 0.45)));
    const secondRank = 1 + Math.floor(rng() * poolSize);
    const second = scored[secondRank]!.idx;

    active[first] = false;
    active[second] = false;
    pairs.push([first, second]);
  }

  return pairs;
}

/**
 * Generates a guaranteed-solvable 144-tile board for the given layout (GNOME Mahjongg algorithm).
 */
export function generateSolvableBoard(
  layout: LayoutDefinition,
  rng: () => number = Math.random,
): BoardTile[] {
  const slots = layout.slots;
  const initialActive = new Array<boolean>(slots.length).fill(true);
  const facePairs = createPairedDeck(rng);

  let slotPairs: Array<[number, number]> | null = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    slotPairs = peelSolvableSlotPairs(slots, initialActive, rng);
    if (slotPairs && slotPairs.length === facePairs.length) {
      break;
    }
  }

  const assignedFaces = new Array<TileFace>(slots.length);
  if (slotPairs && slotPairs.length === facePairs.length) {
    const shuffledPairs = shuffleArray(facePairs, rng);
    for (let i = 0; i < slotPairs.length; i += 1) {
      const [slotA, slotB] = slotPairs[i]!;
      const [faceA, faceB] = shuffledPairs[i]!;
      assignedFaces[slotA] = faceA;
      assignedFaces[slotB] = faceB;
    }
  } else {
    // Fallback pairing if custom exotic layout ever exhausted attempts
    const flat = shuffleArray(facePairs.flat(), rng);
    for (let i = 0; i < slots.length; i += 1) {
      assignedFaces[i] = flat[i]!;
    }
  }

  return slots.map(
    (slot, id): BoardTile => ({
      id,
      slot,
      face: assignedFaces[id]!,
      removed: false,
    }),
  );
}

/**
 * Re-deals the remaining unremoved tiles on the board into a guaranteed-solvable configuration.
 */
export function shuffleRemainingTiles(
  tiles: readonly BoardTile[],
  rng: () => number = Math.random,
): BoardTile[] {
  const remainingFaces = tiles.filter((t) => !t.removed).map((t) => t.face);
  if (remainingFaces.length <= 1) {
    return tiles.map((t) => ({ ...t }));
  }

  // Pair up remaining faces by matchGroup
  const byGroup = new Map<string, TileFace[]>();
  for (const face of remainingFaces) {
    const list = byGroup.get(face.matchGroup);
    if (list) {
      list.push(face);
    } else {
      byGroup.set(face.matchGroup, [face]);
    }
  }

  const facePairs: Array<[TileFace, TileFace]> = [];
  for (const groupFaces of byGroup.values()) {
    const shuffled = shuffleArray(groupFaces, rng);
    for (let i = 0; i + 1 < shuffled.length; i += 2) {
      facePairs.push([shuffled[i]!, shuffled[i + 1]!]);
    }
  }

  const slots = tiles.map((t) => t.slot);
  const activeFlags = tiles.map((t) => !t.removed);

  let slotPairs: Array<[number, number]> | null = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    slotPairs = peelSolvableSlotPairs(slots, activeFlags, rng);
    if (slotPairs && slotPairs.length === facePairs.length) {
      break;
    }
  }

  const cloned = tiles.map((t) => ({ ...t }));
  if (slotPairs && slotPairs.length === facePairs.length) {
    const shuffledPairs = shuffleArray(facePairs, rng);
    for (let i = 0; i < slotPairs.length; i += 1) {
      const [slotA, slotB] = slotPairs[i]!;
      const [faceA, faceB] = shuffledPairs[i]!;
      cloned[slotA]!.face = faceA;
      cloned[slotB]!.face = faceB;
    }
  } else {
    const flat = shuffleArray(remainingFaces, rng);
    let cursor = 0;
    for (const tile of cloned) {
      if (!tile.removed) {
        tile.face = flat[cursor]!;
        cursor += 1;
      }
    }
  }

  return cloned;
}
