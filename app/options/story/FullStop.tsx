"use client";

// W. The words are the big thing, a few at a time, and the pictures sit between them. The only metal is
// the full stop: it ends a sentence, then jumps on to end the next one.
import type { Metal } from "@/components/metal/engine";
import { type Homes, mix, newDrops, smooth } from "./metal";
import Picture from "./Picture";
import { light, sideways, stops, useSideways, Years } from "./sideways";
import { FULL, told } from "./tale";

// how each sentence breaks, and the size and place of its picture in window heights: some high, some low
const SET: Record<string, { lines: string; w?: number; h?: number; y?: number }> = {
  start: { lines: "I started with\nelectronics", w: 42, h: 52, y: 0 },
  car: { lines: "Then our\nsolar car had\nto steer by itself", w: 62, h: 42, y: -9 },
  found: { lines: "That's how\nI found\nmachine learning" },
  startup: { lines: "Still a student,\nI joined a startup\nas its founding\nML engineer", w: 36, h: 50, y: 6 },
  boston: { lines: "I wanted to\ngo deeper, so I\nmoved to Boston", w: 64, h: 54, y: 0 },
  taught: { lines: "I taught, and\nI did research", w: 32, h: 36, y: -12 },
  interviews: { lines: "Then came\na lot of\ninterviews" },
  interned: { lines: "Two of them\nturned into\ninternships", w: 40, h: 46, y: 7 },
  now: { lines: "Now I\nbuild agents\nat Waters" },
};
const RATE = 1.7;
const startOf = (id: string) => {
  const row = document.querySelector<HTMLElement>(".hz-row")!;
  const e = parseFloat(getComputedStyle(row).paddingLeft);
  return (document.getElementById(`s-${id}`)!.offsetLeft - e) / (row.scrollWidth - innerWidth);
};

export default function FullStop() {
  useSideways(RATE);
  return (
    <section className="tl hz fs" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="hz-row">
          {told.map((t) => {
            const { lines, w, h, y } = SET[t.id];
            const m = w ? stops.find((q) => q.id === t.pic) : null;
            return (
              <article key={t.id} id={`s-${t.id}`}>
                <p className="fs-say">
                  {lines}
                  <i className="fs-end" />
                  <span className="sr">.</span>
                </p>
                {m ? (
                  <div className="fs-pic" style={{ width: `${w}svh`, height: `${h}svh`, translate: `0 ${y}svh` }}>
                    <Picture m={m} />
                  </div>
                ) : null}
                {t.id === "now" ? (
                  <a className="btn" href={FULL}>
                    See everything I did
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
        <Years all={told.flatMap((t) => (t.tab ? [{ tab: t.tab, at: () => startOf(t.id) }] : []))} />
      </div>
    </section>
  );
}

export function stopStep(M: Metal) {
  const move = sideways(M);
  const ends = [...document.querySelectorAll<HTMLElement>(".fs-end")];
  const row = document.querySelector<HTMLElement>(".hz-row")!;
  const tabs = told.filter((t) => t.tab);
  const [drop] = newDrops(M, 1);
  let landed = 0;
  return (dt: number): Homes => {
    const { u } = move(dt);
    const W = innerWidth;
    const em = parseFloat(getComputedStyle(ends[0]).fontSize);
    const r = em * 0.115;
    const at = ends.map((e) => {
      const b = e.getBoundingClientRect();
      return [b.left + em * 0.13, b.bottom - r * 0.98 + M.sy];
    });
    // it jumps while the end of the next sentence comes in
    const hop = at.map(([x], k) => (k ? smooth(W * 1.02, W * 0.7, x) : 1));
    const k = Math.max(0, hop.findLastIndex((h) => h > 0));
    const h = M.still ? +(hop[k] > 0.5) : hop[k];
    const from = at[Math.max(0, k - 1)];
    const high = Math.min(innerHeight * 0.34, Math.abs(at[k][0] - from[0]) * 0.4);
    Object.assign(drop, { x: mix(from[0], at[k][0], h), y: mix(from[1], at[k][1], h) - 4 * h * (1 - h) * high, r });
    if (h === 1 && landed !== k) M.hit(at[k][0], at[k][1] - M.sy, r * 1.3, 0.25);
    landed = h === 1 ? k : -1;
    // a year is on once its sentence is well in the window
    light(
      u + (0.45 * W) / (row.scrollWidth - W),
      tabs.map((t) => startOf(t.id)),
    );
    return [[0, 0, 0], [0, 0, 0]];
  };
}
