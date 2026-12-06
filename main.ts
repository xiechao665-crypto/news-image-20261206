// THE WORLD IN ONE DAY — Sunday 6 December 2026
// A one-day front page drawn entirely in code: Node 22, standard library only.
// No network, no downloaded pictures, no system fonts. Letters come from a
// 5x7 dot font written out below, pictures are painted pixel by pixel, and the
// PNG bytes are encoded by hand. The output is fully deterministic.
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts   (writes out/entry.png)

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

type RGB = [number, number, number];

// ---- palette: a broadsheet in ink, paper and three spot colours ----
const PAPER: RGB = [245, 239, 224];
const INK: RGB = [18, 22, 38];
const CRIMSON: RGB = [176, 32, 28];
const NAVY: RGB = [26, 58, 108];
const TEAL: RGB = [14, 104, 96];
const OCHRE: RGB = [188, 138, 24];
const GREEN: RGB = [34, 112, 64];
const WHITE: RGB = [255, 255, 255];
const MUTE: RGB = [88, 86, 82];
const PALE: RGB = [228, 221, 203];
const SKY: RGB = [148, 186, 214];
const SEA: RGB = [36, 92, 132];
const SAND: RGB = [216, 184, 122];
const FLAME: RGB = [238, 118, 18];
const EMBER: RGB = [250, 196, 44];

// ---- the canvas ----
const pxbuf = new Uint8Array(W * H * 3);

function paint(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    pxbuf[i * 3] = c[0];
    pxbuf[i * 3 + 1] = c[1];
    pxbuf[i * 3 + 2] = c[2];
  }
}

function dot(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  pxbuf[i] = c[0];
  pxbuf[i + 1] = c[1];
  pxbuf[i + 2] = c[2];
}

function box(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c);
}

function rule(x: number, y: number, w: number, c: RGB, t = 1): void {
  box(x, y, w, t, c);
}

function border(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  box(x, y, w, t, c);
  box(x, y + h - t, w, t, c);
  box(x, y, t, h, c);
  box(x + w - t, y, t, h, c);
}

// Bresenham line, two pixels wide so it reads at a glance.
function stroke(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    dot(x, y, c);
    dot(x + 1, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) dot(cx + x, cy + y, c);
    }
  }
}

function ring(cx: number, cy: number, r: number, c: RGB, t = 3): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= r && d > r - t) dot(cx + x, cy + y, c);
    }
  }
}

function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const side = (ax: number, ay: number, bx: number, by: number, px_: number, py: number): number =>
    (px_ - bx) * (ay - by) - (ax - bx) * (py - by);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const d0 = side(x0, y0, x1, y1, x, y);
      const d1 = side(x1, y1, x2, y2, x, y);
      const d2 = side(x2, y2, x0, y0, x, y);
      const neg = d0 < 0 || d1 < 0 || d2 < 0;
      const pos = d0 > 0 || d1 > 0 || d2 > 0;
      if (!(neg && pos)) dot(x, y, c);
    }
  }
}

// ---- 5x7 dot font (all text is drawn in capitals) ----
const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
};

function textW(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = GLYPHS[ch] ?? GLYPHS['?']!;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r]![col] === '#') box(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}

function drawCentred(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textW(s, scale) / 2), y, s, scale, c);
}

// Greedy word wrap to a pixel width; returns the lines.
function wrapText(s: string, scale: number, maxW: number): string[] {
  const words = s.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (textW(next, scale) <= maxW) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawWrapped(x: number, y: number, lines: string[], scale: number, c: RGB, gap = 2): number {
  let yy = y;
  for (const ln of lines) {
    drawText(x, yy, ln, scale, c);
    yy += 7 * scale + gap;
  }
  return yy;
}

// ---- drawn scenes: one small picture per big story ----
const NIGHT: RGB = [16, 26, 54];

function sceneGaza(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, NIGHT);
  // Gaza skyline, windows lit
  const dark: RGB = [8, 14, 30];
  box(x + 10, y + h - 46, 40, 46, dark);
  box(x + 56, y + h - 58, 30, 58, dark);
  box(x + 92, y + h - 40, 46, 40, dark);
  box(x + 144, y + h - 56, 32, 56, dark);
  box(x + 182, y + h - 44, 42, 44, dark);
  box(x + 230, y + h - 60, 30, 60, dark);
  box(x + 266, y + h - 42, 44, 42, dark);
  for (const [wx, wy] of [[18, y + h - 38], [64, y + h - 50], [104, y + h - 32], [152, y + h - 48], [192, y + h - 36], [238, y + h - 52], [276, y + h - 34]] as const)
    box(wx, wy, 5, 6, EMBER);
  // minaret
  box(x + w - 46, y + 8, 10, h - 8, dark);
  triangle(x + w - 50, y + 8, x + w - 32, y + 8, x + w - 41, y - 2, dark);
  // blast over the city
  disc(x + Math.floor(w * 0.55), y + 22, 15, FLAME);
  disc(x + Math.floor(w * 0.55), y + 22, 8, EMBER);
  disc(x + Math.floor(w * 0.28), y + 14, 7, FLAME);
  stroke(x + 14, y + 8, x + Math.floor(w * 0.28), y + 14, WHITE);
}

