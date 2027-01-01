"use client";

// N. Option B's line stays at the top while the details go by under it. Metal is work, as long as it
// lasted; graphite is what I studied. The one you're reading swells, and pressing one takes you there.
import { useEffect } from "react";
import { rig } from "@/components/metal/rig";
import { jobs, schools } from "../../experience/jobs";
import { drawAgain, pieces } from "../../experience/melt";
import Entry, { Top } from "../Entry";
import { study, work } from "../full";
import { useReading } from "../useReading";

const START = Math.min(...schools.map((s) => s.from)) - 1;
const END = jobs[0].from + 15;
const pct = (month: number) => `${((month - START) / (END - START)) * 100}%`;
const years = Array.from({ length: 7 }, (_, i) => 2020 + i);
const ids = [...work, ...study].map((j) => j.id);

export default function Across() {
  const at = useReading(ids, 0.55);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig("spare", (M) => pieces(M, ".fa-job", 9, 21)),
    [],
  );
  const go = (id: string) => document.getElementById(id)!.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  return (
    <section className="fa">
      <div id="spare" data-metal="o" />
      <h1 className="sr">Everything I did</h1>
      <div className="fa-line">
        <div>
          {jobs.map((j) => (
            <button
              key={j.id}
              className="fa-job"
              data-now={j.to ? undefined : ""}
              aria-pressed={j.id === at}
              aria-label={`${j.role} at ${j.name}, ${j.dates}`}
              style={{ left: pct(j.from), width: `calc(${pct(j.to ?? END)} - ${pct(j.from)})` }}
              onClick={() => go(j.id)}
            >
              <span>{j.id === "waters-intern" ? "Intern" : j.name}</span>
            </button>
          ))}
          {schools.map((j) => (
            <button key={j.id} className="fa-school" aria-pressed={j.id === at} style={{ left: pct(j.from), width: `calc(${pct(j.to!)} - ${pct(j.from)} - 6px)` }} onClick={() => go(j.id)}>
              {j.name}
            </button>
          ))}
          {years.map((y) => (
            <i key={y} style={{ left: pct((y - 2000) * 12) }}>
              {y}
            </i>
          ))}
        </div>
      </div>
      <div className="fa-list">
        <Top />
        {[...work, ...study].map((j) => (
          <Entry key={j.id} j={j} />
        ))}
      </div>
    </section>
  );
}
