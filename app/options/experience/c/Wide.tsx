"use client";

// C. Everywhere I worked and studied, set in type. A closed name is thin and narrow; the open one
// stretches wide and heavy and makes room for what I did there.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { settingsFor } from "@/lib/loose";
import { all } from "../jobs";

const places = [...new Set(all.map((j) => j.name))].map((name) => ({ name, jobs: all.filter((j) => j.name === name) }));

export default function Wide() {
  const [at, setAt] = useState(0);
  useEffect(
    () =>
      rig("spare", (M) => {
        const drops = twoDrops(M, 1.4);
        return (dt) => {
          const b = document.querySelector(".wide [aria-expanded=true]")!.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [b.left - 52 + i * 28, b.top + b.height / 2 + M.sy, innerWidth > 820 ? 8 : 0]),
            dt,
          );
        };
      }),
    [],
  );
  return (
    <section className="wide">
      <div id="spare" data-metal="o" />
      <h2 className="title">
        <Loose text="Experience" />
      </h2>
      <div>
        {places.map(({ name, jobs }, i) => {
          const on = i === at;
          const set = settingsFor(name);
          const to = jobs[0].to;
          const from = Math.min(...jobs.map((j) => j.year));
          const end = to ? 2000 + Math.floor((to - 1) / 12) : "now";
          return (
            <div key={name} className="wide-row" data-on={on ? "" : undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
              <h3>
                <button aria-expanded={on} aria-controls={`w-${name}`} onFocus={() => setAt(i)} onClick={() => setAt(i)}>
                  <span className="sr">{name}</span>
                  <span aria-hidden="true">
                    {[...name].map((c, k) => (
                      <span key={k} style={{ "--f": set[k], transitionDelay: `${k * 18}ms` } as React.CSSProperties}>
                        {c}
                      </span>
                    ))}
                  </span>
                </button>
                <span className="wide-when">{from === end ? from : `${from} to ${end}`}</span>
              </h3>
              <div className="wide-in" id={`w-${name}`} inert={!on}>
                <div>
                  {jobs.map((j, k) => (
                    <div key={j.id} className="wide-job">
                      <p>
                        <b>{j.role}</b>
                        {j.dates}
                      </p>
                      <ul>
                        {j.lines.slice(0, k ? 1 : jobs.length > 1 ? 2 : 3).map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
