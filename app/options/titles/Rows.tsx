"use client";

// The live Projects list, copied for the options: same markup and styles, with room for a title.
import { useState } from "react";
import Loose from "@/components/home/Loose";
import type { Metal } from "@/components/metal/engine";
import { Cover, Mark, Open } from "@/components/projects/Cover";
import "@/components/projects/projects.css";
import { projects } from "@/content/projects";

export default function Rows({ className = "", title }: { className?: string; title?: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [pointing, setPointing] = useState(false);
  const pick = (i: number) => {
    setAt(i);
    setPointing(true);
  };
  const open = projects[at];
  return (
    <section className={`rows ${className}`} id="projects" data-pick={pointing ? "" : undefined}>
      {title ?? <h2 className="sr">Projects</h2>}
      <div onPointerLeave={() => setPointing(false)}>
        {projects.map((p, i) => (
          <Open key={p.slug} p={p} data-on={at === i ? "" : undefined} onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)} onFocus={() => pick(i)} onBlur={() => setPointing(false)}>
            <Mark p={p} />
            <h3>
              <Loose text={p.short} />
            </h3>
            <p>{p.kpis[0].join(" ")}</p>
          </Open>
        ))}
      </div>
      <div id="rows-pic">
        <Cover key={open.slug} p={open} id="cover" />
        <ul className="rows-kpis" key={`${open.slug} results`}>
          {open.kpis.map(([value, label]) => (
            <li key={label}>
              <b>
                <Loose text={value} />
              </b>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Moves the picture to the open row, and says where the metal and the two drops belong. */
export function rowsStep(M: Metal, follow = true) {
  const list = document.getElementById("projects")!;
  const pic = document.getElementById("rows-pic")!;
  let y: number | null = null;
  return (dt: number) => {
    const all = list.getBoundingClientRect();
    const row = list.querySelector("[data-on]")!.getBoundingClientRect();
    if (follow) {
      const h = pic.offsetHeight;
      const to = Math.max(0, Math.min(all.height - h - 24, row.top - all.top + row.height / 2 - h / 2) - pic.offsetTop);
      y = y === null || M.still ? to : y + (to - y) * (1 - Math.exp(-dt * 9));
      pic.style.transform = `translateY(${y}px)`;
    }
    return {
      all,
      cover: pic.offsetWidth > 0 ? document.getElementById("cover") : null,
      homes: (r: number) => [0, 1].map((i): [number, number, number] => [row.left - 46 + i * 26, row.top + row.height / 2 + M.sy, r]),
    };
  };
}
