"use client";

// B. My time as one line. Metal is work, as long as it lasted, and today's job runs off the page.
// What I studied at the same time is under it. Point at a piece and it swells and says what I did.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import type { Drop } from "@/components/metal/engine";
import { jobs, schools } from "../jobs";
import { beside } from "../melt";

// the line starts four months before the first job and ends three after today
const START = Math.min(...jobs.map((j) => j.from)) - 4;
const END = jobs[0].from + 15;
const pct = (month: number) => `${((Math.max(month, START) - START) / (END - START)) * 100}%`;
const years = Array.from({ length: 5 }, (_, i) => 2022 + i);
const STEP = 13;

export default function Line() {
  const [at, setAt] = useState(0);
  useEffect(
    () =>
      rig("spare", (M) => {
        const drops = twoDrops(M, 1.4);
        const pieces = [...document.querySelectorAll<HTMLElement>(".line-job")].map((el) => {
          const beads: Drop[] = Array.from({ length: 70 }, () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
          M.drops.push(...beads);
          return { el, beads, r: 0, v: 0, open: M.still ? 1 : 0 };
        });
        let since = 0;
        return (dt, t) => {
          since += dt;
          pieces.forEach((p, k) => {
            const b = p.el.getBoundingClientRect();
            const last = p.el.dataset.now === "";
            const on = p.el.getAttribute("aria-pressed") === "true";
            // they pour in from the oldest to today's
            if (since > (pieces.length - 1 - k) * 0.28) p.open = Math.min(1, p.open + dt * 1.5);
            const most = last ? 99 : b.width / 2 + 4;
            const want = Math.min(most, on ? b.height * 0.33 : b.height * 0.2);
            if (M.still) p.r = want;
            p.v += ((want - p.r) * 170 - p.v * 15) * Math.min(dt, 0.02);
            p.r += p.v * Math.min(dt, 0.02);
            const e = 1 - (1 - p.open) ** 3;
            const from = b.left + p.r;
            const len = Math.max(0, b.width + (last ? 90 : 0) - p.r * 2) * e;
            const n = Math.min(p.beads.length, Math.ceil(len / STEP) + 1);
            p.beads.forEach((d, i) => {
              const u = n > 1 ? i / (n - 1) : 0.5;
              d.x = from + len * u;
              d.y = b.top + b.height / 2 + M.sy + (M.still ? 0 : Math.sin(t * 1.1 + d.x * 0.012) * 2.5);
              d.r = i < n && p.open ? p.r * (M.still ? 1 : 1 + 0.07 * Math.sin(d.x * 0.021 - t * 1.4)) : 0;
            });
          });
          drops(beside(document.querySelector(".line-say h3"), M), dt);
        };
      }),
    [],
  );
  const j = jobs[at];
  return (
    <section className="line">
      <div id="spare" data-metal="o" />
      <h2 className="title">
        <Loose text="Experience" />
      </h2>
      <div className="line-time">
        {jobs.map((q, i) => (
          <button
            key={q.id}
            className="line-job"
            data-now={q.to ? undefined : ""}
            aria-pressed={i === at}
            aria-label={`${q.role} at ${q.name}, ${q.dates}`}
            style={{ left: pct(q.from), width: `calc(${pct(q.to ?? END)} - ${pct(q.from)})` }}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onClick={() => setAt(i)}
          >
            <span>{q.name}</span>
          </button>
        ))}
        {schools.map((q) => (
          <div key={q.id} className="line-school" style={{ left: pct(q.from), width: `calc(${pct(q.to!)} - ${pct(q.from)})` }}>
            <p>
              {q.role.replace(" and Communication", "")} at {q.name}
            </p>
          </div>
        ))}
        {years.map((y) => (
          <span key={y} className="line-year" style={{ left: pct((y - 2000) * 12) }}>
            {y}
          </span>
        ))}
      </div>
      <div className="line-say" key={j.id}>
        <div>
          <h3>{j.role}</h3>
          <p>
            {j.name}, {j.dates}
          </p>
        </div>
        <ul>
          {j.lines.slice(0, 3).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
