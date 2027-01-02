"use client";

// H: the page ends the way it opened. Mercury rises from the bottom as you scroll until it fills the window, and
// the last words come up through it in white.
import { useEffect } from "react";
import { rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { profile } from "@/content/profile";
import Loose from "@/components/site/Loose";
import { smooth } from "@/lib/math";
import Links, { useCopy } from "./Links";

const NO_HOLES = new Float32Array(48);

export default function Mirror() {
  const { copied, copy } = useCopy();
  useEffect(() => {
    const nav = document.getElementById("nav")!;
    const stop = rig((M) => {
      const all = document.querySelector<HTMLElement>(".mr")!;
      const pin = all.querySelector<HTMLElement>(".mr-pin")!;
      let glide: number | null = null;
      return (dt, t) => {
        const b = all.getBoundingClientRect();
        const W = innerWidth;
        const H = innerHeight;
        const raw = 1 - b.top / H; // 0 as it comes in at the bottom, 1 when it fills the window
        glide = glide === null || M.still ? raw : glide + (raw - glide) * (1 - Math.exp(-dt * 11));
        M.pinned = b.top < 0 && b.bottom > H;
        const up = smooth(0.02, 1.25, glide);
        const top = H * (1 - up) - 90 * up + 40 * (1 - up);
        nav.toggleAttribute("data-mirror", top < 30);
        pin.toggleAttribute("data-on", glide > 1.12);
        const half = (H + 260 - top) / 2;
        M.sheet = glide > 0.01 ? { x: W / 2, y: H / 2, r: 9999, box: [W / 2, top + half, W / 2 + 220, half - 60], holes: NO_HOLES, er: 0, t, emb: 0, dk: smooth(0.25, 0.95, glide), key: null, bar: null } : null;
      };
    });
    return () => {
      stop();
      nav.removeAttribute("data-mirror");
    };
  }, []);
  return (
    <>
      <section className="mr-before" aria-hidden="true">
        <p>Scroll. This stands in for the section before it.</p>
      </section>
      <section className="ct mr" id="contact">
        <Spare />
        <div className="mr-pin">
          <h2>
            <Loose text="Let's talk" />
          </h2>
          <div className="mr-foot">
            <p>{profile.email}</p>
            <Links copied={copied} copy={copy} />
          </div>
        </div>
      </section>
    </>
  );
}
