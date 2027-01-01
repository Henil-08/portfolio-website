"use client";

// T. The piece of metal is the year itself. It crosses the window under the pictures as you scroll, and
// its digits melt into the next year when you get there.
import type { Metal } from "@/components/metal/engine";
import { melt } from "@/components/metal/melt";
import { type Homes } from "./metal";
import { Card, sideways, starts, stops, useSideways } from "./sideways";

export default function Year() {
  const { go } = useSideways();
  return (
    <section className="tl hz ty" id="experience">
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="hz-row">
          {stops.map((m, i) => (
            <Card key={m.id} m={m} i={i} />
          ))}
        </div>
        <div className="ty-line">
          <div id="ty-num" data-metal="2019" data-chars="0123456789" aria-hidden="true" />
          {stops.map((m, i) =>
            m.tab ? (
              <button key={m.id} data-i={i} onClick={() => go(i)}>
                {m.tab}
              </button>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}

export function yearStep(M: Metal) {
  const move = sideways(M);
  const g = M.words[0];
  const el = g.el;
  const years = [...document.querySelectorAll<HTMLElement>(".ty-line button")];
  for (const l of g.letters) l.grow = M.still ? 1 : 0;
  let places: number[] = [];
  let wide = 0;
  return (dt: number): Homes => {
    const { u, edge } = move(dt);
    if (wide !== innerWidth) [places, wide] = [starts(), innerWidth];
    // the year's left edge is where you are, and the small ones under it stand where it will be
    const long = innerWidth - 2 * edge - el.offsetWidth;
    el.style.transform = `translateX(${edge + u * long}px)`;
    const year = stops[places.findLastIndex((p, i) => stops[i].tab && u >= p - 0.004)]?.tab ?? "2019";
    for (const b of years) {
      b.style.left = `${edge + places[Number(b.dataset.i)] * long}px`;
      if (b.textContent === year) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    }
    melt(M, g, year, dt);
    g.r.w = Math.min(g.r.w, g.letters.reduce((n, l) => n + l.w, 0) * g.em + 0.5);
    M.layout(g);
    const z = g.letters[g.letters.length - 1];
    const x = z.x + z.w * g.em + g.em * 0.1;
    return [[x, z.y - g.em * 0.07, g.em * 0.075], [x, z.y - g.em * 0.07, g.em * 0.05]];
  };
}
