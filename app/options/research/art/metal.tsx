"use client";

// H. Metal. HAEE: two questions, two drops. They meet where the way is picked, then the easy one goes
// straight to its answer and the hard one past everything there is to read. Steering: the wheel and its
// motor in metal, a belt around both.
import { useEffect } from "react";
import type { Metal } from "@/components/metal/engine";
import { drawAgain } from "@/components/metal/rig";
import { STEER, WHEEL } from "@/components/metal/shapes";
import { piece } from "@/components/research/objects";
import { belt, turn, useWheel, wheel } from "./wheel";

export const SHAPES = STEER + WHEEL;

const IN = ["M48 96C48 170 70 222 150 222", "M48 352C48 290 70 222 150 222"];
const OUT = ["M150 222C200 222 190 104 250 104L318 104", "M150 222L520 222C580 222 580 308 520 308L352 308C292 308 292 392 352 392L366 392"];
const READ = [[250, 222], [330, 222], [410, 222], [490, 222], [480, 308], [400, 308]];

export function Haee() {
  return (
    <div className="art hm" id="hm">
      <svg viewBox="0 0 620 440" role="img" aria-label="An easy question takes a short way to its answer, a hard one reads first">
        {OUT.concat(IN).map((d) => (
          <path key={d} className="hm-way" d={d} />
        ))}
        {READ.map(([x, y]) => (
          <g key={`${x} ${y}`} className="hm-page" transform={`translate(${x} ${y})`}>
            <rect x="-25" y="-33" width="50" height="66" rx="8" />
            <path d="M-13 -17h26M-13 -6h26M-13 5h26M-13 16h15" />
          </g>
        ))}
        <text x="34" y="62">Is it waterproof?</text>
        <text x="34" y="402">What do buyers say?</text>
        <text className="hm-say" x="348" y="122">Yes.</text>
        <text className="hm-say" x="396" y="409">They love it.</text>
      </svg>
    </div>
  );
}

const BIG = { x: 238, y: 218, em: 392 };
const SMALL = { x: 502, y: 330, em: 142 };

export function Steer() {
  const { mine, hold, press } = useWheel();
  useEffect(drawAgain, [mine]);
  const loop = belt(BIG.x, BIG.y, 166, SMALL.x, SMALL.y, 71);
  return (
    <div className="art sm" id="sm" {...hold}>
      <svg viewBox="0 0 620 440" role="img" aria-label="A motor turns a steering wheel with a belt">
        <g id="sm-belt">
          <path d={loop} />
          <path className="teeth" d={loop} />
        </g>
      </svg>
      <button className="pill" {...press} />
    </div>
  );
}

const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** Its step: where the two drops are, or null while the patents aren't on screen. */
export function move(M: Metal) {
  const svg = document.querySelector<SVGSVGElement>("#hm svg")!;
  const road = document.querySelector<SVGSVGElement>("#sm svg")!;
  const ways = [...svg.querySelectorAll<SVGPathElement>(".hm-way")];
  const long = ways.map((w) => w.getTotalLength());
  const pages = [...svg.querySelectorAll(".hm-page")];
  const says = [...svg.querySelectorAll(".hm-say")];
  const teeth = [...road.querySelectorAll<SVGPathElement>("path")];
  const loop = road.querySelector<SVGGElement>("#sm-belt")!;
  const big = piece(STEER);
  const small = piece(WHEEL);
  M.pieces.push(small, big);
  let clock = 0;
  return (dt: number, t: number): [number, number, number][] | null => {
    const b = svg.getBoundingClientRect();
    const r = road.getBoundingClientRect();
    const near = (x: DOMRect) => x.bottom > -60 && x.top < innerHeight + 60;
    big.em = small.em = 0;
    if (near(r)) {
      const k = r.width / 620;
      turn(dt, t, M.still);
      // the ring isn't drawn around the middle of its piece, so the piece moves for the ring to stay
      const up = 0.04 * BIG.em * k;
      Object.assign(big, { em: BIG.em * k, turn: wheel.a, x: r.left + BIG.x * k - Math.sin(wheel.a) * up, y: r.top + BIG.y * k + M.sy + Math.cos(wheel.a) * up });
      Object.assign(small, { em: SMALL.em * k, turn: wheel.mine ? small.turn : wheel.a * 2.34, x: r.left + SMALL.x * k, y: r.top + SMALL.y * k + M.sy });
      if (!wheel.mine) teeth[1].style.strokeDashoffset = String(wheel.a * -166);
      loop.style.transform = `translate(${wheel.off * 60}px, ${wheel.off * 440}px) rotate(${wheel.off * 14}deg)`;
    }
    if (!near(b) || b.top > innerHeight * 0.72) {
      clock = 0;
      return null;
    }
    clock = M.still ? 7 : (clock + dt) % 9.4;
    const k = b.width / 620;
    const gone = clock > 8.6;
    const how = [ease((clock - 2) / 0.9), ease((clock - 2) / 4)];
    says.forEach((s, i) => s.toggleAttribute("data-on", how[i] > 0.97 && !gone));
    const reading = how[1] * long[1];
    const homes = [0, 1].map((i): [number, number, number] => {
      const come = ease((clock - 0.5) / 1);
      const p = how[i] ? ways[i].getPointAtLength(how[i] * long[i]) : ways[i + 2].getPointAtLength(come * long[i + 2]);
      return [b.left + p.x * k, b.top + p.y * k + M.sy, gone || clock < 0.15 ? 0 : (i ? 19 : 15) * k];
    });
    const at = ways[1].getPointAtLength(reading);
    pages.forEach((p, i) => p.toggleAttribute("data-on", !gone && how[1] > 0 && (READ[i][1] < at.y - 20 || (Math.abs(READ[i][1] - at.y) < 20 && (i < 4 ? READ[i][0] < at.x + 12 : READ[i][0] > at.x - 12)))));
    return homes;
  };
}
