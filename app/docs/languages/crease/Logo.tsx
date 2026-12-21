"use client";

// The logo. Every letter is a strip of the same width, cut and folded at 45°. Where a strip folds
// over, its corner becomes the fold edge (the chamfer) and its reverse side shows: that is the
// one Fold-coloured plane in the h. Units: stroke 1, x-height 5, ascender 7.
import { useId, useLayoutEffect, useRef, useState } from "react";

type P = [number, number][];
const pts = (p: P, ox = 0) => p.map(([x, y]) => `${x + ox},${y}`).join(" ");

// h: stem cut at 45° on top, a shoulder that is the leg folded over, then the leg.
export const H_STEM: P = [[0, 0], [1, 1], [1, 7], [0, 7]];
export const H_LEG: P = [[2.6, 3], [3.6, 3], [3.6, 7], [2.6, 7]];
export const H_FOLD: P = [[1, 2], [2.6, 2], [3.6, 3], [1, 3]];
/** The shoulder before it is folded: the leg simply carries on upward. */
export const H_FLAT: P = [[2.6, 0.4], [3.6, 0.4], [3.6, 3], [2.6, 2]];

const E: P[] = [
  [[0, 3], [1, 2], [2.6, 2], [3.6, 3]],
  [[0, 3], [1, 3], [1, 6], [3.6, 6], [3.6, 7], [1, 7], [0, 6]],
  [[2.6, 3], [3.6, 3], [3.6, 4], [2.6, 5], [1, 5], [1, 4], [2.6, 4]],
];
const N: P[] = [
  [[0, 3], [1, 3], [1, 7], [0, 7]],
  [[0, 3], [1, 2], [2.6, 2], [3.6, 3]],
  [[2.6, 3], [3.6, 3], [3.6, 7], [2.6, 7]],
];
const I_STEM: P = [[0, 2], [1, 2], [1, 7], [0, 7]];
/** The tittle is the triangle cut off the top of every stem. */
const I_DOT: P = [[0, 0], [1, 0], [1, 1]];
const L: P = [[0, 0], [1, 1], [1, 7], [0, 7]];

const X = { h: 0, e: 4.4, n: 8.8, i: 13.2, l: 15 };
export const WM_W = 16;
export const WM_H = 7;

export type Tone = "ink" | "paper" | "onfold" | "auto";
const TONES: Record<Tone, { ink: string; fold: string; lit: string; shade: string }> = {
  ink: { ink: "#191816", fold: "#00a67c", lit: "#4fcda6", shade: "#008a68" },
  paper: { ink: "#f3f0e9", fold: "#19b98b", lit: "#8de0c4", shade: "#00a67c" },
  onfold: { ink: "#111110", fold: "#f3f0e9", lit: "#ffffff", shade: "#d6d0c3" },
  auto: { ink: "var(--text)", fold: "var(--fold)", lit: "var(--fold-lit)", shade: "var(--fold-shade)" },
};

function FoldFill({ id, t }: { id: string; t: (typeof TONES)[Tone] }) {
  // The shoulder is one flat plane under a light from the upper left: lighter where it leaves the
  // stem, deeper as it turns over the crease.
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={t.lit} />
      <stop offset="0.45" stopColor={t.fold} />
      <stop offset="1" stopColor={t.shade} />
    </linearGradient>
  );
}

