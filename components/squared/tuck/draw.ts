// Canvas helpers. Everything is drawn as whole cells at an integer scale: no smoothing, no
// sub-pixel positions, no rotation. If Tuck moves, he moves a whole pixel.
// In this world he is also a die-cut sticker: one cell of white paper around his outline, so he
// reads as a printed thing that peeled itself off the sheet.
import { INK } from "../tokens";
import { ANIM, PAL, renderCells, type Cell, type Frame } from "./sprites";

export const AXIS = 22; // mirror line (cells): Tuck's feet sit on x = 11

export type Paint = Record<string, string>;

export function cells(
  ctx: CanvasRenderingContext2D,
  list: Cell[],
  ox: number,
  oy: number,
  s: number,
  opts: { flip?: boolean; paint?: Paint; mono?: string } = {},
) {
  const paint = opts.paint ?? PAL;
  let last = "";
  for (const c of list) {
    const col = opts.mono ?? paint[c.k] ?? PAL[c.k];
    if (!col) continue;
    if (col !== last) {
      ctx.fillStyle = col;
      last = col;
    }
    const x = opts.flip ? AXIS - c.x : c.x;
    ctx.fillRect(Math.round(ox + x * s), Math.round(oy + c.y * s), s, s);
  }
}

export const STICKER = INK.sticker;

/** The die-cut edge: every empty cell that touches the figure (8 ways), one cell wide. */
export function edge(list: Cell[], k = "o"): Cell[] {
  const has = new Set(list.map((c) => `${c.x},${c.y}`));
  const out = new Map<string, Cell>();
  for (const c of list)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const key = `${c.x + dx},${c.y + dy}`;
        if (!has.has(key) && !out.has(key)) out.set(key, { x: c.x + dx, y: c.y + dy, k });
      }
  return [...out.values()];
}

export function tuck(
  ctx: CanvasRenderingContext2D,
  f: Frame,
  ox: number,
  oy: number,
  s: number,
  opts: { flip?: boolean; expr?: string; mono?: string; paint?: Paint; sticker?: boolean } = {},
) {
  const list = renderCells(f, opts.expr);
  if (opts.sticker) cells(ctx, edge(list), ox, oy, s, { flip: opts.flip, mono: STICKER });
  cells(ctx, list, ox, oy, s, opts);
}

export const frameAt = (anim: string, t: number) => {
  const a = ANIM[anim] ?? ANIM.idle;
  const i = Math.floor(t * a.fps);
  return a.frames[a.loop === false ? Math.min(i, a.frames.length - 1) : i % a.frames.length];
};

/** Size a canvas to its CSS box at device pixels and return a context in CSS units. */
export function fit(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One clock for every small canvas on the page; each draws only while it is on screen. The sprites
// are 10 fps, so the clock ticks 20 times a second, not once per screen refresh.
const TICK_MS = 1000 / 20 - 2;
type Tick = (t: number) => void;
const subs = new Set<Tick>();
let raf = 0;
let t0 = 0;
let ticked = -1e9;
const loop = (now: number) => {
  if (!t0) t0 = now;
  if (now - ticked >= TICK_MS) {
    ticked = now;
    subs.forEach((f) => f((now - t0) / 1000));
  }
  raf = subs.size ? requestAnimationFrame(loop) : 0;
};
export const sub = (f: Tick) => {
  subs.add(f);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(f);
  };
};
