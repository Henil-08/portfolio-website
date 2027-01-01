"use client";

// D. Only the section's name is metal. "works." lets go as it nears the top and pours up into the nav,
// where it becomes the name of the section. At the next section the same letters melt into its name.
import type { Drop, Metal } from "@/components/metal/engine";
import { clamp, mix, smooth } from "@/components/home/math";
import { melt } from "../experience/melt";

const LONGEST = "Experience";
// at this size only the heavy letters have room for a reflection: three of the six in LOOSE
const HEAVY = [0, 4, 5];

export default function MetalTitle() {
  return (
    <>
      <div className="mt-band" aria-hidden="true" />
      <div className="mt" id="mt" aria-hidden="true" data-metal={LONGEST} data-chars="Projects" data-deep="" />
    </>
  );
}

export function titleStep(M: Metal) {
  const root = document.documentElement;
  const g = M.words.find((w) => w.el.id === "mt")!;
  const works = M.words.find((w) => w.el.id === "w3")!;
  const projects = document.getElementById("projects")!;
  const experience = document.getElementById("experience")!;
  const over = [...document.querySelectorAll<HTMLElement>("#rows-pic, .wd-photo")];
  const band = document.querySelector<HTMLElement>(".mt-band")!;
  const drops: Drop[] = Array.from({ length: 12 }, () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...drops);
  const grown = g.letters.map(() => 0);
  g.letters.forEach((l, i) => (l.a = l.b = HEAVY[(i * 2 + 1) % 3]));
  let at: number | null = null;
  return (dt: number) => {
    const H = innerHeight;
    const top = projects.getBoundingClientRect().top;
    root.classList.toggle("mt-on", top < H * 0.98);
    const to = (H * 0.78 - top) / (H * 0.42);
    at = at === null || M.still || Math.abs(to - at) > 2 ? to : at + (to - at) * (1 - Math.exp(-dt * 9));
    const u = M.still ? +(at > 0.5) : clamp(at);

    // its letters: there, in the right characters, and then as far along as the pour is
    g.letters.forEach((l, i) => (l.grow = grown[i]));
    melt(M, g, experience.getBoundingClientRect().top < H * 0.5 ? LONGEST : "Projects", dt);
    for (const l of g.letters) if (!HEAVY.includes(l.b)) l.b = HEAVY[(HEAVY.indexOf(l.a) + 1 + (l.b % 2)) % 3];
    g.r.w = Math.min(g.r.w, g.letters.reduce((n, l) => n + l.w, 0) * g.em + 0.5);
    M.layout(g);
    g.letters.forEach((l, i) => {
      grown[i] = l.grow;
      l.grow *= smooth(0.42 + i * 0.045, 0.64 + i * 0.045, u);
    });

    if (u > 0) works.letters.forEach((l, i) => (l.grow *= 1 - smooth(i * 0.06, 0.26 + i * 0.06, u)));
    drops.forEach((d, i) => {
      const f = i / (drops.length - 1);
      const v = clamp((u - f * 0.14) / 0.82);
      if (M.still || v <= 0 || v >= 1) {
        d.r = 0;
        return;
      }
      const from = works.letters[Math.round(f * (works.letters.length - 1))];
      const into = g.letters[Math.round(f * 7)];
      // it runs together into one drop, goes up, and spreads out into the letters
      const gather = smooth(0, 0.34, v);
      const spread = smooth(0.6, 1, v);
      const lane = g.r.x + g.r.w * 0.72;
      const { x, y } = d;
      d.x = mix(mix(from.x + (from.w * works.em) / 2, lane, gather), into.x + (into.w * g.em) / 2, spread);
      d.y = mix(from.y - works.em * 0.27, into.y - g.em * 0.27, smooth(0.1, 0.8, v)) + f * 34 * gather * (1 - spread);
      d.vx = dt ? ((d.x - x) / dt) * 0.5 : 0;
      d.vy = dt ? ((d.y - y) / dt) * 0.5 : 0;
      d.r = mix(mix(works.em * 0.1, 22 * (1 - f * 0.7), gather), g.em * 0.12, spread) * Math.min(1, Math.sin(Math.PI * v) * 2);
    });

    // pictures, and the metal around one, end under the nav
    const under = band.offsetHeight + 14;
    for (const e of over) {
      const cut = under - e.getBoundingClientRect().top;
      e.style.clipPath = cut > 0 ? `inset(${cut}px -40px -40px -40px)` : "";
    }
    const s = M.sheet;
    if (s) {
      const low = s.box[1] + s.box[3] + 60;
      const cut = under - 12;
      if (low - cut < 130) M.sheet = null;
      else if (s.box[1] - s.box[3] - 60 < cut) {
        s.box[1] = (low + cut) / 2;
        s.box[3] = (low - cut) / 2 - 60;
      }
    }
  };
}
