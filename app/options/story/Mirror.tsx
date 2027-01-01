"use client";

// K. One piece of metal stays on screen. It closes over a memory like a mirror, moves and changes its
// shape, and opens again on the next one. At the end it isn't a frame any more but the word Waters.
import Loose from "@/components/home/Loose";
import type { Metal } from "@/components/metal/engine";
import { type Box, clamp, frame, type Homes, mix, reader, smooth } from "./metal";
import Picture from "./Picture";
import { moments, today } from "./tale";
import "./story.css";

// where the picture is and where the words are, in shares of the window: left, top, width, height
type Four = [number, number, number, number];
const PLACES: { pic: Four; say: [number, number, number] }[] = [
  { pic: [0.45, 0.17, 0.515, 0.66], say: [0.035, 0.5, 0.36] },
  { pic: [0.035, 0.17, 0.54, 0.66], say: [0.635, 0.5, 0.32] },
  { pic: [0.6, 0.14, 0.365, 0.74], say: [0.035, 0.5, 0.48] },
  { pic: [0.035, 0.14, 0.93, 0.47], say: [0.035, 0.78, 0.93] },
  { pic: [0.035, 0.14, 0.38, 0.74], say: [0.48, 0.5, 0.46] },
  { pic: [0.45, 0.17, 0.515, 0.66], say: [0.035, 0.5, 0.36] },
];

export default function Mirror() {
  return (
    <section className="tl" id="experience" style={{ height: `${(moments.length + 1) * 105}svh` }}>
      <h2 className="sr">Experience</h2>
      <div className="mr-pin">
        {moments.map((m, i) => (
          <div className="mr-say" key={m.id}>
            <div className="tl-year">{m.year}</div>
            <h3>
                <Loose text={m.title} />
              </h3>
            <div className="tl-p">{m.text}</div>
            {i ? null : (
              <a className="skip" href="#mr-today" style={{ marginTop: 24 }}>
                Skip to today
              </a>
            )}
          </div>
        ))}
        {moments.map((m) => (
          <div className="mr-photo" key={m.id}>
            <Picture m={m} />
          </div>
        ))}
        <p className="mr-last" style={{ top: "17svh" }}>
          {today.before}
        </p>
        <div id="mr-word" role="img" aria-label={today.word} data-metal={today.word} />
        <p className="mr-last" style={{ top: "71svh" }}>
          {today.after}
        </p>
      </div>
      <div className="mr-today" id="mr-today" />
    </section>
  );
}

