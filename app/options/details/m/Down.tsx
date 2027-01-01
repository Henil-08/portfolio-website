"use client";

// M. Time runs down the page. One bar of metal stands beside what you're reading, as long as it is, and
// stretches over to the next when you get there. Education sits in silver, so it never reads as a job.
import { useEffect } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { drawAgain, tube } from "../../experience/melt";
import Entry, { Top } from "../Entry";
import { both } from "../full";
import { useReading } from "../useReading";

const ids = both.map((j) => j.id);

export default function Down() {
  const at = useReading(ids, 0.5);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig("spare", (M) => {
        const bar = tube(M, 150);
        const drops = twoDrops(M, 1.3);
        const list = document.querySelector<HTMLElement>(".fd-list")!;
        let a: number | null = null;
        let z = 0;
        let va = 0;
        let vz = 0;
        return (dt, t) => {
          const box = list.getBoundingClientRect();
          const b = document.getElementById(list.dataset.at!)!.getBoundingClientRect();
          const wide = innerWidth > 820;
          const r = wide ? 7 : 4;
          // both ends are on springs, and the one in front goes first, so it stretches on its way
          const top = b.top - box.top + r + 6;
          const end = b.bottom - box.top - r - 6;
          const step = Math.min(dt, 0.02);
          if (a === null || M.still) [a, z] = [top, end];
          const down = top > a;
          va += ((top - a) * (down ? 70 : 150) - va * (down ? 15 : 21)) * step;
          vz += ((end - z) * (down ? 150 : 70) - vz * (down ? 21 : 15)) * step;
          a += va * step;
          z += vz * step;
          const x = box.left + (wide ? 11 : 4);
          // only the part on screen needs metal
          const y0 = Math.max(a + box.top, -40) + M.sy;
          const y1 = Math.min(z + box.top, innerHeight + 40) + M.sy;
          bar(x, y0, x, Math.max(y0, y1), r, t);
          const tip = z + box.top + M.sy + r;
          drops([[x, tip + 24, wide ? 6.5 : 0], [x, tip + 46, wide ? 5 : 0]], dt, [box.left, box.top + M.sy]);
        };
      }),
    [],
  );
  return (
    <section className="fd">
      <div id="spare" data-metal="o" />
      <h1 className="title">
        <Loose text="Everything I did" />
      </h1>
      <Top />
      <div className="fd-list" data-at={at}>
        {both.map((j) => (
          <Entry key={j.id} j={j} />
        ))}
      </div>
    </section>
  );
}
