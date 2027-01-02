"use client";

// D. Wall. All of it at once, by field, nothing to open. What is patented is graphite.
import { useEffect, useState } from "react";
import { drawAgain } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import { FIELDS, inField, ReadIt, Tags, Top, Where } from "./parts";
import { pointed } from "./pointed";
import "./page.css";

export default function Wall({ works, scholar }: { works: Work[]; scholar: string }) {
  const [at, setAt] = useState(works[0].id);
  useEffect(drawAgain, [at]);
  useEffect(() => pointed(), []);
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="pointed">
        {FIELDS.map((f) => (
          <div key={f} data-field={f}>
            <h2>
              <Loose text={f} />
            </h2>
            <div className="wl">
              {inField(works, f).map((w) => (
                <article
                  key={w.id}
                  data-on={w.id === at ? "" : undefined}
                  data-wide={w.patent || (w.cites ?? 0) > 2 ? "" : undefined}
                  data-dark={w.id === "solar" ? "" : undefined}
                  onPointerEnter={() => setAt(w.id)}
                >
                  <i data-shape={w.shape} />
                  <h3>{w.title}</h3>
                  <p>{w.about}</p>
                  <Where w={w} />
                  <span className="wl-end">
                    <ReadIt w={w} />
                    {!w.patent && (w.cites ?? 0) <= 2 ? <Tags w={w} /> : null}
                  </span>
                  {w.patent ? (
                    <p className="wl-pat">
                      <Loose text={w.patent} />
                    </p>
                  ) : (w.cites ?? 0) > 2 ? (
                    <p className="wl-n">
                      <b>
                        <Loose text={String(w.cites)} />
                      </b>
                      citations
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
