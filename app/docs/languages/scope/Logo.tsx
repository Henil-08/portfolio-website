"use client";

// The logo: a lowercase "h" drawn as one continuous signal trace. Lead in on the baseline, rise up
// the stem, drop back to x-height, run across the shoulder, fall down the leg, lead out. It reads
// as a letter and as a pulse on a scope. The wordmark sets it in front of "enil" in Host Grotesk.
import { useLayoutEffect, useRef, useState } from "react";

type HGeo = { a: number; x: number; sw: number; lin: number; w: number; lout: number; r: number };

/** Geometry in units of 1/100 em, baseline at y = 0, stroke sitting on it. */
export const WM: HGeo = { a: 73, x: 52.5, sw: 11, lin: 13, w: 42, lout: 10, r: 9 };

export function hPath(g: HGeo, ox = 0, base = 0) {
  const h = g.sw / 2;
  const b = base - h;
  const sx = ox + g.lin;
  const lx = sx + g.w;
  const sy = base - g.x + h;
  return `M${ox} ${b}H${sx}V${base - g.a}V${sy}H${lx - g.r}Q${lx} ${sy} ${lx} ${sy + g.r}V${b}H${lx + g.lout}`;
}

/** The trace itself: a path plus, when drawing, a bright beam head that runs ahead and fades. */
export function TracePath({ d, draw, sw, delay = 0 }: { d: string; draw?: boolean; sw: number; delay?: number }) {
  return (
    <>
      <path className="tr" d={d} pathLength={1} strokeWidth={sw} style={draw ? { animationDelay: `${delay}ms` } : undefined} />
      {draw && <path className="hd" d={d} pathLength={1} strokeWidth={sw} style={{ animationDelay: `${delay}ms, ${delay + 820}ms` }} />}
    </>
  );
}

/** Standalone mark: the trace-h alone. The small brand sign wherever the system needs one. */
export function Mark({ size = 24, draw = false, tone = "accent", weight, className }: { size?: number; draw?: boolean; tone?: "accent" | "mono"; weight?: number; className?: string }) {
  const g = { ...WM, sw: weight ?? (size < 20 ? 14 : WM.sw) };
  const W = g.lin + g.w + g.lout;
  return (
    <svg className={`mark t-${tone} ${draw ? "draw" : ""} ${className ?? ""}`} viewBox={`0 ${-g.a} ${W} ${g.a}`} height={size} width={(size * W) / g.a} aria-hidden>
      <TracePath d={hPath(g)} sw={g.sw} draw={draw} />
    </svg>
  );
}

/** Wordmark. tone accent: amber trace, ink or paper letters. mono: one colour, for small sizes and print. */
export function Wordmark({ size = 64, tone = "accent", draw = false, className }: { size?: number; tone?: "accent" | "mono"; draw?: boolean; className?: string }) {
  const W = WM.lin + WM.w + WM.lout;
  return (
    <span className={`wm t-${tone} ${className ?? ""}`} style={{ fontSize: size }} aria-label="henil" role="img">
      <svg className={`wm-h ${draw ? "draw" : ""}`} viewBox={`0 ${-WM.a} ${W} ${WM.a}`} style={{ height: `${WM.a / 100}em`, width: `${W / 100}em` }} aria-hidden>
        <TracePath d={hPath(WM)} sw={WM.sw} draw={draw} />
      </svg>
      <span className="wm-t" aria-hidden>
        enil
      </span>
    </span>
  );
}

/** App icon: the trace runs edge to edge across a dark screen, so the h is a signal passing through. */
export function AppIcon({ size = 96, bg = "dark", draw = false }: { size?: number; bg?: "dark" | "amber" | "light"; draw?: boolean }) {
  const tiny = size <= 20;
  const small = size <= 36;
  const g: HGeo = tiny ? { a: 62, x: 40, sw: 15, lin: 32, w: 36, lout: 32, r: 8 } : { a: 58, x: 34, sw: small ? 10.5 : 8, lin: 37, w: 30, lout: 37, r: 7 };
  return (
    <span className={`appicon appicon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.22 }}>
      {size >= 64 && <span className="appicon-grat" />}
      <svg viewBox="0 0 104 104" width={size} height={size} className={`t-${bg === "dark" ? "accent" : "mono"} ${draw ? "draw" : ""}`} aria-hidden>
        <TracePath d={hPath(g, tiny ? 2 : 0, tiny ? 83 : 81)} sw={g.sw} draw={draw} />
      </svg>
    </span>
  );
}

/** The scope graticule: 10 × 8 divisions with ticked centre axes. Background device, used sparingly. */
export function Grat({ className, children, axes = true, style }: { className?: string; children?: React.ReactNode; axes?: boolean; style?: React.CSSProperties }) {
  return (
    <div className={`grat ${axes ? "grat-axes" : ""} ${className ?? ""}`} style={style}>
      {children}
    </div>
  );
}

export function Scaled({ w, h, children, className }: { w: number; h: number; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(el.clientWidth / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={`scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later. */
export function Photo({ label = "photo", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`photo ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
