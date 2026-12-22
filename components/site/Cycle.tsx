"use client";

// One word that keeps changing, by pixels: the printed word turns into cells, every cell slides
// to its place in the next word, and the next word settles back into print. Cells are paired in
// reading order, so the change sweeps left to right and nothing jumps. The space the word takes
// eases to the new width over the same time. It isn't a live region, so a screen reader reads
// whichever word is there. Still under reduced motion.
//
// `pin` holds one word (the hero's "Hiring for" picks it); null lets the words cycle again.
import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/squared";
import { crisp, fontOf, sampleText, type PxText } from "@/components/squared/pixel-text";

const IN_MS = 140; // print to cells
const MOVE_MS = 620; // cells slide
const STAGGER = 160; // left to right
const OUT_MS = 160; // cells to print

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k: number) => Math.min(1, Math.max(0, k));

export default function Cycle({ words, every = 2600, pin = null }: { words: string[]; every?: number; pin?: string | null }) {
  const [word, setWord] = useState(words[0]);
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef(words[0]);
  const raf = useRef(0);

  useEffect(() => {
    const morph = (to: string) => {
      const el = text.current;
      const cv = canvas.current;
      const wrap = box.current;
      const from = shown.current;
      if (!el || !cv || !wrap || to === from) return;
      shown.current = to;
      cancelAnimationFrame(raf.current);
      if (reduced() || document.hidden) {
        el.style.opacity = "";
        wrap.style.width = "";
        setWord(to);
        return;
      }
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const lh = cs.lineHeight === "normal" ? size * 1.2 : parseFloat(cs.lineHeight);
      const cell = Math.max(2, Math.round(size / 16));
      const font = fontOf(el);
      const a = sampleText(from, font, cell, lh, 0.32);
      const b = sampleText(to, font, cell, lh, 0.32);
      const order = (t: PxText) => [...t.cells].sort((p, q) => p.x - q.x || p.y - q.y);
      const A = order(a);
      const B = order(b);
      const n = Math.max(A.length, B.length, 1);
      const pairs = Array.from({ length: n }, (_, k) => {
        const s = A[Math.floor((k * A.length) / n)] ?? B[0];
        const d = B[Math.floor((k * B.length) / n)] ?? A[0];
        return { sx: s.x, sy: s.y, dx: d.x, dy: d.y, lag: (k / n) * STAGGER, lift: 3 + ((k * 7919) % 7) };
      });

      const pad = 32;
      const W = Math.max(a.w, b.w) + pad * 2;
      const H = lh + pad * 2;
      const ctx = crisp(cv, W, H);
      cv.style.left = `${-pad}px`;
      cv.style.top = `${-pad}px`;
      const color = cs.color;

      // hold the old width, then ease to the new one while the cells move
      const w0 = wrap.getBoundingClientRect().width;
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = font;
      const w1 = m.measureText(to).width;
      wrap.style.width = `${w0}px`;

      const end = IN_MS + STAGGER + MOVE_MS + OUT_MS;
      let swapped = false;
      const t0 = performance.now();
      const draw = (t: number) => {
        const e = t - t0;
        // the print fades into cells, and the next word's print fades back in over them
        const cellsAlpha = Math.min(clamp(e / IN_MS), clamp((end - e) / OUT_MS));
        el.style.opacity = String(1 - cellsAlpha);
        if (!swapped && e >= IN_MS) {
          swapped = true;
          setWord(to);
        }
        wrap.style.width = `${w0 + (w1 - w0) * ease(clamp((e - IN_MS) / (STAGGER + MOVE_MS)))}px`;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = color;
        ctx.globalAlpha = cellsAlpha;
        for (const p of pairs) {
          const k = ease(clamp((e - IN_MS - p.lag) / MOVE_MS));
          ctx.fillRect(pad + p.sx + (p.dx - p.sx) * k, pad + p.sy + (p.dy - p.sy) * k - Math.sin(Math.PI * k) * p.lift, cell, cell);
        }
        if (e < end) raf.current = requestAnimationFrame(draw);
        else {
          ctx.clearRect(0, 0, W, H);
          el.style.opacity = "";
          wrap.style.width = "";
        }
      };
      raf.current = requestAnimationFrame(draw);
    };

    if (pin) {
      morph(pin);
      return;
    }
    if (reduced()) return;
    let i = Math.max(0, words.indexOf(shown.current));
    const tick = window.setInterval(() => {
      i = (i + 1) % words.length;
      morph(words[i]);
    }, every);
    return () => clearInterval(tick);
  }, [words, every, pin]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <span ref={box} className="cy">
      <span ref={text} className="cy-word">
        {word}
      </span>
      <canvas ref={canvas} className="cy-fx" aria-hidden />
    </span>
  );
}
