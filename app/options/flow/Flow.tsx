"use client";

// Title 3 in the real flow of the page: the end of the story, Projects, then Experience.
import { useEffect } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import Story, { storyStep } from "../experience/i/Story";
import Rows, { rowsStep } from "../titles/Rows";
import SectionTitle, { type Named } from "./SectionTitle";

const sections: Named[] = [
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
];

export default function Flow({ v }: { v: "a" | "b" | "c" }) {
  useEffect(
    () =>
      rig("tale-end", (M) => {
        const pour = slab(M, 15);
        const drops = twoDrops(M, 1.4);
        const rows = rowsStep(M);
        const story = storyStep(M);
        return (dt, t) => {
          const H = innerHeight;
          const { all, cover, homes } = rows(dt);
          const tale = story(dt, t);
          const listed = all.bottom > H * 0.45;
          if (listed) {
            pour(all.top < H * 0.45 ? cover : null, dt, t);
            drops(homes(innerWidth > 820 && all.top < H * 0.6 ? 7 : 0), dt, [all.left, all.top + M.sy]);
          } else {
            pour(tale.photo, dt, t);
            drops(tale.homes, dt);
          }
        };
      }),
    [],
  );
  return (
    <>
      <SectionTitle v={v} sections={sections} />
      <p className="flow-before">I build what&apos;s missing, fix what&apos;s broken, and ship what works.</p>
      {v === "b" ? <div className="flow-gap" id="gap-projects" /> : null}
      <Rows />
      {v === "b" ? <div className="flow-gap" id="gap-experience" /> : null}
      <Story />
    </>
  );
}
