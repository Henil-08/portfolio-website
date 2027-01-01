"use client";

// H. One line. What I studied is the glass, where I worked is the mercury in it: Hyperlab starts inside
// Nirma and leaves it, two internships sit inside Northeastern, and today's job is out of the glass.
// Names above are work, names under it are schools.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { jobs, schools } from "../jobs";
import { beside, pieces } from "../melt";
import Say from "../Say";

const START = jobs[3].from - 6;
const END = jobs[0].from + 14;
const pct = (month: number) => `${((Math.max(month, START) - START) / (END - START)) * 100}%`;
const all = [...jobs, ...schools];

export default function Glass() {
  const [at, setAt] = useState(0);
  useEffect(
    () =>
      rig("spare", (M) => {
        const metal = pieces(M, ".glass-job", 27, 42);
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
    <section className="glass">
      <div id="spare" data-metal="o" />
      {/* the two names say which kind is chosen, and choose the latest of their kind */}
      <div className="glass-names">
        <h2 className="title">
          <button onClick={() => setAt(0)} aria-pressed={at < jobs.length}>
            <Loose text="Experience" />
          </button>
        </h2>
        <h2 className="title">
          <button onClick={() => setAt(jobs.length)} aria-pressed={at >= jobs.length}>
            <Loose text="Education" />
          </button>
        </h2>
      </div>
      <div className="glass-time">
        {schools.map((j, i) => (
          <button
            key={j.id}
            className="glass-tube"
            data-cut={j.from < START ? "" : undefined}
            aria-label={`${j.role} at ${j.name}, ${j.dates}`}
            style={{ left: pct(j.from), width: `calc(${pct(j.to!)} - ${pct(j.from)})` }}
            {...pick(jobs.length + i)}
          >
            <span>{j.name}</span>
          </button>
        ))}
        {jobs.map((j, i) => (
          <button
            key={j.id}
            className="glass-job"
            data-now={j.to ? undefined : ""}
            aria-label={`${j.role} at ${j.name}, ${j.dates}`}
            style={{ left: pct(j.from), width: `calc(${pct(j.to ?? END)} - ${pct(j.from)})` }}
            {...pick(i)}
          >
            <span>{j.name}</span>
          </button>
        ))}
      </div>
      <Say key={all[at].id} j={all[at]} />
    </section>
  );
}
