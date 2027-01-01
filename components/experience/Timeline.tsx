"use client";

// Everything I did. The line of my time is at the top: metal is work, as long as it lasted, silver is what
// I studied. Pressing anything on it takes you there. Under it the jobs run down the page, with one bar of
// metal beside the one you're reading. The schools come last, mostly for what I studied.
import { useEffect, useState } from "react";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { pieces, tube } from "@/components/metal/tube";
import { useReading } from "@/components/site/useReading";
import { jobs, type School, schools } from "@/content/timeline";
import Entry from "./Entry";
import "./experience.css";

const START = Math.min(...schools.map((s) => s.from)) - 1;
const END = jobs[0].from + 15;
const pct = (month: number) => `${((month - START) / (END - START)) * 100}%`;
const years = Array.from({ length: 7 }, (_, i) => 2020 + i);
const ids = jobs.map((j) => j.id);

const Chips = ({ title, all }: { title: string; all?: string[] }) =>
  all ? (
    <div>
      <h4>{title}</h4>
      <ul>
        {all.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  ) : null;

const Study = ({ j }: { j: School }) => (
  <article className="sc" id={j.id}>
    <h3>
      <Loose text={j.name} />
    </h3>
    <p>
      <b>{j.role}</b>
      {j.dates}
      <br />
      {j.place}
    </p>
    <p className="sc-gpa">
      <span>
        <Loose text={j.gpa} />
      </span>
      GPA, out of 4.0
    </p>
    <Chips title="Courses" all={j.courses} />
    <Chips title="Teaching assistant for" all={j.taught} />
    {j.also ? <p>{j.also}</p> : null}
  </article>
);

export default function Timeline() {
  const [at] = useReading(ids, 0.5);
  const [over, setOver] = useState<string | null>(null);
  const big = over ?? at;
  useEffect(drawAgain, [at, over]);
  useEffect(
    () =>
      rig((M) => {
        const line = pieces(M, ".ex-job", 9, 21);
        const bar = tube(M, 150);
        const drops = twoDrops(M, 1.3);
        const list = document.querySelector<HTMLElement>(".ex-list")!;
        let a: number | null = null;
        let z = 0;
        let va = 0;
        let vz = 0;
        return (dt, t) => {
          line(dt, t);
          const box = list.getBoundingClientRect();
          const b = document.getElementById(list.dataset.at!)!.getBoundingClientRect();
          const wide = innerWidth > 820;
          const r = wide ? 7 : 4;
          // both ends are on springs, and the one in front goes first, so it stretches on its way
          const top = b.top - box.top + r + 6;
          const end = b.bottom - box.top - r - 6;
          const step = Math.min(dt, 0.02);
          if (a === null || M.still) [a, z] = [top, end];
          const down = top > a;
          va += ((top - a) * (down ? 70 : 150) - va * (down ? 15 : 21)) * step;
          vz += ((end - z) * (down ? 150 : 70) - vz * (down ? 21 : 15)) * step;
          a += va * step;
          z += vz * step;
          const x = box.left + (wide ? 11 : 4);
          // only the part on screen needs metal
          const y0 = Math.max(a + box.top, -40) + M.sy;
          const y1 = Math.min(z + box.top, innerHeight + 40) + M.sy;
          bar(x, y0, x, Math.max(y0, y1), y1 > y0 ? r : 0, t);
          const tip = z + box.top + M.sy + r;
          drops([[x, tip + 24, wide ? 6.5 : 0], [x, tip + 46, wide ? 5 : 0]], dt, [box.left, box.top + M.sy]);
        };
      }),
    [],
  );
  const go = (id: string) => {
    document.getElementById(id)!.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };
  const tell = (id: string) => ({ onPointerEnter: () => setOver(id), onPointerLeave: () => setOver(null), onFocus: () => setOver(id), onBlur: () => setOver(null), onClick: () => go(id) });
  return (
    <section className="ex">
      <Spare />
      <Back to="/#experience">Back to home</Back>
      <h1>
        <Loose text="Everything I did" />
      </h1>
      <div className="ex-line">
        <div>
          {jobs.map((j) => (
            <button
              key={j.id}
              className="ex-job"
              data-now={j.to ? undefined : ""}
              aria-pressed={j.id === big}
              aria-label={`${j.role} at ${j.name}, ${j.dates}`}
              style={{ left: pct(j.from), width: `calc(${pct(j.to ?? END)} - ${pct(j.from)})` }}
              {...tell(j.id)}
            >
              <span>{j.id === "waters-intern" ? "Intern" : j.name}</span>
            </button>
          ))}
          {schools.map((j) => (
            <button key={j.id} className="ex-school" aria-pressed={j.id === big} style={{ left: pct(j.from), width: `calc(${pct(j.to!)} - ${pct(j.from)} - 6px)` }} {...tell(j.id)}>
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
      <div className="ex-list" data-at={at}>
        {jobs.map((j) => (
          <Entry key={j.id} j={j} />
        ))}
      </div>
      <h2>
        <Loose text="Education" />
      </h2>
      <div className="ex-schools">
        {schools.map((j) => (
          <Study key={j.id} j={j} />
        ))}
      </div>
    </section>
  );
}
