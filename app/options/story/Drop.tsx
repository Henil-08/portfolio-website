"use client";

// J. One heavy drop falls through the story. Where it lands it opens into that moment: metal pours out
// over the picture's place and the picture comes up through it. When you go on it drains to the bottom,
// lets go, and falls to the next. The last one is the name of where I work.
import Loose from "@/components/home/Loose";
import type { Metal } from "@/components/metal/engine";
import { clamp, frame, type Homes, mix, newDrops, reader, smooth } from "./metal";
import Picture from "./Picture";
import { moments, today } from "./tale";
import "./story.css";

export default function Drop() {
  return (
    <section className="tl dr" id="experience">
      <h2 className="sr">Experience</h2>
      <div>
        {moments.map((m, i) => (
          <div className="dr-one" key={m.id}>
            <div className="dr-photo">
              <Picture m={m} />
            </div>
            <div className="dr-say">
              <div className="tl-year">{m.year}</div>
              <h3>
                <Loose text={m.title} />
              </h3>
              <div className="tl-p">{m.text}</div>
              {i ? null : (
                <a className="skip" href="#dr-today" style={{ marginTop: 24 }}>
                  Skip to today
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="dr-end" id="dr-today">
        <p>{today.before}</p>
        <div id="dr-word" role="img" aria-label={today.word} data-metal={today.word} />
        <p>{today.after}</p>
      </div>
    </section>
  );
}

/** How far down the window the story is read, 0 to 1. */
const LINE = 0.62;

export function dropStep(M: Metal) {
  const el = document.getElementById("experience")!;
  const photos = [...el.querySelectorAll<HTMLElement>(".dr-photo")];
  const says = [...el.querySelectorAll<HTMLElement>(".dr-say")];
  const end = M.words.find((w) => w.el.id === "dr-word")!;
  const blob = newDrops(M, 7);
  const read = reader(M, LINE);
  for (const l of end.letters) l.grow = 0;
  return (dt: number, t: number): Homes => {
    const H = innerHeight;
    const sy = M.sy;
    const R = read(dt);
    const size = innerWidth > 820 ? 1 : 0.6;
    const at = photos.map((p) => {
      const b = p.getBoundingClientRect();
      return { b, x: b.left + b.width / 2, top: b.top + sy, low: b.bottom + sy };
    });
    const w = end.el.getBoundingClientRect();
    end.r = { x: w.left, y: w.top + sy, w: w.width, h: w.height };
    M.layout(end);
    const spots = [...at.map(({ x, top, low }) => ({ x, top, low })), { x: w.left + w.width / 2, top: w.top + sy + w.height * 0.3, low: Infinity }];

    M.sheet = null;
    let homes: Homes = [[spots[0].x, spots[0].top - 60, 0], [spots[0].x, spots[0].top - 60, 0]];
    for (const d of blob) d.r = 0;
    at.forEach(({ b, x, top, low }, i) => {
      const open = clamp((R - top) / Math.min(b.height * 0.62, H * 0.4));
      const drain = clamp((R - low - H * 0.1) / (H * 0.2));
      // from the middle of the top edge to the farthest corner
      const far = Math.hypot(b.width / 2, b.height * 1.12) + 46;
      const r = far * (1 - (1 - open) ** 2);
      photos[i].style.clipPath = open >= 1 ? "" : `circle(${M.still ? far : Math.max(0, r * 1.02 - 20 - 120 * (1 - open))}px at 50% -10px)`;
      says[i].style.setProperty("--in", String(M.still ? 1 : smooth(0.25, 0.8, open)));
      if (open > 0 && drain < 1) {
        if (drain > 0) frame(M, { x: b.left, y: b.top, w: b.width, h: b.height }, [x, b.bottom + 8], far * (1 - drain) ** 1.5, t);
        else frame(M, { x: b.left, y: b.top, w: b.width, h: b.height }, [x, b.top - 8], r + 20, t);
      }
      // the drop: it swells under the picture as that drains, lets go, and falls to the next
      const next = spots[i + 1];
      const s = low + H * 0.17;
      const v = clamp((R - s) / (next.top - s));
      const into = i + 1 < at.length ? clamp((R - next.top) / (H * 0.12)) : clamp((R - next.top) / (H * 0.1));
      if (drain <= 0.15 || into >= 1) return;
      const big = 30 * size * smooth(0.15, 1, drain) * (1 - into);
      const place = (q: number): [number, number] => [
        // on a phone it keeps to the edge, clear of the words
        mix(x, next.x, smooth(0.05, 1, q)) + (size < 1 ? (innerWidth / 2 - 18) * smooth(0, 0.25, q) * smooth(1, 0.75, q) : 0),
        mix(low + 14, next.top, q ** 1.5),
      ];
      blob.forEach((d, k) => {
        // a round head, and what it pulls behind it
        const [px, py] = place(clamp(v - k * 0.018 * smooth(0, 0.3, v)));
        d.vx = d.vy = 0;
        d.x = px;
        d.y = py;
        d.r = big * (1 - k * 0.125);
      });
      homes = [0.13, 0.19].map((lag, k): [number, number, number] => {
        const [px, py] = place(clamp(v - lag * smooth(0, 0.4, v)));
        return [px + (k ? 9 : -7), py - 4, v > 0.08 && v < 1 ? (k ? 6 : 9) * size : 0];
      });
    });
    // landing in the name, which fills from there to both ends
    // (it has to be full by the time the page can't scroll any further)
    const land = spots[spots.length - 1].top;
    const room = document.documentElement.scrollHeight - H * (1 - LINE) - land;
    const got = clamp((R - land) / Math.max(1, Math.min(H * 0.24, room * 0.85)));
    const middle = (end.letters.length - 1) / 2;
    end.letters.forEach((l, i) => (l.grow = smooth((Math.abs(i - middle) / middle) * 0.5, (Math.abs(i - middle) / middle) * 0.5 + 0.5, got)));
    if (got > 0.9) {
      const z = end.letters[end.letters.length - 1];
      const dot: [number, number] = [z.x + z.w * end.em + end.em * 0.08, z.y - end.em * 0.065];
      homes = [[...dot, end.em * 0.066], [...dot, end.em * 0.05]];
    }
    return homes;
  };
}
