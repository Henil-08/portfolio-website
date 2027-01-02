"use client";

// The apps I use every day, in a Mac's dock poured from metal. The bar is one tube; it swells under the icon you
// point at, which grows like it does on a Mac and hops when you press it. The two drops melt into the bar.
import type { More } from "@/components/home/scene";
import type { Drop } from "@/components/metal/engine";
import { tube } from "@/components/metal/tube";
import Loose from "@/components/site/Loose";
import { tools } from "@/content/tools";
import { clamp, mix } from "@/lib/math";
import "./dock.css";

export default function Dock() {
  return (
    <section className="ap" id="apps">
      <h2>
        <Loose text="Apps I use every day" />
      </h2>
      <div className="dk">
        {tools.map((a) => (
          <button key={a.name} type="button" aria-label={a.name}>
            {/* already the size it's drawn at, and the scene sizes it */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} alt="" width={384} height={384} loading="lazy" draggable={false} />
            <span aria-hidden="true">{a.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Its step in the home page's scene. */
export const dock: More = (M) => {
  const box = document.querySelector<HTMLElement>(".dk")!;
  const all = [...box.querySelectorAll<HTMLElement>("button")].map((el) => ({ el, icon: el.querySelector("img")!, name: el.querySelector("span")!, big: 0, hop: 0, up: 0, grow: 0, v: 0, x: 0, w: 0 }));
  const bar = tube(M, 90);
  const swell: Drop[] = all.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...swell);
  let over: number | null = null; // where the pointer is along the dock
  let on = -1; // the one with its name on, where there's only room for one
  let open = 0;
  let since = 0;
  box.onpointermove = box.onpointerleave = (e) => {
    over = e.type === "pointerleave" || e.pointerType !== "mouse" ? null : e.clientX;
  };
  all.forEach((a, i) => {
    a.el.onfocus = () => (on = i);
    a.el.onclick = () => {
      on = i;
      if (!M.still && !a.hop) a.up = 620;
    };
  });
  return (dt, t) => {
    const b = box.getBoundingClientRect();
    if (b.bottom < -200 || b.top > innerHeight + 200) {
      bar(0, 0, 0, 0, 0, t);
      for (const d of swell) d.r = 0;
      return null;
    }
    if (since || b.top + b.height / 2 < innerHeight * 0.9) since += dt;
    const wide = innerWidth > 820;
    const base = Math.min(118, (b.width - 40) / (all.length * 1.24));
    const gap = base * 0.2;
    const step = Math.min(dt, 0.02);
    open = M.still ? 1 : open + ((since ? 1 : 0) - open) * (1 - Math.exp(-dt * 4.5));
    all.forEach((a, i) => {
      // how big each one wants to be, from how near the pointer is to its middle
      const near = over === null ? 0 : Math.exp(-(((over - a.x) / (base * 1.15)) ** 2));
      a.big += (near - a.big) * (M.still ? 1 : 1 - Math.exp(-dt * 14));
      const want = M.still || since > 0.35 + i * 0.07 ? 1 : 0;
      a.v += ((want - a.grow) * 240 - a.v * 17) * step;
      a.grow = M.still ? 1 : Math.max(0, a.grow + a.v * step);
      a.w = base * (1 + 0.42 * a.big);
      a.up -= 2600 * dt;
      const was = a.hop;
      a.hop = Math.max(0, a.hop + a.up * dt);
      if (was && !a.hop) {
        M.hit(a.x, b.top + b.height / 2, base * 0.5, 1.4);
        a.up = a.up < -420 ? -a.up * 0.42 : 0;
      } else if (!a.hop) a.up = 0;
    });
    if (over !== null) on = all.reduce((best, a, i) => (a.big > all[best].big ? i : best), 0);
    const long = all.reduce((s, a) => s + a.w, 0) + gap * (all.length - 1);
    const mid = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    const r = base * 0.62;
    const end = long / 2 + gap * 1.15 - r * 0.72;
    let x = mid - long / 2;
    all.forEach((a, i) => {
      a.x = x + a.w / 2;
      x += a.w + gap;
      const lift = (a.w - base) * 0.62 + a.hop;
      a.icon.style.width = `${base}px`;
      a.icon.style.transform = `translate3d(${a.x - b.left - base / 2}px,${b.height / 2 - base / 2 - lift}px,0) scale(${(a.w / base) * a.grow})`;
      a.name.style.transform = `translate3d(${a.x - b.left}px,${b.height / 2 + r + (wide ? 34 : 20)}px,0) translateX(-50%)`;
      a.el.toggleAttribute("data-on", i === on);
      Object.assign(swell[i], { x: a.x, y: y - lift * 0.42 + M.sy, r: open > 0.9 && a.big > 0.03 ? mix(r * 0.8, a.w * 0.69, clamp(a.big)) : 0 });
    });
    bar(mid - end * open, y + M.sy, mid + end * open, y + M.sy, r * Math.min(1, open * 1.5), t);
    return b.top < innerHeight * 0.6 && b.bottom > innerHeight * 0.3 ? [-1, 1].map((s) => [mid + s * 40, y + M.sy, r * 0.5]) : null;
  };
};
