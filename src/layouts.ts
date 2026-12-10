import { GridSlot, LayoutDefinition } from './types';
import { TOTAL_TILES } from './tileset';

function rect(cols: number, rows: number, startX: number, startY: number, z: number): GridSlot[] {
  const slots: GridSlot[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      slots.push({ x: startX + c * 2, y: startY + r * 2, z });
    }
  }
  return slots;
}

function row(cols: number, startX: number, y: number, z: number): GridSlot[] {
  return rect(cols, 1, startX, y, z);
}

function col(rows: number, x: number, startY: number, z: number): GridSlot[] {
  return rect(1, rows, x, startY, z);
}

function normalizeSlots(rawSlots: readonly GridSlot[]): GridSlot[] {
  const minX = Math.min(...rawSlots.map((s) => s.x));
  const minY = Math.min(...rawSlots.map((s) => s.y));
  return rawSlots
    .map((s): GridSlot => ({
      x: s.x - minX,
      y: s.y - minY,
      z: s.z,
    }))
    .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
}

function buildTaipei(): GridSlot[] {
  return normalizeSlots([
    // Layer 0 (87 tiles)
    ...row(12, 2, 0, 0),
    ...row(8, 6, 2, 0),
    ...row(10, 4, 4, 0),
    ...row(12, 2, 6, 0),
    ...row(12, 2, 8, 0),
    ...row(10, 4, 10, 0),
    ...row(8, 6, 12, 0),
    ...row(12, 2, 14, 0),
    { x: 0, y: 7, z: 0 },
    { x: 26, y: 7, z: 0 },
    { x: 28, y: 7, z: 0 },
    // Layer 1 (36 tiles)
    ...rect(6, 6, 8, 2, 1),
    // Layer 2 (16 tiles)
    ...rect(4, 4, 10, 4, 2),
    // Layer 3 (4 tiles)
    ...rect(2, 2, 12, 6, 3),
    // Layer 4 apex (1 tile)
    { x: 13, y: 7, z: 4 },
  ]);
}

function buildEasy(): GridSlot[] {
  return normalizeSlots([
    // Layer 0 (86 tiles)
    ...row(10, 4, 0, 0),
    ...row(12, 2, 2, 0),
    ...row(14, 0, 4, 0),
    ...row(14, 0, 6, 0),
    ...row(14, 0, 8, 0),
    ...row(12, 2, 10, 0),
    ...row(10, 4, 12, 0),
    // Layer 1 (46 tiles)
    ...rect(8, 5, 6, 2, 1),
    ...col(3, 4, 4, 1),
    ...col(3, 22, 4, 1),
    // Layer 2 (12 tiles)
    ...rect(4, 3, 10, 4, 2),
  ]);
}

function buildZiggurat(): GridSlot[] {
  return normalizeSlots([
    // Layer 0 (80 tiles)
    ...rect(12, 6, 2, 2, 0),
    ...col(4, 0, 4, 0),
    ...col(4, 26, 4, 0),
    // Layer 1 (40 tiles)
    ...rect(10, 4, 4, 4, 1),
    // Layer 2 (16 tiles)
    ...rect(8, 2, 6, 6, 2),
    // Layer 3 (6 tiles)
    ...row(6, 8, 7, 3),
    // Layer 4 (2 tiles)
    ...row(2, 12, 7, 4),
  ]);
}

