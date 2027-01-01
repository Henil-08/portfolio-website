"use client";

// V. Every moment is a door, and one is open at a time. As you scroll the opening goes from left to right,
// with the drop under it, and the sentence that belongs to it is the only one there is.
import type { Metal } from "@/components/metal/engine";
import { clamp, type Homes, newDrops, smooth } from "./metal";
import Picture from "./Picture";
import { goTo, light, stops } from "./sideways";
import { FULL, told } from "./tale";

// the ones with a picture; what was said without one goes with the one before it
const doors = [
  { pic: "nirma", say: "I started with electronics.", tab: "2019" },
  { pic: "car", say: "Then our solar car had to steer by itself. That's how I found machine learning." },
  { pic: "hyperlab", say: "Still a student, I joined a startup as its founding ML engineer.", tab: "2022" },
  { pic: "boston", say: "I wanted to go deeper, so I moved to Boston.", tab: "2023" },
  { pic: "research", say: "I taught, and I did research." },
  { pic: "interviews", say: "Then came a lot of interviews. Two of them turned into internships.", tab: "2024" },
  { pic: "waters", say: `${told[told.length - 1].say}.`, tab: "2026" },
];
const LAST = doors.length - 1;

export default function Doors() {
  return (
    <section className="tl hz dw" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="dw-row">
          {doors.map((d) => (
            <div className="dw-door" key={d.pic}>
              <div>
                <Picture m={stops.find((m) => m.id === d.pic)!} />
              </div>
            </div>
          ))}
        </div>
        <div className="hz-years">
          {doors.map((d, i) =>
            d.tab ? (
              <button key={d.tab} data-i={i} onClick={() => goTo(i / LAST)}>
                {d.tab}
              </button>
            ) : null,
          )}
        </div>
        <div className="dw-say">
          {doors.map((d, i) => (
            <p key={d.pic}>
              {d.say}
              {i === LAST ? (
                <a className="btn" href={FULL}>
                  See everything I did
                </a>
              ) : null}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function doorsStep(M: Metal) {
  const section = document.querySelector<HTMLElement>(".hz")!;
  const row = section.querySelector<HTMLElement>(".dw-row")!;
  const all = [...row.children] as HTMLElement[];
  const says = [...section.querySelectorAll<HTMLElement>(".dw-say > p")];
  const years = [...section.querySelectorAll<HTMLElement>(".hz-years button")];
  const [drop] = newDrops(M, 1);
  let u: number | null = null;
  return (dt: number): Homes => {
    const to = clamp(-section.getBoundingClientRect().top / (section.offsetHeight - innerHeight));
    u = u === null || M.still ? to : u + (to - u) * (1 - Math.exp(-dt * 11));
    // each door stays open for a while, then gives way to the next
    const p = u * LAST;
    const i = Math.min(LAST - 1, Math.floor(p));
    const next = M.still ? Math.round(p - i) : smooth(0.24, 0.76, p - i);
    const gap = parseFloat(getComputedStyle(row).columnGap);
    const shut = innerWidth > 820 ? 58 : 20;
    const wide = row.clientWidth - (shut + gap) * LAST;
    let x = row.getBoundingClientRect().left;
    let at = 0;
    const mids: number[] = [];
    all.forEach((e, k) => {
      const open = k === i ? 1 - next : k === i + 1 ? next : 0;
      const w = shut + (wide - shut) * open;
      e.style.width = `${w}px`;
      (e.firstElementChild as HTMLElement).style.width = `${wide}px`;
      mids.push(x + w / 2);
      at += open * (x + w / 2);
      x += w + gap;
      const on = smooth(0.55, 1, open);
      says[k].style.opacity = String(on);
      says[k].style.transform = `translateX(${(1 - on) * (k > i ? 60 : -60)}px)`;
      says[k].style.visibility = on ? "visible" : "hidden";
    });
    const left = row.getBoundingClientRect().left;
    for (const b of years) b.style.left = `${mids[Number(b.dataset.i)] - left}px`;
    light(
      (i + next) / LAST,
      years.map((b) => (Number(b.dataset.i) - 0.5) / LAST),
    );
    const r = innerWidth > 820 ? 14 : 11;
    Object.assign(drop, { x: at, y: row.getBoundingClientRect().bottom + M.sy + 24, r });
    return [[at, 0, 0], [at, 0, 0]];
  };
}
