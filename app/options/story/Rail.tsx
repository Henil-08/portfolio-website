"use client";

// R. A drop of metal rolls along the years as you scroll, always the same size. Each year waits on the rail
// as a small bead, and the drop takes it in.
import type { Metal } from "@/components/metal/engine";
import { type Homes, mix, newDrops, smooth } from "./metal";
import { Card, sideways, starts, stops, useSideways } from "./sideways";

export default function Rail() {
  const { at, go } = useSideways();
  return (
    <section className="tl hz rl" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="hz-row">
          {stops.map((m, i) => (
            <Card key={m.id} m={m} i={i} />
          ))}
        </div>
        <div className="rl-rail">
          {stops.map((m, i) =>
            m.tab ? (
              <button key={m.id} data-i={i} style={{ left: `${(at[i] ?? 0) * 100}%` }} onClick={() => go(i)}>
                {m.tab}
              </button>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}

export function railStep(M: Metal) {
  const move = sideways(M);
  const rail = document.querySelector<HTMLElement>(".rl-rail")!;
  const years = [...rail.querySelectorAll<HTMLElement>("button")];
  const beads = newDrops(M, years.length);
  const [drop] = newDrops(M, 1);
  let places: number[] = [];
  let wide = 0;
  return (dt: number): Homes => {
    const { u, px, edge } = move(dt);
    if (wide !== innerWidth) [places, wide] = [starts(), innerWidth];
    const y = rail.getBoundingClientRect().top + 62 + M.sy;
    const small = innerWidth > 820 ? 1 : 0.72;
    years.forEach((b, k) => {
      const p = places[Number(b.dataset.i)];
      const bx = edge + p * (innerWidth - 2 * edge);
      const near = k ? smooth(-46, 4, px - bx) : 1;
      // just before it's taken in, it leans towards the drop
      const pull = smooth(-110, -20, px - bx);
      Object.assign(beads[k], { x: mix(bx, px, near * 0.6 + pull * 0.12), y, r: k ? 7 * small * (1 - near) : 0 });
      const next = years[k + 1] ? places[Number(years[k + 1].dataset.i)] : 2;
      if (u >= p - 0.004 && u < next - 0.004) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    Object.assign(drop, { x: px, y: y - 2, r: 16 * small });
    return [[px, y, 0], [px, y, 0]];
  };
}
