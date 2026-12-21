"use client";

// The title. HENIL GAJJAR in our own pixel capitals, with Tuck standing in the gap the short
// first line leaves, or sitting on the second J. The symbol is his head.
import { useEffect, useRef } from "react";
import { cells, fit, frameAt, reduced, sub, tuck } from "./draw";
import { word } from "./letters";
import { ANIM, type Frame } from "./sprites";

export const THEMES = {
  indigo: { bg: "#2B2558", f: "#F2E8D5", x: "#E4572E" },
  bone: { bg: "#F2E8D5", f: "#16122A", x: "#E4572E" },
  ember: { bg: "#E4572E", f: "#F2E8D5", x: "#16122A" },
  mustard: { bg: "#F5C344", f: "#16122A", x: "#E4572E" },
  moss: { bg: "#2E6A4F", f: "#F2E8D5", x: "#16122A" },
} as const;
export type Theme = keyof typeof THEMES;

/** One line of lettering that fills its parent at a whole-number cell size. */
export function Wordmark({ text, fit: fitText, max = 16, min = 4, theme = "indigo", className, label }: { text: string; fit?: string; max?: number; min?: number; theme?: Theme; className?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const run = word(text);
    const sizer = fitText ? word(fitText) : run;
    const parent = c.parentElement!.parentElement ?? c.parentElement!;
    const draw = () => {
      const cell = Math.max(min, Math.min(max, Math.floor(parent.clientWidth / sizer.w)));
      const W = run.w * cell;
      const H = run.h * cell;
      c.style.width = `${W}px`;
      c.style.height = `${H}px`;
      const ctx = fit(c, W, H);
      ctx.clearRect(0, 0, W, H);
      cells(ctx, run.cells, 0, 0, cell, { paint: THEMES[theme] });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [text, fitText, max, min, theme]);
  return <canvas ref={ref} className={`pl-word ${className ?? ""}`} role="img" aria-label={label ?? text} />;
}

type Kind = "stacked" | "line" | "symbol";

const L1 = word("HENIL");
const L2 = word("GAJJAR");
const ONE = word("HENIL GAJJAR");

// Letters sit on a grid three times coarser than Tuck's, so he stands about one capital tall.
const K = 3;

/** Where everything sits, in Tuck cells. */
function layout(kind: Kind) {
  if (kind === "stacked") {
    const r = L2.letters[5];
    const top = 12 * K;
    return { w: L2.w * K, h: top + L2.h * K, oy: 0, runs: [{ run: L1, x: 0, y: 0 }, { run: L2, x: 0, y: top }], tuck: { x: (r.x + 3) * K - 11, y: top - 20, flip: true, anim: "idle" } };
  }
  if (kind === "line") {
    const j = ONE.letters[9];
    return { w: ONE.w * K, h: 20 + ONE.h * K, oy: 20, runs: [{ run: ONE, x: 0, y: 0 }], tuck: { x: (j.x + 4.5) * K - 13, y: -20, flip: false, anim: "sit" } };
  }
  return { w: 22, h: 14, oy: 0, runs: [], tuck: { x: 0, y: 0, flip: false, anim: "idle" } };
}

export function Lockup({ kind = "stacked", theme = "indigo", cell = 6, live = true, tile = false, label }: { kind?: Kind; theme?: Theme; cell?: number; live?: boolean; tile?: boolean; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const L = layout(kind);
    const pad = kind === "symbol" ? 0 : 2;
    const W = (L.w + pad * 2) * cell;
    const H = (L.h + pad) * cell;
    const paint = THEMES[theme];
    const head: Frame = { ...ANIM.idle.frames[0], cells: ANIM.idle.frames[0].cells.filter((q) => q.y <= 12) };
    const paintAt = (t: number) => {
      const ctx = fit(c, W, H);
      ctx.clearRect(0, 0, W, H);
      if (tile) {
        ctx.fillStyle = paint.bg;
        ctx.fillRect(0, 0, W, H);
      }
      const ox = pad * cell;
      const oy = L.oy * cell;
      for (const r of L.runs) cells(ctx, r.run.cells, ox + r.x * cell, oy + r.y * cell, cell * K, { paint });
      const blink = t % 4.2 < 0.13 || (t % 7.9 > 3 && t % 7.9 < 3.1);
      const lookUp = t % 9 > 6 && t % 9 < 7.4;
      if (kind === "symbol") {
        tuck(ctx, head, 0, oy, cell, { expr: blink ? "blink" : lookUp ? "up" : undefined });
        return;
      }
      const f = frameAt(L.tuck.anim, 0);
      tuck(ctx, f, ox + Math.round(L.tuck.x) * cell, oy + L.tuck.y * cell, cell, { flip: L.tuck.flip, expr: blink ? "blink" : lookUp ? "up" : undefined });
    };
    c.style.width = `${W}px`;
    c.style.height = `${H}px`;
    paintAt(0);
    if (!live || reduced()) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    const off = sub((t) => visible && paintAt(t));
    return () => {
      off();
      io.disconnect();
    };
  }, [kind, theme, cell, live, tile]);
  return <canvas ref={ref} className="pl-lockup" role="img" aria-label={label ?? (kind === "symbol" ? "Tuck, the symbol" : "Henil Gajjar")} />;
}
