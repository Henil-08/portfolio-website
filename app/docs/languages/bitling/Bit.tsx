"use client";

// Bit, live. A canvas sprite on a 16 × 16 stage. Changing state never cross-fades: every cell
// travels on the grid to its new place, so Bit rebuilds itself into the next icon. The hot pixel
// always travels to the hot pixel, which is how you know it is still Bit.
import { useEffect, useRef } from "react";
import { CHECK, CROSS, EMPTY, QUESTION, STAGE, bitCells, ringCells, type Cell, type Gaze } from "./sprites";

export type BitState = "idle" | "wave" | "think" | "load" | "done" | "error" | "empty" | "lost";

export const STATES: { id: BitState; label: string; note: string }[] = [
  { id: "idle", label: "Idle", note: "waiting, blinks" },
  { id: "wave", label: "Wave", note: "hello" },
  { id: "think", label: "Thinking", note: "working on it" },
  { id: "load", label: "Loading", note: "the eye runs the ring" },
  { id: "done", label: "Success", note: "done" },
  { id: "error", label: "Error", note: "that failed" },
  { id: "empty", label: "Empty", note: "nothing here yet" },
  { id: "lost", label: "Lost", note: "404" },
];

const FPS = 12; // Bit lives on twelves. The UI around it stays smooth.
const MORPH_MS = 620;

/** One frame of a state, at a local tick. */
function frame(state: BitState, t: number, gaze: Gaze, hop: boolean): Cell[] {
  const oy = hop ? 0 : 1;
  switch (state) {
    case "idle": {
      const blink = t % 44 === 30 || t % 44 === 31;
      const tap = t % 70 >= 50 && t % 70 < 54;
      return bitCells(3, oy, gaze, blink).map((c) => (tap && c.y - oy >= 11 ? { ...c, x: c.x + 1 } : c));
    }
    case "wave": {
      const lean = Math.floor(t / 3) % 2 === 1;
      return bitCells(3, lean ? 0 : 1, "right").map((c) => (lean && c.y <= 5 ? { ...c, x: c.x + 1 } : c));
    }
    case "think": {
      const lit = Math.floor(t / 4) % 4;
      const dots: Cell[] = [11, 13, 15].filter((_, k) => k < lit).map((x) => ({ x, y: 2 }));
      return [...bitCells(1, 2, "up", t % 50 === 40), ...dots];
    }
    case "load":
      return ringCells(Math.floor(t / 1.5) % 8);
    case "done":
      return CHECK.map((c) => (c.hot && t % 36 > 31 ? { x: c.x, y: c.y } : c));
    case "error": {
      const k = t < 8 ? [1, -1, 1, -1, 1, 0, 0, 0][t] : 0;
      return CROSS.map((c) => ({ ...c, x: c.x + k }));
    }
    case "empty":
      return EMPTY.map((c) => (c.hot && t % 24 >= 18 ? { x: c.x, y: c.y } : c));
    case "lost":
      return QUESTION.map((c) => (c.hot && t % 20 >= 14 ? { x: c.x, y: c.y } : c));
  }
}

type Mover = { ax: number; ay: number; bx: number; by: number; ah: boolean; bh: boolean; d: number };

