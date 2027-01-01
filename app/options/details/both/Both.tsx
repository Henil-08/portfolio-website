"use client";

// M and N in one. The line of my time is at the top and scrolls away with the page; pressing anything on
// it takes you there. Under it the jobs run down the page, with one bar of metal beside the one you're
// reading. The schools come last, mostly for what I studied.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { jobs, schools } from "../../experience/jobs";
import { drawAgain, pieces, tube } from "../../experience/melt";
import Entry from "../Entry";
import { type Full, study, work } from "../full";
import { useReading } from "../useReading";

const START = Math.min(...schools.map((s) => s.from)) - 1;
const END = jobs[0].from + 15;
const pct = (month: number) => `${((month - START) / (END - START)) * 100}%`;
const years = Array.from({ length: 7 }, (_, i) => 2020 + i);
const ids = work.map((j) => j.id);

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

const School = ({ j }: { j: Full }) => (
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
        <Loose text={j.kpis[0][0]} />
      </span>
      {j.kpis[0][1]}
    </p>
    <Chips title="Courses" all={j.courses} />
    <Chips title="Teaching assistant for" all={j.taught} />
    {j.taught ? null : <p>{j.did[1]}</p>}
  </article>
);

export default function Both() {
  const at = useReading(ids, 0.5);
  const [over, setOver] = useState<string | null>(null);
  const big = over ?? at;
  useEffect(drawAgain, [at, over]);
  useEffect(
    () =>
      rig("spare", (M) => {
        const line = pieces(M, ".fa-job", 9, 21);
        const bar = tube(M, 150);
        const drops = twoDrops(M, 1.3);
        const list = document.querySelector<HTMLElement>(".fd-list")!;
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
    <section className="fd bo">
      <div id="spare" data-metal="o" />
      <div className="bo-top">
        <h1 className="title">
          <Loose text="Everything I did" />
        </h1>
        <a className="skip" href="/options/experience/o">
          Back to my story
        </a>
      </div>
      <div className="fa-line">
        <div>
          {jobs.map((j) => (
            <button
              key={j.id}
              className="fa-job"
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
            <button key={j.id} className="fa-school" aria-pressed={j.id === big} style={{ left: pct(j.from), width: `calc(${pct(j.to!)} - ${pct(j.from)} - 6px)` }} {...tell(j.id)}>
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
      <div className="fd-list" data-at={at}>
        {work.map((j) => (
          <Entry key={j.id} j={j} />
        ))}
      </div>
      <h2 className="title">
        <Loose text="Education" />
      </h2>
      <div className="bo-schools">
        {study.map((j) => (
          <School key={j.id} j={j} />
        ))}
      </div>
    </section>
  );
}
