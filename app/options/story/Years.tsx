"use client";

// P. One screen that stays. The year is the only metal: its last digit melts into the next as you scroll,
// and the sentence and the picture beside it change with it.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { drawAgain, melt } from "../experience/melt";
import { clamp, type Homes } from "./metal";
import Picture from "./Picture";
import { FULL, type Moment, moments } from "./tale";
import "./story.css";

const pic = (id: string) => moments.find((m) => m.id === id)!;
const waters: Moment = { ...moments[0], id: "waters", stand: "Waters", night: true };
const YEARS: [year: string, text: string, m: Moment][] = [
  ["2019", "I started studying electronics at Nirma University. Our student team's solar car got me into machine learning.", pic("car")],
  ["2022", "Still a student, I became the founding ML engineer at Hyperlab.", pic("hyperlab")],
  ["2023", "I moved to Boston to go deeper. I did my master's there, taught, and did research.", pic("boston")],
  ["2024", "After a lot of interviews, I interned at Edlight.", { ...pic("interviews"), stand: "Edlight" }],
  ["2025", "I spent the summer as an intern at Waters.", { ...waters, night: undefined }],
  ["2026", "I joined Waters full time. I build agents there.", waters],
];

export default function Years() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const see = () => {
      const r = document.getElementById("experience")!.getBoundingClientRect();
      setAt(Math.min(YEARS.length - 1, Math.floor(clamp(-r.top / (r.height - innerHeight)) * YEARS.length)));
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  useEffect(drawAgain, [at]);
  return (
    <section className="tl yr" id="experience">
      <h2 className="sr">Experience</h2>
      <ol className="sr">
        {YEARS.map(([year, text]) => (
          <li key={year}>
            {year}: {text}
          </li>
        ))}
      </ol>
      <div className="yr-pin">
        <div>
          <div id="yr-num" data-metal="2019" data-chars="0123456789" data-want={YEARS[at][0]} aria-hidden="true" />
          <div className="yr-say" aria-hidden="true">
            {YEARS.map(([year, text], i) => (
              <p key={year} data-is={i === at ? "on" : i < at ? "past" : "next"}>
                {text}
              </p>
            ))}
          </div>
          <a className="btn" href={FULL}>
            See everything I did
          </a>
        </div>
        <div className="yr-pics">
          {YEARS.map(([year, , m], i) => (
            <div key={year} data-on={i <= at ? "" : undefined}>
              <Picture m={m} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function yearsStep(M: Metal) {
  const g = M.words[0];
  for (const l of g.letters) l.grow = M.still ? 1 : 0;
  return (dt: number): Homes => {
    melt(M, g, g.el.dataset.want!, dt);
    g.r.w = Math.min(g.r.w, g.letters.reduce((n, l) => n + l.w, 0) * g.em + 0.5);
    M.layout(g);
    const btn = document.querySelector(".yr .btn:is(:hover,:focus-visible)")?.getBoundingClientRect();
    if (btn) return [0, 1].map((k) => [btn.left + 32 + k * 32, btn.top + btn.height / 2 + M.sy, 10]);
    const z = g.letters[g.letters.length - 1];
    const x = z.x + z.w * g.em + g.em * 0.1;
    return [[x, z.y - g.em * 0.075, g.em * 0.075], [x, z.y - g.em * 0.075, g.em * 0.05]];
  };
}
