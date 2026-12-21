"use client";

// One word that keeps changing, by pixels: the printed word breaks into cells that fall away like
// punched chads, and the next word gathers out of loose cells and settles into print. It isn't a
// live region, so a screen reader reads whichever word is there. Still under reduced motion.
import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/squared";
import { crisp, fontOf, sampleText, seeded } from "@/components/squared/pixel-text";

const OUT_MS = 380;
const IN_AT = 200;
const IN_MS = 300;
const SPREAD = 220;

export default function Cycle({ words, every = 2400 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);
  const [fx, setFx] = useState(false);
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useRef(0);

  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    const tick = window.setInterval(() => {
      const el = word.current;
      const cv = canvas.current;
      if (!el || !cv || document.hidden) return;
      const from = words[at.current];
      at.current = (at.current + 1) % words.length;
      const to = words[at.current];
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const lh = cs.lineHeight === "normal" ? size * 1.2 : parseFloat(cs.lineHeight);
      const cell = Math.max(2, Math.round(size / 15));
      const font = fontOf(el);
      const a = sampleText(from, font, cell, lh);
      const b = sampleText(to, font, cell, lh);
      const color = cs.color;
      const pad = 48;
      const W = Math.max(a.w, b.w) + pad * 2;
      const H = lh + pad * 2;
      const ctx = crisp(cv, W, H);
      cv.style.left = `${-pad}px`;
      cv.style.top = `${-pad}px`;
      setFx(true);
      setI(at.current);
      const rand = seeded(at.current * 97 + 13);
      const out = a.cells.map((c) => ({ ...c, d: (c.x / a.w) * SPREAD * 0.6 + rand() * 120, vx: (rand() - 0.5) * 70, vy: -20 - rand() * 30 }));
      const inn = b.cells.map((c) => ({ ...c, d: IN_AT + (c.x / b.w) * SPREAD + rand() * 90, ox: (rand() - 0.5) * 60, oy: -24 - rand() * 36 }));
      const end = IN_AT + SPREAD + 90 + IN_MS;
      const t0 = performance.now();
      const draw = (now: number) => {
        const t = now - t0;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = color;
        for (const c of out) {
          const k = (t - c.d) / OUT_MS;
          if (k >= 1) continue;
          if (k <= 0) {
            ctx.fillRect(pad + c.x, pad + c.y, cell, cell);
            continue;
          }
          const s = k * (OUT_MS / 1000);
          ctx.globalAlpha = 1 - k;
          ctx.fillRect(pad + c.x + c.vx * s, pad + c.y + c.vy * s + 900 * s * s, cell, cell);
          ctx.globalAlpha = 1;
        }
        for (const c of inn) {
          const k = Math.min(1, (t - c.d) / IN_MS);
          if (k <= 0) continue;
          const e = 1 - (1 - k) ** 3;
          ctx.globalAlpha = k;
          ctx.fillRect(pad + c.x + c.ox * (1 - e), pad + c.y + c.oy * (1 - e), cell, cell);
          ctx.globalAlpha = 1;
        }
        if (t < end) raf = requestAnimationFrame(draw);
        else {
          ctx.clearRect(0, 0, W, H);
          setFx(false);
        }
      };
      raf = requestAnimationFrame(draw);
    }, every);
    return () => {
      clearInterval(tick);
      cancelAnimationFrame(raf);
    };
  }, [words, every]);

  return (
    <span className="cy">
      <span ref={word} className="cy-word" data-fx={fx ? "1" : undefined}>
        {words[i]}
      </span>
      <canvas ref={canvas} className="cy-fx" aria-hidden />
    </span>
  );
}

