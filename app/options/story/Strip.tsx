"use client";

// Q. The whole story takes one screen: pictures side by side, to slide through. The only metal is what
// you slide it with, a bar that stretches as it goes. The years over it are buttons.
import { useEffect, useRef, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { drawAgain, tube } from "@/components/metal/melt";
import type { Homes } from "./metal";
import Picture from "./Picture";
import { FULL, type Moment, moments } from "./tale";
import "./story.css";

const all: (Moment & { tab?: string })[] = [
  ...moments.map((m) => ({ ...m, tab: { nirma: "2019", hyperlab: "2022", boston: "2023", interviews: "2024" }[m.id] })),
  { ...moments[0], id: "waters", tab: "2026", title: "Now I build agents at Waters", text: "Full time since January 2026.", stand: "Waters", night: true },
];
// how wide each picture is, in heights
const WIDE = [1.25, 1.5, 0.95, 1.5, 0.95, 1.25, 1.5];

export default function Strip() {
  const [at, setAt] = useState(0);
  const held = useRef(false); // a pressed year stays lit until you slide it yourself
  useEffect(() => {
    const row = document.querySelector<HTMLElement>(".st-row")!;
    const see = () => {
      if (held.current) return;
      const cards = [...row.children] as HTMLElement[];
      const end = row.scrollWidth - row.clientWidth;
      const line = row.scrollLeft + row.clientWidth * (0.2 + 0.7 * (row.scrollLeft / Math.max(1, end)));
      setAt(Math.max(0, cards.findLastIndex((c) => c.offsetLeft < line)));
    };
    see();
    const stop = new AbortController();
    const { signal } = stop;
    for (const e of ["wheel", "touchmove", "pointerdown", "keydown"]) document.getElementById("experience")!.addEventListener(e, () => (held.current = false), { passive: true, signal });
    row.addEventListener("scroll", see, { passive: true, signal });
    // a mouse drags the pictures themselves; fingers and trackpads already scroll them
    let from: [number, number] | null = null;
    row.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && !(e.target as Element).closest("a") && (from = [e.clientX, row.scrollLeft]), { signal });
    addEventListener("pointermove", (e) => from && (row.scrollLeft = from[1] - (e.clientX - from[0])), { signal });
    addEventListener("pointerup", () => (from = null), { signal });
    // and so does the bar
    const rail = document.querySelector<HTMLElement>(".st-rail")!;
    let pulled = false;
    const drag = (e: PointerEvent) => {
      if (!pulled) return;
      const r = rail.getBoundingClientRect();
      const part = row.clientWidth / row.scrollWidth;
      row.scrollLeft = (((e.clientX - r.left) / r.width - part / 2) / (1 - part)) * (row.scrollWidth - row.clientWidth);
    };
    rail.addEventListener("pointerdown", (e) => ((pulled = true), rail.setPointerCapture(e.pointerId), drag(e)), { signal });
    rail.addEventListener("pointermove", drag, { signal });
    for (const end of ["pointerup", "pointercancel"]) rail.addEventListener(end, () => (pulled = false), { signal });
    return () => stop.abort();
  }, []);
  useEffect(drawAgain, [at]);
  const go = (i: number) => {
    held.current = true;
    setAt(i);
    const row = document.querySelector<HTMLElement>(".st-row")!;
    const card = row.children[i] as HTMLElement;
    row.scrollTo({ left: card.offsetLeft - (row.children[0] as HTMLElement).offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const tabs = all.flatMap((m, i) => (m.tab ? [{ i, tab: m.tab }] : []));
  const on = tabs.findLast((q) => q.i <= at)!.i;
  return (
    <section className="tl st" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="st-row" tabIndex={0} role="group" aria-label="My story, in pictures">
        {all.map((m, i) => (
          <article key={m.id} style={{ "--w": WIDE[i] } as React.CSSProperties}>
            <div className="st-pic">
              <Picture m={m} />
            </div>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            {m.id === "waters" ? (
              <a className="skip" href={FULL} draggable={false}>
                See everything I did
              </a>
            ) : null}
          </article>
        ))}
      </div>
      <div className="st-foot">
        <div className="st-years">
          {tabs.map((q) => (
            <button key={q.tab} aria-pressed={q.i === on} onClick={() => go(q.i)}>
              {q.tab}
            </button>
          ))}
        </div>
        <div className="st-rail" />
      </div>
    </section>
  );
}

export function stripStep(M: Metal) {
  const row = document.querySelector<HTMLElement>(".st-row")!;
  const rail = document.querySelector<HTMLElement>(".st-rail")!;
  const bar = tube(M, 90);
  // both ends are on springs, and the one in front goes first
  const a = { x: 0, v: 0 };
  const z = { x: 0, v: 0 };
  let set = false;
  if (M.still) row.addEventListener("scroll", () => dispatchEvent(new Event("scroll")), { passive: true });
  return (dt: number, t: number): Homes => {
    const r = rail.getBoundingClientRect();
    const R = innerWidth > 820 ? 10 : 8;
    const part = Math.min(1, row.clientWidth / row.scrollWidth);
    const u = row.scrollLeft / Math.max(1, row.scrollWidth - row.clientWidth);
    const from = (r.width - 2 * R) * (1 - part) * u + R;
    const to = from + (r.width - 2 * R) * part;
    if (!set || M.still) [a.x, z.x, set] = [from, to, true];
    const step = Math.min(dt, 0.02);
    const right = from > a.x;
    for (const [e, want, first] of [[a, from, !right], [z, to, right]] as const) {
      e.v += ((want - e.x) * (first ? 260 : 130) - e.v * (first ? 28 : 20)) * step;
      e.x += e.v * step;
    }
    const y = r.top + r.height / 2 + M.sy;
    bar(r.left + a.x, y, r.left + Math.max(a.x, z.x), y, R, t);
    const x = r.left + z.x + R;
    return [[x + 22, y, x + 30 < r.right ? 6 : 0], [x + 41, y, x + 48 < r.right ? 4.5 : 0]];
  };
}
