"use client";

// J. All ten names run on like one sentence, each with its logo. The one you point at sinks into metal.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { Mark, Open } from "../Brand";
import { projects, rig, slab } from "../rig";

export default function Names() {
  const [at, setAt] = useState<number | null>(null);
  const on = useRef<Element | null>(null);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 10);
        return (dt, t) => pour(on.current, dt, t, { dk: 1 });
      }),
    [],
  );
  const pick = (i: number | null, el: Element | null) => {
    setAt(i);
    on.current = el;
  };
  return (
    <section className="run" data-pick={at === null ? undefined : ""}>
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <p className="run-names" onPointerLeave={() => pick(null, null)}>
        {projects.map((p, i) => (
          <span key={p.slug}>
            <Open
              p={p}
              from="j"
              page={2}
              data-on={at === i ? "" : undefined}
              onPointerEnter={(e) => pick(i, e.currentTarget)}
              onFocus={(e) => pick(i, e.currentTarget)}
              onBlur={() => pick(null, null)}
            >
              <Mark p={p} />
              <Loose text={p.short} />
            </Open>{" "}
          </span>
        ))}
      </p>
      <p className="run-line" aria-live="polite">
        {at === null ? "Ten things I built." : projects[at].line}
      </p>
    </section>
  );
}
