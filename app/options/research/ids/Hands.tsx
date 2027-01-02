"use client";

// The steering patent as the cockpit of a solar racer. Hands off: the sun is out, the motor and its belt
// turn the wheel. Take it, and the colours swap, the belt drops, and the car goes where you steer.
import { useEffect, useRef } from "react";
import { belt, bendAt, play, turn, type useWheel, wheel } from "../art/wheel";

const [CX, CY] = [292, 268];
const MOTOR = { x: 556, y: 438, r: 46 };
const LAMPS = Array.from({ length: 15 }, (_, i) => i - 7);
const LOOP = belt(CX, CY, 112, MOTOR.x, MOTOR.y, MOTOR.r);
// round, with a flat bottom like a racing wheel
const RING = "M-112 146A184 184 0 1 1 112 146Q104 152 92 152H-92Q-104 152 -112 146Z";

export default function Hands({ hold, press, mine }: ReturnType<typeof useWheel>) {
  const box = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = box.current!;
    const get = <T extends SVGElement>(name: string) => svg.querySelector<T>(name)!;
    const [ring, hub, small, off, teeth, car] = [".hn-ring", ".hn-pulley", ".hn-small", ".hn-belt", ".hn-teeth", ".hn-car"].map((n) => get(n));
    const road = get(".hn-road");
    const mid = get(".hn-mid");
    const deg = get(".hn-deg");
    const lamps = [...svg.querySelectorAll(".hn-lamps circle")];
    let motor = 0;
    let side = 0;
    return play(svg, (dt, t, still) => {
      turn(dt, t, still);
      const a = wheel.a * 0.62;
      if (!wheel.mine) motor = a;
      ring.style.transform = hub.style.transform = `rotate(${a}rad)`;
      small.style.transform = `rotate(${motor * 2.43}rad)`;
      teeth.style.strokeDashoffset = String(motor * -112);
      off.style.transform = `translate(${wheel.off * 40}px, ${wheel.off * 520}px) rotate(${wheel.off * 0.25}rad)`;
      deg.textContent = `${Math.round((a * 180) / Math.PI)}°`;
      const lit = Math.round(wheel.a * 4.6);
      lamps.forEach((l, i) => l.toggleAttribute("data-on", lit > 0 ? LAMPS[i] >= 0 && LAMPS[i] <= lit : LAMPS[i] <= 0 && LAMPS[i] >= lit));
      // the road ahead on its screen, and the car on it
      side = wheel.mine ? Math.max(-15, Math.min(15, side + (wheel.a / 1.25 - wheel.bend) * dt * 16)) : side * Math.exp(-dt * 2.4);
      let x = 0;
      const ahead = Array.from({ length: 12 }, (_, i) => {
        if (i) x += bendAt(t + i * 0.16) * 3.1;
        return `${(46 + x).toFixed(1)} ${36 - i * 9}`;
      });
      for (const r of [road, mid]) r.setAttribute("d", `M46 60L${ahead.join("L")}`);
      mid.style.strokeDashoffset = String((t * 46) % 14);
      car.style.transform = `translate(${46 + side}px, 30px) rotate(${wheel.a * 0.3}rad)`;
    });
  }, []);
  return (
    <div className="hn" {...hold}>
      <svg viewBox="0 0 640 520" ref={box} role="img" aria-label="A racing wheel that a motor turns with a belt">
        <g className="hn-lamps">
          {LAMPS.map((i) => (
            <circle key={i} r="7.5" cx={(CX + Math.sin(i * 0.115) * 232).toFixed(1)} cy={(CY - Math.cos(i * 0.115) * 232).toFixed(1)} />
          ))}
        </g>
        <g transform={`translate(${CX} ${CY})`}>
          <g className="hn-pulley">
            <circle r="106" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={i} className="hn-hole" r="15" cx={(Math.cos((i * Math.PI) / 3 + 0.5) * 86).toFixed(1)} cy={(Math.sin((i * Math.PI) / 3 + 0.5) * 86).toFixed(1)} />
            ))}
          </g>
        </g>
        <rect className="hn-motor" x={MOTOR.x - 34} y={MOTOR.y - 8} width="68" height="110" rx="12" />
        <g transform={`translate(${MOTOR.x} ${MOTOR.y})`}>
          <g className="hn-small">
            <circle r={MOTOR.r - 5} />
            {[0, 1, 2].map((i) => (
              <circle key={i} className="hn-hole" r="8" cx={(Math.cos((i * Math.PI * 2) / 3) * 23).toFixed(1)} cy={(Math.sin((i * Math.PI * 2) / 3) * 23).toFixed(1)} />
            ))}
          </g>
        </g>
        <g className="hn-belt">
          <path d={LOOP} />
          <path className="hn-teeth" d={LOOP} />
        </g>
        <g transform={`translate(${CX} ${CY})`}>
          <g className="hn-ring">
            <path className="hn-spoke" d="M-168 0H168M-46 40L-64 140M46 40L64 140" />
            <path className="hn-rim" d={RING} />
            <path className="hn-grip" d="M-183 -36V36M183 -36V36" />
            <rect className="hn-hub" x="-98" y="-58" width="196" height="116" rx="28" />
            <text className="hn-deg" x="-78" y="15" />
            <svg x="6" y="-46" width="84" height="92" viewBox="4 -30 84 92">
              <rect className="hn-screen" x="4" y="-30" width="84" height="92" rx="18" />
              <g clipPath="url(#hn-clip)">
                <path className="hn-road" />
                <path className="hn-mid" />
                <g className="hn-car">
                  <rect x="-7" y="-13" width="14" height="26" rx="5" />
                  <path d="M-7 1H7M0 -3V13" />
                </g>
              </g>
              <clipPath id="hn-clip">
                <rect x="4" y="-30" width="84" height="92" rx="18" />
              </clipPath>
            </svg>
          </g>
        </g>
      </svg>
      <button className="hn-switch" role="switch" aria-checked={mine} aria-label="Take the wheel" {...press}>
        <span>Motor</span>
        <span>You</span>
      </button>
    </div>
  );
}