function buildFourBridges(): GridSlot[] {
  return normalizeSlots([
    // Layer 0: 4 citadels (64) + 4 bridges (24) = 88
    ...rect(4, 4, 0, 0, 0),
    ...rect(4, 4, 18, 0, 0),
    ...rect(4, 4, 0, 10, 0),
    ...rect(4, 4, 18, 10, 0),
    ...rect(5, 2, 8, 2, 0),
    ...rect(5, 2, 8, 12, 0),
    ...row(2, 2, 8, 0),
    ...row(2, 20, 8, 0),
    // Layer 1: 4 citadel decks (36) + 4 bridge arches (8) = 44
    ...rect(3, 3, 1, 1, 1),
    ...rect(3, 3, 19, 1, 1),
    ...rect(3, 3, 1, 11, 1),
    ...rect(3, 3, 19, 11, 1),
    ...row(3, 10, 3, 1),
    ...row(3, 10, 13, 1),
    { x: 3, y: 8, z: 1 },
    { x: 21, y: 8, z: 1 },
    // Layer 2: 4 keeps (8) + 2 bridge crests (4) = 12
    ...row(2, 2, 3, 2),
    ...row(2, 20, 3, 2),
    ...row(2, 2, 13, 2),
    ...row(2, 20, 13, 2),
    ...row(2, 11, 3, 2),
    ...row(2, 11, 13, 2),
  ]);
}

function buildCloud(): GridSlot[] {
  return normalizeSlots([
    // Layer 0 (84 tiles)
    ...row(4, 6, 0, 0),
    ...row(4, 16, 0, 0),
    ...row(12, 2, 2, 0),
    ...row(14, 0, 4, 0),
    ...row(14, 0, 6, 0),
    ...row(14, 0, 8, 0),
    ...row(12, 2, 10, 0),
    ...row(10, 4, 12, 0),
    // Layer 1 (46 tiles)
    ...row(8, 6, 2, 1),
    ...row(10, 4, 4, 1),
    ...row(12, 2, 6, 1),
    ...row(10, 4, 8, 1),
    ...row(6, 8, 10, 1),
    // Layer 2 (14 tiles)
    ...rect(2, 2, 6, 5, 2),
    ...rect(3, 2, 11, 5, 2),
    ...rect(2, 2, 18, 5, 2),
  ]);
}

function buildTicTacToe(): GridSlot[] {
  const slots: GridSlot[] = [];
  // Layer 0: 2-tile wide '#' bars across 11x11 grid (72 tiles)
  for (let r = 0; r < 11; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const inVert = c === 2 || c === 3 || c === 7 || c === 8;
      const inHoriz = r === 2 || r === 3 || r === 7 || r === 8;
      if (inVert || inHoriz) {
        slots.push({ x: c * 2, y: r * 2, z: 0 });
      }
    }
  }
  // 8 outer cell markers (8 tiles) + center 2x2 marker (4 tiles) = 84 on z=0
  const outerCenters: Array<[number, number]> = [
    [1, 1],
    [10, 1],
    [19, 1],
    [1, 10],
    [19, 10],
    [1, 19],
    [10, 19],
    [19, 19],
  ];
  for (const [cx, cy] of outerCenters) {
    slots.push({ x: cx, y: cy, z: 0 });
  }
  slots.push(...rect(2, 2, 9, 9, 0));

  // Layer 1: trimmed '#' bars across rows 2..8, cols 2..8 (40 tiles)
  for (let r = 2; r <= 8; r += 1) {
    for (let c = 2; c <= 8; c += 1) {
      const inVert = c === 2 || c === 3 || c === 7 || c === 8;
      const inHoriz = r === 2 || r === 3 || r === 7 || r === 8;
      if (inVert || inHoriz) {
        slots.push({ x: c * 2, y: r * 2, z: 1 });
      }
    }
  }

  // Layer 2: 4 intersection 2x2 towers (16 tiles)
  slots.push(
    ...rect(2, 2, 4, 4, 2),
    ...rect(2, 2, 14, 4, 2),
    ...rect(2, 2, 4, 14, 2),
    ...rect(2, 2, 14, 14, 2),
  );

  // Layer 3: 4 intersection peaks (4 tiles)
  slots.push(
    { x: 5, y: 5, z: 3 },
    { x: 15, y: 5, z: 3 },
    { x: 5, y: 15, z: 3 },
    { x: 15, y: 15, z: 3 },
  );

  return normalizeSlots(slots);
}

