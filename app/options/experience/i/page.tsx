"use client";
import { useEffect } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import Title from "@/components/home/Title";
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
      <Title sections={sections} />
      <Story />
    </>
  );
}
