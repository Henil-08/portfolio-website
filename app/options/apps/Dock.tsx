"use client";

// A: a Mac's dock, poured. The bar is one tube of metal; it swells under the icon you point at, which grows
// like it does on a Mac and hops when you press it. The two drops are the mark under the app that's open.
import { useEffect } from "react";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { tube } from "@/components/metal/tube";
import type { Drop } from "@/components/metal/engine";
import Loose from "@/components/site/Loose";
import { clamp, mix } from "@/lib/math";
import { apps, TITLE } from "./apps";

export default function Dock() {
  useEffect(
    () =>
      rig((M) => {
        const dock = document.querySelector<HTMLElement>(".dk")!;
        const all = [...dock.querySelectorAll<HTMLElement>("button")].map((el) => ({ el, icon: el.querySelector("img")!, name: el.querySelector("span")!, big: 0, hop: 0, up: 0, grow: M.still ? 1 : 0, v: 0, x: 0, w: 0 }));
        const bar = tube(M, 90);
        const swell: Drop[] = all.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
        M.drops.push(...swell);
        const drops = twoDrops(M, 1.3);
        let over: number | null = null; // where the pointer is along the dock
        let on = 1;
        let open = M.still ? 1 : 0;
        let since = 0;
        const mouse = (e: PointerEvent) => {
          over = e.type === "pointerleave" || e.pointerType !== "mouse" ? null : e.clientX;
        };
        dock.onpointermove = dock.onpointerleave = mouse;
        all.forEach((a, i) => {
          a.el.onfocus = () => (on = i);
          a.el.onclick = () => {
            on = i;
            if (!M.still && !a.hop) a.up = 620;
          };
        });
        return (dt, t) => {
          const box = dock.getBoundingClientRect();
          if (box.bottom < -200 || box.top > innerHeight + 200) return;
          if (since || box.top + box.height / 2 < innerHeight * 0.9) since += dt;
          const wide = innerWidth > 820;
          const base = Math.min(124, (box.width - 40) / (all.length * 1.24));
          const gap = base * 0.2;
          open = M.still ? 1 : open + ((since ? 1 : 0) - open) * (1 - Math.exp(-dt * 4.5));
          // how big each one wants to be, from how near the pointer is to its middle
          all.forEach((a, i) => {
            const near = over === null ? 0 : Math.exp(-(((over - a.x) / (base * 1.15)) ** 2));
            a.big += (near - a.big) * (M.still ? 1 : 1 - Math.exp(-dt * 14));
            const want = since > 0.35 + i * 0.07 || M.still ? 1 : 0;
            if (M.still) a.grow = want;
            a.v += ((want - a.grow) * 240 - a.v * 17) * Math.min(dt, 0.02);
            a.grow = Math.max(0, a.grow + a.v * Math.min(dt, 0.02));
            a.w = base * (1 + 0.42 * a.big);
            a.up -= 2600 * dt;
            const was = a.hop;
            a.hop = Math.max(0, a.hop + a.up * dt);
            if (was && !a.hop) {
              M.hit(a.x, box.top + box.height / 2, base * 0.5, 1.4);
              a.up = a.up < -420 ? -a.up * 0.42 : 0;
            } else if (!a.hop) a.up = 0;
          });
          if (over !== null) on = all.reduce((best, a, i) => (a.big > all[best].big ? i : best), 0);
          const long = all.reduce((s, a) => s + a.w, 0) + gap * (all.length - 1);
          const mid = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const r = base * 0.62;
          const end = long / 2 + gap * 1.15 - r * 0.72;
          let x = mid - long / 2;
          all.forEach((a, i) => {
            a.x = x + a.w / 2;
            x += a.w + gap;
            const lift = (a.w - base) * 0.62 + a.hop;
            a.icon.style.transform = `translate3d(${a.x - box.left - base / 2}px,${box.height / 2 - base / 2 - lift}px,0) scale(${(a.w / base) * a.grow})`;
            a.icon.style.width = `${base}px`;
            a.name.style.transform = `translate3d(${a.x - box.left}px,${box.height / 2 + r + (wide ? 62 : 40)}px,0) translateX(-50%)`;
            a.el.toggleAttribute("data-on", i === on);
            Object.assign(swell[i], { x: a.x, y: y - lift * 0.42 + M.sy, r: open > 0.9 && a.big > 0.03 ? mix(r * 0.8, a.w * 0.69, clamp(a.big)) : 0 });
          });
          bar(mid - end * open, y + M.sy, mid + end * open, y + M.sy, r * Math.min(1, open * 1.5), t);
          const at = y + r + (wide ? 38 : 24) + M.sy;
          const s = wide ? 1 : 0.7;
          drops([[all[on].x - 13, at, open > 0.5 ? 7 * s : 0], [all[on].x + 13, at, open > 0.5 ? 7 * s : 0]], dt);
        };
      }),
    [],
  );
  return (
    <section className="ap" id="apps">
      <Spare />
      <h2>
        <Loose text={TITLE} />
      </h2>
      <div className="dk">
        {apps.map((a) => (
          <button key={a.id} type="button" aria-label={a.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} alt="" draggable={false} />
            <span aria-hidden="true">{a.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