function buildRedDragon(): GridSlot[] {
  return normalizeSlots([
    // Layer 0 (76 tiles)
    { x: 10, y: 0, z: 0 },
    { x: 18, y: 0, z: 0 },
    ...row(5, 10, 2, 0),
    ...row(3, 2, 4, 0),
    ...row(3, 12, 4, 0),
    ...row(3, 22, 4, 0),
    ...row(13, 2, 6, 0),
    ...row(15, 0, 8, 0),
    ...row(13, 2, 10, 0),
    ...row(2, 4, 12, 0),
    ...row(5, 10, 12, 0),
    ...row(2, 22, 12, 0),
    ...row(5, 10, 14, 0),
    ...row(3, 12, 16, 0),
    ...row(2, 13, 18, 0),
    // Layer 1 (44 tiles)
    ...row(3, 12, 2, 1),
    ...row(3, 12, 4, 1),
    ...row(9, 6, 6, 1),
    ...row(11, 4, 8, 1),
    ...row(9, 6, 10, 1),
    ...row(5, 10, 12, 1),
    ...row(3, 12, 14, 1),
    { x: 14, y: 16, z: 1 },
    // Layer 2 (17 tiles)
    ...row(5, 10, 6, 2),
    ...row(7, 8, 8, 2),
    ...row(5, 10, 10, 2),
    // Layer 3 (5 tiles)
    { x: 14, y: 6, z: 3 },
    ...row(3, 12, 8, 3),
    { x: 14, y: 10, z: 3 },
    // Layer 4 (2 tiles)
    { x: 14, y: 7, z: 4 },
    { x: 14, y: 9, z: 4 },
  ]);
}

function buildOverpass(): GridSlot[] {
  return normalizeSlots([
    // Layer 0: 4 highway lanes (48) + 4 plazas + 18 viaduct piers = 70
    ...row(12, 2, 2, 0),
    ...row(12, 2, 4, 0),
    ...row(12, 2, 8, 0),
    ...row(12, 2, 10, 0),
    { x: 0, y: 3, z: 0 },
    { x: 0, y: 9, z: 0 },
    { x: 26, y: 3, z: 0 },
    { x: 26, y: 9, z: 0 },
    ...row(2, 6, 0, 0),
    ...row(2, 6, 6, 0),
    ...row(2, 6, 12, 0),
    ...row(2, 12, 0, 0),
    ...row(2, 12, 6, 0),
    ...row(2, 12, 12, 0),
    ...row(2, 18, 0, 0),
    ...row(2, 18, 6, 0),
    ...row(2, 18, 12, 0),
    // Layer 1: 2 viaduct spans (28) + center median (10) + 8 shoulders = 46
    ...rect(2, 7, 6, 0, 1),
    ...rect(2, 7, 18, 0, 1),
    ...rect(2, 5, 12, 2, 1),
    ...row(2, 2, 3, 1),
    ...row(2, 2, 9, 1),
    ...row(2, 22, 3, 1),
    ...row(2, 22, 9, 1),
    // Layer 2: elevated viaducts (20) + center skywalk (4) = 24
    ...rect(2, 5, 6, 2, 2),
    ...rect(2, 5, 18, 2, 2),
    ...rect(2, 2, 12, 5, 2),
    // Layer 3: 4 suspension pylons = 4
    { x: 7, y: 3, z: 3 },
    { x: 7, y: 9, z: 3 },
    { x: 19, y: 3, z: 3 },
    { x: 19, y: 9, z: 3 },
  ]);
}

