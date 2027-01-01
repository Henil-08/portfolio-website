"use client";

// O. The whole story is one paragraph, written like a letter, with my pictures sitting in the sentences.
// One ring of metal goes from picture to picture as you read. Point at one and it opens.
import { Fragment } from "react";
import type { Metal } from "@/components/metal/engine";
import { slab } from "@/components/metal/rig";
import { tube } from "@/components/metal/melt";
import { type Homes, smooth } from "./metal";
import Picture from "./Picture";
import { FULL, moments } from "./tale";
import "./story.css";

// what's in brackets is the id of a picture
const TEXT = `In 2019 I started studying electronics at Nirma University in Ahmedabad. [nirma] I captained our student team's solar
car, [car] and it had to see the track and steer by itself. That's how I found machine learning. Still a student, I became the
founding ML engineer at Hyperlab. [hyperlab] Then I wanted to go deeper, so I moved to Boston [boston] for a master's. I taught,
and I did research on making RAG answer faster. [research] After a lot of interviews I interned at Edlight, and then at Waters. [interviews]
Now I'm there full time, building agents`;

export default function Letter() {
  return (
    <section className="tl lt" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <p>
        {TEXT.split(/\s+/).map((w, i) => {
          const m = w[0] === "[" ? moments.find((q) => `[${q.id}]` === w) : null;
          return (
            <Fragment key={i}>
              {m ? (
                <button className="lt-pic" aria-label={`Picture: ${m.stand}`}>
                  <Picture m={m} />
                </button>
              ) : (
                <span className="lt-w">{w}</span>
              )}{" "}
            </Fragment>
          );
        })}
        <i id="lt-end" />
      </p>
      <a className="btn" href={FULL}>
        See everything I did
      </a>
    </section>
  );
}

export function letterStep(M: Metal) {
  const words = [...document.querySelectorAll<HTMLElement>(".lt-w, .lt-pic")];
  const pics = [...document.querySelectorAll<HTMLElement>(".lt-pic")];
  const end = document.getElementById("lt-end")!;
  const pour = slab(M, 9); // around one that's open
  const ring = tube(M, 40); // around the one you're at
  const at = { x: 0, y: 0, vx: 0, vy: 0, r: 0, set: false };
  return (dt: number, t: number): Homes => {
    const H = innerHeight;
    const shown = M.still ? null : words.map((w) => w.getBoundingClientRect());
    // a line arrives as it comes up the window, from its first word to its last
    shown?.forEach((r, i) => {
      const u = smooth(0.97, 0.87, (r.top + r.left * 0.09) / H);
      words[i].style.opacity = String(u);
    });
    for (const p of pics) {
      const r = p.getBoundingClientRect();
      if (!p.matches(":hover,:focus-visible")) p.style.transformOrigin = `${((r.left + r.width / 2) / innerWidth) * 100}% 50%`;
    }
    const open = pics.find((p) => p.matches(":hover,:focus-visible"));
    const read = pics.findLast((p) => p.getBoundingClientRect().top < H * 0.6) ?? null;
    pour(open ?? null, dt, t);
    const r = read?.getBoundingClientRect();
    if (r) {
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2 + M.sy];
      if (!at.set || M.still) Object.assign(at, { x, y, set: true });
      const step = Math.min(dt, 0.02);
      at.vx += ((x - at.x) * 150 - at.vx * 19) * step;
      at.vy += ((y - at.y) * 150 - at.vy * 19) * step;
      at.x += at.vx * step;
      at.y += at.vy * step;
    }
    const thick = read && !open ? read.offsetHeight / 2 + (innerWidth > 820 ? 5 : 3) : 0;
    at.r = M.still ? thick : at.r + (thick - at.r) * (1 - Math.exp(-dt * 10));
    const half = read ? (read.offsetWidth - read.offsetHeight) / 2 : 0;
    ring(at.x - half, at.y, at.x + half, at.y, at.r, t);
    const e = end.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(end).fontSize);
    const btn = document.querySelector(".lt .btn:is(:hover,:focus-visible)")?.getBoundingClientRect();
    if (btn) return [0, 1].map((k) => [btn.left + 32 + k * 32, btn.top + btn.height / 2 + M.sy, 10]);
    // the two of them are its full stop
    return [0, 1].map((k) => [e.left + em * 0.17, e.bottom - em * 0.13 + M.sy, e.top < H * 0.88 ? em * (0.085 - k * 0.02) : 0]);
  };
}
