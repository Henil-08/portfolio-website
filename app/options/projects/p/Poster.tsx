"use client";

// Page 2. Opens like my own first page: the project's name in metal and one line. Then big headings on
// the left, their answers on the right.
import { useEffect } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { Cover, Mark } from "../Brand";
import { brandOf } from "../brands";
import { rig } from "../rig";
import { Back, Links, Next, partsOf, Shot, shotsAfter } from "./parts";

export default function Poster({ p }: { p: Project }) {
  useEffect(
    () =>
      rig("p-name", (M) => {
        const name = M.words[0];
        let age = 0;
        name.letters.forEach((l) => (l.grow = M.still ? 1 : 0));
        return (dt) => {
          age += dt;
          if (!M.still) name.letters.forEach((l, i) => (l.grow = Math.max(0, Math.min(1, (age - i * 0.03) / 0.5))));
          const r = name.el.getBoundingClientRect();
          name.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
          M.layout(name);
        };
      }),
    [],
  );
  const word = brandOf(p).metal;
  const shots = shotsAfter(p);
  return (
    <article className="poster scrolls">
      <Back />
      <header>
        <h1>
          <span className="sr">{p.short}</span>
          <span
            id="p-name"
            aria-hidden="true"
            data-metal={word}
            data-deep={/[gpjy]/.test(word.split("/").at(-1)!) ? "" : undefined}
            data-lines={word.includes("/") ? 2 : 1}
          />
        </h1>
        <div>
          <Mark p={p} />
          <p>{p.line}</p>
          <Links p={p} />
        </div>
      </header>
      <div className="poster-pic">
        <Cover p={p} />
      </div>
      {partsOf(p).map((s, i) => (
        <div key={s.id}>
          <section id={s.id}>
            <h2>
              <Loose text={s.title} />
            </h2>
            <div>{s.body}</div>
          </section>
          {shots[(i - 1) / 2] ? <Shot s={shots[(i - 1) / 2]} /> : null}
        </div>
      ))}
      <Next p={p} page={2} />
    </article>
  );
}