function sceneReko(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, [238, 208, 152]);
  disc(x + w - 48, y + 20, 15, [240, 140, 30]);
  // Balochistan ridges
  triangle(x, y + h - 26, x + 110, y + h - 26, x + 55, y + 16, [148, 102, 58]);
  triangle(x + 88, y + h - 26, x + 210, y + h - 26, x + 150, y + 6, [118, 80, 44]);
  triangle(x + 188, y + h - 26, x + w, y + h - 26, x + w - 60, y + 22, [148, 102, 58]);
  box(x, y + h - 26, w, 26, SAND);
  // open pit and haul truck
  box(x + 34, y + h - 48, 96, 22, [88, 66, 38]);
  box(x + 150, y + h - 46, 74, 20, [38, 38, 42]);
  disc(x + 164, y + h - 22, 7, INK);
  disc(x + 206, y + h - 22, 7, INK);
  // warning flag
  stroke(x + 252, y + 10, x + 252, y + 50, INK);
  triangle(x + 252, y + 10, x + 284, y + 18, x + 252, y + 26, CRIMSON);
}

function sceneHasan(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, [206, 200, 184]);
  // scales of justice
  stroke(x + Math.floor(w / 2), y + 10, x + Math.floor(w / 2), y + 58, INK);
  stroke(x + Math.floor(w / 2) - 34, y + 18, x + Math.floor(w / 2) + 34, y + 18, INK);
  stroke(x + Math.floor(w / 2) - 34, y + 18, x + Math.floor(w / 2) - 34, y + 34, INK);
  stroke(x + Math.floor(w / 2) + 34, y + 18, x + Math.floor(w / 2) + 34, y + 34, INK);
  triangle(x + Math.floor(w / 2) - 46, y + 34, x + Math.floor(w / 2) - 22, y + 34, x + Math.floor(w / 2) - 34, y + 48, OCHRE);
  triangle(x + Math.floor(w / 2) + 22, y + 34, x + Math.floor(w / 2) + 46, y + 34, x + Math.floor(w / 2) + 34, y + 48, OCHRE);
  box(x + Math.floor(w / 2) - 16, y + 58, 32, 5, INK);
  box(x + Math.floor(w / 2) - 22, y + 63, 44, 5, INK);
  // courthouse base
  box(x + 12, y + h - 14, w - 24, 14, [120, 116, 108]);
  for (let i = 0; i < 4; i++) box(x + 26 + i * 30, y + h - 12, 8, 12, WHITE);
}

function sceneHormuz(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, SKY);
  disc(x + w - 52, y + 22, 16, EMBER);
  box(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), SEA);
  for (let i = 0; i < 5; i++) rule(x + 12 + i * 60, y + Math.floor(h * 0.62) + (i % 2) * 8, 42, WHITE, 2);
  // tanker on fire
  box(x + 20, y + h - 32, 118, 15, [18, 18, 22]);
  box(x + 36, y + h - 50, 32, 18, [222, 222, 222]);
  box(x + 98, y + h - 44, 8, 12, CRIMSON);
  disc(x + 52, y + h - 56, 10, FLAME);
  disc(x + 52, y + h - 56, 5, EMBER);
  disc(x + 74, y + h - 60, 7, FLAME);
  // second tanker, smoking
  box(x + 168, y + h - 30, 96, 13, [40, 40, 46]);
  disc(x + 186, y + h - 44, 8, [90, 90, 96]);
  disc(x + 202, y + h - 50, 6, [120, 120, 126]);
  // mine in the water
  disc(x + w - 40, y + h - 18, 7, INK);
  stroke(x + w - 48, y + h - 26, x + w - 32, y + h - 10, INK);
  stroke(x + w - 48, y + h - 10, x + w - 32, y + h - 26, INK);
}

