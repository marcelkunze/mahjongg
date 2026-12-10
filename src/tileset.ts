import { TileFace } from './types';

interface FaceBlueprint {
  readonly faceId: string;
  readonly matchGroup: string;
  readonly suit: TileFace['suit'];
  readonly rank: number;
  readonly copies: number;
  readonly cornerLabel: string;
  readonly nameEn: string;
  readonly nameDe: string;
}

const FACE_BLUEPRINTS: readonly FaceBlueprint[] = [
  // Dots (Circles) 1-9 (4 copies each = 36)
  ...Array.from({ length: 9 }, (_, i): FaceBlueprint => {
    const rank = i + 1;
    return {
      faceId: `dots-${rank}`,
      matchGroup: `dots-${rank}`,
      suit: 'dots',
      rank,
      copies: 4,
      cornerLabel: `${rank}`,
      nameEn: `${rank} of Circles`,
      nameDe: `${rank} Kreis${rank > 1 ? 'e' : ''}`,
    };
  }),
  // Bamboo 1-9 (4 copies each = 36)
  ...Array.from({ length: 9 }, (_, i): FaceBlueprint => {
    const rank = i + 1;
    return {
      faceId: `bamboo-${rank}`,
      matchGroup: `bamboo-${rank}`,
      suit: 'bamboo',
      rank,
      copies: 4,
      cornerLabel: `${rank}`,
      nameEn: `${rank} of Bamboo`,
      nameDe: `${rank} Bambus`,
    };
  }),
  // Characters 1-9 (4 copies each = 36)
  ...Array.from({ length: 9 }, (_, i): FaceBlueprint => {
    const rank = i + 1;
    return {
      faceId: `characters-${rank}`,
      matchGroup: `characters-${rank}`,
      suit: 'characters',
      rank,
      copies: 4,
      cornerLabel: `${rank}`,
      nameEn: `${rank} of Characters`,
      nameDe: `${rank} Zahlzeichen`,
    };
  }),
  // Four Winds (4 copies each = 16)
  {
    faceId: 'wind-east',
    matchGroup: 'wind-east',
    suit: 'winds',
    rank: 1,
    copies: 4,
    cornerLabel: 'E',
    nameEn: 'East Wind',
    nameDe: 'Ostwind',
  },
  {
    faceId: 'wind-south',
    matchGroup: 'wind-south',
    suit: 'winds',
    rank: 2,
    copies: 4,
    cornerLabel: 'S',
    nameEn: 'South Wind',
    nameDe: 'Südwind',
  },
  {
    faceId: 'wind-west',
    matchGroup: 'wind-west',
    suit: 'winds',
    rank: 3,
    copies: 4,
    cornerLabel: 'W',
    nameEn: 'West Wind',
    nameDe: 'Westwind',
  },
  {
    faceId: 'wind-north',
    matchGroup: 'wind-north',
    suit: 'winds',
    rank: 4,
    copies: 4,
    cornerLabel: 'N',
    nameEn: 'North Wind',
    nameDe: 'Nordwind',
  },
  // Three Dragons (4 copies each = 12)
  {
    faceId: 'dragon-red',
    matchGroup: 'dragon-red',
    suit: 'dragons',
    rank: 1,
    copies: 4,
    cornerLabel: 'C',
    nameEn: 'Red Dragon',
    nameDe: 'Roter Drache',
  },
  {
    faceId: 'dragon-green',
    matchGroup: 'dragon-green',
    suit: 'dragons',
    rank: 2,
    copies: 4,
    cornerLabel: 'F',
    nameEn: 'Green Dragon',
    nameDe: 'Grüner Drache',
  },
  {
    faceId: 'dragon-white',
    matchGroup: 'dragon-white',
    suit: 'dragons',
    rank: 3,
    copies: 4,
    cornerLabel: 'B',
    nameEn: 'White Dragon',
    nameDe: 'Weißer Drache',
  },
  // Four Flowers (1 copy each = 4; all match group 'flowers')
  {
    faceId: 'flower-plum',
    matchGroup: 'flowers',
    suit: 'flowers',
    rank: 1,
    copies: 1,
    cornerLabel: '✿1',
    nameEn: 'Plum Blossom (Flower)',
    nameDe: 'Pflaumenblüte (Blume)',
  },
  {
    faceId: 'flower-orchid',
    matchGroup: 'flowers',
    suit: 'flowers',
    rank: 2,
    copies: 1,
    cornerLabel: '✿2',
    nameEn: 'Orchid (Flower)',
    nameDe: 'Orchidee (Blume)',
  },
  {
    faceId: 'flower-chrysanthemum',
    matchGroup: 'flowers',
    suit: 'flowers',
    rank: 3,
    copies: 1,
    cornerLabel: '✿3',
    nameEn: 'Chrysanthemum (Flower)',
    nameDe: 'Chrysantheme (Blume)',
  },
  {
    faceId: 'flower-bamboo',
    matchGroup: 'flowers',
    suit: 'flowers',
    rank: 4,
    copies: 1,
    cornerLabel: '✿4',
    nameEn: 'Bamboo Shoot (Flower)',
    nameDe: 'Bambusspross (Blume)',
  },
  // Four Seasons (1 copy each = 4; all match group 'seasons')
  {
    faceId: 'season-spring',
    matchGroup: 'seasons',
    suit: 'seasons',
    rank: 1,
    copies: 1,
    cornerLabel: '☀1',
    nameEn: 'Spring (Season)',
    nameDe: 'Frühling (Jahreszeit)',
  },
  {
    faceId: 'season-summer',
    matchGroup: 'seasons',
    suit: 'seasons',
    rank: 2,
    copies: 1,
    cornerLabel: '☀2',
    nameEn: 'Summer (Season)',
    nameDe: 'Sommer (Jahreszeit)',
  },
  {
    faceId: 'season-autumn',
    matchGroup: 'seasons',
    suit: 'seasons',
    rank: 3,
    copies: 1,
    cornerLabel: '☀3',
    nameEn: 'Autumn (Season)',
    nameDe: 'Herbst (Jahreszeit)',
  },
  {
    faceId: 'season-winter',
    matchGroup: 'seasons',
    suit: 'seasons',
    rank: 4,
    copies: 1,
    cornerLabel: '☀4',
    nameEn: 'Winter (Season)',
    nameDe: 'Winter (Jahreszeit)',
  },
];

