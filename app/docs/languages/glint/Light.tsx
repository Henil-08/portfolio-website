"use client";

// The lamp. One light source for the whole page. It trails the pointer (or drifts slowly when the
// visitor is still) and every element marked data-lit learns where the light is, in its own
// coordinates, through CSS variables:
//   --gx, --gy  light position inside the element (px, unscaled)
//   --ux, --uy  unit vector from the element's centre toward the light
//   --gd        distance from the light, in px
//   --sx, --sy  shadow offset, falling away from the light (px)
// A [data-lamp] ancestor overrides the global lamp with its own: data-lx / data-ly are fractions
// of that ancestor's box. Templates use it for a fixed light; the Motion stage moves it by drag.
import { useEffect } from "react";

type Pt = { x: number; y: number };

export function useLamp(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const cur: Pt = { x: innerWidth * 0.78, y: innerHeight * 0.12 };
    const target: Pt = { ...cur };
    let last = -1e9;
    let els: HTMLElement[] = [];
    let stages = new Map<HTMLElement, HTMLElement | null>();
    let scanned = -1e9;
    const prev = new WeakMap<HTMLElement, string>();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;
      last = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const reduce = mq.matches;
      if (now - scanned > 500) {
        els = Array.from(root.querySelectorAll<HTMLElement>("[data-lit]"));
        stages = new Map(els.map((el) => [el, el.closest<HTMLElement>("[data-lamp]")]));
        scanned = now;
      }
      const idle = now - last > 2600;
      if (idle) {
        // Unhurried drift across the upper part of the view, so the page is lit even when still.
        const t = now / 1000;
        target.x = reduce ? innerWidth * 0.78 : innerWidth * (0.58 + 0.28 * Math.sin(t * 0.31));
        target.y = reduce ? innerHeight * 0.12 : innerHeight * (0.26 + 0.2 * Math.sin(t * 0.47 + 1.1));
      }
      const k = reduce ? 1 : idle ? 0.025 : 0.12;
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      root.style.setProperty("--lamp-x", `${cur.x.toFixed(1)}px`);
      root.style.setProperty("--lamp-y", `${cur.y.toFixed(1)}px`);

      // Read every box first, then write, so the page lays out once per frame.
      const vh = innerHeight;
      const reads: (null | [HTMLElement, string])[] = [];
      const stageBox = new Map<HTMLElement, Pt>();
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200 || r.width === 0) continue;
        const st = stages.get(el);
        let L: Pt = cur;
        if (st) {
          let p = stageBox.get(st);
          if (!p) {
            const sr = st.getBoundingClientRect();
            p = { x: sr.left + sr.width * Number(st.dataset.lx ?? 0.8), y: sr.top + sr.height * Number(st.dataset.ly ?? 0.15) };
            stageBox.set(st, p);
          }
          L = p;
        }
        const s = r.width / (el.offsetWidth || r.width) || 1;
        const dx = L.x - (r.left + r.width / 2);
        const dy = L.y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const dl = d / s;
        const reach = Math.min(Math.max(dl * 0.035, 2), 22);
        const v = [
          ((L.x - r.left) / s).toFixed(0),
          ((L.y - r.top) / s).toFixed(0),
          (dx / d).toFixed(3),
          (dy / d).toFixed(3),
          dl.toFixed(0),
          ((-dx / d) * reach).toFixed(1),
          ((-dy / d) * reach).toFixed(1),
        ].join(",");
        if (prev.get(el) !== v) reads.push([el, v]);
      }
      for (const item of reads) {
        if (!item) continue;
        const [el, v] = item;
        prev.set(el, v);
        const [gx, gy, ux, uy, gd, sx, sy] = v.split(",");
        const st = el.style;
        st.setProperty("--gx", `${gx}px`);
        st.setProperty("--gy", `${gy}px`);
        st.setProperty("--ux", ux);
        st.setProperty("--uy", uy);
        st.setProperty("--gd", gd);
        st.setProperty("--sx", `${sx}px`);
        st.setProperty("--sy", `${sy}px`);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [rootRef]);
}
