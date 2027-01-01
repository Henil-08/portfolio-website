"use client";

import { useEffect } from "react";
import type { Metal } from "@/components/metal/engine";
import { rig, twoDrops } from "@/components/metal/rig";
import Title from "@/components/home/Title";
import Drop, { dropStep } from "./Drop";
import type { Homes } from "./metal";
import Mirror, { mirrorStep } from "./Mirror";
import Letter, { letterStep } from "./Letter";
import Strip, { stripStep } from "./Strip";
import Words, { wordsStep } from "./Words";
import Years, { yearsStep } from "./Years";

type Kind = { Body: () => React.ReactNode; step: (M: Metal) => (dt: number, t: number) => Homes; hero: string };
const KINDS: Record<string, Kind> = {
  j: { Body: Drop, step: dropStep, hero: "dr-word" },
  k: { Body: Mirror, step: mirrorStep, hero: "mr-word" },
  l: { Body: Words, step: wordsStep, hero: "w-nirma" },
  o: { Body: Letter, step: letterStep, hero: "spare" },
  p: { Body: Years, step: yearsStep, hero: "yr-num" },
  q: { Body: Strip, step: stripStep, hero: "spare" },
};
const sections = [{ id: "experience", name: "Experience" }];

/** One version of the story on a page of its own. */
export default function Solo({ k }: { k: keyof typeof KINDS }) {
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
      <Title sections={sections} />
      <Body />
    </>
  );
}
