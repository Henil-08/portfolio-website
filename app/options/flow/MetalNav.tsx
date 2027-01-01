"use client";

// D. The nav is two pieces of liquid metal. The left one is just big enough for the Hg; when you get to
// a section it stretches to make room for its name, and the name slides out into it.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { nav } from "@/lib/places";
import { settingsFor } from "@/lib/loose";
import { tube } from "../experience/melt";
import type { Named } from "./SectionTitle";

/** Everything that scrolls ends this far from the top. */
export const UNDER = 92;
const RIM = 7;

export default function MetalNav({ sections }: { sections: Named[] }) {
  const [at, setAt] = useState(-1);
  useEffect(() => {
    const see = () => setAt(sections.findLastIndex((s) => document.getElementById(s.id)!.getBoundingClientRect().top < innerHeight * 0.5));
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, [sections]);
  return (
    <>
      <div className="nm-band" aria-hidden="true" />
      <div className="nm">
        <div className="nm-l" data-at={at}>
          <a href="#" aria-label="Henil Gajjar, home" className="f mark">
            <b>H</b>
            <i>g</i>
          </a>
          <div className="nm-names" aria-hidden="true">
            {sections.map((s, i) => {
              const set = settingsFor(s.name);
              return (
                <span key={s.id} data-is={i === at ? "on" : i < at ? "past" : "next"}>
                  {[...s.name].map((c, k) => (
                    <span key={k} style={{ fontVariationSettings: set[k] }}>
                      {c}
                    </span>
                  ))}
                </span>
              );
            })}
          </div>
        </div>
        <nav className="nm-r" aria-label="Main">
          {nav.map(({ label, href }) => (
            <a key={label} href={label === "Projects" ? "#projects" : label === "Experience" ? "#experience" : href} aria-current={sections[at]?.name === label ? "true" : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}

export function navStep(M: Metal) {
  const left = document.querySelector<HTMLElement>(".nm-l")!;
  const right = document.querySelector<HTMLElement>(".nm-r")!;
  const names = [...left.querySelectorAll<HTMLElement>(".nm-names > span")];
  const over = [...document.querySelectorAll<HTMLElement>("#rows-pic, .wd-photo")];
  const a = tube(M, 48);
  const b = tube(M, 64);
  const mark = left.querySelector<HTMLElement>(".mark")!;
  let w = 0;
  let v = 0;
  let was = -1;
  return (dt: number, t: number) => {
    const at = Number(left.dataset.at);
    const shut = mark.offsetWidth + 36;
    const want = at < 0 ? shut : shut + names[at].offsetWidth + 16;
    if (!w || M.still) w = want;
    const step = Math.min(dt, 0.02);
    v += ((want - w) * 130 - v * 13) * step;
    w += v * step;
    left.style.width = `${w}px`;
    const l = left.getBoundingClientRect();
    if (at !== was && was !== -2) M.hit(l.right, l.top + l.height / 2, 30, 1.2);
    was = at;
    for (const [box, draw] of [[l, a], [right.getBoundingClientRect(), b]] as const) {
      const r = box.height / 2;
      const y = box.top + r + M.sy;
      draw(box.left + r, y, Math.max(box.left + r, box.right - r), y, r + RIM - 3, t);
    }
    for (const e of over) {
      const r = e.getBoundingClientRect();
      const cut = UNDER - r.top;
      e.style.clipPath = cut > 0 ? `inset(${cut}px -40px -40px -40px)` : "";
    }
  };
}
