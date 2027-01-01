"use client";

import { useEffect } from "react";
import type { Metal } from "@/components/metal/engine";
import { rig, twoDrops } from "@/components/metal/rig";
import SectionTitle from "../flow/SectionTitle";
import Drop, { dropStep } from "./Drop";
import type { Homes } from "./metal";
import Mirror, { mirrorStep } from "./Mirror";
import Words, { wordsStep } from "./Words";

const KINDS: Record<string, { Body: () => React.ReactNode; step: (M: Metal) => (dt: number, t: number) => Homes; hero: string }> = {
  j: { Body: Drop, step: dropStep, hero: "dr-word" },
  k: { Body: Mirror, step: mirrorStep, hero: "mr-word" },
  l: { Body: Words, step: wordsStep, hero: "w-nirma" },
};
const sections = [{ id: "experience", name: "Experience" }];

/** One version of the story on a page of its own. */
export default function Solo({ k }: { k: "j" | "k" | "l" }) {
  const { Body, step, hero } = KINDS[k];
  useEffect(
    () =>
      rig(hero, (M) => {
        const go = step(M);
        const drops = twoDrops(M, 1.3);
        return (dt, t) => drops(go(dt, t), dt);
      }),
    [hero, step],
  );
  return (
    <>
      <SectionTitle v="a" sections={sections} />
      <Body />
    </>
  );
}
