"use client";

// K. Ten logos on white. Point at one and the metal closes around it.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { Mark, Open } from "../Brand";
import { projects, rig, slab } from "../rig";

export default function Logos() {
  const [at, setAt] = useState(0);
  const now = useRef(0);
  useEffect(() => {
    now.current = at;
  }, [at]);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 15);
        const marks = [...document.querySelectorAll(".ten .mk")];
        return (dt, t) => pour(marks[now.current], dt, t);
      }),
    [],
  );
  const p = projects[at];
  return (
    <section className="ten">
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div className="ten-grid">
        {projects.map((q, i) => (
          <Open
            key={q.slug}
            p={q}
            from="k"
            page={3}
            aria-label={q.short}
            data-on={i === at ? "" : undefined}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
          >
            <Mark p={q} />
            <span className="ten-name">{q.short}</span>
          </Open>
        ))}
      </div>
      <div className="ten-what" key={p.slug}>
        <h3>
          <Loose text={p.short} />
        </h3>
        <p>{p.line}</p>
      </div>
    </section>
  );
}
