"use client";

// M. A plain list. The picture comes up in metal under your pointer and follows it down the names.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { Cover, Mark, Open } from "../Brand";
import { projects, rig, slab } from "../rig";

export default function Rows() {
  const [at, setAt] = useState<number | null>(null);
  const on = useRef(false);
  const [shown, setShown] = useState(0);
  const pick = (i: number | null) => {
    setAt(i);
    if (i !== null) setShown(i);
    on.current = i !== null;
  };
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 15);
        const box = document.getElementById("rows-pic")!;
        let y = 0;
        return (dt, t) => {
          const row = document.querySelector(".rows [data-on]")?.getBoundingClientRect();
          if (row) {
            const h = box.offsetHeight;
            const to = Math.max(104, Math.min(innerHeight - h - 36, row.top + row.height / 2 - h / 2));
            y = y && !M.still ? y + (to - y) * (1 - Math.exp(-dt * 9)) : to;
            box.style.transform = `translateY(${y}px)`;
          } else y = 0;
          pour(on.current && box.offsetWidth ? box : null, dt, t);
        };
      }),
    [],
  );
  return (
    <section className="rows" data-pick={at === null ? undefined : ""}>
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div onPointerLeave={() => pick(null)}>
        {projects.map((p, i) => (
          <Open
            key={p.slug}
            p={p}
            from="m"
            page={2}
            data-on={at === i ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onFocus={() => pick(i)}
            onBlur={() => pick(null)}
          >
            <Mark p={p} />
            <h3>
              <Loose text={p.short} />
            </h3>
            <p>{p.line}</p>
          </Open>
        ))}
      </div>
      <div id="rows-pic" data-in={at === null ? undefined : ""}>
        <Cover key={projects[shown].slug} p={projects[shown]} id="cover" />
      </div>
    </section>
  );
}
