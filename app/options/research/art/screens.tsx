"use client";

// I. Screens. HAEE: a shop's assistant at work. The switch above it picks a side by itself, and only a hard
// question makes it read first. Ask one yourself. Steering: what you see from the driver's seat.
import { useEffect, useRef, useState } from "react";
import { play, turn, useWheel, wheel } from "./wheel";

const ASK = [
  { q: "Is it waterproof?", a: "Yes, it is.", way: 0 },
  { q: "What do buyers say about it?", a: "Most love the battery. A few find it heavy.", way: 1 },
];
const SHEETS = 10;
/** When each step starts after the question, in seconds: a way is picked, it has read, it has answered. */
const WHEN = [
  [0.7, 1.1, 1.5],
  [0.7, 3.5, 4.1],
];

export function Haee() {
  const [now, setNow] = useState({ i: 1, step: 3 });
  const [auto, setAuto] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ask = (i: number) => setNow({ i, step: 0 });
  // it starts once you see it
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        setAuto(e.isIntersecting);
        if (e.isIntersecting) ask(0);
      },
      { threshold: 0.5 },
    );
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    const { i, step } = now;
    if (step === 3 && !auto) return;
    const wait = step < 3 ? WHEN[i][step] - (step ? WHEN[i][step - 1] : 0) : 3.4;
    const id = setTimeout(() => (step < 3 ? setNow({ i, step: step + 1 }) : ask(1 - i)), wait * 1000);
    return () => clearTimeout(id);
  }, [now, auto]);
  const { q, a, way } = ASK[now.i];
  return (
    <div className="art hs" ref={box}>
      <p className="hs-way" data-way={now.step ? way : undefined}>
        <span>Answer now</span>
        <span>Read first</span>
      </p>
      <div className="hs-talk" key={now.i}>
        <p className="hs-q">{q}</p>
        {way && now.step ? (
          <p className="hs-read" data-done={now.step > 1 ? "" : undefined} aria-label="Reading reviews">
            {Array.from({ length: SHEETS }, (_, k) => (
              <i key={k} style={{ animationDelay: `${k * 0.25}s` }} />
            ))}
          </p>
        ) : null}
        {now.step === 3 ? <p className="hs-a">{a}</p> : null}
      </div>
      <p className="hs-ask">
        {ASK.map((x, i) => (
          <button key={x.q} className="pill" onClick={() => ask(i)} aria-pressed={i === now.i}>
            {x.q}
          </button>
        ))}
      </p>
    </div>
  );
}

export function Steer() {
  const { hold, press } = useWheel();
  const cv = useRef<HTMLCanvasElement>(null);
  const ring = useRef<SVGGElement>(null);
  useEffect(() => {
    const c = cv.current!;
    const g = c.getContext("2d")!;
    let side = 0;
    let gone = 0;
    return play(c, (dt, t, still) => {
      turn(dt, t, still);
      const dpr = Math.min(2, devicePixelRatio);
      const [w, h] = [c.clientWidth, c.clientHeight];
      if (c.width !== Math.round(w * dpr)) [c.width, c.height] = [Math.round(w * dpr), Math.round(h * dpr)];
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      gone += dt * 7;
      // what you steer less or more than the road bends carries you to a side
      side = wheel.mine ? Math.max(-1.1, Math.min(1.1, side + (wheel.a / 1.25 - wheel.bend) * dt * 0.9)) : side * Math.exp(-dt * 2.2);
      const top = h * 0.36;
      g.fillStyle = "#e3e4e7";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(w * 0.72 - wheel.bend * 70, top - h * 0.05, h * 0.11, 0, 7);
      g.fill();
      g.fillStyle = "#cfd1d6";
      g.fillRect(0, top, w, h);
      // a point on the road: how near it is, and how far to its side in half widths
      const on = (near: number, across: number): [number, number] => [
        w / 2 + wheel.bend * (1 - near) ** 2 * w * 0.3 - side * near * w * 0.42 + across * (w * 0.6 * near + 2),
        top + near * (h - top),
      ];
      const strip = (colour: string, from: number, to: number, l: number, r: number) => {
        g.fillStyle = colour;
        g.beginPath();
        const n = Math.ceil((to - from) * 40) + 1;
        for (let i = 0; i <= n; i++) g.lineTo(...on(from + ((to - from) * i) / n, l));
        for (let i = n; i >= 0; i--) g.lineTo(...on(from + ((to - from) * i) / n, r));
        g.fill();
      };
      strip("#8f939c", 0, 1, -1, 1);
      for (const s of [-1, 1]) strip("#fff", 0, 1, s * 0.93, s * 0.87);
      // the line in the middle comes towards you
      for (let z = 1 - (gone % 1); z < 9; z++) strip("#fff", 1 / (z + 1.45), Math.min(1, 1 / (z + 0.95)), -0.025, 0.025);
      ring.current!.style.transform = `rotate(${wheel.a}rad)`;
    });
  }, []);
  return (
    <div className="art ss" {...hold}>
      <canvas ref={cv} />
      <svg viewBox="-160 -160 320 320" role="img" aria-label="A steering wheel that follows the road by itself">
        <g ref={ring}>
          <circle r="132" />
          <path d="M-132 -8H132M0 0V130" />
          <rect x="-46" y="-34" width="92" height="62" rx="26" />
        </g>
      </svg>
      <button className="pill on" {...press} />
    </div>
  );
}
