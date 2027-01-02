"use client";

// Loose letters that swell under the pointer, like the apps in the dock, and go back to their own shape behind it.
// Nothing is random while you slide, so the line moves as one wave.
import { useEffect, useRef } from "react";
import Loose from "@/components/site/Loose";
import { mix } from "@/lib/math";

const BIG = [125, 900];

export default function Wave({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current!.parentElement!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = [...root.querySelectorAll<HTMLElement>(".v span")].map((el) => {
      const [width, weight] = el.style.fontVariationSettings.match(/[\d.]+/g)!.map(Number);
      return { el, width, weight, x: 0, y: 0, s: 0, v: 0 };
    });
    let em = 1;
    let at: [number, number] | null = null;
    let raf = 0;
    let last = 0;
    // where they stand when nothing is pressed on them
    const measure = () => {
      em = parseFloat(getComputedStyle(root).fontSize);
      for (const l of all) {
        const r = l.el.getBoundingClientRect();
        Object.assign(l, { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY });
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.02, (now - last) / 1000);
      last = now;
      let busy = !!at;
      for (const l of all) {
        const want = at ? Math.exp(-(((at[0] - l.x) / (em * 0.62)) ** 2) - ((at[1] - l.y) / (em * 0.7)) ** 2) : 0;
        l.v += ((want - l.s) * 130 - l.v * 20) * dt;
        l.s += l.v * dt;
        if (Math.abs(l.s) + Math.abs(l.v) > 0.002) busy = true;
        l.el.style.fontVariationSettings = `"wdth" ${mix(l.width, BIG[0], l.s).toFixed(1)},"wght" ${mix(l.weight, BIG[1], l.s).toFixed(0)}`;
      }
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (!raf) {
        measure();
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      at = [e.pageX, e.pageY];
    };
    const leave = () => (at = null);
    // Loose picks a new setting when a letter is crossed; not here
    const quiet = (e: Event) => e.stopPropagation();
    for (const e of ["pointerover", "pointerout"]) root.addEventListener(e, quiet, true);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      for (const e of ["pointerover", "pointerout"]) root.removeEventListener(e, quiet, true);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <span className="lt-wave" ref={ref}>
      <Loose text={text} />
    </span>
  );
}
