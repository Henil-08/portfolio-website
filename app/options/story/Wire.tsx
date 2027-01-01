"use client";

// S. My pictures hang from a wire, like prints left to dry. The two drops run along it, it sags under
// them, and the pictures swing as they go by.
import type { Metal } from "@/components/metal/engine";
import type { Homes } from "./metal";
import { Card, sideways, stops, useSideways } from "./sideways";

const TOP = 122; // where the wire is, from the top of the window

export default function Wire() {
  const { go } = useSideways();
  return (
    <section className="tl hz wr" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <svg className="wr-wire" aria-hidden="true">
          <path />
        </svg>
        <div className="hz-row">
          {stops.map((m, i) => (
            <Card key={m.id} m={m} i={i}>
              {m.tab ? <button onClick={() => go(i)}>{m.tab}</button> : null}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export function wireStep(M: Metal) {
  const move = sideways(M);
  const pin = document.querySelector<HTMLElement>(".hz-pin")!;
  const wire = document.querySelector(".wr-wire path")!;
  const row = document.querySelector<HTMLElement>(".hz-row")!;
  const cards = ([...row.children] as HTMLElement[]).map((el) => ({ el, a: 0, v: 0 }));
  let weight: number | null = null; // where it sags, a little behind the drops
  let before = 0;
  return (dt: number, t: number): Homes => {
    const { px, x, speed } = move(dt);
    const top = innerWidth > 820 ? TOP : TOP + 42;
    weight = weight === null || M.still ? px : weight + (px - weight) * (1 - Math.exp(-dt * 16));
    const at = weight;
    const sag = (q: number) => 20 * Math.exp(-(((q - at) / 210) ** 2)) + 5 * Math.sin((Math.PI * q) / innerWidth);
    let d = `M-10 ${top}`;
    for (let q = 0; q <= innerWidth + 24; q += 24) d += `L${q} ${(top + sag(q)).toFixed(2)}`;
    wire.setAttribute("d", d);

    // each picture is a pendulum, pushed when the row speeds up or slows down
    const push = dt ? (speed - before) / dt : 0;
    before = speed;
    const step = Math.min(dt, 0.02);
    for (const c of cards) {
      const mid = c.el.offsetLeft + c.el.offsetWidth / 2 - x;
      c.v += (-c.a * 62 - c.v * 3.1 + Math.max(-60, Math.min(60, push * 0.0045))) * step;
      c.a = Math.max(-5, Math.min(5, c.a + c.v * step));
      const idle = M.still ? 0 : 0.22 * Math.sin(t * 1.1 + c.el.offsetLeft);
      if (mid > -innerWidth && mid < innerWidth * 2) c.el.style.transform = `translateY(${sag(mid).toFixed(2)}px) rotate(${(c.a + idle).toFixed(3)}deg)`;
    }
    const y = pin.getBoundingClientRect().top + M.sy + top;
    const r = innerWidth > 820 ? 13 : 10;
    return [
      [px + r + 2, y + sag(px + r) - r * 0.35, r],
      [px - r - 4, y + sag(px - r) - r * 0.3, r * 0.82],
    ];
  };
}
