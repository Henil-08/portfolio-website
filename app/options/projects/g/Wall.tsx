"use client";

// G. A wall to scroll: every project is its video or picture, big, with its results in boxes over the
// lower edge. The metal runs from one to the next, to whichever one you point at or stop on.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import Slot, { Boxes, nextPicture } from "../Slot";
import { linksOf, projects, rig, slab } from "../rig";

// what moves or shows something goes first, and how wide each one is out of twelve
const WALL: [slug: string, wide: number][] = [
  ["coverage-agent", 12],
  ["solar-vehicle", 7],
  ["freemoji", 5],
  ["appsage", 6],
  ["kidney-tumor", 6],
  ["shopping-copilot", 7],
  ["api-anomaly", 5],
  ["gpt-from-scratch", 4],
  ["frisbee-metrics", 4],
  ["verilog-image", 4],
];

function Card({ p, wide }: { p: Project; wide: number }) {
  const [shot, setShot] = useState(0);
  const [more, setMore] = useState(false);
  const next = nextPicture(p, shot);
  return (
    <article className="w-card" style={{ "--wide": wide } as React.CSSProperties} data-wide={wide}>
      <div className="w-top">
        <Slot key={shot} p={p} at={shot} />
        <Boxes p={p} />
      </div>
      <div className="w-what">
        <div>
          <h3>
            <Loose text={p.short} />
          </h3>
          <p>{p.line}</p>
        </div>
        <div className="row">
          {linksOf(p).map((l, i) => (
            <a key={l.href} className={i ? "pill link" : "pill link on"} href={l.href} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
          <button className="pill" onClick={() => setMore(!more)} aria-expanded={more}>
            {more ? "Less" : "How it works"}
          </button>
          {next === null ? null : (
            <button className="pill" onClick={() => setShot(next)}>
              Next picture
            </button>
          )}
        </div>
      </div>
      {more ? (
        <ul className="points">
          {p.points.map((x) => (
            <li key={x}>{x}.</li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export default function Wall() {
  const over = useRef<Element | null>(null);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 15);
        const slots = () => [...document.querySelectorAll(".w-card .slot")];
        return (dt, t) => {
          let el = over.current?.querySelector(".slot") ?? null;
          const off = (e: Element) => {
            const r = e.getBoundingClientRect();
            return Math.abs(r.top + r.height / 2 - innerHeight / 2);
          };
          if (!el || off(el) > innerHeight * 0.75) el = slots().reduce((a, b) => (off(b) < off(a) - 1 ? b : a));
          pour(el, dt, t);
        };
      }),
    [],
  );
  return (
    <section className="w">
      <h2>
        <Loose text="Projects" />
      </h2>
      <div id="spare" data-metal="o" />
      <div className="w-wall" onPointerOver={(e) => (over.current = (e.target as Element).closest(".w-card") ?? over.current)}>
        {WALL.map(([slug, wide]) => (
          <Card key={slug} p={projects.find((p) => p.slug === slug)!} wide={wide} />
        ))}
      </div>
    </section>
  );
}
