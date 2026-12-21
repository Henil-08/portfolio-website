"use client";

// The mark on a canvas, at a whole-number cell size and nothing else. Live marks blink on their
// own clock, watch the pointer, and when the pointer is still they keep an eye on Tuck instead.
import { useEffect, useRef } from "react";
import { fit, reduced, sub } from "./draw";
import { compose, CURL, HOOD, LEGS, PEEP, THEMES, type Grid, type Look, type MarkTheme } from "./hood";
import { POS, type Pos } from "./Tuck";

const GRIDS = { hood: HOOD, curl: CURL, peep: PEEP, legs: LEGS } satisfies Record<string, Grid>;
export type MarkName = keyof typeof GRIDS;

export type MarkProps = {
  name?: MarkName;
  cell?: number;
  theme?: MarkTheme;
  /** fill the background with the theme's ground */
  tile?: boolean;
  /** cells of padding around the 16×16 drawing (only with tile) */
  pad?: number;
  live?: boolean;
  /** force a look (motion demos) */
  look?: Look;
  tip?: boolean;
  /** a scripted loop for the motion demos */
  loop?: "blink" | "look" | "tip" | "nod";
  /** draw the construction grid over it */
  grid?: boolean;
  className?: string;
  label?: string;
};

export default function Mark({ name = "hood", cell = 8, theme = "chalk", tile = false, pad = 0, live = false, look, tip, loop, grid = false, className, label }: MarkProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const n = 16 + (tile ? pad * 2 : 0);
    const W = n * cell;
    const th = THEMES[theme];
    const base = GRIDS[name];
    const off = tile ? pad * cell : 0;

    const paint = (g: Grid) => {
      const ctx = fit(c, W, W);
      ctx.clearRect(0, 0, W, W);
      if (tile) {
        ctx.fillStyle = th.bg;
        ctx.fillRect(0, 0, W, W);
      }
      g.forEach((row, y) =>
        [...row].forEach((k, x) => {
          if (k === ".") return;
          const col = th.paint[k];
          if (col === null) return;
          ctx.fillStyle = col ?? "#f0f";
          ctx.fillRect(off + x * cell, off + y * cell, cell, cell);
        }),
      );
      if (grid) {
        ctx.fillStyle = theme === "pitch" || theme === "iris" || theme === "oneLight" ? "rgba(236,234,228,.22)" : "rgba(19,19,24,.16)";
        for (let i = 0; i <= 16; i++) {
          ctx.fillRect(off + i * cell, off, 1, 16 * cell);
          ctx.fillRect(off, off + i * cell, 16 * cell, 1);
        }
      }
    };

    const still = reduced();
    if (!live && !loop) {
      paint(compose(base, { look, tip }));
      return;
    }
    if (still) {
      paint(compose(base, { look: look ?? "calm", tip }));
      return;
    }

    // live state
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "60px" });
    io.observe(c);
    const pointer = { x: 0, y: 0, at: -99 };
    const tuck = { x: 0, y: 0, at: -99, mode: "" };
    let tipUntil = 0;
    let clock = 0;
    let lastDrawn = "";
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = clock;
    };
    const onPos = (e: Event) => {
      const p = (e as CustomEvent<Pos>).detail;
      if ((p.mode === "fall" && tuck.mode !== "fall") || (p.mode === "carried" && tuck.mode !== "carried")) tipUntil = clock + 0.9;
      tuck.x = p.x - scrollX;
      tuck.y = p.y - scrollY - 40;
      tuck.mode = p.mode;
      tuck.at = clock;
    };
    const onDown = () => (tipUntil = clock + 0.7);
    if (live) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener(POS, onPos);
      c.addEventListener("pointerdown", onDown);
    }

    const lookAt = (x: number, y: number): Look => {
      const r = c.getBoundingClientRect();
      const cx = r.left + r.width * 0.68;
      const cy = r.top + r.height * 0.55;
      const dx = x - cx;
      const dy = y - cy;
      if (Math.hypot(dx, dy) < r.width * 0.2) return "calm";
      if (dy < -Math.abs(dx) * 0.9) return "up";
      if (dy > Math.abs(dx) * 0.9) return "down";
      return dx > 0 ? "right" : "left";
    };

    const stop = sub((t) => {
      clock = t;
      if (!visible) return;
      let l: Look = look ?? "calm";
      let up = tip ?? false;
      if (loop === "blink") l = t % 2.4 < 0.14 ? "blink" : "calm";
      else if (loop === "look") l = (["calm", "right", "right", "calm", "left", "up", "calm", "down"] as Look[])[Math.floor(t / 0.6) % 8];
      else if (loop === "tip") {
        up = t % 2.6 < 0.7;
        l = up ? "up" : "calm";
      } else if (loop === "nod") l = t % 3 < 0.9 ? "happy" : t % 3 < 1.04 ? "blink" : "calm";
      else if (live) {
        const blink = t % 4.3 < 0.12 || t % 6.7 < 0.1;
        if (clock - pointer.at < 2.5) l = lookAt(pointer.x, pointer.y);
        else if (clock - tuck.at < 2.5) l = lookAt(tuck.x, tuck.y);
        if (blink) l = "blink";
        if (clock < tipUntil) {
          up = true;
          l = "up";
        }
      }
      const key = `${l}${up}`;
      if (key === lastDrawn) return;
      lastDrawn = key;
      paint(compose(base, { look: l, tip: up }));
    });
    paint(compose(base, { look: look ?? "calm", tip }));
    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener(POS, onPos);
      c.removeEventListener("pointerdown", onDown);
    };
  }, [name, cell, theme, tile, pad, live, look, tip, loop, grid]);

  const n = 16 + (tile ? pad * 2 : 0);
  return (
    <canvas
      ref={ref}
      className={`tx-mark ${className ?? ""}`}
      style={{ width: n * cell, height: n * cell }}
      role={label === "" ? undefined : "img"}
      aria-hidden={label === "" ? true : undefined}
      aria-label={label === "" ? undefined : (label ?? "The mark: Tuck's hood")}
    />
  );
}
