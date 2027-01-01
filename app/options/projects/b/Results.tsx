"use client";

// B. One project at a time, and its result is the metal: the number melts into the next one. Pick a
// name, drag, or use the arrow keys. A picture opens where the number stood.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import Media from "../Media";
import { builtWith, linksOf, projects, rig, slab, twoDrops } from "../rig";

const SLOTS = 5;
const resultOf = (i: number) => projects[i].headline ?? { value: "RTL", label: "checked pixel by pixel" };

export default function Results() {
  const [at, setAt] = useState(0);
  const [shot, setShot] = useState<number | null>(null);
  const [more, setMore] = useState(false);
  const from = useRef<number | null>(null);
  const now = useRef({ want: resultOf(0).value, shot: false });
  const p = projects[at];
  const go = (i: number) => {
    setAt((i + projects.length) % projects.length);
    setShot(null);
  };
  useEffect(() => {
    now.current = { want: resultOf(at).value, shot: shot !== null };
  }, [at, shot]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(at + 1);
      if (e.key === "ArrowLeft") go(at - 1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  useEffect(
    () =>
      rig("b-num", (M) => {
        const pour = slab(M, 19);
        const drops = twoDrops(M);
        const num = M.words[0];
        num.letters.forEach((l, i) => Object.assign(l, { dur: 0.62, grow: 0, k: i < now.current.want.length ? 1 : 0 }));
        return (dt, t) => {
          const { want, shot } = now.current;
          const r = num.el.getBoundingClientRect();
          num.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
          num.letters.forEach((l, i) => {
            const c = want[i];
            const e = M.still ? 1 : 1 - Math.exp(-dt * 10);
            l.k += ((c ? 1 : 0) - l.k) * e;
            const up = c && !shot ? 1 : 0;
            l.grow = M.still ? up : l.grow + Math.max(-dt * 5, Math.min(dt * 3, up - l.grow));
            if (c && c !== (l.cb ?? l.ch) && l.t >= 1) {
              M.redraw(l, c);
              if (M.still) l.t = 1;
              else M.hit(l.x + (l.w * num.em) / 2, l.y - num.em * 0.35 - M.sy, num.em * 0.18, 1);
            }
          });
          M.layout(num);
          pour(shot ? document.getElementById("b-media") : null, dt, t);
          const pill = document.querySelector(".b-names [aria-pressed=true]")!.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [pill.left + 25 + i * 30, pill.top + pill.height / 2 + M.sy, 8.5]),
            dt,
          );
        };
      }),
    [],
  );

  const result = resultOf(at);
  return (
    <section
      className="b"
      onPointerDown={(e) => {
        if (!(e.target as Element).closest("button,a")) from.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const d = from.current === null ? 0 : e.clientX - from.current;
        from.current = null;
        if (Math.abs(d) > 60) go(at + (d < 0 ? 1 : -1));
      }}
    >
      <h2 className="sr">Projects</h2>
      <div className="b-big">
        <div id="b-num" role="img" aria-label={`${result.value} ${result.label}`} data-metal={"8".repeat(SLOTS)} data-chars="0123456789/K<s+%.RTL" />
        <p className="b-label">{shot === null ? result.label : p.shotStyle === "sticker" ? "made by Freemoji" : p.shots![shot].alt}</p>
        {shot === null ? null : (
          <div className="b-shot">
            <Media p={p} at={shot} id="b-media" />
          </div>
        )}
      </div>
      <article className="b-side">
        <h3 key={p.slug}>
          <Loose text={p.short} />
        </h3>
        <p className="b-line">{p.line}</p>
        {more ? (
          <ul className="points">
            {p.points.map((x) => (
              <li key={x}>{x}.</li>
            ))}
          </ul>
        ) : (
          <p className="grey">{builtWith(p)}</p>
        )}
        <div className="row">
          {linksOf(p).map((l, i) => (
            <a key={l.href} className={i ? "btn l" : "btn"} href={l.href} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
          <button className="btn l" onClick={() => setMore(!more)} aria-expanded={more}>
            {more ? "Less" : "How it works"}
          </button>
          {p.shots?.length ? (
            <button className="btn l" onClick={() => setShot(shot === null ? 0 : p.shotStyle === "sticker" || shot + 1 >= p.shots!.length ? null : shot + 1)}>
              {shot === null ? "See it" : p.shotStyle === "sticker" || shot + 1 >= p.shots.length ? "Back" : "Next picture"}
            </button>
          ) : null}
        </div>
      </article>
      <div className="b-names">
        {projects.map((q, i) => (
          <button key={q.slug} className="pill" aria-pressed={i === at} onClick={() => go(i)}>
            {q.short}
          </button>
        ))}
      </div>
    </section>
  );
}
