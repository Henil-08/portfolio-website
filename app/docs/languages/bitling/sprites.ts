// Pixel art, as data. Everything Bit and the logo are made of lives here, on one integer grid.
// "#" is an ink cell, "@" is the hot pixel (Bit's eye), "." is empty.

export type Cell = { x: number; y: number; hot?: boolean };

export const parse = (rows: string[], ox = 0, oy = 0): Cell[] => {
  const out: Cell[] = [];
  rows.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (ch === "#") out.push({ x: x + ox, y: y + oy });
      if (ch === "@") out.push({ x: x + ox, y: y + oy, hot: true });
    }),
  );
  return out;
};

/** Bit: a pointer with a mind of its own. 9 × 13 cells, one hot pixel. */
export const BIT = [
  "#........",
  "##.......",
  "#@#......",
  "####.....",
  "#####....",
  "######...",
  "#######..",
  "########.",
  "####.....",
  "##.##....",
  "#..##....",
  "....##...",
  "....##...",
];
export const BIT_W = 9;
export const BIT_H = 13;

/** Where the eye may sit inside the head, by gaze. */
export const EYES = { up: { x: 1, y: 1 }, mid: { x: 1, y: 2 }, right: { x: 2, y: 2 }, down: { x: 2, y: 3 } } as const;
export type Gaze = keyof typeof EYES;

export const bitCells = (ox: number, oy: number, gaze: Gaze = "mid", blink = false): Cell[] => {
  const e = EYES[gaze];
  return parse(BIT, ox, oy).map((c) => {
    const isEye = c.x - ox === e.x && c.y - oy === e.y;
    if (c.hot) return isEye ? c : { x: c.x, y: c.y };
    return isEye && !blink ? { ...c, hot: true } : c;
  });
};

/** A 2-cell-thick 45° stroke between two points: the stair Bit is drawn with. */
const stroke = (x0: number, y0: number, x1: number, y1: number): Cell[] => {
  const out: Cell[] = [];
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    out.push({ x, y }, { x: x + 1, y });
  }
  return out;
};
const uniq = (cs: Cell[]) => {
  const m = new Map<string, Cell>();
  cs.forEach((c) => {
    const k = `${c.x},${c.y}`;
    const prev = m.get(k);
    m.set(k, prev?.hot ? prev : c);
  });
  return [...m.values()];
};
const withHot = (cs: Cell[], x: number, y: number) => uniq([...cs.filter((c) => !(c.x === x && c.y === y)), { x, y, hot: true }]);

// The stage every state is drawn on: 16 × 16.
export const STAGE = 16;

export const CHECK = withHot(uniq([...stroke(2, 8, 6, 12), ...stroke(6, 12, 13, 5)]), 14, 4);
export const CROSS = withHot(uniq([...stroke(3, 3, 12, 12), ...stroke(12, 3, 3, 12)]), 8, 7);

/** The ring the loader turns on: eight 2 × 2 blocks on an octagon around the centre. */
export const RING = [
  { x: 7, y: 2 },
  { x: 10, y: 4 },
  { x: 12, y: 7 },
  { x: 10, y: 10 },
  { x: 7, y: 12 },
  { x: 4, y: 10 },
  { x: 2, y: 7 },
  { x: 4, y: 4 },
];
export const ringCells = (head: number): Cell[] => {
  const out: Cell[] = [];
  for (let k = 0; k < 6; k++) {
    const i = (head - k + 16) % 8;
    const b = RING[i];
    const hot = k === 0;
    out.push({ x: b.x, y: b.y, hot }, { x: b.x + 1, y: b.y, hot }, { x: b.x, y: b.y + 1, hot }, { x: b.x + 1, y: b.y + 1, hot });
  }
  return out;
};

/** "?" for lost things. The hot pixel becomes its full stop. */
export const QUESTION = parse(
  [
    ".....######.....",
    "....##....##....",
    "....##....##....",
    "..........##....",
    ".........##.....",
    "........##......",
    ".......##.......",
    ".......##.......",
    "................",
    ".......@#.......",
    ".......##.......",
  ],
  0,
  3,
);

/** An empty frame, dashed, waiting to be filled. */
export const EMPTY = (() => {
  const out: Cell[] = [];
  for (let x = 2; x <= 13; x++) if (x % 3 !== 1) out.push({ x, y: 3 }, { x, y: 12 });
  for (let y = 4; y <= 11; y++) if (y % 3 !== 2) out.push({ x: 2, y }, { x: 13, y });
  return withHot(out, 13, 12);
})();

// ---------- the wordmark ----------
// Stems are two cells wide, bars one cell high: a high-contrast pixel letter. x-height 7, ascender 3.
const GLYPHS: Record<string, string[]> = {
  h: ["##.....", "##.....", "##.....", "######.", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##"],
  e: [".......", ".......", ".......", ".#####.", "##...##", "##...##", "#######", "##.....", "##.....", ".######"],
  n: [".......", ".......", ".......", "######.", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##"],
  i: ["..", "##", "..", "##", "##", "##", "##", "##", "##", "##"],
  l: ["##", "##", "##", "##", "##", "##", "##", "##", "##", "##"],
};
export const WORD_H = 10;

export const word = (text = "henil", gap = 2): { rows: string[]; w: number } => {
  const rows = Array.from({ length: WORD_H }, () => "");
  [...text].forEach((ch, i) => {
    const g = GLYPHS[ch];
    for (let y = 0; y < WORD_H; y++) rows[y] += g[y] + (i < text.length - 1 ? ".".repeat(gap) : "");
  });
  return { rows, w: rows[0].length };
};

/** Place several pieces of art on one canvas of rows. */
export const compose = (w: number, h: number, parts: { rows: string[]; x: number; y: number }[]) => {
  const grid = Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
  parts.forEach((p) =>
    p.rows.forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch !== "." && grid[p.y + y] && p.x + x < w) grid[p.y + y][p.x + x] = ch;
      }),
    ),
  );
  return grid.map((r) => r.join(""));
};

/** Primary lockup: Bit stands in front of the word, its tail dropping like a descender. */
export const LOCKUP = (() => {
  const wd = word();
  const w = BIT_W + 3 + wd.w;
  return { rows: compose(w, BIT_H, [{ rows: BIT, x: 0, y: 0 }, { rows: wd.rows, x: BIT_W + 3, y: 0 }]), w, h: BIT_H };
})();

/** Stacked lockup: Bit over the word. */
export const STACK = (() => {
  const wd = word();
  const w = wd.w;
  return { rows: compose(w, BIT_H + 4 + WORD_H, [{ rows: BIT, x: Math.floor((w - BIT_W) / 2) + 1, y: 0 }, { rows: wd.rows, x: 0, y: BIT_H + 4 }]), w, h: BIT_H + 4 + WORD_H };
})();