/** Pair every cell of A with one of B so the picture rebuilds instead of fading. */
function pair(A: Cell[], B: Cell[]): Mover[] {
  const sort = (cs: Cell[]) => [...cs].sort((p, q) => p.y - q.y || p.x - q.x);
  const ah = A.filter((c) => c.hot);
  const bh = B.filter((c) => c.hot);
  const a = sort(A.filter((c) => !c.hot));
  const b = sort(B.filter((c) => !c.hot));
  const movers: Mover[] = [];
  const add = (p: Cell, q: Cell) => movers.push({ ax: p.x, ay: p.y, bx: q.x, by: q.y, ah: !!p.hot, bh: !!q.hot, d: 0 });
  ah.forEach((p, i) => add(p, bh[i % Math.max(1, bh.length)] ?? b[0] ?? p));
  bh.forEach((q, i) => i >= ah.length && add(ah[0] ?? a[0] ?? q, q));
  if (a.length && b.length) {
    const hit = new Set<number>();
    a.forEach((p, i) => {
      const j = Math.floor((i * b.length) / a.length);
      hit.add(j);
      add(p, b[j]);
    });
    b.forEach((q, j) => !hit.has(j) && add(a[Math.floor((j * a.length) / b.length)], q));
  } else b.forEach((q) => add(q, q));
  const max = Math.max(1, ...movers.map((m) => Math.hypot(m.bx - m.ax, m.by - m.ay)));
  movers.forEach((m, i) => (m.d = 0.3 * (Math.hypot(m.bx - m.ax, m.by - m.ay) / max) + 0.06 * ((i * 7) % 5) / 5));
  return movers;
}

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export default function Bit({
  state = "idle",
  cell = 8,
  follow = false,
  grid = false,
  outline = false,
  className,
  label = "Bit",
}: {
  state?: BitState;
  cell?: number;
  follow?: boolean;
  grid?: boolean;
  /** A paper keyline around every cell, like a real pointer, so Bit reads on any surface. */
  outline?: boolean;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ state, gaze: "mid" as Gaze, hopUntil: -1 });

  useEffect(() => {
    live.current.state = state;
  }, [state]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = STAGE * cell;
    cv.width = px * dpr;
    cv.height = px * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    let raf = 0;
    let visible = true;
    let tick = 0; // global tick at FPS
    let local = 0; // tick inside the current state
    let shown: Cell[] = frame(live.current.state, 0, "mid", false);
    let morph: { movers: Mover[]; t0: number } | null = null;
    let lastTick = performance.now();
    let current = live.current.state;

    const draw = (cells: { x: number; y: number; hot: boolean }[]) => {
      const cs = getComputedStyle(cv);
      const ink = cs.getPropertyValue("--bt-bit").trim() || "#0e0e0d";
      const hot = cs.getPropertyValue("--bt-hot").trim() || "#ff5a1f";
      ctx.clearRect(0, 0, px, px);
      if (grid) {
        ctx.fillStyle = cs.getPropertyValue("--bt-gridline").trim() || "rgba(0,0,0,.08)";
        for (let i = 0; i <= STAGE; i++) {
          ctx.fillRect(i * cell - (i === STAGE ? 1 : 0), 0, 1, px);
          ctx.fillRect(0, i * cell - (i === STAGE ? 1 : 0), px, 1);
        }
      }
      if (outline) {
        const o = Math.max(1, Math.round(cell / 2));
        ctx.fillStyle = cs.getPropertyValue("--bg").trim() || "#f7f6f2";
        cells.forEach((c) => ctx.fillRect(c.x * cell - o, c.y * cell - o, cell + o * 2, cell + o * 2));
      }
      ctx.fillStyle = ink;
      cells.forEach((c) => !c.hot && ctx.fillRect(c.x * cell, c.y * cell, cell, cell));
      ctx.fillStyle = hot;
      cells.forEach((c) => c.hot && ctx.fillRect(c.x * cell, c.y * cell, cell, cell));
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const L = live.current;
      if (L.state !== current) {
        // Rebuild: from what is on screen now to the first frame of the next state.
        const to = frame(L.state, 0, L.gaze, false);
        current = L.state;
        local = 0;
        if (reduce) {
          shown = to;
          morph = null;
        } else morph = { movers: pair(shown, to), t0: now };
      }
      if (morph) {
        const k = Math.min(1, (now - morph.t0) / MORPH_MS);
        // Quantised to 24 fps so the rebuild reads as frames, not a blur.
        const kq = Math.floor(k * MORPH_MS / 41.6) * 41.6 / MORPH_MS;
        const cells = morph.movers.map((m) => {
          const p = ease(Math.max(0, Math.min(1, (kq - m.d) / (1 - 0.36))));
          return { x: Math.round(m.ax + (m.bx - m.ax) * p), y: Math.round(m.ay + (m.by - m.ay) * p), hot: p < 0.5 ? m.ah : m.bh };
        });
        draw(cells);
        if (k >= 1) {
          morph = null;
          shown = frame(current, 0, L.gaze, false);
          lastTick = now;
        }
        return;
      }
      if (now - lastTick < 1000 / FPS) return;
      lastTick = now;
      tick++;
      local++;
      if (reduce && local > 1) return;
      const hop = tick < L.hopUntil;
      shown = frame(current, reduce ? 0 : local, L.gaze, hop);
      draw(shown.map((c) => ({ ...c, hot: !!c.hot })));
    };
    draw(shown.map((c) => ({ ...c, hot: !!c.hot })));
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const onMove = (e: PointerEvent) => {
      if (!follow) return;
      const r = cv.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 3);
      const d = Math.hypot(dx, dy);
      live.current.gaze = d < r.width * 0.35 ? "mid" : Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? "up" : "down") : dx > 0 ? "right" : dy < 0 ? "up" : "mid";
    };
    const onClick = () => (live.current.hopUntil = tick + 3);
    window.addEventListener("pointermove", onMove, { passive: true });
    cv.addEventListener("click", onClick);
    // Theme flips change the colours, not the state: repaint on the next tick.
    const mo = new MutationObserver(() => (lastTick = 0));
    const themed = cv.closest("[data-theme]");
    if (themed) mo.observe(themed, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      cv.removeEventListener("click", onClick);
    };
  }, [cell, follow, grid, outline]);

  return <canvas ref={ref} className={`bt-bit ${className ?? ""}`} style={{ width: STAGE * cell, height: STAGE * cell }} role="img" aria-label={label} />;
}
