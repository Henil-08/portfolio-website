"use client";

// The red pencil: the system's signature. Every mark is drawn from a seed, so the same mark looks
// the same on every render but no two marks are identical, like real handwriting.
// Marks draw themselves when their section scrolls into view (CSS: .seen .pen).
import { useLayoutEffect, useRef, useState } from "react";

type P = [number, number];

function rand(seed: number) {
  let s = (Math.imul(seed + 1, 2654435761) >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Catmull-Rom through the points, as cubic Béziers. */
export function curve(pts: P[]): string {
  if (pts.length < 2) return "";
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

type LoopOpts = { seed?: number; start?: number; turns?: number; tilt?: number; wobble?: number; grow?: number; steps?: number };

/** The loop: one stroke, counter-clockwise from the upper right, overshooting its own start. */
export function loopPts(cx: number, cy: number, rx: number, ry: number, o: LoopOpts = {}): P[] {
  const { seed = 1, start = -0.45, turns = 1.13, tilt = -0.09, wobble = 0.035, grow = 0.08, steps = 26 } = o;
  const r = rand(seed);
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const pts: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = start - t * turns * Math.PI * 2;
    const k = 1 + grow * (t - 0.5) + (r() - 0.5) * wobble;
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}

export const loop = (cx: number, cy: number, rx: number, ry: number, o?: LoopOpts) => curve(loopPts(cx, cy, rx, ry, o));

/** A hand-drawn straight-ish stroke: a little bow, a little jitter. */
export function stroke(x1: number, y1: number, x2: number, y2: number, { seed = 1, bow = 0.02, jitter = 0.5, steps = 6 } = {}) {
  const r = rand(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sag = Math.sin(t * Math.PI) * bow * len + (i > 0 && i < steps ? (r() - 0.5) * jitter : 0);
    pts.push([x1 + dx * t + nx * sag, y1 + dy * t + ny * sag]);
  }
  return curve(pts);
}

/** Measures an element's layout box (unscaled, so it works inside the template scaler). */
function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

type MarkProps = { children: React.ReactNode; seed?: number; delay?: number; className?: string };

/** Circle the thing that matters. */
export function Circled({ children, seed = 3, delay = 0, className }: MarkProps) {
  const [ref, box] = useBox<HTMLSpanElement>();
  // Pad in proportion to the type size, with a floor, so short words still get a round loop.
  const px = box ? Math.max(9, box.h * 0.3) : 0;
  const py = box ? Math.max(4, box.h * 0.14) : 0;
  return (
    <span ref={ref} className={`mk mk-circle ${className ?? ""}`}>
      {children}
      {box && (
        <svg className="mk-svg" aria-hidden width={box.w} height={box.h} style={{ left: 0, top: 0 }}>
          <path
            className="pen"
            pathLength={1}
            style={{ "--d": `${delay}ms` } as React.CSSProperties}
            d={loop(box.w / 2, box.h / 2, box.w / 2 + px, box.h / 2 + py, { seed })}
          />
        </svg>
      )}
    </span>
  );
}

/** Underline it. `double` for the one result on the page. */
export function Under({ children, seed = 5, delay = 0, double, className }: MarkProps & { double?: boolean }) {
  const [ref, box] = useBox<HTMLSpanElement>();
  const h = box ? Math.max(8, box.h * 0.24) : 0;
  return (
    <span ref={ref} className={`mk mk-under ${className ?? ""}`}>
      {children}
      {box && (
        <svg className="mk-svg" aria-hidden width={box.w + 8} height={h} style={{ left: -4, top: box.h * 0.9 }}>
          <path className="pen" pathLength={1} style={{ "--d": `${delay}ms` } as React.CSSProperties} d={stroke(2, h * 0.55, box.w + 6, h * 0.3, { seed, bow: 0.012, jitter: 1 })} />
          {double && (
            <path
              className="pen"
              pathLength={1}
              style={{ "--d": `${delay + 380}ms` } as React.CSSProperties}
              d={stroke(box.w * 0.08, h * 0.95, box.w * 0.94, h * 0.8, { seed: seed + 9, bow: -0.01, jitter: 1 })}
            />
          )}
        </svg>
      )}
    </span>
  );
}

/** A small curved arrow with an open head, 64 × 32. Points right; rotate with `dir`. */
function arrowPath(seed: number) {
  const r = rand(seed);
  const tip: P = [58, 20 + (r() - 0.5) * 3];
  const body = curve([
    [4, 10 + r() * 3],
    [22, 4 + r() * 3],
    [42, 10 + r() * 3],
    tip,
  ]);
  const head = curve([
    [tip[0] - 11, tip[1] - 9],
    [tip[0] - 2, tip[1] - 1],
    tip,
    [tip[0] - 12, tip[1] + 3],
  ]);
  return `${body} ${head}`;
}

export function PenArrow({ dir = "right", seed = 7, delay = 0, size = 64 }: { dir?: "right" | "left" | "down" | "up" | "down-left"; seed?: number; delay?: number; size?: number }) {
  return (
    <svg className={`pen-arrow pa-${dir}`} width={size} height={size / 2} viewBox="0 0 64 32" aria-hidden>
      <path className="pen" pathLength={1} style={{ "--d": `${delay}ms` } as React.CSSProperties} d={arrowPath(seed)} />
    </svg>
  );
}

/** A margin note: red pencil, serif italic, optionally with an arrow toward what it is about. */
export function Note({ children, arrow, seed = 7, delay = 0, className, style }: { children: React.ReactNode; arrow?: "right" | "left" | "down" | "up" | "down-left"; seed?: number; delay?: number; className?: string; style?: React.CSSProperties }) {
  const before = arrow === "left" || arrow === "up";
  return (
    <span className={`note ${arrow ? `note-${arrow}` : ""} ${className ?? ""}`} style={style}>
      {arrow && before && <PenArrow dir={arrow} seed={seed} delay={delay} />}
      <span className="note-t" style={{ "--d": `${delay + 250}ms` } as React.CSSProperties}>
        {children}
      </span>
      {arrow && !before && <PenArrow dir={arrow} seed={seed} delay={delay} />}
    </span>
  );
}

/** The tick: done, checked, true. */
export function Tick({ size = 18, seed = 2, delay = 0 }: { size?: number; seed?: number; delay?: number }) {
  const r = rand(seed);
  const d = curve([
    [3, 11 + r()],
    [7, 14.5],
    [9.5, 18],
    [14, 9 + r()],
    [21, 3 + r()],
  ]);
  return (
    <svg className="tick" width={size} height={size} viewBox="0 0 24 22" aria-hidden>
      <path className="pen" pathLength={1} style={{ "--d": `${delay}ms` } as React.CSSProperties} d={d} />
    </svg>
  );
}

/** Footnote marker, linking a figure to its source. */
export function Fn({ n }: { n: number }) {
  return <sup className="fn">{n}</sup>;
}
