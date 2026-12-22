"use client";

// One word that keeps changing, by pixels: the printed word breaks into cells that fall away like
// punched chads, and the next word gathers out of loose cells and settles into print. The cells are
// laid on the word's own box (its glyphs' top and baseline, not the line's), and once they have
// gathered they hold still while the print fades in under them, so the pixels and the type line up.
// It isn't a live region, so a screen reader reads whichever word is there. Still under reduced
// motion.
//
// `pin` holds one word (the hero's "Hiring for", the story's key words); null lets `words` cycle.
import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/squared";
import { crisp, fontOf, sampleText, seeded } from "@/components/squared/pixel-text";

const OUT_MS = 380;
const IN_AT = 200;
const IN_MS = 300;
const SPREAD = 220;
const SETTLE_MS = 200; // the gathered cells fade into the print, in place

export default function Cycle({ words, every = 2400, pin = null }: { words: string[]; every?: number; pin?: string | null }) {
  const [word, setWord] = useState(pin ?? words[0]);
  const [fx, setFx] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef(pin ?? words[0]);
  const raf = useRef(0);
  const runs = useRef(0);

  useEffect(() => {
    const swap = (to: string) => {
      const el = text.current;
      const cv = canvas.current;
      const wrap = box.current;
      const from = shown.current;
      if (!el || !cv || !wrap || to === from) return;
      shown.current = to;
      cancelAnimationFrame(raf.current);
      el.style.opacity = "";
      if (reduced() || document.hidden) {
        setFx(false);
        setWord(to);
        return;
      }
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const cell = Math.max(2, Math.round(size / 15));
      const font = fontOf(el);
      // the word's own box: its top is the glyphs' ascent line, wherever the line box puts it
      const wr = el.getBoundingClientRect();
      const br = wrap.getBoundingClientRect();
      const a = sampleText(from, font, cell, wr.height);
      const b = sampleText(to, font, cell, wr.height);
      const color = cs.color;
      const pad = 48;
      const W = Math.max(a.w, b.w) + pad * 2;
      const H = wr.height + pad * 2;
      const ctx = crisp(cv, W, H);
      cv.style.left = `${wr.left - br.left - pad}px`;
      cv.style.top = `${wr.top - br.top - pad}px`;
      cv.style.opacity = "";
      setFx(true);
      setWord(to);
      const rand = seeded(++runs.current * 97 + 13);
      const out = a.cells.map((c) => ({ ...c, d: (c.x / a.w) * SPREAD * 0.6 + rand() * 120, vx: (rand() - 0.5) * 70, vy: -20 - rand() * 30 }));
      const inn = b.cells.map((c) => ({ ...c, d: IN_AT + (c.x / b.w) * SPREAD + rand() * 90, ox: (rand() - 0.5) * 60, oy: -24 - rand() * 36 }));
      const gathered = IN_AT + SPREAD + 90 + IN_MS;
      const end = gathered + SETTLE_MS;
      let settling = false;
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
        // every cell is home: the print comes up under them and the cells go, nothing moves
        if (t >= gathered) {
          if (!settling) {
            settling = true;
            el.style.opacity = "0";
            setFx(false);
          }
          const f = Math.min(1, (t - gathered) / SETTLE_MS);
          el.style.opacity = String(f);
          cv.style.opacity = String(1 - f);
        }
        if (t < end) raf.current = requestAnimationFrame(draw);
        else {
          ctx.clearRect(0, 0, W, H);
          el.style.opacity = "";
          cv.style.opacity = "";
        }
      };
      raf.current = requestAnimationFrame(draw);
    };

    if (pin) {
      swap(pin);
      return;
    }
    if (reduced()) return;
    let i = Math.max(0, words.indexOf(shown.current));
    const tick = window.setInterval(() => {
      i = (i + 1) % words.length;
      swap(words[i]);
    }, every);
    return () => clearInterval(tick);
  }, [words, every, pin]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <span ref={box} className="cy">
      <span ref={text} className="cy-word" data-fx={fx ? "1" : undefined}>
        {word}
      </span>
      <canvas ref={canvas} className="cy-fx" aria-hidden />
    </span>
  );
}