function sceneMarkets(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, [26, 32, 48]);
  // grid
  for (let i = 1; i < 5; i++) rule(x + 8, y + 10 + i * 14, w - 16, [52, 60, 84], 1);
  // falling chart line
  stroke(x + 12, y + 16, x + 70, y + 22, EMBER);
  stroke(x + 70, y + 22, x + 130, y + 34, EMBER);
  stroke(x + 130, y + 34, x + 190, y + 52, CRIMSON);
  stroke(x + 190, y + 52, x + 250, y + 66, CRIMSON);
  disc(x + 250, y + 66, 4, CRIMSON);
  // bitcoin coin, cracked
  disc(x + w - 52, y + 26, 18, OCHRE);
  ring(x + w - 52, y + 26, 18, [140, 100, 16], 2);
  drawText(x + w - 60, y + 17, 'B', 2, [90, 62, 8]);
  stroke(x + w - 60, y + 12, x + w - 44, y + 40, [120, 86, 12]);
  // red down arrow
  triangle(x + 24, y + h - 22, x + 44, y + h - 22, x + 34, y + h - 6, CRIMSON);
  box(x + 30, y + h - 34, 8, 12, CRIMSON);
}

function sceneUkraine(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, SKY);
  disc(x + w - 44, y + 20, 13, EMBER);
  // dove
  disc(x + 90, y + 34, 12, WHITE);
  triangle(x + 102, y + 30, x + 140, y + 22, x + 104, y + 40, WHITE);
  triangle(x + 84, y + 24, x + 96, y + 8, x + 100, y + 26, WHITE);
  disc(x + 100, y + 32, 2, INK);
  triangle(x + 102, y + 34, x + 112, y + 36, x + 102, y + 38, OCHRE);
  // olive branch
  stroke(x + 130, y + 52, x + 190, y + 66, GREEN);
  disc(x + 148, y + 56, 5, GREEN);
  disc(x + 168, y + 60, 5, GREEN);
  disc(x + 186, y + 64, 5, GREEN);
  // blue and yellow stripes at the base
  box(x, y + h - 12, w, 6, NAVY);
  box(x, y + h - 6, w, 6, [250, 210, 40]);
}

function sceneLebanon(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, [244, 228, 196]);
  // cedar tree
  box(x + Math.floor(w / 2) - 5, y + 46, 10, 26, [110, 78, 40]);
  triangle(x + Math.floor(w / 2) - 42, y + 52, x + Math.floor(w / 2) + 42, y + 52, x + Math.floor(w / 2), y + 16, GREEN);
  triangle(x + Math.floor(w / 2) - 34, y + 40, x + Math.floor(w / 2) + 34, y + 40, x + Math.floor(w / 2), y + 8, GREEN);
  // crowd below
  for (let i = 0; i < 6; i++) {
    disc(x + 34 + i * 46, y + h - 22, 7, [i % 2 === 0 ? 176 : 26, i % 2 === 0 ? 32 : 58, i % 2 === 0 ? 28 : 108]);
    box(x + 28 + i * 46, y + h - 16, 12, 16, [i % 2 === 0 ? 60 : 140, i % 2 === 0 ? 60 : 140, i % 2 === 0 ? 70 : 40]);
  }
  // placard
  box(x + w - 78, y + 12, 56, 26, WHITE);
  border(x + w - 78, y + 12, 56, 26, INK, 1);
  drawText(x + w - 72, y + 19, 'FREE', 1, CRIMSON);
}

function sceneSport(x: number, y: number, w: number, h: number): void {
  box(x, y, w, h, [44, 132, 62]);
  // pitch stripes and lines
  for (let i = 0; i < 4; i++) box(x + i * Math.floor(w / 4), y, Math.floor(w / 8), h, [52, 146, 72]);
  rule(x, y + Math.floor(h / 2), w, WHITE, 2);
  ring(x + Math.floor(w / 2), y + Math.floor(h / 2), 16, WHITE, 2);
  // goal on the right
  box(x + w - 34, y + 14, 4, 46, WHITE);
  box(x + w - 34, y + 14, 22, 4, WHITE);
  box(x + w - 34, y + 56, 22, 4, WHITE);
  // ball flying in
  disc(x + Math.floor(w * 0.62), y + 26, 9, WHITE);
  disc(x + Math.floor(w * 0.62) - 3, y + 23, 2, INK);
  disc(x + Math.floor(w * 0.62) + 3, y + 29, 2, INK);
  stroke(x + Math.floor(w * 0.62) - 12, y + 30, x + Math.floor(w * 0.62) - 30, y + 38, WHITE);
  // score strip
  box(x, y + h - 16, w, 16, INK);
  drawText(x + 10, y + h - 13, 'BARCA 4 - 1 CELTA', 1, WHITE);
  drawText(x + w - 66, y + h - 13, '100', 1, EMBER);
}

