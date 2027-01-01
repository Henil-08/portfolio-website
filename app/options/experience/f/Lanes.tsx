"use client";

// F. Two lines over the same years, all of them on screen. Experience is poured in metal; education is
// set in type on flat bars. Each has its own title, and both answer when you point at them.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { jobs, schools } from "../jobs";
import { beside, pieces } from "../melt";
import Say from "../Say";

const START = schools[1].from;
const END = jobs[0].from + 14;
const pct = (month: number) => `${((month - START) / (END - START)) * 100}%`;
const all = [...jobs, ...schools];

export default function Lanes() {
  const [at, setAt] = useState(0);
  useEffect(
    () =>
      rig("spare", (M) => {
        const metal = pieces(M, ".lanes-job", 23, 40);
        const drops = twoDrops(M, 1.4);
        return (dt, t) => {
          metal(dt, t);
          drops(beside(document.querySelector(".line-say h3"), M), dt);
        };
      }),
    [],
  );
  const pick = (i: number) => ({ onPointerEnter: () => setAt(i), onFocus: () => setAt(i), onClick: () => setAt(i), "aria-pressed": i === at });
  return (
    <section className="lanes">
      <div id="spare" data-metal="o" />
      <div className="lanes-time">
        <ol>
          {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
            <li key={y} style={{ left: pct((y - 2000) * 12) }}>
              {y}
            </li>
          ))}
        </ol>
        <div className="lanes-work">
          <h2 className="title">
            <Loose text="Experience" />
          </h2>
          {jobs.map((j, i) => (
            <button
              key={j.id}
              className="lanes-job"
              data-now={j.to ? undefined : ""}
              aria-label={`${j.role} at ${j.name}, ${j.dates}`}
              style={{ left: pct(j.from), width: `calc(${pct(j.to ?? END)} - ${pct(j.from)})` }}
              {...pick(i)}
            >
              <span>{j.name}</span>
            </button>
          ))}
        </div>
        <h2 className="title">
          <Loose text="Education" />
        </h2>
        <div className="lanes-study">
          {schools.map((j, i) => (
            <button
              key={j.id}
              aria-label={`${j.role} at ${j.name}, ${j.dates}`}
              style={{ left: pct(j.from), width: `calc(${pct(j.to!)} - ${pct(j.from)} - 5px)` }}
              {...pick(jobs.length + i)}
            >
              <Loose text={j.name} />
            </button>
          ))}
        </div>
      </div>
      <Say key={all[at].id} j={all[at]} />
    </section>
  );
}
