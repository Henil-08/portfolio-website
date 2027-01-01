"use client";

// G. Time runs down the middle. Experience on the left, education on the right, side by side where they
// happened at the same time. As you scroll, metal pours down the work side and graphite down the other.
import { useEffect } from "react";
import Loose from "@/components/home/Loose";
import { clamp } from "@/components/home/math";
import { rig, twoDrops } from "@/components/metal/rig";
import { type Job, jobs, schools } from "../jobs";
import { tube } from "../melt";

const Block = ({ j }: { j: Job }) => (
  <article className={j.school ? "down-study" : "down-work"} id={`d-${j.id}`}>
    <i className="down-tube" aria-hidden="true">
      <i />
    </i>
    <h3>
      <Loose text={j.name} />
    </h3>
    <p>
      <b>{j.role}</b>
      {j.dates}
    </p>
    <ul>
      {j.lines.slice(0, 3).map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  </article>
);

export default function Down() {
  useEffect(
    () =>
      rig("spare", (M) => {
        const drops = twoDrops(M, 1.2);
        const work = [...document.querySelectorAll<HTMLElement>(".down-work .down-tube")].map((el) => ({ el, draw: tube(M), r: 0 }));
        const study = [...document.querySelectorAll<HTMLElement>(".down-study .down-tube")];
        let head: number | null = null;
        return (dt, t) => {
          const H = innerHeight;
          const left = document.documentElement.scrollHeight - H - scrollY;
          // how far it has poured: to where you're reading, and all the way at the end of the page
          const to = scrollY + H * (0.6 + 0.4 * clamp(1 - left / (H * 0.35)));
          head = head === null ? (M.still ? to : scrollY) : M.still ? to : head + (to - head) * (1 - Math.exp(-dt * 5));
          let x = 0;
          let tip = 0;
          for (const p of work) {
            const b = p.el.getBoundingClientRect();
            const top = b.top + M.sy;
            const end = Math.min(top + b.height, head);
            const filling = head > top && head < top + b.height + 40;
            const want = head > top ? (filling ? b.width * 0.46 : b.width * 0.38) : 0;
            p.r = M.still ? want : p.r + (want - p.r) * (1 - Math.exp(-dt * 7));
            x = b.left + b.width / 2;
            p.draw(x, top + p.r, x, Math.max(top + p.r, end - p.r), p.r, t);
            if (head > top) tip = end;
          }
          for (const el of study) {
            const b = el.getBoundingClientRect();
            (el.firstElementChild as HTMLElement).style.height = `${clamp((head - b.top - M.sy) / b.height) * 100}%`;
          }
          // the two drops fall from the end of it
          drops(
            [
              [x, tip + 20, tip ? 8 : 0],
              [x, tip + 42, tip ? 5.5 : 0],
            ],
            dt,
          );
        };
      }),
    [],
  );
  const [waters, intern, edlight, hyperlab] = jobs;
  return (
    <section className="down">
      <div id="spare" data-metal="o" />
      <h2 className="title down-work">
        <Loose text="Experience" />
      </h2>
      <h2 className="title down-study">
        <Loose text="Education" />
      </h2>
      <Block j={waters} />
      <Block j={intern} />
      <Block j={schools[0]} />
      <Block j={edlight} />
      <Block j={hyperlab} />
      <Block j={schools[1]} />
    </section>
  );
}
