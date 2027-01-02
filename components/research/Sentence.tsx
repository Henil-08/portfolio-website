"use client";

// Research on the home page: one sentence anyone can read, with the things it's about standing in it in
// metal. Pointing at one opens its paper underneath.
import { Fragment, useEffect, useState } from "react";
import type { More } from "@/components/home/scene";
import { drawAgain } from "@/components/metal/rig";
import { RESEARCH } from "@/lib/places";
import { cited } from "./cited";
import { objects } from "./objects";
import type { Work } from "./works";
import "./research.css";

export default function Sentence({ works }: { works: Work[] }) {
  const [at, setAt] = useState(0);
  const [pointing, setPointing] = useState(false);
  useEffect(drawAgain, [at]);
  const w = works[at];
  const last = works.length - 1;
  return (
    <section className="st" id="research" data-chars={works.map((x) => x.shape).join("")}>
      <h2 className="sr">Research</h2>
      <p className="st-say" data-pick={pointing ? "" : undefined} onPointerLeave={() => setPointing(false)}>
        I write papers about{" "}
        {works.map((x, i) => {
          const [first, ...rest] = x.plain.split(" ");
          return (
            <Fragment key={x.id}>
              {i === last ? "I also have a patent on " : i === last - 1 ? "and " : ""}
              <span
                role="button"
                tabIndex={0}
                data-on={i === at ? "" : undefined}
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                onFocus={() => setAt(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setAt(i);
                  setPointing(true);
                }}
              >
                {/* the shape never ends a line without its words */}
                <span>
                  <i data-shape={x.shape} />
                  {first}
                </span>{" "}
                {rest.join(" ")}
              </span>
              {i === last ? <span className="st-stop">.</span> : i === last - 1 ? ". " : ", "}
            </Fragment>
          );
        })}
      </p>
      <div className="st-foot">
        <div className="st-open" key={w.id} aria-live="polite">
          <h3>{w.title}</h3>
          <p>
            {w.patent ? <span>{w.patent}.</span> : null}
            <span>{w.where}.</span>
            {w.cites ? <span>{cited(w.cites)}.</span> : null}
            {w.href ? (
              <a href={w.href} target="_blank" rel="noopener">
                Read it
              </a>
            ) : null}
          </p>
        </div>
        <a className="btn" href={RESEARCH}>
          See all my research
        </a>
      </div>
    </section>
  );
}

/** Its step in the home page's scene. The two drops are the sentence's full stop. */
export const sentence: More = (M) => {
  const section = document.getElementById("research")!;
  const stop = section.querySelector<HTMLElement>(".st-stop")!;
  const button = section.querySelector(".btn")!;
  const stand = objects(M, [...section.querySelectorAll<HTMLElement>("[data-shape]")], (el, on) => (on ? 1.42 : 1.2) * parseFloat(getComputedStyle(el).fontSize));
  return (dt) => {
    stand(dt);
    const b = section.getBoundingClientRect();
    if (b.top > innerHeight * 0.5 || b.bottom < innerHeight * 0.5 || button.matches(":hover, :focus-visible")) return null;
    const s = stop.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(stop).fontSize);
    const x = s.left + em * 0.185;
    // the baseline is 0.34em above the bottom of the letters' box
    const y = s.bottom - em * 0.3 + M.sy;
    return [[x, y, em * 0.085], [x, y, em * 0.05]];
  };
};
