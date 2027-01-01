"use client";

// F. One screen: a big place for the video or picture, its results in boxes beside it, and all ten
// in a strip underneath. The old picture sinks into the metal and the next one surfaces from it.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import Slot, { Boxes, nextPicture } from "../Slot";
import { linksOf, projects, rig, slab, twoDrops } from "../rig";

export default function Screen() {
  const [at, setAt] = useState(0);
  const [shot, setShot] = useState(0);
  const [more, setMore] = useState(false);
  const hit = useRef(false);
  const p = projects[at];
  const go = (i: number) => {
    setAt((i + projects.length) % projects.length);
    setShot(0);
    hit.current = true;
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(at + 1);
      if (e.key === "ArrowLeft") go(at - 1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  // keep the picked one in sight where the strip scrolls sideways
  useEffect(() => {
    const on = document.querySelector<HTMLElement>(".fs-strip [aria-pressed=true]")!;
    const strip = on.parentElement!;
    strip.scrollTo({ left: on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);

  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 17);
        const drops = twoDrops(M);
        return (dt, t) => {
          const el = document.getElementById("fs-slot")!;
          const r = el.getBoundingClientRect();
          if (hit.current) {
            hit.current = false;
            if (!M.still) M.hit(r.left + r.width / 2, r.top + r.height / 2, r.height * 0.3, 1);
          }
          pour(el, dt, t, { dk: el.hasAttribute("data-dark") ? 1 : 0 });
          const on = document.querySelector(".fs-strip [aria-pressed=true]")!.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [on.left + on.width / 2 + (i ? 12 : -12), on.top - 13 + M.sy, 7.5]),
            dt,
          );
        };
      }),
    [],
  );

  const next = nextPicture(p, shot);
  return (
    <section className="fs">
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div className="fs-pic">
        <Slot key={`${p.slug}${shot}`} p={p} at={shot} id="fs-slot" />
      </div>
      <div className="fs-side" key={p.slug}>
        {more ? (
          <ul className="points">
            {p.points.map((x) => (
              <li key={x}>{x}.</li>
            ))}
          </ul>
        ) : (
          <Boxes p={p} />
        )}
      </div>
      <div className="fs-what">
        <h3>
          <Loose text={p.short} />
        </h3>
        <p>{p.line}</p>
      </div>
      <div className="row">
        {linksOf(p).map((l, i) => (
          <a key={l.href} className={i ? "pill link" : "pill link on"} href={l.href} target="_blank" rel="noopener">
            {l.label}
          </a>
        ))}
        <button className="pill" onClick={() => setMore(!more)} aria-expanded={more}>
          {more ? "Results" : "How it works"}
        </button>
        {next === null ? null : (
          <button
            className="pill"
            onClick={() => {
              setShot(next);
              hit.current = true;
            }}
          >
            Next picture
          </button>
        )}
      </div>
      <div className="fs-strip">
        {projects.map((q, i) => (
          <button key={q.slug} aria-pressed={i === at} onClick={() => go(i)}>
            {q.shots ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={q.shots[0].src} alt="" data-sticker={q.shotStyle === "sticker" ? "" : undefined} data-whole={q.shots[0].bg ? "" : undefined} />
            ) : (
              <i aria-hidden="true">{q.kpis[0][0].split(" ")[0]}</i>
            )}
            <span>{q.short}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
