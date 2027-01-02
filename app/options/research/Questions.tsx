"use client";

// C. Questions. What each paper asks, in plain words, by field. One is always open, and the metal goes to
// it and becomes what it's about. Patents and citations can be read without opening anything.
import { useEffect, useState } from "react";
import { drawAgain, rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import { big } from "./big";
import { MORE } from "./more";
import { FIELDS, inField, ReadIt, Tags, Top, Where } from "./parts";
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
      {FIELDS.map((f) => (
        <div className="qa" key={f} data-field={f}>
          <h2>
            <Loose text={f} />
          </h2>
          {inField(works, f).map((w) => (
            <article key={w.id} data-on={w.id === at ? "" : undefined}>
              <h3>
                <button aria-expanded={w.id === at} aria-controls={`${w.id}-open`} onClick={(e) => open(w.id, e.currentTarget.closest("article")!)}>
                  {MORE[w.id].asks}
                  <Tags w={w} />
                </button>
              </h3>
              <div className="qa-open" id={`${w.id}-open`}>
                <div>
                  <div className="qa-say">
                    <b>{w.title}</b>
                    <p>{w.about}</p>
                    <Where w={w} />
                    <ReadIt w={w} />
                  </div>
                  <div className="qa-stage" data-want={w.shape} />
                </div>
              </div>
            </article>
          ))}
        </div>
      ))}
    </section>
  );
}
