"use client";

// C. The more a paper is cited, the bigger it's set. The two drops are the quotation mark, and go to
// the one you point at.
import { useEffect, useState } from "react";
import type { Piece } from "@/components/metal/engine";
import { drawAgain } from "@/components/metal/melt";
import { rig } from "@/components/metal/rig";
import { QUOTE } from "@/components/metal/shapes";
import About from "./About";
import type { Thing } from "./things";
import "./research.css";

export default function Quoted({ all }: { all: Thing[] }) {
  const sorted = [...all].sort((a, b) => (b.cites ?? 0) - (a.cites ?? 0));
  const most = sorted[0].cites || 1;
  const [at, setAt] = useState(sorted[0].id);
  useEffect(
    () =>
      rig("spare", (M) => {
        const two = [0, 1].map((): Piece & { vx: number; vy: number; ve: number } => ({ ch: QUOTE, cb: QUOTE, t: 0, x: -900, y: 0, em: 0, turn: 0, vx: 0, vy: 0, ve: 0 }));
        M.pieces.push(...two);
        return (dt) => {
          const h = document.querySelector(".qt [data-on] h3")!;
          const b = h.getBoundingClientRect();
          const f = parseFloat(getComputedStyle(h).fontSize);
          const em = f * 1.5;
          const step = Math.min(dt, 0.02);
          two.forEach((p, i) => {
            const x = b.left - f * 1.42 + i * em * 0.47;
            const y = b.top + M.sy + f * 0.62;
            if (p.x < -800 || M.still) Object.assign(p, { x, y, em: M.still ? em : 0 });
            const k = i ? 120 : 165;
            const c = i ? 15 : 17;
            p.vx += ((x - p.x) * k - p.vx * c) * step;
            p.vy += ((y - p.y) * k - p.vy * c) * step;
            p.ve += ((em - p.em) * k - p.ve * c * 1.2) * step;
            p.x += p.vx * step;
            p.y += p.vy * step;
            p.em = Math.max(0, p.em + p.ve * step);
            p.turn = Math.max(-0.5, Math.min(0.5, p.vx / 2600));
          });
        };
      }),
    [],
  );
  useEffect(drawAgain, [at]);
  return (
    <section className="qt" id="research">
      <div id="spare" data-metal="o" data-chars={QUOTE} />
      <h2 className="sr">Research</h2>
      {sorted.map((t) => (
        <article key={t.id} data-on={t.id === at ? "" : undefined} onPointerEnter={() => setAt(t.id)} onFocus={() => setAt(t.id)} style={{ "--big": Math.sqrt((t.cites ?? 0) / most) } as React.CSSProperties}>
          <h3>{t.title}</h3>
          <About t={t} />
        </article>
      ))}
    </section>
  );
}
