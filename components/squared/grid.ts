// The mark, as cells. Drawn on a 16 × 16 grid so the favicon is the drawing itself, not a
// reduction of it. Key: H hood (patina) · F face (iron) · E eye (paper) · S scarf (rhodamine) ·
// T tassel (rhodamine). The same cells give the pixel mark, the cut-paper mark (each colour is
// one piece of paper, traced as a single outline) and the printed stamp.

import { INK } from "./tokens";

export type Grid = string[];

export const HOOD: Grid = [
  "................",
  "................",
  "...HHHHHHH......",
  ".HHHHHHHHHHH....",
  "HHH..HHHHHHHH...",
  "HH..HHHHHHHHHH..",
  "TT..HHHFFFFFFHH.",
  "TT..HHFFFFFFFFH.",
  "....HHFEFFFEFFH.",
  "....HHFEFFFEFFH.",
  "....HHFFFFFFFFH.",
  "....HHHFFFFFFHH.",
  ".....HHHHHHHHH..",
  "....SSSSSSSSSSS.",
  "....SSSSSSSSSSS.",
  "................",
];

/** Blink: the eyes drop to one row. */
export const HOOD_BLINK: Grid = HOOD.map((r, y) => (y === 8 ? r.replaceAll("E", "F") : r));

// Explorations that lost. Kept on the page with the reason.
export const CURL: Grid = [
  "................",
  "................",
  "....HHHHHH......",
  "...HHHHHHHH.....",
  "..HHH....HHH....",
  "..HH......HH....",
  "..HH..HH..HH....",
  "..HH..HHHHHH....",
  "..HH..HHHHH.....",
  "..HH............",
  "..HHH...........",
  "...HHHHHH.......",
  "....HHHHH.......",
  "................",
  "................",
  "................",
];

export const HOLLOW: Grid = [
  "................",
  "................",
  "................",
  "....FFFFFFFF....",
  "...FFFFFFFFFF...",
  "..FFFFFFFFFFFF..",
  "..FFFFFFFFFFFF..",
  "..FFFEEFFEEFFF..",
  "..FFFEEFFEEFFF..",
  "..FFFFFFFFFFFF..",
  "..FFFFFFFFFFFF..",
  "...FFFFFFFFFF...",
  "....FFFFFFFF....",
  "................",
  "................",
  "................",
];

/** Cell key -> CSS ink, for marks drawn inside `.sq`. */
export const MARK_INK: Record<string, string> = {
  H: "var(--sq-patina)",
  F: "var(--sq-iron)",
  E: "var(--sq-sticker)",
  S: "var(--sq-rhod)",
  T: "var(--sq-rhod)",
};
/** Cell key -> hex, for marks drawn outside CSS (canvas, exported files). */
export const MARK_HEX: Record<string, string> = { H: INK.patina, F: INK.iron, E: INK.sticker, S: INK.rhod, T: INK.rhod };

export type Px = { x: number; y: number; k: string };
export const cellsOf = (g: Grid): Px[] => g.flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x, y, k }])));

/**
 * One outline around every cell whose key is in `keys`: the scissor line for that colour's piece
 * of paper. Walks the boundary edges of the cell set and chains them into closed loops (holes
 * come out as their own loops, so fill-rule evenodd punches them).
 */
export function trace(g: Grid, keys: string): string {
  const on = (x: number, y: number) => y >= 0 && y < g.length && x >= 0 && x < g[y].length && keys.includes(g[y][x]);
  const next = new Map<string, [number, number]>();
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g[y].length; x++) {
      if (!on(x, y)) continue;
      // clockwise edges with the filled cell on the right
      if (!on(x, y - 1)) next.set(`${x},${y}`, [x + 1, y]);
      if (!on(x + 1, y)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
      if (!on(x, y + 1)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
      if (!on(x - 1, y)) next.set(`${x},${y + 1}`, [x, y]);
    }
  let d = "";
  const seen = new Set<string>();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    let k = start;
    const pts: [number, number][] = [];
    while (!seen.has(k)) {
      seen.add(k);
      const [x, y] = k.split(",").map(Number);
      pts.push([x, y]);
      const n = next.get(k);
      if (!n) break;
      k = `${n[0]},${n[1]}`;
    }
    // drop the points in the middle of straight runs
    const keep = pts.filter((p, i) => {
      const a = pts[(i - 1 + pts.length) % pts.length];
      const b = pts[(i + 1) % pts.length];
      return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
    });
    d += `M${keep.map((p) => p.join(",")).join("L")}Z`;
  }
  return d;
}

/* ------------------------------------------------------------ pixel numerals */

// A 3 × 5 face for numbers before they are printed. Tuck carries these.
const G: Record<string, string[]> = {
  "0": ["###", "#.#", "#.#", "#.#", "###"],
  "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["###", "..#", "###", "#..", "###"],
  "3": ["###", "..#", ".##", "..#", "###"],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"],
  "7": ["###", "..#", "..#", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"],
  "9": ["###", "#.#", "###", "..#", "###"],
  "%": ["#.#", "..#", ".#.", "#..", "#.#"],
  "/": ["..#", "..#", ".#.", "#..", "#.."],
  ".": [".", ".", ".", ".", "#"],
  "+": ["...", ".#.", "###", ".#.", "..."],
  "<": ["..#", ".#.", "#..", ".#.", "..#"],
  s: ["...", ".##", "#..", "..#", "##."],
  h: ["#..", "#..", "###", "#.#", "#.#"],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"],
  "→": ["....", "..#.", "####", "..#.", "...."],
  " ": ["..", "..", "..", "..", ".."],
};

/** Cells for a string in the 3 × 5 face, one blank column between glyphs. */
export function pixelText(s: string): { w: number; h: number; cells: { x: number; y: number }[] } {
  let x = 0;
  const cells: { x: number; y: number }[] = [];
  for (const ch of s) {
    const g = G[ch] ?? G[" "];
    g.forEach((row, y) => [...row].forEach((c, dx) => c === "#" && cells.push({ x: x + dx, y })));
    x += g[0].length + 1;
  }
  return { w: Math.max(0, x - 1), h: 5, cells };
}
