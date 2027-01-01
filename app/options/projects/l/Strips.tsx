"use client";

// L. Ten strips across one screen. The one you point at opens like a door onto its picture.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { Cover, Mark, Open } from "../Brand";
import { projects, rig, slab } from "../rig";

export default function Strips() {
  const [at, setAt] = useState(0);
  const now = useRef(0);
  useEffect(() => {
    now.current = at;
  }, [at]);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 14);
        const all = [...document.querySelectorAll(".st-row > a")];
        return (dt, t) => pour(all[now.current], dt, t);
      }),
    [],
  );
  const p = projects[at];
  return (
    <section className="st">
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div className="st-row">
        {projects.map((q, i) => (
          <Open
            key={q.slug}
            p={q}
            from="l"
            page={1}
            aria-label={q.short}
            data-on={i === at ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}
            onFocus={() => setAt(i)}
            onClick={(e) => {
              if (i !== at) {
                e.preventDefault();
                setAt(i);
              }
            }}
          >
            <Cover p={q} />
            <Mark p={q} />
          </Open>
        ))}
      </div>
      <div className="st-what" key={p.slug}>
        <h3>
          <Loose text={p.short} />
        </h3>
        <p>{p.line}</p>
      </div>
    </section>
  );
}
