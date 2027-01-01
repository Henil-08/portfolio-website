"use client";

// D. Wall. All of it at once, nothing to open. The most cited one gets the most room.
import { useEffect, useState } from "react";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { objects } from "@/components/research/objects";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import { Facts, Top } from "./parts";
import "./page.css";

export default function Wall({ works, scholar }: { works: Work[]; scholar: string }) {
  const best = works.reduce((a, b) => ((b.cites ?? 0) > (a.cites ?? 0) ? b : a));
  const [at, setAt] = useState(best.id);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig((M) => {
        const stand = objects(M, [...document.querySelectorAll<HTMLElement>(".wl [data-shape]")], (el, on) => parseFloat(getComputedStyle(el).fontSize) * (on ? 1.16 : 1));
        const drops = twoDrops(M, 1.2);
        const wall = document.querySelector(".wl")!;
        return (dt) => {
          stand(dt);
          // on the ground beside the one you point at
          const r = wall.querySelector("[data-on] i")!.getBoundingClientRect();
          const on = wall.getBoundingClientRect();
          drops([[r.right + 22, r.bottom - 9 + M.sy, 9], [r.right + 54, r.bottom - 6 + M.sy, 6]], dt, [on.left, on.top + M.sy]);
        };
      }),
    [],
  );
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="wl">
        {works.map((w) => (
          <article key={w.id} data-on={w.id === at ? "" : undefined} data-wide={w === best ? "" : undefined} onPointerEnter={() => setAt(w.id)}>
            <i data-shape={w.shape} />
            {w === best && w.cites ? (
              <p className="wl-n">
                <b>
                  <Loose text={String(w.cites)} />
                </b>
                citations
              </p>
            ) : null}
            <h2>{w.title}</h2>
            <p>{w.about}</p>
            <Facts w={w} cites={w !== best} />
          </article>
        ))}
      </div>
    </section>
  );
}
