"use client";

// Bit, the pixel mascot (sprite.ts), drawn on a canvas at whole-pixel scale. It arrives the way a
// diffusion model draws: every cell starts as noise and settles to its colour over `steps`, in a
// random order, then it idles (blinks, glances) and talks while hovered. Reduced motion: no
// denoise, no idle loop. `palette` maps the sprite's letters to colours, so each route paints it.
import { useEffect, useRef } from "react";
import { BASE, H, W, frame } from "./sprite";

export type Palette = Record<string, string>;
export const BIT_PALETTE: Palette = { K: "#111114", H: "#3a3a42", S: "#d6a07a", D: "#b27a5a", W: "#faf8f4", N: "#1b274a", L: "#34467a" };

type Props = {
  scale?: number;
  palette?: Palette;
  /** colours the noise is drawn from */
  noise?: string[];
  /** ms for noise → signal (0: no denoise) */
  denoise?: number;
  /** bump to run the denoise again */
  run?: number;
  className?: string;
  label?: string;
  /** called with the step (0..50) while denoising */
  onStep?: (step: number) => void;
  /** crop to the head (the app icon) */
  head?: boolean;
};

const STEPS = 50;

export default function Bit({ scale = 8, palette = BIT_PALETTE, noise, denoise = 1400, run = 0, className, label = "Bit, a pixel portrait of Henil", onStep, head }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hover = useRef(false);
  const rows = head ? 22 : H;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * scale * dpr;
    c.height = rows * scale * dpr;
    const g = c.getContext("2d")!;
    g.imageSmoothingEnabled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells: [number, number][] = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) if (BASE[y][x] !== ".") cells.push([x, y]);
    // each cell's moment of settling, so the image resolves gradually, not in rows
    const order = new Float32Array(cells.length).map(() => Math.random());
    const pool = noise ?? Object.values(palette);
    const px = scale * dpr;

    const draw = (rowsNow: string[], k: number) => {
      g.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < cells.length; i++) {
        const [x, y] = cells[i];
        const settled = k >= order[i];
        const col = settled ? palette[rowsNow[y][x]] : pool[(Math.random() * pool.length) | 0];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x * px, y * px, px, px);
      }
    };

    let raf = 0;
    const t0 = performance.now();
    let nextBlink = t0 + denoise + 1800;
    let blinkUntil = 0;
    let glanceUntil = 0;
    let talkT = 0;
    let lastStep = -1;
    let last = "";
    const loop = (now: number) => {
      const k = reduced || !denoise ? 1 : Math.min(1, (now - t0) / denoise);
      if (k < 1) {
        const e = 1 - Math.pow(1 - k, 2.2);
        draw(frame("idle"), e);
        const s = Math.round(e * STEPS);
        if (s !== lastStep) onStep?.((lastStep = s));
        raf = requestAnimationFrame(loop);
        return;
      }
      if (lastStep !== STEPS) onStep?.((lastStep = STEPS));
      let f = "idle";
      if (now > nextBlink) {
        blinkUntil = now + 130;
        nextBlink = now + 2600 + Math.random() * 2600;
        if (Math.random() < 0.3) glanceUntil = now + 900;
      }
      if (now < blinkUntil) f = "blink";
      else if (now < glanceUntil) f = "left";
      if (hover.current) {
        talkT += 16;
        if (Math.floor(talkT / 140) % 2 === 0) f = "talk";
      }
      if (f !== last) {
        draw(frame(f), 1);
        last = f;
      }
      if (!reduced) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, run, denoise, rows]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={className}
      style={{ width: W * scale, height: rows * scale, imageRendering: "pixelated" }}
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
    />
  );
}