export function mirrorStep(M: Metal) {
  const el = document.getElementById("experience")!;
  const photos = [...el.querySelectorAll<HTMLElement>(".mr-photo")];
  const says = [...el.querySelectorAll<HTMLElement>(".mr-say")];
  const lasts = [...el.querySelectorAll<HTMLElement>(".mr-last")];
  const end = M.words.find((w) => w.el.id === "mr-word")!;
  const read = reader(M, 0, 8);
  for (const l of end.letters) l.grow = 0;
  let first = M.still ? 1 : 0;
  return (dt: number, t: number): Homes => {
    const W = innerWidth;
    const H = innerHeight;
    const wide = W > 820;
    const box = el.getBoundingClientRect();
    const top = box.top + M.sy;
    const pinTop = clamp(-box.top / 1e9) + Math.max(box.top, Math.min(0, box.bottom - H));
    M.pinned = box.top < 0 && box.bottom > H;
    if (pinTop < H * 0.7) first = Math.min(1, first + dt * 1.1);
    // one step is one moment; the turn to the next takes the last half of it
    const last = moments.length;
    const s = clamp((read(dt) - top) / (box.height - H)) * (last + 0.35);
    const i = Math.min(last, Math.floor(s));
    const u = i < last ? clamp((s - i - 0.42) / 0.58) : 0;
    const rect = (k: number): Box => {
      if (k >= last) return { x: W * 0.5 - 90, y: H * 0.44 - 60, w: 180, h: 120 };
      if (!wide) return { x: W * 0.05, y: H * 0.11, w: W * 0.9, h: H * (k % 2 ? 0.44 : 0.36) };
      const [x, y, w, h] = PLACES[k].pic;
      return { x: x * W, y: y * H, w: w * W, h: h * H };
    };
    const a = rect(i);
    const b = rect(i + 1);
    const m = smooth(0.26, 0.74, u);
    // it gathers itself a little on the way
    const tight = 1 - 0.16 * Math.sin(Math.PI * m);
    const w = mix(a.w, b.w, m) * tight;
    const h = mix(a.h, b.h, m) * tight;
    const now: Box = { x: mix(a.x + a.w / 2, b.x + b.w / 2, m) - w / 2, y: mix(a.y + a.h / 2, b.y + b.h / 2, m) - h / 2 + pinTop, w, h };
    const far = Math.hypot(now.w, now.h) * 0.56 + 10;
    const shut = i < last ? 1 - smooth(0, 0.36, u) : 0;
    const opens = i + 1 < last ? smooth(0.64, 1, u) : 0;
    photos.forEach((p, k) => {
      const r = k === i ? shut * (k ? 1 : smooth(0.35, 1, first)) : k === i + 1 ? opens : 0;
      p.style.visibility = r > 0.002 ? "visible" : "hidden";
      if (r <= 0.002) return;
      p.style.width = `${now.w}px`;
      p.style.height = `${now.h}px`;
      p.style.transform = `translate3d(${now.x}px,${now.y - pinTop}px,0)`;
      p.style.clipPath = r >= 1 ? "" : `circle(${r * far}px at ${k % 2 ? 42 : 58}% ${k % 2 ? 56 : 44}%)`;
    });
    // into the word: the frame shrinks away while the letters rise out of it
    const done = i >= last ? 1 : i === last - 1 ? smooth(0.66, 1, u) : 0;
    const middle = (end.letters.length - 1) / 2;
    end.letters.forEach((l, k) => (l.grow = smooth((Math.abs(k - middle) / middle) * 0.45, (Math.abs(k - middle) / middle) * 0.45 + 0.55, done)));
    const e = end.el.getBoundingClientRect();
    end.r = { x: e.left, y: e.top + M.sy, w: e.width, h: e.height };
    M.layout(end);
    const seen = pinTop < H && box.bottom > 0;
    M.sheet = null;
    if (seen) frame(M, now, [now.x + now.w / 2, now.y + now.h / 2], (far * 1.3 + 40) * (1 - smooth(0.3, 0.9, done)) * smooth(0, 0.6, first), t, wide ? 16 : 11);

    says.forEach((q, k) => {
      const on = k === i ? 1 - smooth(0, 0.3, u) : k === i + 1 ? smooth(0.68, 1, u) : 0;
      const shift = k === i ? -smooth(0, 0.3, u) * 50 : (1 - smooth(0.68, 1, u)) * 50;
      q.style.opacity = String(on);
      q.style.visibility = on > 0.01 ? "visible" : "hidden";
      const [x, y, width] = PLACES[k].say;
      q.style.left = wide ? `${x * W}px` : "20px";
      q.style.width = wide ? `${width * W}px` : `${W - 40}px`;
      q.style.top = `${(wide ? y : 0.62) * H}px`;
      q.style.transform = `translateY(calc(${wide ? "-50%" : "0%"} + ${shift}px))`;
    });
    for (const q of lasts) q.style.opacity = String(smooth(0.5, 1, done));
    // the two drops roll along under it, and end as the full stop
    const z = end.letters[end.letters.length - 1];
    if (done > 0.8) {
      const dot: [number, number] = [z.x + z.w * end.em + end.em * 0.08, z.y - end.em * 0.065];
      return [[...dot, end.em * 0.066], [...dot, end.em * 0.05]];
    }
    const y = now.y + now.h + 44 + M.sy;
    return [0, 1].map((k) => [now.x + now.w / 2 - 15 + k * 30, y, seen ? 8 * smooth(0.5, 1, first) : 0]);
  };
}
