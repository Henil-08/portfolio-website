"use client";

// R. A drop of metal rolls along the years as you scroll. Each year waits on the rail as a small bead: the
// drop takes it in and is bigger from then on, so by today it's made of everything before.
import type { Metal } from "@/components/metal/engine";
import { clamp, type Homes, mix, newDrops, smooth } from "./metal";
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
  const body = newDrops(M, 12);
  let size = 0;
  let long = 0;
  let places: number[] = [];
  let wide = 0;
  return (dt: number): Homes => {
    const { u, px, speed, edge } = move(dt);
    if (wide !== innerWidth) [places, wide] = [starts(), innerWidth];
    const y = rail.getBoundingClientRect().top + 62 + M.sy;
    const small = innerWidth > 820 ? 1 : 0.72;
    let eaten = 0;
    years.forEach((b, k) => {
      const p = places[Number(b.dataset.i)];
      const bx = edge + p * (innerWidth - 2 * edge);
      const near = k ? smooth(-46, 4, px - bx) : 1;
      eaten += near;
      // just before it's taken in, it leans towards the drop
      const pull = smooth(-110, -20, px - bx);
      Object.assign(beads[k], { x: mix(bx, px, near * 0.6 + pull * 0.12), y, r: k ? 7 * small * (1 - near) : 0 });
      const next = years[k + 1] ? places[Number(years[k + 1].dataset.i)] : 2;
      if (u >= p - 0.004 && u < next - 0.004) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    const want = (10 + eaten * 2.3) * small;
    size = M.still ? want : size + (want - size) * (1 - Math.exp(-dt * 7));
    const stretch = clamp(Math.abs(speed) / 2600) * 120 * small;
    long = M.still ? 0 : long + (stretch - long) * (1 - Math.exp(-dt * 9));
    // a round head, and the rest of it behind
    const back = speed < 0 ? 1 : -1;
    body.forEach((d, i) => {
      const f = i / (body.length - 1);
      d.x = clamp((px + back * f * long) / innerWidth) * innerWidth;
      d.y = y - size * 0.12;
      d.r = size * (1 - f * 0.55 * clamp(long / 40));
      if (i && long < 1) d.r = 0;
    });
    return [[px, y, 0], [px, y, 0]];
  };
}
