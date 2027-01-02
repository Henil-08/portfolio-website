"use client";

// F. List. Everything in reading order, nothing to open. The field stays beside its papers while you
// scroll, and patents and citations line up at the right.
import { useEffect, useState } from "react";
import { drawAgain } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import { FIELDS, inField, Row, Top } from "./parts";
import { pointed } from "./pointed";
import "./page.css";

export default function List({ works, scholar }: { works: Work[]; scholar: string }) {
  const [at, setAt] = useState(works[0].id);
  useEffect(drawAgain, [at]);
  useEffect(() => pointed(), []);
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="pointed">
        {FIELDS.map((f) => (
          <div className="ls" key={f}>
            <h2>
              {f.split(" ").map((word) => (
                <Loose key={word} text={word} />
              ))}
            </h2>
            <div>
              {inField(works, f).map((w) => (
                <Row key={w.id} w={w} on={w.id === at} pick={() => setAt(w.id)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
