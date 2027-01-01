"use client";

// B. Word. Each paper is one word of metal, as big as the window. You scroll, it melts into the next one.
import { useEffect, useState } from "react";
import type { Metal, Word as Metalword } from "@/components/metal/engine";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import { MORE } from "./more";
import { Facts, Top } from "./parts";
import "./page.css";

/** Melts a metal word into another one, letter by letter. Its element has room for the longest. */
function melt(M: Metal, g: Metalword, want: string, dt: number) {
  g.letters.forEach((l, i) => {
    const c = want[i];
    const up = c ? 1 : 0;
    l.dur = 0.65;
    l.k = M.still ? up : l.k + (up - l.k) * (1 - Math.exp(-dt * 9));
    l.grow = M.still ? up : l.grow + Math.max(-dt * 3.6, Math.min(dt * 2.2, up - l.grow));
    if (!c || c === (l.cb ?? l.ch) || l.t < 1) return;
    M.redraw(l, c);
    if (M.still) l.t = 1;
    else M.hit(l.x + (l.w * g.em) / 2, l.y - g.em * 0.35 - M.sy, g.em * 0.16, 0.7);
  });
  const r = g.el.getBoundingClientRect();
  g.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
  M.layout(g);
}

const through = () => {
  const b = document.querySelector(".wd")!.getBoundingClientRect();
  return { top: b.top + scrollY, each: (b.height - innerHeight) / 6, b };
};

export default function Word({ works, scholar }: { works: Work[]; scholar: string }) {
  const [at, setAt] = useState(0);
  const w = works[at];
  useEffect(() => {
    const see = () => {
      const { b, each } = through();
      setAt(Math.max(0, Math.min(works.length - 1, Math.round(-b.top / each))));
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, [works]);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig((M) => {
        const word = M.words.find((g) => g.el.id === "word")!;
        const drops = twoDrops(M, 1.3);
        const tabs = document.querySelector(".wd-tabs")!;
        return (dt) => {
          melt(M, word, word.el.dataset.want!, dt);
          const r = tabs.querySelector("[aria-current]")!.getBoundingClientRect();
          const on = tabs.getBoundingClientRect();
          const s = innerWidth > 820 ? 1 : 0.64;
          drops([0, 1].map((i) => [r.left + (10 + i * 22) * s, r.top + r.height / 2 + M.sy, 6.5 * s]), dt, [on.left, on.top + M.sy]);
        };
      }),
    [],
  );
  const go = (i: number) => {
    const { top, each } = through();
    scrollTo({ top: top + each * i + 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section className="rp" style={{ paddingBottom: 0 }}>
      <Spare shapes={Object.values(MORE).map((m) => m.word).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="wd">
        <div>
          <div id="word" data-metal="Noise" data-want={MORE[w.id].word} aria-hidden="true" />
          <div className="wd-say" key={w.id}>
            <h2>{w.title}</h2>
            <div>
              <p>{w.about}</p>
              <Facts w={w} />
            </div>
          </div>
          <div className="wd-tabs">
            {works.map((x, i) => (
              <button key={x.id} aria-current={i === at ? "true" : undefined} onClick={() => go(i)}>
                {MORE[x.id].word}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