export const TOTAL_TILES = 144;

export function createFullDeck(): TileFace[] {
  const deck: TileFace[] = [];
  let deckIndex = 0;
  for (const bp of FACE_BLUEPRINTS) {
    for (let c = 0; c < bp.copies; c += 1) {
      deck.push({
        deckIndex,
        faceId: bp.faceId,
        matchGroup: bp.matchGroup,
        suit: bp.suit,
        rank: bp.rank,
        cornerLabel: bp.cornerLabel,
        nameEn: bp.nameEn,
        nameDe: bp.nameDe,
      });
      deckIndex += 1;
    }
  }
  return deck;
}

export function createPairedDeck(rng: () => number = Math.random): Array<[TileFace, TileFace]> {
  const deck = createFullDeck();
  const byGroup = new Map<string, TileFace[]>();
  for (const face of deck) {
    const existing = byGroup.get(face.matchGroup);
    if (existing) {
      existing.push(face);
    } else {
      byGroup.set(face.matchGroup, [face]);
    }
  }

  const pairs: Array<[TileFace, TileFace]> = [];
  for (const groupFaces of byGroup.values()) {
    const shuffled = shuffleArray(groupFaces, rng);
    for (let i = 0; i < shuffled.length; i += 2) {
      pairs.push([shuffled[i]!, shuffled[i + 1]!]);
    }
  }
  return shuffleArray(pairs, rng);
}

export function facesMatch(a: TileFace, b: TileFace): boolean {
  return a.deckIndex !== b.deckIndex && a.matchGroup === b.matchGroup;
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}
