"use client";

// B. My research in one sentence anyone can read, with the things it's about standing in it.
import { Fragment, useEffect, useState } from "react";
import { drawAgain } from "@/components/metal/melt";
import { rig } from "@/components/metal/rig";
import About from "./About";
import { objects } from "./objects";
import type { Thing } from "./things";
import "./research.css";

export default function Sentence({ all }: { all: Thing[] }) {
  const [at, setAt] = useState(0);
  const [pointing, setPointing] = useState(false);
  useEffect(() => rig("spare", (M) => objects(M, [...document.querySelectorAll<HTMLElement>(".st i")], (el, on) => (on ? 1.42 : 1.2) * parseFloat(getComputedStyle(el).fontSize))), []);
  useEffect(drawAgain, [at]);
  const t = all[at];
  const last = all.length - 1;
  return (
    <section className="st" id="research">
      <div id="spare" data-metal="o" data-chars={all.map((x) => x.shape).join("")} />
      <h2 className="sr">Research</h2>
      <p className="st-say" data-pick={pointing ? "" : undefined} onPointerLeave={() => setPointing(false)}>
        I write papers about{" "}
        {all.map((x, i) => (
          <Fragment key={x.id}>
            {i === last ? "I also have a patent on " : i === last - 1 ? "and " : ""}
            <span
              role="button"
              tabIndex={0}
              data-on={i === at ? "" : undefined}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              onFocus={() => setAt(i)}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setAt(i);
                setPointing(true);
              }}
            >
              {/* the shape never ends a line without its words */}
              <span>
                <i data-shape={x.shape} />
                {x.plain.split(" ")[0]}
              </span>
              {x.plain.slice(x.plain.indexOf(" "))}
            </span>
            {i >= last - 1 ? ". " : ", "}
          </Fragment>
        ))}
      </p>
      <div className="st-open" key={t.id} aria-live="polite">
        <h3>{t.title}</h3>
        <About t={t} />
      </div>
    </section>
  );
}