export function Wordmark({ size = 56, tone = "auto", className, foldN = false }: { size?: number; tone?: Tone; className?: string; foldN?: boolean }) {
  const id = useId();
  const t = TONES[tone];
  return (
    <svg className={`cr-wm ${className ?? ""}`} viewBox={`-0.02 -0.02 ${WM_W + 0.04} ${WM_H + 0.04}`} height={size} width={(size * WM_W) / WM_H} role="img" aria-label="henil">
      <defs>
        <FoldFill id={id} t={t} />
      </defs>
      <g fill={t.ink}>
        <polygon points={pts(H_STEM, X.h)} />
        <polygon points={pts(H_LEG, X.h)} />
        {E.map((p, i) => (
          <polygon key={i} points={pts(p, X.e)} />
        ))}
        <polygon points={pts(N[0], X.n)} />
        <polygon points={pts(N[2], X.n)} />
        {!foldN && <polygon points={pts(N[1], X.n)} />}
        <polygon points={pts(I_STEM, X.i)} />
        <polygon points={pts(L, X.l)} />
      </g>
      <polygon points={pts(H_FOLD, X.h)} fill={`url(#${id})`} />
      {foldN && <polygon points={pts(N[1], X.n)} fill={`url(#${id})`} />}
      <polygon points={pts(I_DOT, X.i)} fill={t.fold} />
    </svg>
  );
}

/** The symbol: the h alone. */
export function Mark({ size = 64, tone = "auto", className }: { size?: number; tone?: Tone; className?: string }) {
  const id = useId();
  const t = TONES[tone];
  return (
    <svg className={`cr-mark ${className ?? ""}`} viewBox="-0.02 -0.02 3.64 7.04" height={size} width={(size * 3.6) / 7} role="img" aria-label="henil">
      <defs>
        <FoldFill id={id} t={t} />
      </defs>
      <polygon points={pts(H_STEM)} fill={t.ink} />
      <polygon points={pts(H_LEG)} fill={t.ink} />
      <polygon points={pts(H_FOLD)} fill={`url(#${id})`} />
    </svg>
  );
}

const clip = (p: P, box: [number, number, number, number]) => {
  const [x0, y0, w, h] = box;
  return `polygon(${p.map(([x, y]) => `${(((x - x0) / w) * 100).toFixed(3)}% ${(((y - y0) / h) * 100).toFixed(3)}%`).join(", ")})`;
};

/**
 * The mark, folded live. The shoulder starts as the leg carrying straight up, then turns over its
 * 45° crease in 3D and lands showing its Fold-coloured back. Change `run` to play it again.
 */
export function FoldMark({ size = 280, tone = "ink", run = 0, hold = false }: { size?: number; tone?: Tone; run?: number; hold?: boolean }) {
  const t = TONES[tone];
  const u = size / 7;
  // The flap's box is the unfolded strip's bounding box; its origin sits on the crease at (2.6, 2).
  const box: [number, number, number, number] = [2.6, 0.4, 1, 2.6];
  return (
    <div className={`cr-foldmark ${hold ? "is-hold" : ""}`} style={{ width: 3.6 * u, height: 7 * u, ["--u" as string]: `${u}px` }} aria-label="henil" role="img">
      <i className="fm-piece" style={{ left: 0, top: 0, width: u, height: 7 * u, background: t.ink, clipPath: clip(H_STEM, [0, 0, 1, 7]) }} />
      <i className="fm-piece" style={{ left: 2.6 * u, top: 3 * u, width: u, height: 4 * u, background: t.ink }} />
      <i
        key={run}
        className="fm-flap"
        style={{
          left: box[0] * u,
          top: box[1] * u,
          width: box[2] * u,
          height: box[3] * u,
          transformOrigin: `0px ${(2 - box[1]) * u}px`,
          clipPath: clip(H_FLAT, box),
          ["--fm-ink" as string]: t.ink,
          ["--fm-fold" as string]: t.fold,
          ["--fm-lit" as string]: t.lit,
        }}
      />
    </div>
  );
}

export function AppIcon({ size = 96, bg = "ink" }: { size?: number; bg?: "ink" | "fold" | "paper" }) {
  const tone: Tone = bg === "ink" ? "paper" : bg === "fold" ? "onfold" : "ink";
  return (
    <span className={`cr-appicon cr-appicon-${bg}`} style={{ width: size, height: size, ["--c" as string]: `${Math.max(2, size * 0.16)}px` }}>
      <Mark size={size * 0.56} tone={tone} />
    </span>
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
    <div ref={ref} className={`cr-scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later. */
export function Photo({ label = "photo", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`cr-photo ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
