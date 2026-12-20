"use client";

// Signal: traces drawn from real numbers, and the step response every number settles with.
import { useEffect, useRef, useState } from "react";
import type { Trace } from "./data";
import { TracePath } from "./Logo";

/** True once the element has been on screen. Drives draw-on and settle. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/** Second-order step response: rises, overshoots a little, settles. z = damping. */
export function stepResponse(t: number, z = 0.55) {
  const wd = Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * t) * (Math.cos(wd * t) + (z / wd) * Math.sin(wd * t));
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Path for a trace in a w × h box. Levels are drawn against zero, so the picture stays honest. */
export function tracePath(t: Trace, w: number, h: number, pad = 3) {
  const top = pad;
  const bot = h - pad;
  if (t.kind === "step") {
    const max = Math.max(t.from, t.to);
    const y = (v: number) => bot - (v / max) * (bot - top) * 0.82;
    const x0 = w * 0.34;
    const pts = [`M0 ${f(y(t.from))}`, `H${f(x0)}`];
    const span = w - x0;
    for (let i = 1; i <= 48; i++) {
      const k = i / 48;
      pts.push(`L${f(x0 + k * span)} ${f(y(t.from + (t.to - t.from) * stepResponse(k * 14)))}`);
    }
    return pts.join("");
  }
  if (t.kind === "pulses") {
    const lead = w * 0.06;
    const cell = (w - lead * 2) / t.of;
    let d = `M0 ${bot}H${f(lead)}`;
    for (let i = 0; i < t.of; i++) {
      const x = lead + i * cell + cell * 0.25;
      const hi = i < t.n ? top + 1 : bot;
      d += `H${f(x)}V${hi}H${f(x + cell * 0.5)}V${bot}`;
    }
    return d + `H${w}`;
  }
  const end = t.open ? w * 0.8 : w;
  const cell = end / t.n;
  let d = `M0 ${bot}`;
  for (let i = 0; i < t.n; i++) {
    const x = i * cell;
    d += `H${f(x + cell * 0.12)}V${top + 1}H${f(x + cell * 0.62)}V${bot}`;
  }
  return d + `H${f(end)}`;
}

/** A small trace that draws in left to right when it comes into view. Drawn at its real pixel width. */
export function Spark({ trace, w: w0 = 160, h = 36, tone = "muted", className }: { trace: Trace; w?: number; h?: number; tone?: "accent" | "muted" | "ch2" | "ch3"; className?: string }) {
  const [ref, seen] = useSeen<SVGSVGElement>();
  const [w, setW] = useState(w0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.clientWidth && setW(Math.round(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const open = trace.kind === "clock" && trace.open;
  return (
    <svg ref={ref} className={`spark t-${tone} ${seen ? "draw" : "wait"} ${className ?? ""}`} viewBox={`0 0 ${w} ${h}`} width="100%" height={h} aria-hidden>
      <line className="spark-zero" x1="0" x2={w} y1={h - 3} y2={h - 3} />
      <TracePath d={tracePath(trace, w, h)} sw={1.6} draw={seen} />
      {open && <path className="spark-open" d={`M${w * 0.8 + 4} ${h - 3}H${w}`} strokeWidth={1.6} />}
    </svg>
  );
}

/** A number that arrives like a step response: a small overshoot, then it settles. */
export function Settle({ to, dec = 0, ms = 1100 }: { to: number; dec?: number; ms?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const [v, setV] = useState<number | null>(null);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setV(to));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(k >= 1 ? to : to * stepResponse(k * 9, 0.62));
      if (k < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, ms]);
  return (
    <span ref={ref} className="settle">
      {(v ?? (seen ? 0 : to)).toFixed(dec)}
    </span>
  );
}
