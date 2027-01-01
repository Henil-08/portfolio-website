"use client";
import { useEffect } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import SectionTitle from "../../flow/SectionTitle";
import Story, { storyStep } from "./Story";

const sections = [{ id: "experience", name: "Experience" }];

export default function Page() {
  useEffect(
    () =>
      rig("tale-end", (M) => {
        const pour = slab(M, 15);
        const drops = twoDrops(M, 1.4);
        const story = storyStep(M);
        return (dt, t) => {
          const { photo, homes } = story(dt, t);
          pour(photo, dt, t);
          drops(homes, dt);
        };
      }),
    [],
  );
  return (
    <>
      <SectionTitle v="a" sections={sections} />
      <Story />
    </>
  );
}
