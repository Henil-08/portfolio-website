"use client";

// A. One company fills the screen in metal. Scroll, or press a name, and it melts into the one before.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { jobs } from "../jobs";
import { beside, drawAgain, melt } from "../melt";

const names = [...new Set(jobs.map((j) => j.name))];

export default function Names() {
  const [at, setAt] = useState(0);
  const el = useRef<HTMLElement>(null);
  const place = () => {
    const r = el.current!.getBoundingClientRect();
    return { top: r.top, room: r.height - innerHeight };
  };
  useEffect(() => {
    const see = () => {
      const { top, room } = place();
      setAt(Math.max(0, Math.min(names.length - 1, Math.floor((-top / room) * names.length))));
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig("who", (M) => {
        const drops = twoDrops(M, 1.4);
        const word = M.words[0];
        return (dt) => {
          const { top, room } = place();
          M.pinned = top < 0 && -top < room;
          melt(M, word, word.el.dataset.want!, dt);
          const pin = word.el.parentElement!.getBoundingClientRect();
          drops(beside(document.querySelector(".who-nav [aria-current]"), M), dt, [pin.left, pin.top + M.sy]);
        };
      }),
    [],
  );
  const here = jobs.filter((j) => j.name === names[at]);
  const go = (i: number) => {
    const { top, room } = place();
    scrollTo({ top: scrollY + top + (room * (i + 0.5)) / names.length, behavior: "smooth" });
  };
  return (
    <section className="who" ref={el} style={{ height: `${names.length * 90 + 100}svh` }}>
      <div className="who-pin">
        <h2 className="title">
          <Loose text="Experience" />
        </h2>
        <div id="who" role="img" aria-label={names[at]} data-metal="Hyperlab" data-chars={names.join("")} data-want={names[at]} data-word={names[at]} data-deep="" />
        <div className="who-say" key={names[at]}>
          {here.map((j, i) => (
            <div key={j.id}>
              <div>
                <h3>{j.role}</h3>
                <p>{j.dates}</p>
              </div>
              <ul>
                {j.lines.slice(0, i ? 1 : here.length > 1 ? 2 : 3).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="who-nav">
          {names.map((n, i) => (
            <button key={n} onClick={() => go(i)} aria-current={i === at ? "true" : undefined}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
