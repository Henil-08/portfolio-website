"use client";

// G: one of the two drops is me and the other is you: it's your pointer. Bring it over and they become one, with
// my address on it. Go away, and they part. The buttons underneath do the same for anyone in a hurry.
import { useEffect } from "react";
import type { Drop } from "@/components/metal/engine";
import { rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { profile } from "@/content/profile";
import { clamp, mix, smooth } from "@/lib/math";
import Links, { useCopy } from "./Links";

const NO_HOLES = new Float32Array(48);
const drop = (): Drop => ({ x: -500, y: -500, r: 0, vx: 0, vy: 0 });

export default function Meet() {
  const { copied, copy } = useCopy();
  useEffect(
    () =>
      rig((M) => {
        const stage = document.querySelector<HTMLElement>(".mt")!;
        const card = stage.querySelector<HTMLElement>(".mt-card")!;
        const [meTag, youTag] = stage.querySelectorAll<HTMLElement>(".mt-tag");
        const me = drop();
        const you = drop();
        const neck = Array.from({ length: 7 }, drop);
        M.drops.push(me, you, ...neck);
        let hand: [number, number] | null = null; // your pointer, in the stage
        let one = false;
        let open = M.still ? 1 : 0;
        let wide = 0;
        const move = (e: PointerEvent) => {
          const b = stage.getBoundingClientRect();
          hand = [e.clientX - b.left, e.clientY - b.top];
        };
        stage.onpointermove = stage.onpointerdown = move;
        stage.onpointerleave = (e) => {
          if (e.pointerType === "mouse") hand = null;
        };
        card.onfocus = () => (one = true);
        card.onblur = () => (one = false);
        return (dt, t) => {
          const b = stage.getBoundingClientRect();
          const c = card.getBoundingClientRect();
          const R = Math.min(84, b.width * 0.13, b.height * 0.25);
          const small = b.width < 820;
          const mx = b.width * (one ? 0.5 : small ? 0.66 : 0.62);
          const my = b.height * 0.5;
          const go = (d: Drop, x: number, y: number, r: number, k: number, damp: number) => {
            if (d.x < -400 || M.still) Object.assign(d, { x: b.left + x, y: b.top + y + M.sy, r });
            const s = Math.min(dt, 0.02);
            d.vx += ((b.left + x - d.x) * k - d.vx * damp) * s;
            d.vy += ((b.top + y + M.sy - d.y) * k - d.vy * damp) * s;
            d.x += d.vx * s;
            d.y += d.vy * s;
            d.r += (r - d.r) * (1 - Math.exp(-dt * 6));
          };
          const gone = 1 - smooth(0.1, 0.6, open);
          // alone, yours wanders near mine and never quite touches
          const [hx, hy] = hand ?? [b.width * (small ? 0.24 : 0.33) + Math.sin(t * 0.7) * R * 0.34, b.height * 0.52 + Math.cos(t * 0.9) * R * 0.22];
          const inCard = Math.abs(hx - b.width / 2) < c.width / 2 + R * 0.7 && Math.abs(hy - my) < c.height / 2 + R * 0.7;
          go(me, mx, my, R * mix(0.3, 1, gone), 60, 9);
          go(you, one ? b.width / 2 : hx, one ? my : hy, R * 0.68 * mix(0.3, 1, gone), one ? 90 : 120, 15);
          const gap = Math.hypot(me.x - you.x, me.y - you.y);
          const touch = me.r + you.r;
          if (!M.still) {
            if (!one && hand && gap < touch * 0.86) {
              one = true;
              M.hit((me.x + you.x) / 2, (me.y + you.y) / 2 - M.sy, R * 0.8, 2);
            } else if (one && document.activeElement !== card && (!hand || !inCard) && open > 0.9) one = false;
          }
          open = M.still ? 1 : open + ((one ? 1 : 0) - open) * (1 - Math.exp(-dt * (one ? 5 : 8)));
          wide = smooth(0.15, 1, open);
          // liquid reaches across before they touch
          const reach = clamp((touch * 1.28 - gap) / (touch * 0.34)) * gone;
          neck.forEach((d, i) => {
            const u = (i + 1) / (neck.length + 1);
            d.x = mix(me.x, you.x, u);
            d.y = mix(me.y, you.y, u);
            d.r = reach * R * mix(0.34, 0.24, Math.sin(u * Math.PI)) * (M.still ? 0 : 1);
          });
          const X = b.left + b.width / 2;
          const Y = b.top + my;
          M.sheet =
            open > 0.03
              ? { x: X, y: Y, r: Math.hypot(c.width, c.height) * 0.62 * wide + R * 0.5 * smooth(0, 0.2, open), box: [X, Y, (c.width / 2 - 60) * wide, (c.height / 2 - 60) * wide], holes: NO_HOLES, er: 0, t, emb: 0, dk: smooth(0.2, 0.9, open), key: null, bar: null }
              : null;
          if (M.still) me.r = you.r = 0;
          card.dataset.open = open > 0.72 ? "1" : "";
          for (const [tag, d] of [[meTag, me], [youTag, you]] as const) {
            tag.style.transform = `translate3d(${d.x - b.left}px,${d.y - M.sy - b.top + d.r + 18}px,0) translateX(-50%)`;
            tag.style.opacity = `${gone * smooth(R * 0.3, R * 0.6, d.r)}`;
          }
        };
      }),
    [],
  );
  return (
    <section className="ct mt-page" id="contact">
      <Spare />
      <h2>
        <Loose text="Let's talk" />
      </h2>
      <div className="mt">
        <span className="mt-tag">Me</span>
        <span className="mt-tag">You</span>
        <button className="mt-card" type="button" onClick={copy}>
          <b>{profile.email}</b>
          <span>{copied ? "Copied" : "Press to copy"}</span>
        </button>
      </div>
      <Links copied={copied} copy={copy} />
    </section>
  );
}
