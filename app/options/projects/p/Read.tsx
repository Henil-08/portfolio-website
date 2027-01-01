"use client";

// Page 1. Made for reading: the picture in metal, then one calm column. The two drops keep your place.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { Cover, Mark } from "../Brand";
import { rig, slab, twoDrops } from "../rig";
import { Back, Links, Next, partsOf, Shot, shotsAfter } from "./parts";

export default function Read({ p }: { p: Project }) {
  const parts = partsOf(p);
  const shots = shotsAfter(p);
  const [at, setAt] = useState(parts[0].id);
  useEffect(() => {
    const see = () => {
      const all = [...document.querySelectorAll<HTMLElement>(".read section")];
      const end = innerHeight + scrollY > document.documentElement.scrollHeight - 200;
      setAt((end ? all.at(-1) : (all.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.42) ?? all[0]))!.id);
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 18);
        const drops = twoDrops(M);
        return (dt, t) => {
          pour(document.getElementById("top-pic"), dt, t);
          const r = document.querySelector(".read-nav [aria-current]")!.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [r.left - 44 + i * 23, r.top + r.height / 2 + M.sy, r.width ? 7.5 : 0]),
            dt,
          );
        };
      }),
    [],
  );
  return (
    <article className="read scrolls">
      <div id="spare" data-metal="o" />
      <Back />
      <header>
        <Mark p={p} />
        <h1>
          <Loose text={p.short} />
        </h1>
        <p>{p.line}</p>
        <Links p={p} />
      </header>
      <div className="read-pic">
        <Cover p={p} id="top-pic" />
      </div>
      <div className="read-body">
        <nav className="read-nav" aria-label="On this page">
          {parts.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={s.id === at ? "true" : undefined}>
              {s.title}
            </a>
          ))}
        </nav>
        <div className="read-text">
          {parts.map((s, i) => (
            <div key={s.id}>
              <section id={s.id}>
                <h2>{s.title}</h2>
                {s.body}
              </section>
              {shots[(i - 1) / 2] ? <Shot s={shots[(i - 1) / 2]} /> : null}
            </div>
          ))}
        </div>
      </div>
      <Next p={p} page={1} />
    </article>
  );
}
