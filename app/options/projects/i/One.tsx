"use client";

// I. One at a time, in the middle of an empty screen. Two drops of metal are the arrows; you can also
// drag, scroll sideways or use the keys.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { Cover, Open } from "../Brand";
import { projects, rig, slab, twoDrops } from "../rig";

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
  </svg>
);

export default function One() {
  const [at, setAt] = useState(0);
  const from = useRef<number | null>(null);
  const moved = useRef(false);
  const rolled = useRef(0);
  const go = (d: number) => setAt((i) => Math.max(0, Math.min(projects.length - 1, i + d)));
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key.startsWith("Arrow") && (e.key === "ArrowRight" ? go(1) : e.key === "ArrowLeft" && go(-1));
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 18);
        const drops = twoDrops(M);
        return (dt, t) => {
          pour(document.querySelector(".one [data-on] .cv"), dt, t);
          drops(
            [...document.querySelectorAll<HTMLButtonElement>(".one-go")].map((b) => {
              const r = b.getBoundingClientRect();
              return [r.left + r.width / 2, r.top + r.height / 2 + M.sy, b.disabled ? 9 : b.matches(":hover") ? 31 : 27];
            }),
            dt,
          );
        };
      }),
    [],
  );
  const p = projects[at];
  return (
    <section
      className="one"
      style={{ "--at": at } as React.CSSProperties}
      onPointerDown={(e) => {
        from.current = e.clientX;
        moved.current = false;
      }}
      onPointerUp={(e) => {
        const d = from.current === null ? 0 : e.clientX - from.current;
        from.current = null;
        if (Math.abs(d) < 50) return;
        moved.current = true;
        go(d < 0 ? 1 : -1);
      }}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) < 24 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || e.timeStamp - rolled.current < 620) return;
        rolled.current = e.timeStamp;
        go(Math.sign(e.deltaX));
      }}
    >
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      <div className="one-row">
        {projects.map((q, i) => (
          <Open
            key={q.slug}
            p={q}
            from="i"
            page={3}
            aria-label={q.short}
            data-on={i === at ? "" : undefined}
            tabIndex={i === at ? 0 : -1}
            draggable={false}
            onClick={(e) => {
              if (moved.current || i !== at) e.preventDefault();
              if (!moved.current && i !== at) setAt(i);
            }}
          >
            <Cover p={q} />
          </Open>
        ))}
      </div>
      <div className="one-foot">
        <button className="one-go" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous project">
          <Arrow back />
        </button>
        <div key={p.slug}>
          <h3>
            <Loose text={p.short} />
          </h3>
          <p>{p.line}</p>
        </div>
        <button className="one-go" onClick={() => go(1)} disabled={at === projects.length - 1} aria-label="Next project">
          <Arrow />
        </button>
      </div>
    </section>
  );
}
