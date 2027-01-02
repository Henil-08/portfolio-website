"use client";

// J. Machines. HAEE is a machine that sorts marbles: a small, easy question drops straight through, a big
// one rolls past the pages first. Steering is my own drawing from the filing with all but the idea taken
// out, in its two colours.
import { useEffect, useRef } from "react";
import { belt, play, turn, useWheel, wheel } from "./wheel";

// small marbles go left, big ones right, along the tops of the ramps
const SMALL_WAY = "M214 -24L214 92C214 122 150 118 142 158L142 470";
const BIG_WAY = "M214 -34L214 86C216 116 262 120 292 126L540 160C586 168 582 226 552 232L322 264C276 272 274 326 312 330L556 362C586 366 592 388 592 420L592 480";
const RAMPS = ["M284 152L526 185", "M566 259L336 291", "M298 355L548 388"];
const PAGES = [[350, 84], [418, 94], [486, 103], [494, 190], [426, 199], [358, 209]];
const WAVES = [0, 0, 1, 0, 0, 0, 1, 0]; // which marble is big
const EVERY = 1.05;
const TAKES = [2.1, 5.6];

export function Haee() {
  const box = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = box.current!;
    const ways = [...svg.querySelectorAll<SVGPathElement>(".hx-way")];
    const long = ways.map((w) => w.getTotalLength());
    const marbles = [...svg.querySelectorAll<SVGCircleElement>(".hx-ball")];
    const pages = [...svg.querySelectorAll<SVGGElement>(".hx-page")];
    const gate = svg.querySelector<SVGGElement>(".hx-gate")!;
    const swing = PAGES.map(() => ({ a: 0, v: 0 }));
    let lean = -0.5;
    return play(svg, (dt, t, still) => {
      const round = WAVES.length * EVERY;
      const clock = still ? 5.2 : t;
      let want = lean;
      let soon = 9;
      const at = marbles.map((m, i) => {
        const big = WAVES[i];
        const u = (((clock - i * EVERY) % round) + round) % round / TAKES[big];
        const p = ways[big].getPointAtLength(Math.min(1, u) * long[big]);
        m.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        // the gate leans for whichever is about to reach it
        if (p.y < 135 && p.x > 130 && p.x < 300 && 135 - p.y < soon * 20) {
          soon = (135 - p.y) / 20;
          want = big ? 0.5 : -0.5;
        }
        return { x: p.x, y: p.y, big };
      });
      lean += (want - lean) * (still ? 1 : 1 - Math.exp(-dt * 14));
      gate.style.transform = `rotate(${lean}rad)`;
      swing.forEach((s, i) => {
        const [x, y] = PAGES[i];
        const hit = at.find((b) => b.big && Math.abs(b.x - x) < 24 && b.y > y && b.y - y < 90);
        const step = Math.min(dt, 0.02);
        s.v += (((hit ? (i < 3 ? -0.95 : 0.95) : 0) - s.a) * 120 - s.v * 7) * step;
        s.a += s.v * step;
        pages[i].style.transform = `translate(${x}px, ${y}px) rotate(${s.a}rad)`;
      });
    });
  }, []);
  return (
    <div className="art hx">
      <svg viewBox="0 0 620 440" ref={box} role="img" aria-label="A machine that sorts marbles: small ones drop straight through, big ones go past pages first">
        <path className="hx-way" d={SMALL_WAY} />
        <path className="hx-way" d={BIG_WAY} />
        <path className="hx-run" d="M172 -10V66M256 -10V66M104 176V450M180 190V450" />
        {RAMPS.map((d) => (
          <path key={d} className="hx-run" d={d} />
        ))}
        {PAGES.map(([x, y]) => (
          <g key={`${x} ${y}`} className="hx-page">
            <rect x="-17" y="0" width="34" height="48" rx="5" />
            <path d="M-8 14h16M-8 23h16M-8 32h9" />
            <circle r="5" />
          </g>
        ))}
        {WAVES.map((big, i) => (
          <circle key={i} className="hx-ball" r={big ? 21 : 13} />
        ))}
        <g transform="translate(214 140)">
          <g className="hx-gate">
            <path d="M-40 0H40" />
          </g>
          <circle r="10" />
        </g>
        <text x="204" y="426">Easy</text>
        <text x="436" y="426">Hard</text>
      </svg>
    </div>
  );
}

