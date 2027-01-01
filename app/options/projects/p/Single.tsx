"use client";

// Page 3. Everything on one screen, no scrolling: the picture stays, and the words beside it change.
import { useEffect, useState } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { Cover, Mark } from "../Brand";
import { rig, slab, twoDrops } from "../rig";
import { Back, Links, partsOf } from "./parts";

export default function Single({ p }: { p: Project }) {
  const parts = partsOf(p);
  const [at, setAt] = useState(0);
  const [shot, setShot] = useState(0);
  const count = p.shotStyle === "sticker" ? 1 : (p.shots?.length ?? 1);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 18);
        const drops = twoDrops(M);
        return (dt, t) => {
          pour(document.getElementById("top-pic"), dt, t);
          const r = document.querySelector(".single [role=tab][aria-selected=true]")!.getBoundingClientRect();
          drops(
            [0, 1].map((i) => [r.left + 9 + i * 23, r.bottom + 10 + M.sy, 7]),
            dt,
          );
        };
      }),
    [],
  );
  const step = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const i = (at + d + parts.length) % parts.length;
    setAt(i);
    document.getElementById(`t-${parts[i].id}`)?.focus();
  };
  return (
    <article className="single">
      <div id="spare" data-metal="o" />
      <div className="single-pic">
        <Cover key={shot} p={p} at={shot} id="top-pic" />
      </div>
      <div className="single-side">
        <header>
          <Mark p={p} />
          <div>
            <h1>
              <Loose text={p.short} />
            </h1>
            <p>{p.line}</p>
          </div>
        </header>
        <div className="single-text" role="tabpanel" aria-labelledby={`t-${parts[at].id}`} key={at} tabIndex={0}>
          <h2>{parts[at].title}</h2>
          {parts[at].body}
        </div>
        <div className="row">
          <Links p={p} />
          {count > 1 ? (
            <button className="pill" onClick={() => setShot((shot + 1) % count)}>
              Next picture
            </button>
          ) : null}
        </div>
      </div>
      <footer>
        <div role="tablist" aria-label="About this project" onKeyDown={step}>
          {parts.map((s, i) => (
            <button key={s.id} id={`t-${s.id}`} role="tab" aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>
              {s.title}
            </button>
          ))}
        </div>
        <Back />
      </footer>
    </article>
  );
}
