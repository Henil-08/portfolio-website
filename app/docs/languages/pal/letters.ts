// The title lettering. Capitals on an 8-row grid, two-cell stems, square shoulders, and one
// quirk: the J's drop two rows below the line and hook back, so GAJJAR always has legs.
import type { Cell } from "./sprites";

const G: Record<string, string[]> = {
  H: ["##..##", "##..##", "##..##", "######", "######", "##..##", "##..##", "##..##"],
  E: ["######", "######", "##....", "#####.", "#####.", "##....", "######", "######"],
  N: ["##..##", "###.##", "######", "######", "##.###", "##..##", "##..##", "##..##"],
  I: ["####", ".##.", ".##.", ".##.", ".##.", ".##.", "####", "####"],
  L: ["##....", "##....", "##....", "##....", "##....", "##....", "######", "######"],
  G: [".#####", "######", "##....", "##.###", "##.###", "##..##", "######", ".####."],
  A: [".####.", "######", "##..##", "##..##", "######", "######", "##..##", "##..##"],
  J: ["..####", "..####", "....##", "....##", "....##", "....##", "....##", "....##", "#..##.", "####.."],
  R: ["#####.", "######", "##..##", "##..##", "#####.", "#####.", "##.##.", "##..##"],
  " ": ["...", "...", "...", "...", "...", "...", "...", "..."],
};

export const GLYPH_H = 8;

export type Run = { cells: Cell[]; w: number; h: number; letters: { ch: string; x: number; w: number }[] };

/** Lay a word out on the grid. Fill is "f"; the two-cell drop shadow is "x". */
export function word(text: string, gap = 1, shadow = 2): Run {
  const fill = new Map<string, Cell>();
  const letters: Run["letters"] = [];
  let x = 0;
  let h = GLYPH_H;
  for (const ch of text) {
    const g = G[ch] ?? G[" "];
    const w = Math.max(...g.map((r) => r.length));
    g.forEach((row, y) => [...row].forEach((c, i) => c === "#" && fill.set(`${x + i},${y}`, { x: x + i, y, k: "f" })));
    letters.push({ ch, x, w });
    h = Math.max(h, g.length);
    x += w + gap;
  }
  const cells: Cell[] = [];
  for (let d = shadow; d >= 1; d--)
    for (const c of fill.values()) {
      const key = `${c.x + d},${c.y + d}`;
      if (!fill.has(key)) cells.push({ x: c.x + d, y: c.y + d, k: "x" });
    }
  cells.push(...fill.values());
  return { cells, w: x - gap + shadow, h: h + shadow, letters };
}
