"use client";

// C. Questions. What each paper asks, in plain words. One is always open, and the metal goes to it and
// becomes what it's about.
import { useEffect, useState } from "react";
import { drawAgain, rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import { big } from "./big";
import { MORE } from "./more";
import { Facts, Top } from "./parts";
import "./page.css";

export default function Questions({ works, scholar }: { works: Work[]; scholar: string }) {
  const [at, setAt] = useState(works[0].id);
  useEffect(drawAgain, [at]);
  useEffect(() => rig((M) => big(M, () => document.querySelector<HTMLElement>(".qa [data-on] .qa-stage")!)), []);
  const open = (id: string, row: HTMLElement) => {
    setAt(id);
    // once it has opened, all of it is in the window
    setTimeout(() => row.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), 520);
  };
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="qa">
        {works.map((w) => (
          <article key={w.id} data-on={w.id === at ? "" : undefined}>
            <h2>
              <button aria-expanded={w.id === at} aria-controls={`${w.id}-open`} onClick={(e) => open(w.id, e.currentTarget.closest("article")!)}>
                {MORE[w.id].asks}
              </button>
            </h2>
            <div className="qa-open" id={`${w.id}-open`}>
              <div>
                <div className="qa-say">
                  <b>{w.title}</b>
                  <p>{w.about}</p>
                  <Facts w={w} />
                </div>
                <div className="qa-stage" data-want={w.shape} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
