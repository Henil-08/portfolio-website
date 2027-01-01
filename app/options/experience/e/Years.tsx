"use client";

// E. Everything is open, to read from top to bottom. The year stays beside it in metal and melts
// into the next one as you get there.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import { rig, twoDrops } from "@/components/metal/rig";
import { all } from "../jobs";
import { beside, drawAgain, melt } from "../melt";

export default function Years() {
  const [at, setAt] = useState(0);
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const see = () => {
      const jobs = [...el.current!.querySelectorAll("article")];
      const line = innerHeight * (innerWidth > 820 ? 0.42 : 0.55);
      setAt(Math.max(0, jobs.findLastIndex((j) => j.getBoundingClientRect().top < line)));
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig("year", (M) => {
        const drops = twoDrops(M, 1.4);
        const word = M.words[0];
        let was = 0;
        return (dt) => {
          const top = word.el.getBoundingClientRect().top;
          M.pinned = Math.abs(top - was) < 0.5;
          was = top;
          melt(M, word, word.el.dataset.want!, dt);
          drops(beside(document.querySelector(".years [data-on] h3"), M), dt);
        };
      }),
    [],
  );
  return (
    <section className="years" ref={el}>
      <div className="years-pin">
        <h2 className="title">
          <Loose text="Experience" />
        </h2>
        <div id="year" role="img" aria-label={String(all[at].year)} data-metal={all[0].year} data-chars="0123456789" data-want={all[at].year} data-word={all[at].year} />
      </div>
      <div className="years-all">
        {all.map((j, i) => (
          <article key={j.id} data-on={i === at ? "" : undefined}>
            <h3>
              <Loose text={j.name} />
            </h3>
            <p>
              <b>{j.role}</b>
              {j.dates}, {j.place}
            </p>
            <ul>
              {j.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