// ---- tiny icons for the short items ----
function iconMountain(x: number, y: number, s: number): void {
  triangle(x, y + s, x + s, y + s, x + Math.floor(s / 2), y, TEAL);
  disc(x + Math.floor(s * 0.72), y + 4, 3, WHITE);
}
function iconHouse(x: number, y: number, s: number): void {
  box(x + 3, y + Math.floor(s / 2), s - 6, Math.floor(s / 2), OCHRE);
  triangle(x, y + Math.floor(s / 2), x + s, y + Math.floor(s / 2), x + Math.floor(s / 2), y, CRIMSON);
}
function iconWaves(x: number, y: number, s: number): void {
  for (let i = 0; i < 3; i++) {
    box(x + 2, y + 6 + i * 8, s - 4, 3, SEA);
    box(x + 6, y + 9 + i * 8, s - 12, 2, WHITE);
  }
}
function iconPhone(x: number, y: number, s: number): void {
  box(x + 6, y + 2, s - 12, s - 4, INK);
  box(x + 9, y + 5, s - 18, s - 12, SKY);
  box(x + Math.floor(s / 2) - 2, y + s - 5, 4, 2, CRIMSON);
}
function iconChip(x: number, y: number, s: number): void {
  box(x + 6, y + 6, s - 12, s - 12, NAVY);
  box(x + 10, y + 10, s - 20, s - 20, EMBER);
  for (let i = 0; i < 3; i++) {
    box(x + 2, y + 9 + i * 7, 4, 2, NAVY);
    box(x + s - 6, y + 9 + i * 7, 4, 2, NAVY);
  }
}
function iconPodium(x: number, y: number, s: number): void {
  box(x + 4, y + s - 10, s - 8, 10, OCHRE);
  box(x + Math.floor(s / 2) - 2, y + 4, 4, s - 14, CRIMSON);
  disc(x + Math.floor(s / 2), y + 4, 4, EMBER);
}

// ---- panels ----
function tagStrip(x: number, y: number, w: number, tag: string, c: RGB): void {
  box(x, y, w, 24, c);
  drawText(x + 8, y + 5, tag, 2, WHITE);
}

interface BigStory {
  tag: string;
  tagColor: RGB;
  scene: (x: number, y: number, w: number, h: number) => void;
  head: string;
  deck: string;
  headScale: 3 | 2;
}

function bigPanel(x: number, y: number, w: number, h: number, s: BigStory): void {
  border(x, y, w, h, INK, 2);
  tagStrip(x + 2, y + 2, w - 4, s.tag, s.tagColor);
  s.scene(x + 2, y + 26, w - 4, 78);
  const hl = wrapText(s.head, s.headScale, w - 20);
  let yy = drawWrapped(x + 10, y + 112, hl.slice(0, 2), s.headScale, INK);
  const dk = wrapText(s.deck, 2, w - 20);
  drawWrapped(x + 10, yy + 4, dk.slice(0, 2), 2, MUTE);
}

interface ShortStory {
  icon: (x: number, y: number, s: number) => void;
  head: string;
  deck: string;
}

function shortPanel(x: number, y: number, w: number, h: number, items: ShortStory[]): void {
  border(x, y, w, h, INK, 2);
  let yy = y + 10;
  for (const it of items) {
    box(x + 10, yy, 30, 30, PALE);
    border(x + 10, yy, 30, 30, INK, 1);
    it.icon(x + 12, yy + 2, 26);
    const hl = wrapText(it.head, 2, w - 62);
    let ey = drawWrapped(x + 48, yy + 1, hl.slice(0, 2), 2, INK);
    const dk = wrapText(it.deck, 2, w - 62);
    ey = drawWrapped(x + 48, ey + 2, dk.slice(0, 1), 2, MUTE);
    yy = Math.max(yy + 62, ey + 8);
    if (it !== items[items.length - 1]) rule(x + 10, yy - 3, w - 20, PALE, 2);
  }
}

