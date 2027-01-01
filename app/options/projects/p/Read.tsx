"use client";

// Page 1. Made for reading: the picture in metal, then one calm column. The two drops keep your place.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { Cover, Mark } from "../Brand";
import { rig, slab, twoDrops } from "../rig";
import { Back, Links, Next, partsOf, Shot, shotsAfter } from "./parts";

export default function Read({ p }: { p: Project }) {
  const parts = partsOf(p);
  const shots = shotsAfter(p);
  const [at, setAt] = useState(parts[0].id);
  const held = useRef(false); // a pressed link keeps its place until you scroll yourself
  useEffect(() => {
    const see = () => {
      if (held.current) return;
      const H = innerHeight;
      // near the end of the page the line you read at slides down, so the last short parts get their turn too
      const left = document.documentElement.scrollHeight - H - scrollY;
      const line = H * 0.3 + Math.max(0, H * 0.7 - left);
      const all = [...document.querySelectorAll<HTMLElement>(".read section")];
      setAt((all.findLast((s) => s.getBoundingClientRect().top < line) ?? all[0]).id);
    };
    const free = () => {
      held.current = false;
    };
    see();
    const stop = new AbortController();
    const on = { passive: true, signal: stop.signal };
    addEventListener("scroll", see, on);
    for (const e of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(e, free, on);
    return () => stop.abort();
  }, []);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 18);
        const drops = twoDrops(M, 1.4);
        return (dt, t) => {
          pour(document.getElementById("top-pic"), dt, t);
          const nav = document.querySelector(".read-nav")!;
          const r = nav.querySelector("[aria-current]")!.getBoundingClientRect();
          const on = nav.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [r.left - 46 + i * 26, r.top + r.height / 2 + M.sy, r.width ? 7 : 0]),
            dt,
            [on.left, on.top + M.sy],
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
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={s.id === at ? "true" : undefined}
              onClick={() => {
                held.current = true;
                setAt(s.id);
              }}
            >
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
