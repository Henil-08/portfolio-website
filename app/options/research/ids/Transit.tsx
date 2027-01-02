"use client";

// HAEE as a subway: every question is a train. The supervisor puts the easy ones on the express and the
// hard ones on the local, which stops to search, read and write. The board keeps up with them.
import { useEffect, useRef, useState } from "react";
import { play } from "../art/wheel";

const ASKED = [
  { q: "Is it waterproof?", hard: false },
  { q: "What do buyers dislike?", hard: true },
  { q: "How much does it weigh?", hard: false },
  { q: "Will it last a winter?", hard: true },
  { q: "Does it come in black?", hard: false },
  { q: "Is it better than last year’s?", hard: true },
];
const WAYS = { easy: "M40 143H166L230 79H512L576 143H608", hard: "M40 157H166L230 221H512L576 157H608" };
const STOPS = [[276, "Search"], [370, "Read"], [464, "Write"]] as const;
/** When a train is where: seconds, how far along (0 to 1), and what the board says from then on. */
const RIDE = {
  easy: [[0, 0, "Asked"], [0.8, 0.19, "Asked"], [1.2, 0.19, "Express"], [2.7, 1, "Answered"]],
  hard: [[0, 0, "Asked"], [0.8, 0.19, "Asked"], [1.2, 0.19, "Local"], [2.3, 0.417, "Searching"], [3.3, 0.417, "Searching"], [4.1, 0.558, "Reading"], [5.3, 0.558, "Reading"], [6.1, 0.699, "Writing"], [7.1, 0.699, "Writing"], [8.4, 1, "Answered"]],
} as const;
const ROWS = 4;
type Train = { id: number; q: string; hard: boolean; t: number; says: string };

/** Letters that turn over like the board in a station until they are the right ones. */
function Flap({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const [first] = useState(text);
  useEffect(() => {
    const e = el.current!;
    const was = e.textContent ?? "";
    if (was === text) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      e.textContent = text;
      return;
    }
    const from = performance.now();
    let id = 0;
    const turn = (now: number) => {
      const done = (now - from) / 22;
      const long = Math.max(was.length, text.length);
      e.textContent = Array.from({ length: long }, (_, i) => (i < done - 8 ? (text[i] ?? "") : i > done ? (was[i] ?? " ") : text[i] === " " ? " " : String.fromCharCode(97 + ((i * 7 + Math.floor(now / 45)) % 26)))).join("");
      if (done - 8 < long) id = requestAnimationFrame(turn);
    };
    id = requestAnimationFrame(turn);
    return () => cancelAnimationFrame(id);
  }, [text]);
  return <span ref={el}>{first}</span>;
}

const start: Train[] = [3, 2, 1, 0].map((i) => ({ id: i, ...ASKED[i], t: i === 3 ? 5 : 99, says: i === 3 ? "Reading" : "Answered" }));

export default function Transit() {
  const box = useRef<HTMLDivElement>(null);
  const trains = useRef<Train[]>(start.map((x) => ({ ...x })));
  const send = useRef((hard?: boolean) => void hard);
  const [rows, setRows] = useState(start);
  useEffect(() => {
    const svg = box.current!.querySelector("svg")!;
    const ways = { easy: svg.querySelector<SVGPathElement>("#tr-easy")!, hard: svg.querySelector<SVGPathElement>("#tr-hard")! };
    const cars = [...svg.querySelectorAll<SVGGElement>(".tr-car")];
    let next = 4;
    let wait = 2;
    const show = () => setRows(trains.current.map((x) => ({ ...x })));
    send.current = (hard) => {
      let i = next % ASKED.length;
      while (hard !== undefined && ASKED[i].hard !== hard) i = (i + 1) % ASKED.length;
      trains.current = [{ id: Math.max(...trains.current.map((x) => x.id)) + 1, ...ASKED[i], t: 0, says: "Asked" }, ...trains.current].slice(0, ROWS);
      next = i + 1;
      wait = 3.6;
      show();
    };
    return play(svg, (dt, _t, still) => {
      if (!still && (wait -= dt) < 0) send.current();
      let changed = false;
      cars.forEach((car, k) => {
        const x = trains.current[k];
        x.t += dt;
        const ride = RIDE[x.hard ? "hard" : "easy"];
        const at = Math.max(0, ride.findLastIndex(([s]) => s <= x.t));
        const [s0, u0, says] = ride[at];
        const [s1, u1] = ride[Math.min(at + 1, ride.length - 1)];
        const k1 = s1 > s0 ? (x.t - s0) / (s1 - s0) : 0;
        const u = u0 + (u1 - u0) * k1 * k1 * (3 - 2 * k1);
        const way = ways[x.hard ? "hard" : "easy"];
        const long = way.getTotalLength();
        const [p, q] = [way.getPointAtLength(Math.max(0, u * long - 4)), way.getPointAtLength(u * long + 4)];
        car.setAttribute("transform", `translate(${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2).toFixed(1)}) rotate(${((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI).toFixed(1)})`);
        car.style.opacity = says === "Answered" ? "0" : "1";
        if (says !== x.says) {
          x.says = says;
          changed = true;
        }
      });
      if (changed) show();
    });
  }, []);
  return (
    <div className="tr" ref={box}>
      <ol className="tr-board" aria-label="Questions and where they are">
        {rows.map((r, i) => (
          // a row stays in its place and its letters turn
          <li key={i} data-done={r.says === "Answered" ? "" : undefined}>
            <b className={r.hard ? "tr-l" : "tr-e"}>{r.hard ? "L" : "E"}</b>
            <Flap text={r.q} />
            <em>
              <Flap text={r.says} />
            </em>
          </li>
        ))}
      </ol>
      <svg viewBox="0 20 640 256" role="img" aria-label="A map with two lines. The express goes straight to the answer, the local stops to search, read and write">
        <path id="tr-hard" d={WAYS.hard} />
        <path id="tr-easy" d={WAYS.easy} />
        {STOPS.map(([x, name]) => (
          <g key={name}>
            <circle cx={x} cy="221" r="4.6" />
            <text x={x} y="256" textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
        {[40, 160, 606].map((x) => (
          <rect key={x} className="tr-hub" x={x - 9} y="128" width="18" height="44" rx="9" />
        ))}
        <text x="31" y="201">Ask</text>
        <text x="172" y="114" textAnchor="end">Supervisor</text>
        <text x="636" y="114" textAnchor="end">Answer</text>
        <text x="371" y="56" textAnchor="middle">Express</text>
        {rows.map((_, i) => (
          <g key={i} className="tr-car">
            <rect x="-23" y="-11" width="46" height="22" rx="11" />
            <rect x="-19" y="-7" width="38" height="14" rx="7" />
          </g>
        ))}
      </svg>
      <p className="tr-ask">
        <button onClick={() => send.current(false)}>
          <b className="tr-e">E</b>Ask an easy one
        </button>
        <button onClick={() => send.current(true)}>
          <b className="tr-l">L</b>Ask a hard one
        </button>
      </p>
    </div>
  );
}
