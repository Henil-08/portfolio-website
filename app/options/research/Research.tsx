"use client";

// The research page: a wall of papers in boxes of one size, the name of each field taking a box of its own,
// and the patents at the end, two in a row in the same boxes. Every paper has its shape in metal and a film of
// its own; every patent has a drawing you can play with (patents/).
import { useEffect, useState } from "react";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { cited } from "@/components/research/cited";
import { objects } from "@/components/research/objects";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import type { Citations } from "@/lib/scholar";
import Film from "./Film";
import { HaeePatent, SteerPatent } from "./patents/Panels";
import Top, { PARTS, years } from "./Top";
import "./page.css";

const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

export default function Research({ works, cites, scholar }: { works: Work[]; cites: Citations; scholar: string }) {
  const [at, setAt] = useState(works[0].id);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig((M) => {
        const wall = document.querySelector(".wl")!;
        const stand = objects(M, [...wall.querySelectorAll<HTMLElement>("[data-shape]")], (el, on) => parseFloat(getComputedStyle(el).fontSize) * (on ? 1.14 : 1));
        const grow = years(M);
        const drops = twoDrops(M, 1.2);
        return (dt, t) => {
          stand(dt);
          grow(dt, t);
          // they are the full stop of a patent's name
          const stop = document.querySelector("[data-on] .pn-stop");
          if (stop) {
            const s = stop.getBoundingClientRect();
            const r = Math.max(5.5, parseFloat(getComputedStyle(stop).fontSize) * 0.1);
            const on = stop.closest("article")!.getBoundingClientRect();
            return drops([[s.left + r * 1.6, s.bottom - r + M.sy, r], [s.left + r * 1.6 + Math.max(24, r * 2.8), s.bottom - r * 0.66 + M.sy, r * 0.66]], dt, [on.left, on.top + M.sy]);
          }
          // on the ground, beside the shape you point at
          const r = wall.querySelector("[data-on] [data-shape]")!.getBoundingClientRect();
          const w = wall.getBoundingClientRect();
          drops([[r.right + 16, r.bottom - 7 + M.sy, 7.5], [r.right + 42, r.bottom - 5 + M.sy, 5]], dt, [w.left, w.top + M.sy]);
        };
      }),
    [],
  );
  const papers = works.filter((w) => w.id !== "solar");
  const patented = works.filter((w) => w.patent);
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top cites={cites} scholar={scholar} />
      <div className="wl">
        {(["ml", "el"] as const).flatMap((id) => [
          <h2 key={id} id={id} data-part={PARTS[id]}>
            <Loose text={PARTS[id]} />
          </h2>,
          ...papers
            .filter((w) => w.field === PARTS[id])
            .map((w) => (
              <article key={w.id} data-on={w.id === at ? "" : undefined} onPointerEnter={() => setAt(w.id)}>
                <Film id={w.id} />
                <i data-shape={w.shape} />
                <h3>{w.title}</h3>
                <p>{w.about}</p>
                <p className="rp-facts">
                  {w.where}.{w.others.length ? ` With ${listed(w.others)}.` : null}
                </p>
                <span className="wl-end">
                  {w.href ? (
                    <a className="pill on" href={w.href} target="_blank" rel="noopener" aria-label={`Read ${w.title}`}>
                      Read it
                    </a>
                  ) : null}
                  {w.patent ? (
                    <a className="pill on" href="#patents">
                      {w.patent}
                    </a>
                  ) : null}
                  {w.cites ? <b>{cited(w.cites)}</b> : null}
                </span>
              </article>
            )),
        ])}
      </div>
      <div className="pt" id="patents" data-part={PARTS.patents}>
        <h2>
          <Loose text="Patents" />
        </h2>
        {patented.map((w) => {
          const Patent = w.id === "solar" ? SteerPatent : HaeePatent;
          // HAEE is on the wall too, so its patent has a name of its own here
          return <Patent key={w.id} w={w} on={at === `${w.id} patent`} point={() => setAt(`${w.id} patent`)} />;
        })}
      </div>
    </section>
  );
}
