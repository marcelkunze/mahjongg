import { TileFace } from './types';

const INK_RED = '#c92a2a';
const INK_GREEN = '#1b7f52';
const INK_BLUE = '#1d4ed8';
const INK_GOLD = '#b47814';
const INK_DARK = 'var(--tile-ink-dark, #1e293b)';

function renderDotCircle(cx: number, cy: number, r: number, color: string): string {
  const inner = (r * 0.56).toFixed(2);
  const core = (r * 0.24).toFixed(2);
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" />
      <circle cx="${cx}" cy="${cy}" r="${inner}" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="${Math.max(1.2, r * 0.14).toFixed(2)}" stroke-dasharray="2.2 1.6" />
      <circle cx="${cx}" cy="${cy}" r="${core}" fill="#ffffff" fill-opacity="0.9" />
    </g>
  `;
}

function renderDots(rank: number): string {
  if (rank === 1) {
    // Iconic oversized ornate 1-Dot "Pancake" medallion
    return `
      <g>
        <circle cx="50" cy="54" r="29" fill="${INK_GREEN}" opacity="0.16" />
        <circle cx="50" cy="54" r="26" fill="none" stroke="${INK_GREEN}" stroke-width="3.2" />
        <circle cx="50" cy="54" r="21" fill="none" stroke="${INK_BLUE}" stroke-width="2" stroke-dasharray="4 2.5" />
        <circle cx="50" cy="54" r="15.5" fill="${INK_RED}" />
        <circle cx="50" cy="54" r="9.5" fill="none" stroke="#ffd43b" stroke-width="2.2" />
        <circle cx="50" cy="54" r="4.2" fill="#fff9db" />
      </g>
    `;
  }

  type DotSpec = [number, number, number, string];
  const layouts: Record<number, DotSpec[]> = {
    2: [
      [50, 33, 13.5, INK_GREEN],
      [50, 75, 13.5, INK_BLUE],
    ],
    3: [
      [31, 29, 11.5, INK_BLUE],
      [50, 54, 11.5, INK_RED],
      [69, 79, 11.5, INK_GREEN],
    ],
    4: [
      [33, 34, 11.5, INK_BLUE],
      [67, 34, 11.5, INK_GREEN],
      [33, 74, 11.5, INK_GREEN],
      [67, 74, 11.5, INK_BLUE],
    ],
    5: [
      [31, 31, 10.5, INK_BLUE],
      [69, 31, 10.5, INK_GREEN],
      [50, 54, 11, INK_RED],
      [31, 77, 10.5, INK_GREEN],
      [69, 77, 10.5, INK_BLUE],
    ],
    6: [
      [34, 28, 10, INK_GREEN],
      [66, 28, 10, INK_GREEN],
      [34, 56, 10, INK_RED],
      [66, 56, 10, INK_RED],
      [34, 80, 10, INK_RED],
      [66, 80, 10, INK_RED],
    ],
    7: [
      [27, 25, 8.8, INK_GREEN],
      [50, 32, 8.8, INK_GREEN],
      [73, 39, 8.8, INK_GREEN],
      [35, 61, 9.5, INK_RED],
      [65, 61, 9.5, INK_RED],
      [35, 82, 9.5, INK_RED],
      [65, 82, 9.5, INK_RED],
    ],
    8: [
      [35, 23, 8.5, INK_BLUE],
      [65, 23, 8.5, INK_BLUE],
      [35, 44, 8.5, INK_BLUE],
      [65, 44, 8.5, INK_BLUE],
      [35, 65, 8.5, INK_BLUE],
      [65, 65, 8.5, INK_BLUE],
      [35, 85, 8.5, INK_BLUE],
      [65, 85, 8.5, INK_BLUE],
    ],
    9: [
      [26, 28, 8.6, INK_GREEN],
      [50, 28, 8.6, INK_GREEN],
      [74, 28, 8.6, INK_GREEN],
      [26, 54, 8.6, INK_RED],
      [50, 54, 8.6, INK_RED],
      [74, 54, 8.6, INK_RED],
      [26, 80, 8.6, INK_BLUE],
      [50, 80, 8.6, INK_BLUE],
      [74, 80, 8.6, INK_BLUE],
    ],
  };

  return (layouts[rank] ?? []).map(([x, y, r, c]) => renderDotCircle(x, y, r, c)).join('');
}

function renderStick(cx: number, cy: number, len: number, color: string, angle = 0): string {
  const half = len / 2;
  const y1 = (cy - half + 3).toFixed(1);
  const y2 = (cy + half - 3).toFixed(1);
  const transform = angle !== 0 ? ` transform="rotate(${angle} ${cx} ${cy})"` : '';
  return `
    <g${transform}>
      <line x1="${cx}" y1="${y1}" x2="${cx}" y2="${y2}" stroke="${color}" stroke-width="6.6" stroke-linecap="round" />
      <line x1="${cx - 1.3}" y1="${y1}" x2="${cx - 1.3}" y2="${y2}" stroke="#ffffff" stroke-opacity="0.38" stroke-width="1.6" stroke-linecap="round" />
      <rect x="${cx - 4.2}" y="${(cy - 1.6).toFixed(1)}" width="8.4" height="3.2" rx="1.4" fill="#ffffff" fill-opacity="0.88" stroke="${color}" stroke-width="1" />
    </g>
  `;
}

function renderBamboo(rank: number): string {
  if (rank === 1) {
    // Iconic 1-Bamboo Imperial Jade Bird / Peacock emblem
    return `
      <g>
        <!-- Tail plumage -->
        <path d="M26 78 C24 58, 42 46, 56 54 C68 62, 66 80, 44 86 Z" fill="${INK_GREEN}" opacity="0.18" />
        <path d="M26 82 C36 74, 48 72, 68 82" stroke="${INK_GREEN}" stroke-width="4.5" stroke-linecap="round" fill="none" />
        <!-- Wing & Body -->
        <ellipse cx="49" cy="59" rx="16" ry="19" fill="${INK_GREEN}" />
        <path d="M40 53 C48 47, 60 53, 58 67 C50 69, 41 64, 40 53 Z" fill="#2fb378" />
        <path d="M44 58 C51 55, 56 60, 54 66" stroke="#ffd43b" stroke-width="2.4" stroke-linecap="round" fill="none" />
        <!-- Head & Crest -->
        <circle cx="52" cy="36" r="10.5" fill="${INK_BLUE}" />
        <path d="M47 26 L43 18 M52 25 L52 16 M57 26 L61 19" stroke="${INK_RED}" stroke-width="2.6" stroke-linecap="round" />
        <!-- Beak & Eye -->
        <polygon points="61,34 72,38 61,41" fill="${INK_GOLD}" />
        <circle cx="54" cy="35" r="2.2" fill="#ffffff" />
        <circle cx="54.5" cy="35" r="1.1" fill="#0f172a" />
        <!-- Perch branch -->
        <line x1="25" y1="84" x2="75" y2="84" stroke="${INK_RED}" stroke-width="4.2" stroke-linecap="round" />
      </g>
    `;
  }

  type StickSpec = [number, number, number, string, number?];
  const layouts: Record<number, StickSpec[]> = {
    2: [
      [50, 35, 28, INK_BLUE],
      [50, 73, 28, INK_GREEN],
    ],
    3: [
      [50, 34, 27, INK_BLUE],
      [35, 72, 27, INK_GREEN],
      [65, 72, 27, INK_GREEN],
    ],
    4: [
      [35, 36, 28, INK_BLUE],
      [65, 36, 28, INK_GREEN],
      [35, 72, 28, INK_GREEN],
      [65, 72, 28, INK_BLUE],
    ],
    5: [
      [31, 36, 27, INK_GREEN],
      [69, 36, 27, INK_BLUE],
      [50, 54, 27, INK_RED],
      [31, 73, 27, INK_BLUE],
      [69, 73, 27, INK_GREEN],
    ],
    6: [
      [31, 36, 28, INK_GREEN],
      [50, 36, 28, INK_GREEN],
      [69, 36, 28, INK_GREEN],
      [31, 72, 28, INK_BLUE],
      [50, 72, 28, INK_BLUE],
      [69, 72, 28, INK_BLUE],
    ],
    7: [
      [50, 26, 21, INK_RED],
      [31, 52, 22, INK_GREEN],
      [50, 52, 22, INK_BLUE],
      [69, 52, 22, INK_GREEN],
      [31, 79, 22, INK_GREEN],
      [50, 79, 22, INK_BLUE],
      [69, 79, 22, INK_GREEN],
    ],
    8: [
      [29, 35, 25, INK_GREEN],
      [43, 35, 23, INK_GREEN, 20],
      [57, 35, 23, INK_GREEN, -20],
      [71, 35, 25, INK_GREEN],
      [29, 73, 25, INK_BLUE],
      [43, 73, 23, INK_BLUE, -20],
      [57, 73, 23, INK_BLUE, 20],
      [71, 73, 25, INK_BLUE],
    ],
    9: [
      [30, 27, 21, INK_RED],
      [50, 27, 21, INK_BLUE],
      [70, 27, 21, INK_GREEN],
      [30, 54, 21, INK_RED],
      [50, 54, 21, INK_BLUE],
      [70, 54, 21, INK_GREEN],
      [30, 81, 21, INK_RED],
      [50, 81, 21, INK_BLUE],
      [70, 81, 21, INK_GREEN],
    ],
  };

  return (layouts[rank] ?? [])
    .map(([x, y, len, c, angle]) => renderStick(x, y, len, c, angle ?? 0))
    .join('');
}

function renderCharacters(rank: number): string {
  const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const glyph = numerals[rank - 1] ?? '一';
  return `
    <g>
      <text x="50" y="43" text-anchor="middle" font-size="30" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', 'Noto Serif CJK SC', serif" fill="${INK_BLUE}">${glyph}</text>
      <line x1="30" y1="51" x2="70" y2="51" stroke="${INK_GOLD}" stroke-opacity="0.35" stroke-width="1.4" />
      <text x="50" y="83" text-anchor="middle" font-size="31" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', 'Noto Serif CJK SC', serif" fill="${INK_RED}">萬</text>
    </g>
  `;
}

function renderWind(rank: number): string {
  const glyphs = ['東', '南', '西', '北'];
  const glyph = glyphs[rank - 1] ?? '東';
  return `
    <g>
      <circle cx="50" cy="56" r="28" fill="none" stroke="${INK_BLUE}" stroke-opacity="0.16" stroke-width="1.8" />
      <path d="M50 24 L53 31 L47 31 Z M50 88 L53 81 L47 81 Z M18 56 L25 53 L25 59 Z M82 56 L75 53 L75 59 Z" fill="${INK_BLUE}" opacity="0.25" />
      <text x="50" y="69" text-anchor="middle" font-size="40" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', 'Noto Serif CJK SC', serif" fill="${INK_DARK}">${glyph}</text>
    </g>
  `;
}

function renderDragon(rank: number): string {
  if (rank === 1) {
    // Red Dragon 中
    return `
      <g>
        <circle cx="50" cy="56" r="27" fill="${INK_RED}" opacity="0.1" />
        <circle cx="50" cy="56" r="25" fill="none" stroke="${INK_RED}" stroke-opacity="0.35" stroke-width="1.8" />
        <text x="50" y="70" text-anchor="middle" font-size="42" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', 'Noto Serif CJK SC', serif" fill="${INK_RED}">中</text>
      </g>
    `;
  }
  if (rank === 2) {
    // Green Dragon 發
    return `
      <g>
        <circle cx="50" cy="56" r="27" fill="${INK_GREEN}" opacity="0.1" />
        <circle cx="50" cy="56" r="25" fill="none" stroke="${INK_GREEN}" stroke-opacity="0.35" stroke-width="1.8" />
        <text x="50" y="70" text-anchor="middle" font-size="40" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', 'Noto Serif CJK SC', serif" fill="${INK_GREEN}">發</text>
      </g>
    `;
  }
  // White Dragon (Pai / ornate cobalt porcelain frame)
  return `
    <g>
      <rect x="24" y="27" width="52" height="58" rx="8" fill="none" stroke="${INK_BLUE}" stroke-width="3.4" />
      <rect x="30" y="33" width="40" height="46" rx="4" fill="none" stroke="${INK_BLUE}" stroke-width="1.8" stroke-dasharray="5 3" />
      <circle cx="30" cy="33" r="2.6" fill="${INK_BLUE}" />
      <circle cx="70" cy="33" r="2.6" fill="${INK_BLUE}" />
      <circle cx="30" cy="79" r="2.6" fill="${INK_BLUE}" />
      <circle cx="70" cy="79" r="2.6" fill="${INK_BLUE}" />
    </g>
  `;
}

function renderFlower(rank: number): string {
  const configs: ReadonlyArray<{ glyph: string; petal: string; center: string }> = [
    { glyph: '梅', petal: '#e11d48', center: '#facc15' },
    { glyph: '蘭', petal: '#9333ea', center: '#fde047' },
    { glyph: '菊', petal: '#d97706', center: '#fef08a' },
    { glyph: '竹', petal: '#15803d', center: '#bbf7d0' },
  ];
  const cfg = configs[rank - 1] ?? configs[0]!;
  return `
    <g>
      <rect x="19" y="24" width="62" height="66" rx="12" fill="${cfg.petal}" fill-opacity="0.09" stroke="${cfg.petal}" stroke-opacity="0.32" stroke-width="1.5" />
      <!-- Blossom rosette -->
      <g transform="translate(50 45)">
        <circle cx="0" cy="-10" r="7.5" fill="${cfg.petal}" opacity="0.88" />
        <circle cx="9.5" cy="-3" r="7.5" fill="${cfg.petal}" opacity="0.88" />
        <circle cx="6" cy="8" r="7.5" fill="${cfg.petal}" opacity="0.88" />
        <circle cx="-6" cy="8" r="7.5" fill="${cfg.petal}" opacity="0.88" />
        <circle cx="-9.5" cy="-3" r="7.5" fill="${cfg.petal}" opacity="0.88" />
        <circle cx="0" cy="0" r="5.2" fill="${cfg.center}" />
      </g>
      <text x="50" y="83" text-anchor="middle" font-size="21" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', serif" fill="${cfg.petal}">${cfg.glyph}</text>
    </g>
  `;
}

function renderSeason(rank: number): string {
  const configs: ReadonlyArray<{ glyph: string; color: string; bg: string }> = [
    { glyph: '春', color: '#16a34a', bg: '#22c55e' },
    { glyph: '夏', color: '#dc2626', bg: '#f97316' },
    { glyph: '秋', color: '#b45309', bg: '#f59e0b' },
    { glyph: '冬', color: '#0284c7', bg: '#38bdf8' },
  ];
  const cfg = configs[rank - 1] ?? configs[0]!;
  return `
    <g>
      <rect x="19" y="24" width="62" height="66" rx="12" fill="${cfg.bg}" fill-opacity="0.11" stroke="${cfg.color}" stroke-opacity="0.36" stroke-width="1.5" />
      <!-- Sunburst / Season medallion -->
      <g transform="translate(50 45)">
        <circle cx="0" cy="0" r="12" fill="${cfg.bg}" opacity="0.25" />
        <circle cx="0" cy="0" r="8.5" fill="${cfg.color}" />
        <line x1="0" y1="-15" x2="0" y2="-11" stroke="${cfg.color}" stroke-width="2.4" stroke-linecap="round" />
        <line x1="0" y1="11" x2="0" y2="15" stroke="${cfg.color}" stroke-width="2.4" stroke-linecap="round" />
        <line x1="-15" y1="0" x2="-11" y2="0" stroke="${cfg.color}" stroke-width="2.4" stroke-linecap="round" />
        <line x1="11" y1="0" x2="15" y2="0" stroke="${cfg.color}" stroke-width="2.4" stroke-linecap="round" />
        <line x1="-10.5" y1="-10.5" x2="-7.8" y2="-7.8" stroke="${cfg.color}" stroke-width="2.2" stroke-linecap="round" />
        <line x1="7.8" y1="7.8" x2="10.5" y2="10.5" stroke="${cfg.color}" stroke-width="2.2" stroke-linecap="round" />
        <line x1="10.5" y1="-10.5" x2="7.8" y2="-7.8" stroke="${cfg.color}" stroke-width="2.2" stroke-linecap="round" />
        <line x1="-7.8" y1="7.8" x2="-10.5" y2="10.5" stroke="${cfg.color}" stroke-width="2.2" stroke-linecap="round" />
      </g>
      <text x="50" y="83" text-anchor="middle" font-size="21" font-weight="800" font-family="'Hiragino Mincho ProN', 'Songti SC', serif" fill="${cfg.color}">${cfg.glyph}</text>
    </g>
  `;
}

const SVG_CACHE = new Map<string, string>();

export function renderTileSvg(face: TileFace): string {
  const cached = SVG_CACHE.get(face.faceId);
  if (cached) {
    return cached;
  }

  let body = '';
  let cornerColor = INK_DARK;

  switch (face.suit) {
    case 'dots':
      body = renderDots(face.rank);
      cornerColor = INK_BLUE;
      break;
    case 'bamboo':
      body = renderBamboo(face.rank);
      cornerColor = INK_GREEN;
      break;
    case 'characters':
      body = renderCharacters(face.rank);
      cornerColor = INK_RED;
      break;
    case 'winds':
      body = renderWind(face.rank);
      cornerColor = INK_DARK;
      break;
    case 'dragons':
      body = renderDragon(face.rank);
      cornerColor = face.rank === 1 ? INK_RED : face.rank === 2 ? INK_GREEN : INK_BLUE;
      break;
    case 'flowers':
      body = renderFlower(face.rank);
      cornerColor = '#be185d';
      break;
    case 'seasons':
      body = renderSeason(face.rank);
      cornerColor = '#b45309';
      break;
  }

  const svg = `
    <svg class="tile-svg" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <text x="13" y="20" font-size="14" font-weight="800" font-family="system-ui, -apple-system, sans-serif" fill="${cornerColor}" opacity="0.82">${face.cornerLabel}</text>
      ${body}
    </svg>
  `;
  SVG_CACHE.set(face.faceId, svg);
  return svg;
}
