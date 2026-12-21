"use client";

import { useEffect, useId, useRef } from "react";
import { SIG, SIG_VIEW } from "./sig";
import { stage } from "./bus";
import { prefersReduced } from "./ticker";

type Props = {
  color?: string;
  weight?: number;
  /** written live, stroke by stroke, with Mox's arm on the pen */
  live?: boolean;
  className?: string;
  title?: string;
};

// The name, in his ink. Static everywhere except the hero, where it is written while you watch.
export default function Signature({ color = "currentColor", weight = 5.2, live = false, className, title = "Henil Gajjar" }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const fid = `oc-ink-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const svg = ref.current;
    if (!live || !svg || prefersReduced()) return;
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path[data-ink]"));
    const lens = paths.map((p) => p.getTotalLength());
    paths.forEach((p, i) => {
      p.style.strokeDasharray = `${lens[i] + 1} ${lens[i] + 1}`;
      p.style.strokeDashoffset = `${lens[i] + 1}`;
    });
    const SPEED = 520; // viewBox units per second
    const GAP = 0.16; // pen lift between strokes
    const plan: { i: number; t0: number; t1: number }[] = [];
    let t = 1.1;
    lens.forEach((l, i) => {
      plan.push({ i, t0: t, t1: t + l / SPEED });
      t += l / SPEED + GAP;
    });
    const end = t;
    let raf = 0;
    let start = 0;
    const frame = (now: number) => {
      if (!start) start = now;
      const el = (now - start) / 1000;
      let pen: SVGPathElement | null = null;
      let at = 0;
      for (const s of plan) {
        const p = paths[s.i];
        const k = Math.min(1, Math.max(0, (el - s.t0) / (s.t1 - s.t0)));
        p.style.strokeDashoffset = `${(lens[s.i] + 1) * (1 - k)}`;
        if (el >= s.t0 - GAP && el <= s.t1) {
          pen = p;
          at = k * lens[s.i];
        }
      }
      if (pen) {
        const pt = pen.getPointAtLength(at);
        const m = svg.getScreenCTM();
        if (m) {
          stage.write.on = true;
          stage.write.x = m.a * pt.x + m.c * pt.y + m.e;
          stage.write.y = m.b * pt.x + m.d * pt.y + m.f;
        }
      }
      if (el < end) raf = requestAnimationFrame(frame);
      else stage.write.on = false;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stage.write.on = false;
    };
  }, [live]);

  return (
    <svg ref={ref} viewBox={SIG_VIEW} className={className} role="img" aria-label={title} fill="none">
      <defs>
        <filter id={fid} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed="8" />
          <feDisplacementMap in="SourceGraphic" scale="1.1" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`} stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
        {SIG.map((d, i) => (
          <path key={i} d={d} data-ink="" />
        ))}
      </g>
    </svg>
  );
}