function buildPyramidsWalls(): GridSlot[] {
  const slots: GridSlot[] = [];
  // Outer wall z=0 (40 tiles)
  slots.push(...row(13, 0, 0, 0));
  slots.push(...row(13, 0, 16, 0));
  slots.push(...col(7, 0, 2, 0));
  slots.push(...col(7, 24, 2, 0));

  // Outer wall z=1 with 4 gates open (36 tiles)
  for (let c = 0; c < 13; c += 1) {
    const x = c * 2;
    if (x !== 12) {
      slots.push({ x, y: 0, z: 1 });
      slots.push({ x, y: 16, z: 1 });
    }
  }
  for (let r = 1; r <= 7; r += 1) {
    const y = r * 2;
    if (y !== 8) {
      slots.push({ x: 0, y, z: 1 });
      slots.push({ x: 24, y, z: 1 });
    }
  }

  // Outer wall z=2: 4 corner towers + 8 gatehouse towers (12 tiles)
  slots.push(
    { x: 0, y: 0, z: 2 },
    { x: 24, y: 0, z: 2 },
    { x: 0, y: 16, z: 2 },
    { x: 24, y: 16, z: 2 },
    { x: 10, y: 0, z: 2 },
    { x: 14, y: 0, z: 2 },
    { x: 10, y: 16, z: 2 },
    { x: 14, y: 16, z: 2 },
    { x: 0, y: 6, z: 2 },
    { x: 0, y: 10, z: 2 },
    { x: 24, y: 6, z: 2 },
    { x: 24, y: 10, z: 2 },
  );

  // Inner sanctuary pyramid (35 + 15 + 4 + 2 = 56 tiles)
  slots.push(
    ...rect(7, 5, 6, 4, 0),
    ...rect(5, 3, 8, 6, 1),
    ...rect(2, 2, 11, 7, 2),
    ...row(2, 11, 8, 3),
  );

  return normalizeSlots(slots);
}

function buildConfoundingCross(): GridSlot[] {
  return normalizeSlots([
    // Layer 0: center 4x4 (16) + 4 arms 4x3 (48) + 4 tips (8) = 72
    ...rect(4, 4, 9, 9, 0),
    ...rect(4, 3, 9, 3, 0),
    ...rect(4, 3, 9, 17, 0),
    ...rect(3, 4, 3, 9, 0),
    ...rect(3, 4, 17, 9, 0),
    ...row(2, 11, 1, 0),
    ...row(2, 11, 23, 0),
    ...col(2, 1, 11, 0),
    ...col(2, 23, 11, 0),
    // Layer 1: center 4x4 (16) + 4 arms 2x3 (24) = 40
    ...rect(4, 4, 9, 9, 1),
    ...rect(2, 3, 11, 3, 1),
    ...rect(2, 3, 11, 17, 1),
    ...rect(3, 2, 3, 11, 1),
    ...rect(3, 2, 17, 11, 1),
    // Layer 2: center 2x2 (4) + 4 arms 2x2 (16) = 20
    ...rect(2, 2, 11, 11, 2),
    ...rect(2, 2, 11, 7, 2),
    ...rect(2, 2, 11, 15, 2),
    ...rect(2, 2, 7, 11, 2),
    ...rect(2, 2, 15, 11, 2),
    // Layer 3: center 2x2 (4) + 4 arm crests (4) = 8
    ...rect(2, 2, 11, 11, 3),
    { x: 12, y: 8, z: 3 },
    { x: 12, y: 16, z: 3 },
    { x: 8, y: 12, z: 3 },
    { x: 16, y: 12, z: 3 },
    // Layer 4: crown 2x2 (4)
    ...rect(2, 2, 11, 11, 4),
  ]);
}