// ---- PNG encoding, standard library only ----
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function encodePng(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(pxbuf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W);
  dv.setUint32(4, H);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const parts = [sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', new Uint8Array(0))];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---- the front page ----
function drawPage(): void {
  paint(PAPER);
  border(0, 0, W, H, INK, 6);

  // Masthead
  drawCentred(512, 20, 'THE WORLD IN ONE DAY', 5, INK);
  rule(60, 64, 904, INK, 2);
  drawCentred(512, 74, 'SUNDAY 6 DECEMBER 2026', 3, CRIMSON);
  drawCentred(512, 104, "ONE DAY'S WORLD NEWS - 15 STORIES FROM AROUND THE WORLD", 2, MUTE);
  rule(14, 130, 996, INK, 3);

  // Row 1: the two biggest stories
  bigPanel(14, 142, 498, 208, {
    tag: 'GAZA - WAR', tagColor: CRIMSON, scene: sceneGaza,
    head: 'ISRAEL KILLS HAMAS MILITARY CHIEF', headScale: 3,
    deck: 'Sbeih, the fifth wing leader of the war, dies in a night strike.',
  });
  bigPanel(524, 142, 486, 208, {
    tag: 'PAKISTAN - ATTACK', tagColor: TEAL, scene: sceneReko,
    head: '8 HOSTAGES KILLED AT REKO DIQ MINE', headScale: 3,
    deck: 'Gunmen storm the copper-gold site; Barrick suspends work at the mine.',
  });

  // Row 2
  bigPanel(14, 362, 320, 198, {
    tag: 'USA - JUSTICE', tagColor: INK, scene: sceneHasan,
    head: 'FORT HOOD SHOOTER EXECUTED', headScale: 2,
    deck: 'The first US military execution since 1961.',
  });
  bigPanel(352, 362, 320, 198, {
    tag: 'GULF - HORMUZ', tagColor: NAVY, scene: sceneHormuz,
    head: 'FIVE TANKERS ABLAZE IN HORMUZ', headScale: 2,
    deck: 'Iran says the ships hit naval mines.',
  });
  bigPanel(690, 362, 320, 198, {
    tag: 'MARKETS - CRASH', tagColor: CRIMSON, scene: sceneMarkets,
    head: 'BITCOIN BELOW $50,000', headScale: 2,
    deck: 'Nvidia falls 8% and US jobs drop by 6,000.',
  });

  // Row 3
  bigPanel(14, 572, 320, 198, {
    tag: 'UKRAINE - PEACE', tagColor: NAVY, scene: sceneUkraine,
    head: 'EUROPE URGES RUSSIA TO SET A DATE', headScale: 2,
    deck: 'The EU, NATO and Kyiv press Moscow to name a day.',
  });
  bigPanel(352, 572, 320, 198, {
    tag: 'LEBANON - POLITICS', tagColor: GREEN, scene: sceneLebanon,
    head: 'HEZBOLLAH LAUNCHES NEW MOVEMENT', headScale: 2,
    deck: 'Supporters block Beirut roads for a fifth day.',
  });
  bigPanel(690, 572, 320, 198, {
    tag: 'SPORT - FOOTBALL', tagColor: OCHRE, scene: sceneSport,
    head: 'RAPHINHA HITS 100 FOR BARCA', headScale: 2,
    deck: 'Barca go nine points clear.',
  });

  // Row 4: short items from the rest of the day
  shortPanel(14, 782, 320, 140, [
    { icon: iconMountain, head: 'PAPUA TOLL RISES TO 62', deck: 'Toll still rising.' },
    { icon: iconHouse, head: 'SENEGAL MOURNS BARGNY', deck: 'Visits the families.' },
  ]);
  shortPanel(352, 782, 320, 140, [
    { icon: iconWaves, head: '3 MIGRANTS DIE IN CHANNEL', deck: 'Crossings continue.' },
    { icon: iconPhone, head: 'UNDER-16 BAN HITS 1.5M', deck: 'Switched on today.' },
  ]);
  shortPanel(690, 782, 320, 140, [
    { icon: iconChip, head: 'MI6 CHIEF WARNS ON AI', deck: 'A dire warning.' },
    { icon: iconPodium, head: 'TRUMP DEFENDS POLICY', deck: 'Reagan Library.' },
  ]);

  // Ticker: one more story from the day
  box(14, 934, 996, 24, INK);
  drawText(24, 939, 'ALSO:', 2, EMBER);
  drawText(96, 939, 'SAUDI AIR DEFENCES DOWN TWO HOUTHI DRONES AIMED AT RIYADH', 2, WHITE);

  // Footer
  rule(14, 966, 996, INK, 3);
  drawCentred(512, 976, 'ALL STORIES HAPPENED OR WERE FIRST REPORTED ON SUNDAY 6 DECEMBER 2026', 2, CRIMSON);
  drawCentred(512, 996, 'SOURCES: AP - REUTERS - BBC - AFP - NBC - LE MONDE - DRAWN WITH CODE', 2, MUTE);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
drawPage();
const png = encodePng();
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote entry.png: ${png.length} bytes, ${W}x${H}`);
if (png.length > 1048576) console.error('picture cap: entry.png is over 1 MiB');
