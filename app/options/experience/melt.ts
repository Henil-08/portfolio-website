import type { Drop, Metal, Word } from "@/components/metal/engine";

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

/** A tube of metal between two points, in page coordinates. Radius 0 hides it. */
export function tube(M: Metal, beads = 64) {
  const all: Drop[] = Array.from({ length: beads }, () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...all);
  return (x0: number, y0: number, x1: number, y1: number, r: number, t: number) => {
    const long = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.min(beads, Math.ceil(long / Math.max(8, Math.min(13, r * 0.5))) + 1);
    const flat = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    all.forEach((d, i) => {
      const u = n > 1 ? i / (n - 1) : 0.5;
      d.x = x0 + (x1 - x0) * u;
      d.y = y0 + (y1 - y0) * u;
      const s = flat ? d.x : d.y;
      const sway = M.still ? 0 : Math.sin(t * 1.1 + s * 0.012) * r * 0.07;
      if (flat) d.y += sway;
      else d.x += sway;
      d.r = i < n && r > 0.5 ? r * (M.still ? 1 : 1 + 0.06 * Math.sin(s * 0.021 - t * 1.4)) : 0;
    });
  };
}

/** Every job on a line from left to right, each as long as it lasted: the chosen one swells, today's
 *  runs off the page, and at first they pour in from the oldest on. `thin` and `fat` are radii. */
export function pieces(M: Metal, selector: string, thin: number, fat: number) {
  const all = [...document.querySelectorAll<HTMLElement>(selector)].map((el) => ({ el, draw: tube(M), r: 0, v: 0, open: M.still ? 1 : 0 }));
  let since = 0;
  return (dt: number, t: number) => {
    since += dt;
    const step = Math.min(dt, 0.02);
    all.forEach((p, k) => {
      const b = p.el.getBoundingClientRect();
      const now = p.el.dataset.now === "";
      if (since > (all.length - 1 - k) * 0.28) p.open = Math.min(1, p.open + dt * 1.5);
      const want = Math.min(now ? 99 : b.width / 2 + 3, p.el.getAttribute("aria-pressed") === "true" ? fat : thin) * (innerWidth > 820 ? 1 : 0.72);
      if (M.still) p.r = want;
      p.v += ((want - p.r) * 170 - p.v * 15) * step;
      p.r += p.v * step;
      const y = b.top + b.height / 2 + M.sy;
      const from = b.left + p.r;
      const long = Math.max(0, b.width + (now ? 120 : 0) - p.r * 2) * (1 - (1 - p.open) ** 3);
      p.draw(from, y, from + long, y, p.open ? p.r : 0, t);
    });
  };
}