export const LAYOUTS: readonly LayoutDefinition[] = [
  {
    id: 'taipei',
    nameEn: 'Taipei',
    nameDe: 'Taipeh',
    descriptionEn: 'The iconic 5-tier classic Turtle pyramid.',
    descriptionDe: 'Die klassische fünfstufige Schildkröten-Pyramide.',
    difficulty: 'medium',
    slots: buildTaipei(),
  },
  {
    id: 'easy',
    nameEn: 'Easy',
    nameDe: 'Einfach',
    descriptionEn: 'Wide, gentle 3-layer garden terrace with generous open edges.',
    descriptionDe: 'Breite, dreistufige Terrasse mit vielen offenen Rändern.',
    difficulty: 'easy',
    slots: buildEasy(),
  },
  {
    id: 'ziggurat',
    nameEn: 'The Ziggurat',
    nameDe: 'Die Zikkurat',
    descriptionEn: 'Stepped Mesopotamian temple pyramid with twin sanctuaries.',
    descriptionDe: 'Abgestufte Tempelpyramide mit seitlichen Freitreppen.',
    difficulty: 'easy',
    slots: buildZiggurat(),
  },
  {
    id: 'four-bridges',
    nameEn: 'Four Bridges',
    nameDe: 'Vier Brücken',
    descriptionEn: 'Four corner citadels linked by arched bridges around a courtyard.',
    descriptionDe: 'Vier Eckzitadellen, verbunden durch gewölbte Brücken.',
    difficulty: 'medium',
    slots: buildFourBridges(),
  },
  {
    id: 'cloud',
    nameEn: 'Cloud',
    nameDe: 'Wolke',
    descriptionEn: 'Billowing cumulus silhouette crowned with three airy peaks.',
    descriptionDe: 'Sanfte Wolkensilhouette mit drei luftigen Gipfeln.',
    difficulty: 'easy',
    slots: buildCloud(),
  },
  {
    id: 'tic-tac-toe',
    nameEn: 'Tic-Tac-Toe',
    nameDe: 'Tic-Tac-Toe',
    descriptionEn: 'Intersecting grid bars with four high towers and nine court cells.',
    descriptionDe: 'Gitterstäbe mit vier hohen Kreuzungstürmen und neun Feldern.',
    difficulty: 'medium',
    slots: buildTicTacToe(),
  },
  {
    id: 'red-dragon',
    nameEn: 'Red Dragon',
    nameDe: 'Roter Drache',
    descriptionEn: 'Soaring winged dragon with a 5-layer armored spine and pearl.',
    descriptionDe: 'Geflügelter Drache mit fünfstufigem Rückgrat und Flammenperle.',
    difficulty: 'hard',
    slots: buildRedDragon(),
  },
  {
    id: 'overpass',
    nameEn: 'Overpass',
    nameDe: 'Überführung',
    descriptionEn: 'Twin elevated viaducts spanning sunken highway avenues.',
    descriptionDe: 'Zwei erhöhte Viadukte über tieferliegenden Alleen.',
    difficulty: 'medium',
    slots: buildOverpass(),
  },
  {
    id: 'pyramids-walls',
    nameEn: "Pyramid's Walls",
    nameDe: 'Pyramidenmauern',
    descriptionEn: 'Fortified outer walls and watchtowers guarding an inner pyramid.',
    descriptionDe: 'Befestigte Außenmauern und Wachtürme um eine innere Pyramide.',
    difficulty: 'hard',
    slots: buildPyramidsWalls(),
  },
  {
    id: 'confounding-cross',
    nameEn: 'Confounding Cross',
    nameDe: 'Verwirrendes Kreuz',
    descriptionEn: 'Deep 5-tier Maltese cross requiring careful top-down unlocking.',
    descriptionDe: 'Tiefes fünfstufiges Malteserkreuz für strategisches Freilegen.',
    difficulty: 'hard',
    slots: buildConfoundingCross(),
  },
];

export function getLayoutById(layoutId: string): LayoutDefinition {
  return LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0]!;
}

export function validateLayoutGeometry(layout: LayoutDefinition): {
  valid: boolean;
  reason?: string;
} {
  if (layout.slots.length !== TOTAL_TILES) {
    return {
      valid: false,
      reason: `Expected ${TOTAL_TILES} slots, got ${layout.slots.length}`,
    };
  }
  for (let i = 0; i < layout.slots.length; i += 1) {
    const a = layout.slots[i]!;
    for (let j = i + 1; j < layout.slots.length; j += 1) {
      const b = layout.slots[j]!;
      if (a.z === b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2) {
        return {
          valid: false,
          reason: `Overlapping slots on layer ${a.z}: (${a.x},${a.y}) and (${b.x},${b.y})`,
        };
      }
    }
  }
  return { valid: true };
}
