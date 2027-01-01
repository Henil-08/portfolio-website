"use client";

// A project's page: the picture in metal, then one calm column to read. The two drops keep your place.
import { useEffect, useMemo } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import { useReading } from "@/components/site/useReading";
import type { Project } from "@/content/projects";
import { PROJECTS } from "@/lib/places";
import { Cover, Mark } from "./Cover";
import { Links, Next, partsOf, Shot, shotsAfter } from "./parts";

export default function Read({ p }: { p: Project }) {
  const parts = useMemo(() => partsOf(p), [p]);
  const ids = useMemo(() => parts.map((s) => s.id), [parts]);
  const shots = shotsAfter(p);
  const [at, pick] = useReading(ids, 0.3);
  useEffect(
    () =>
      rig((M) => {
        const pour = slab(M, 18);
        const drops = twoDrops(M, 1.4);
        return (dt, t) => {
          pour(document.getElementById("top-pic"), dt, t);
          const nav = document.querySelector(".read-nav")!;
          const r = nav.querySelector("[aria-current]")!.getBoundingClientRect();
          const on = nav.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [r.left - 46 + i * 26, r.top + r.height / 2 + M.sy, r.width ? 7 : 0]),
            dt,
            [on.left, on.top + M.sy],
          );
        };
      }),
    [],
  );
  return (
    <article className="read">
      <Spare />
      <Back to={PROJECTS}>All projects</Back>
      <header>
        <Mark p={p} />
        <h1>
          <Loose text={p.short} />
        </h1>
        <p>{p.line}</p>
        <Links p={p} />
      </header>
      <div className="read-pic">
        <Cover p={p} id="top-pic" />
      </div>
      <div className="read-body">
        <nav className="read-nav" aria-label="On this page">
          {parts.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={s.id === at ? "true" : undefined}
              onClick={() => pick(s.id)}
            >
              {s.title}
            </a>
          ))}
        </nav>
        <div className="read-text">
          {parts.map((s, i) => (
            <div key={s.id}>
              <section id={s.id}>
                <h2>{s.title}</h2>
                {s.body}
              </section>
              {shots[(i - 1) / 2] ? <Shot s={shots[(i - 1) / 2]} /> : null}
            </div>
          ))}
        </div>
      </div>
      <Next p={p} />
    </article>
  );
}
