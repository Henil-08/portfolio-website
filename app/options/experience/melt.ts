import type { Metal, Word } from "@/components/metal/engine";

/** Where the two drops sit beside a line of text: x, y, radius, in page coordinates. */
export const beside = (e: Element | null, M: Metal, r = 7): [number, number, number][] => {
  const b = e?.getBoundingClientRect();
  return [0, 1].map((i) => (b ? [b.left - 46 + i * 26, b.top + Math.min(b.height / 2, 22) + M.sy, b.left > 50 ? r : 0] : [-500, -500, 0]));
};

/** With reduced motion the metal is drawn once per scroll. This draws it again after the page has changed. */
export const drawAgain = () => {
  const soon = requestAnimationFrame(() => dispatchEvent(new Event("scroll")));
  return () => cancelAnimationFrame(soon);
};

/** Melts a metal word into another one, letter by letter. Its element needs room for the longest. */
export function melt(M: Metal, g: Word, want: string, dt: number) {
  g.letters.forEach((l, i) => {
    const c = want[i];
    const up = c ? 1 : 0;
    l.dur = 0.65;
    l.k = M.still ? up : l.k + (up - l.k) * (1 - Math.exp(-dt * 9));
    l.grow = M.still ? up : l.grow + Math.max(-dt * 3.6, Math.min(dt * 2.2, up - l.grow));
    if (!c || c === (l.cb ?? l.ch) || l.t < 1) return;
    M.redraw(l, c);
    if (M.still) l.t = 1;
    else M.hit(l.x + (l.w * g.em) / 2, l.y - g.em * 0.35 - M.sy, g.em * 0.16, 0.7);
  });
  const r = g.el.getBoundingClientRect();
  g.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
  M.layout(g);
}