// everything round stands in one plane, seen from the side, and comes towards you along OUT
const PLANE = "matrix(0.86 -0.3 0 1 0 0)";
const OUT = [0.84, 0.42];
const go = (n: number) => `translate(${(OUT[0] * n).toFixed(1)} ${(OUT[1] * n).toFixed(1)})`;
const MOTOR = { x: 62, y: 178 };
const SPOKES = Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2);

/** A wheel with some depth: its side is the same circle again and again. */
const Disc = ({ r, deep, spin }: { r: number; deep: number; spin: string }) => (
  <>
    {Array.from({ length: deep / 2 }, (_, i) => (
      <g key={i} transform={go(i * 2 - deep)}>
        <circle className="sx-side" r={r} transform={PLANE} />
      </g>
    ))}
    <g transform={PLANE}>
      <circle className="sx-face" r={r} />
      <g className={spin}>
        {SPOKES.map((a) => (
          <circle key={a} className="sx-hole" cx={(Math.cos(a) * r * 0.6).toFixed(1)} cy={(Math.sin(a) * r * 0.6).toFixed(1)} r={r * 0.19} />
        ))}
      </g>
      <circle className="sx-hole" r={r * 0.15} />
    </g>
  </>
);

export function Steer() {
  const { hold, press } = useWheel();
  const box = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = box.current!;
    const spin = (name: string) => svg.querySelector<SVGGElement>(name)!.style;
    const [wheelAt, big, small, off] = [".sx-wheel", ".sx-big", ".sx-small", ".sx-belt"].map(spin);
    const teeth = svg.querySelector<SVGPathElement>(".sx-teeth")!.style;
    let motor = 0;
    return play(svg, (dt, t, still) => {
      turn(dt, t, still);
      if (!wheel.mine) motor = wheel.a;
      wheelAt.transform = big.transform = `rotate(${wheel.a}rad)`;
      small.transform = `rotate(${motor * 2}rad)`;
      teeth.strokeDashoffset = String(motor * -104);
      off.transform = `translate(${wheel.off * 30}px, ${wheel.off * 420}px) rotate(${wheel.off * 0.3}rad)`;
    });
  }, []);
  const loop = belt(0, 0, 104, MOTOR.x, MOTOR.y, 50);
  return (
    <div className="art sx" {...hold}>
      <svg viewBox="0 0 620 440" ref={box} role="img" aria-label="My steering system: a motor and a belt turn the wheel">
        <g transform="translate(20 30) scale(0.94)">
        {/* the car's frame: green across, yellow along */}
        <path className="sx-rail" d="M78 372L262 464M330 284L514 376" />
        <path className="sx-frame" d="M78 372V104L330 16V284Z" />
        <g transform="translate(226 176)">
          <path className="sx-column" d={`M-40 -20L${OUT[0] * 215} ${OUT[1] * 215}`} />
          <g transform={`translate(${MOTOR.x * 0.86} ${MOTOR.y - MOTOR.x * 0.3})`}>
            <path className="sx-motor" d="M-62 -31L0 0" />
            <Disc r={48} deep={16} spin="sx-small" />
          </g>
          <Disc r={102} deep={18} spin="sx-big" />
          <g transform={PLANE}>
            <g className="sx-belt">
              <path d={loop} />
              <path className="sx-teeth" d={loop} />
            </g>
          </g>
          <path className="sx-column" d={`M0 0L${OUT[0] * 215} ${OUT[1] * 215}`} />
          <g transform={`${go(215)} ${PLANE}`}>
            <g className="sx-wheel">
              <circle r="112" />
              <path d="M-112 0H112M0 0V112" />
              <circle className="sx-hub" r="26" />
            </g>
          </g>
        </g>
        </g>
      </svg>
      <button className="pill on" {...press} />
    </div>
  );
}
