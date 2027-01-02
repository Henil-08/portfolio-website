"use client";

// E: my address, as big as my name was on the first screen. The two drops leave the name there; here they come
// home, to the same two j's. Press the address to copy it.
import { useEffect } from "react";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { profile } from "@/content/profile";
import { smooth } from "@/lib/math";
import Links, { inButton, useCopy } from "./Links";

const LINES = profile.email.replace(/^([^.]+\.)([^@]+)(@.+)$/, "$1/$2/$3");

export default function Address() {
  const { copied, copy } = useCopy();
  useEffect(
    () =>
      rig((M) => {
        const el = document.querySelector<HTMLElement>(".ad-metal")!;
        const word = M.words.find((w) => w.el === el)!;
        const jots = word.letters.filter((l) => l.ch === "j");
        for (const l of jots) l.dot!.free = true;
        if (!M.still) for (const l of word.letters) l.grow = 0;
        const drops = twoDrops(M);
        const at = word.letters.find((l) => l.ch === "@")!;
        let since = 0;
        return (dt) => {
          const r = el.getBoundingClientRect();
          word.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
          // in its thin settings it falls apart, so it stays heavy
          Object.assign(at, { a: 5, b: 5, t: 1 });
          M.layout(word);
          if (since || r.top < innerHeight * 0.6) since += dt;
          if (!M.still) word.letters.forEach((l, i) => (l.grow = smooth(i * 0.03, i * 0.03 + 0.55, since)));
          const on = since > 0.5 || M.still;
          drops(inButton(M.sy) ?? jots.map((l) => [l.dot!.x, l.dot!.y, on ? l.dot!.r : 0]), dt);
        };
      }),
    [],
  );
  return (
    <section className="ct" id="contact">
      <Spare />
      <h2 className="sr">Contact</h2>
      <button className="ad-metal" type="button" onClick={copy} aria-label={`Copy ${profile.email}`} data-metal={LINES} data-deep="" data-word={profile.email} />
      <Links copied={copied} copy={copy} />
    </section>
  );
}
