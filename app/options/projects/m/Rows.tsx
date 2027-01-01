"use client";

// M. A plain list. The two drops sit at one project, and its picture and results are up in metal beside
// it. The first project is open when you arrive; the last one you pointed at stays open when you leave.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import { Cover, Mark, Open } from "../Brand";
import { projects, rig, slab, twoDrops } from "../rig";

export default function Rows() {
  const [at, setAt] = useState(0);
  const [pointing, setPointing] = useState(false);
  const pick = (i: number) => {
    setAt(i);
    setPointing(true);
  };
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 15);
        const drops = twoDrops(M, 1.4);
        const box = document.getElementById("rows-pic")!;
        const list = document.getElementById("rows-list")!;
        let y: number | null = null;
        return (dt, t) => {
          const row = list.querySelector("[data-on]")!.getBoundingClientRect();
          const wide = box.offsetWidth > 0;
          if (wide) {
            const h = box.offsetHeight;
            const to = Math.max(112, Math.min(innerHeight - h - 24, row.top + row.height / 2 - h / 2));
            y = y === null || M.still ? to : y + (to - y) * (1 - Math.exp(-dt * 9));
            box.style.transform = `translateY(${y}px)`;
          }
          pour(wide ? document.getElementById("cover") : null, dt, t);
          const on = list.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [row.left - 46 + i * 26, row.top + row.height / 2 + M.sy, wide ? 7 : 0]),
            dt,
            [on.left, on.top + M.sy],
          );
        };
      }),
    [],
  );
  const p = projects[at];
  return (
    <section className="rows" data-pick={pointing ? "" : undefined}>
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div id="rows-list" onPointerLeave={() => setPointing(false)}>
        {projects.map((p, i) => (
          <Open
            key={p.slug}
            p={p}
            from="m"
            page={1}
            data-on={at === i ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onFocus={() => pick(i)}
            onBlur={() => setPointing(false)}
          >
            <Mark p={p} />
            <h3>
              <Loose text={p.short} />
            </h3>
            {/* on a phone there is no picture beside the list, so the first result sits under the name */}
            <p>{p.kpis[0].join(" ")}</p>
          </Open>
        ))}
      </div>
      <div id="rows-pic">
        <Cover key={p.slug} p={p} id="cover" />
        <ul className="rows-kpis" key={`${p.slug} results`}>
          {p.kpis.map(([value, label]) => (
            <li key={label}>
              <b>
                <Loose text={value} />
              </b>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
