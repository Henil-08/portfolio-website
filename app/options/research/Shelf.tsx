"use client";

// A. Everything I wrote or patented is an object on a shelf. Point at one and it says what it is.
import { useEffect, useState } from "react";
import { drawAgain } from "@/components/metal/melt";
import { rig } from "@/components/metal/rig";
import About from "./About";
import { objects } from "./objects";
import type { Thing } from "./things";
import "./research.css";

export default function Shelf({ all }: { all: Thing[] }) {
  const [at, setAt] = useState(0);
  useEffect(
    () =>
      rig("spare", (M) => {
        const go = objects(M, [...document.querySelectorAll<HTMLElement>(".sh-row i")], (el, on) => (on ? 1.95 : 1) * parseFloat(getComputedStyle(el).fontSize));
        return go;
      }),
    [],
  );
  useEffect(drawAgain, [at]);
  const t = all[at];
  return (
    <section className="sh" id="research">
      <div id="spare" data-metal="o" data-chars={all.map((x) => x.shape).join("")} />
      <h2 className="sr">Research</h2>
      <div className="sh-say" key={t.id} aria-live="polite">
        <h3>{t.title}</h3>
        <About t={t} />
      </div>
      <div className="sh-row">
        {all.map((x, i) => (
          <button key={x.id} data-on={i === at ? "" : undefined} aria-pressed={i === at} aria-label={x.title} onClick={() => setAt(i)} onFocus={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
            <i data-shape={x.shape} />
          </button>
        ))}
      </div>
    </section>
  );
}
