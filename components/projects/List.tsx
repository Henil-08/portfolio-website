"use client";

// All my projects as a plain list. One is always open: its picture in metal and its results beside the
// names, with the two drops at its name. The first one is open to begin with, and the last one you
// pointed at stays open. components/home/scene.ts moves the picture, the metal and the drops.
import { useState } from "react";
import Loose from "@/components/home/Loose";
import { projects } from "@/content/projects";
import { Cover, Mark, Open } from "./Cover";
import "./projects.css";

export default function List() {
  const [at, setAt] = useState(0);
  const [pointing, setPointing] = useState(false);
  const pick = (i: number) => {
    setAt(i);
    setPointing(true);
  };
  const open = projects[at];
  return (
    <section className="rows" id="projects" data-pick={pointing ? "" : undefined}>
      <h2 className="title">
        <Loose text="Projects" />
      </h2>
      <div onPointerLeave={() => setPointing(false)}>
        {projects.map((p, i) => (
          <Open
            key={p.slug}
            p={p}
            data-on={at === i ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onFocus={() => pick(i)}
            onBlur={() => setPointing(false)}
          >
            <Mark p={p} />
            <h3>
              <Loose text={p.short} />
            </h3>
            {/* a phone has no room for the picture, so the first result sits under the name */}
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
