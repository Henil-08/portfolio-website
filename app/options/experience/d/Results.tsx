"use client";

// D. One result from each job, as big as the screen allows. The one you point at turns to metal.
// Press it and the rest of that job opens in the same place.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { LOOSE, settingsFor } from "@/lib/loose";
import { jobs } from "../jobs";
import { beside } from "../melt";

const index = (text: string) => settingsFor(text).map((s) => LOOSE.findIndex(([w, g]) => s === `"wdth" ${w},"wght" ${g}`));

export default function Results() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(
    () =>
      rig("r-0", (M) => {
        const drops = twoDrops(M, 1.4);
        return (dt) => {
          for (const g of M.words) {
            const on = g.el.closest("[data-on]") !== null;
            const b = g.el.getBoundingClientRect();
            const to = { x: b.left, y: b.top + M.sy, w: b.width, h: b.height };
            const k = M.still || !g.em || g.letters[0].grow < 0.1 ? 1 : 1 - Math.exp(-dt * 10);
            for (const s of ["x", "y", "w", "h"] as const) g.r[s] += (to[s] - g.r[s]) * k;
            g.letters.forEach((l, i) => {
              const was = l.grow;
              l.grow = M.still ? +on : Math.max(0, Math.min(1, l.grow + (on ? dt * 2.6 : -dt * 5) * (1 - i * 0.07)));
              if (on && was < 0.5 && l.grow >= 0.5) M.hit(l.x + (l.w * g.em) / 2, l.y - g.em * 0.35 - M.sy, g.em * 0.14, 0.6);
            });
            M.layout(g);
          }
          drops(beside(document.querySelector(".res [data-on] .res-who"), M), dt);
        };
      }),
    [],
  );
  return (
    <section className="res" data-open={open ? "" : undefined}>
      <h2 className="title">
        <Loose text="Experience" />
      </h2>
      <div className="res-all">
        {jobs.map((j, i) => {
          const [n, what] = j.result!;
          const on = i === at;
          return (
            <article key={j.id} data-on={on ? "" : undefined} inert={open && !on}>
              <button
                aria-expanded={open && on}
                aria-label={`${n} ${what} ${j.role} at ${j.name}`}
                onPointerEnter={() => !open && setAt(i)}
                onFocus={() => !open && setAt(i)}
                onClick={() => {
                  setAt(i);
                  setOpen(!(open && on));
                }}
              >
                <span className="res-n" id={`r-${i}`} data-metal={n} data-set={index(n).join()} aria-hidden="true">
                  {[...n].map((c, k) => (
                    <span key={k} style={{ fontVariationSettings: settingsFor(n)[k] }}>
                      {c}
                    </span>
                  ))}
                </span>
                <span className="res-what">{what}</span>
                <span className="res-who">
                  {j.role} at {j.name}
                </span>
              </button>
              {open && on ? (
                <div className="res-more">
                  <p>
                    {j.dates}, {j.place}
                  </p>
                  <ul>
                    {j.lines.slice(1).map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                  <button className="btn l" onClick={() => setOpen(false)}>
                    All four jobs
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
