"use client";

// The name of the section you're in, beside the Hg. It arrives as the section scrolls in, and the next
// one takes its place.
//   a Slide  comes out from behind the Hg, its letters narrow at first and then opening up
//   b Dock   slides in big from the left above the section, then shrinks into the nav as you go on
//   c Turn   the letters turn over one by one, like a departures board
import { useEffect, useRef, useState } from "react";
import { clamp, mix, smooth } from "@/components/home/math";
import { settingsFor } from "@/lib/loose";
import "./flow.css";

export type Named = { id: string; name: string };

export default function SectionTitle({ v, sections }: { v: "a" | "b" | "c"; sections: Named[] }) {
  const [at, setAt] = useState(-1);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let soon = 0;
    const see = () => {
      const H = innerHeight;
      const tops = sections.map((s) => document.getElementById(s.id)!.getBoundingClientRect().top);
      setAt(tops.findLastIndex((t) => t < H * 0.5));
      if (v !== "b") return;
      // where each name is: off to the left, big above its section, or small in the nav
      const nav = document.querySelector(".mark")!.getBoundingClientRect();
      const wide = innerWidth > 820;
      const big = Math.min(innerWidth * 0.145, H * 0.3);
      [...el.current!.children].forEach((child, i) => {
        const e = child as HTMLElement;
        const gap = document.getElementById(`gap-${sections[i].id}`)!.getBoundingClientRect();
        const mid = gap.top + gap.height / 2;
        const come = still ? +(mid < H) : smooth(1.02, 0.6, mid / H);
        const dock = still ? +(mid < H * 0.2) : smooth(0.4, 0.07, mid / H);
        const next = i + 1 < sections.length ? document.getElementById(`gap-${sections[i + 1].id}`)!.getBoundingClientRect() : null;
        const leave = next ? smooth(0.85, 0.55, (next.top + next.height / 2) / H) : 0;
        const size = mix(big, wide ? 34 : 26, dock);
        e.style.fontSize = `${size}px`;
        const w = e.offsetWidth;
        // on a phone the nav is full, so it docks on a line of its own under it
        const x = mix(nav.left, wide ? nav.right + 14 : nav.left, dock) - (1 - come) * (w + nav.left) - leave * w;
        const y = mix(mid - size / 2, wide ? nav.top + nav.height / 2 - size * 0.5 : 66, dock);
        e.style.transform = `translate3d(${x}px,${y}px,0)`;
        // it goes back behind the Hg, not over it
        e.style.clipPath = `inset(-20% -5% -20% ${clamp(leave) * 100}%)`;
        e.style.visibility = come > 0 && leave < 1 ? "visible" : "hidden";
      });
    };
    const on = () => {
      cancelAnimationFrame(soon);
      soon = requestAnimationFrame(see);
    };
    see();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(soon);
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, [v, sections]);
  return (
    <div className={`at at-${v}`} ref={el} aria-hidden="true">
      {sections.map((s, i) => {
        const set = settingsFor(s.name);
        return (
          <span key={s.id} className="at-name" data-is={i === at ? "on" : i < at ? "past" : "next"}>
            {[...s.name].map((c, k) => (
              <span key={k} style={{ "--f": set[k], "--k": k } as React.CSSProperties}>
                {c}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
}
