"use client";

// Where a section's name goes, shown on the Projects list.
//   1 Top     above the list
//   2 Side    runs up the left edge, as tall as the list
//   3 Nav     beside the Hg, for as long as you're in the section
//   4 Corner  big, under the picture
//   5 Metal   fills the screen first, then flies into place above the list and becomes type
import { useEffect } from "react";
import Loose from "@/components/home/Loose";
import { clamp, mix, smooth } from "@/components/home/math";
import type { Metal } from "@/components/metal/engine";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import { LOOSE, settingsFor } from "@/lib/loose";
import Rows, { rowsStep } from "./Rows";
import "./titles.css";

const NAME = "Projects";
const SET = settingsFor(NAME).map((s) => LOOSE.findIndex(([w, g]) => s === `"wdth" ${w},"wght" ${g}`));

/** The metal word goes from filling the window to the title's own place, as far as you've scrolled. */
function fly(M: Metal) {
  const word = M.words[0];
  const box = word.el;
  const title = document.querySelector<HTMLElement>(".title")!;
  return () => {
    const p = clamp(scrollY / (innerHeight * 0.86));
    const u = p * p * (3 - 2 * p);
    const a = box.getBoundingClientRect();
    const b = title.querySelector(".v")!.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(title).fontSize);
    // the box the same word would fill at the title's size
    const to = { x: b.left, y: b.top + b.height / 2 - em * 0.36, w: b.width, h: em * 0.74 };
    word.r = { x: mix(a.left, to.x, u), y: mix(a.top, to.y, u) + M.sy, w: mix(a.width, to.w, u), h: mix(a.height, to.h, u) };
    const there = p >= 0.995;
    // the list waits until the word has gone by
    title.parentElement!.style.setProperty("--in", String(smooth(0.72, 1, p)));
    title.style.opacity = there ? "1" : "0";
    for (const l of word.letters) l.grow = there ? 0 : M.still ? 1 : Math.min(1, l.grow + 0.035);
    M.pinned = p > 0 && p < 1;
    M.layout(word);
  };
}

export default function Titled({ v }: { v: string }) {
  const metal = v === "5";
  useEffect(
    () =>
      rig(metal ? "big" : "spare", (M) => {
        const pour = slab(M, 15);
        const drops = twoDrops(M, 1.4);
        const word = metal ? fly(M) : null;
        // in the corner version the title is under the picture, so the picture stays put
        const rows = rowsStep(M, v !== "4");
        return (dt, t) => {
          word?.();
          const { all, cover, homes } = rows(dt);
          pour(all.top < innerHeight * 0.3 ? cover : null, dt, t);
          const r = innerWidth > 820 ? 7 * (metal ? smooth(0.3, 0.05, all.top / innerHeight) : 1) : 0;
          drops(homes(r), dt, [all.left, all.top + M.sy]);
        };
      }),
    [metal, v],
  );
  return (
    <>
      {metal ? (
        <div className="big-room">
          <div id="big" data-metal={NAME} data-set={SET.join()} data-deep="" aria-hidden="true" />
        </div>
      ) : (
        <div id="spare" data-metal="o" />
      )}
      <Rows
        className={`t${v}`}
        title={
          <h2 className="title">
            <Loose text={NAME} />
          </h2>
        }
      />
    </>
  );
}
