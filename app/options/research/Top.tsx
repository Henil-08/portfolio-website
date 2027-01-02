"use client";

// The top of the page: its name, where to jump to, and all my citations with how they grew. Once it has
// scrolled away, a strip under the nav keeps the total at the top right, and the part you're in at its left.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { tube } from "@/components/metal/tube";
import { cited } from "@/components/research/cited";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import type { Citations } from "@/lib/scholar";

export const PARTS = { ml: "Machine learning", el: "Electronics", patents: "Patents" };

export default function Top({ cites, scholar }: { cites: Citations; scholar: string }) {
  const [away, setAway] = useState(false);
  const [part, setPart] = useState("");
  useEffect(() => {
    const see = () => {
      setAway(scrollY > 260);
      // not while the heading itself, or the next one, is right under the strip
      const all = [...document.querySelectorAll<HTMLElement>("[data-part]")];
      const last = all.findLast((e) => e.getBoundingClientRect().top < 300);
      setPart(last && last.getBoundingClientRect().top < 20 ? last.dataset.part! : "");
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  const most = Math.max(...cites.years.map(([, n]) => n));
  return (
    <>
      <Back to="/#research">Back to home</Back>
      <header className="rp-top">
        <div>
          <h1>
            <Loose text="Papers and patents" />
          </h1>
          <p>
            {Object.entries(PARTS).map(([id, name]) => (
              <a key={id} className="pill" href={`#${id}`}>
                {name}
              </a>
            ))}
          </p>
        </div>
        <ol className="rp-years" aria-label="Citations in each year">
          {cites.years.map(([year, n]) => (
            <li key={year} style={{ "--n": n / most } as React.CSSProperties}>
              <b>{n}</b>
              <i />
              <span>{year}</span>
            </li>
          ))}
        </ol>
        <a className="rp-total" href={scholar} target="_blank" rel="noopener">
          <b>
            <Loose text={String(cites.total)} />
          </b>
          citations
        </a>
      </header>
      <div className="rp-strip" data-on={away ? "" : undefined} aria-hidden="true">
        {part ? <Loose text={part} /> : null}
        <a className="pill on" href={scholar} target="_blank" rel="noopener" tabIndex={-1}>
          {cited(cites.total)}
        </a>
      </div>
    </>
  );
}

/** The years as columns of metal, rising one after another. */
export function years(M: Metal) {
  const all = [...document.querySelectorAll<HTMLElement>(".rp-years i")].map((el) => ({ el, draw: tube(M, 26), h: 0, v: 0 }));
  let since = 0;
  return (dt: number, t: number) => {
    since += dt;
    const step = Math.min(dt, 0.02);
    all.forEach((c, k) => {
      const b = c.el.getBoundingClientRect();
      const want = since > 0.15 + k * 0.12 || M.still ? b.height : 0;
      c.v += ((want - c.h) * 130 - c.v * 15) * step;
      c.h = M.still ? want : Math.max(0, c.h + c.v * step);
      // the metal stands a little fatter than its beads
      const r = b.bottom < -40 ? 0 : Math.min(b.width / 2, c.h / 2) * 0.82;
      const x = b.left + b.width / 2;
      c.draw(x, b.bottom + M.sy - r, x, b.bottom + M.sy - c.h + r, r, t);
    });
  };
}
