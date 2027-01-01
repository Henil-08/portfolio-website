"use client";

// Title 3 in the real flow of the page: the end of the story, Projects, then Experience.
import { useEffect } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import Words, { wordsStep } from "../story/Words";
import Rows, { rowsStep } from "../titles/Rows";
import MetalNav, { navStep, UNDER } from "./MetalNav";
import SectionTitle, { type Named } from "./SectionTitle";

const sections: Named[] = [
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
];

export default function Flow({ v }: { v: "a" | "b" | "c" | "d" }) {
  useEffect(
    () =>
      rig("w-nirma", (M) => {
        const pour = slab(M, 15);
        const drops = twoDrops(M, 1.4);
        const rows = rowsStep(M);
        const story = wordsStep(M);
        const nav = v === "d" ? navStep(M) : null;
        return (dt, t) => {
          const H = innerHeight;
          const { all, cover, homes } = rows(dt);
          const tale = story(dt);
          nav?.(dt, t);
          // under the metal nav a picture stops short of it, and so does its frame
          const b = cover?.getBoundingClientRect();
          const low = b && nav ? Math.max(b.top, UNDER) : (b?.top ?? 0);
          const clipped = b && b.bottom - low > 90 ? ({ getBoundingClientRect: () => new DOMRect(b.left, low, b.width, b.bottom - low) } as Element) : null;
          pour(all.top < H * 0.45 && all.bottom > H * 0.3 ? clipped : null, dt, t);
          if (all.bottom > H * 0.45) drops(homes(innerWidth > 820 && all.top < H * 0.6 ? 7 : 0), dt, [all.left, all.top + M.sy]);
          else drops(tale, dt);
        };
      }),
    [v],
  );
  return (
    <>
      {v === "d" ? <MetalNav sections={sections} /> : <SectionTitle v={v} sections={sections} />}
      <p className="flow-before">I build what&apos;s missing, fix what&apos;s broken, and ship what works.</p>
      {v === "b" ? <div className="flow-gap" id="gap-projects" /> : null}
      <Rows className={`flow-${v}`} />
      {v === "b" ? <div className="flow-gap" id="gap-experience" /> : null}
      <Words />
    </>
  );
}
