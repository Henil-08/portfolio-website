"use client";

// The logo system. The mark is "Hg" (H roman, g italic) circled once in red pencil: the loop you
// draw around the answer on a page of working. The wordmark is the name set in Instrument Serif.
// Plus a scaler for fixed-size artboards and the photo placeholder.
import { useLayoutEffect, useRef, useState } from "react";
import { loop } from "./Pencil";

/** The mark. Letters take currentColor, the loop takes --pencil, so it adapts to any ground. */
export function Mark({ size = 64, seed = 4, className }: { size?: number; seed?: number; className?: string }) {
  // Three cuts: full (Hg), small (Hg set larger, rounder loop) and tiny (italic g only, for 16-20px).
  const cut = size <= 20 ? "tiny" : size <= 32 ? "small" : "full";
  // Keep the pencil line between 1.3px and 4px whatever the size.
  const px = Math.min(4, Math.max(cut === "tiny" ? 1.5 : 1.3, size * 0.026));
  const sw = (px * 100) / size;
  return (
    <svg className={`mark ${className ?? ""}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Hg, the mark of Henil Gajjar">
      {cut === "tiny" ? (
        <text x="51" y="57" textAnchor="middle" className="mark-t" fontSize={80} fontStyle="italic">
          g
        </text>
      ) : (
        <text x="50" y={cut === "small" ? 70 : 67} textAnchor="middle" className="mark-t" fontSize={cut === "small" ? 66 : 56}>
          H<tspan fontStyle="italic">g</tspan>
        </text>
      )}
      <path
        className="pen mark-loop"
        pathLength={1}
        style={{ strokeWidth: sw }}
        d={cut === "full" ? loop(50, 53, 43, 34, { seed }) : loop(50, 52, 44, 41, { seed, turns: 1.08, grow: 0.06, wobble: 0.02 })}
      />
    </svg>
  );
}

export function Wordmark({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <span className={`wm ${className ?? ""}`} style={{ fontSize: size }}>
      Henil Gajjar
    </span>
  );
}

/** Mark + name. The primary logo. `sub` adds a role line under the name. */
export function Lockup({ size = 32, sub, className }: { size?: number; sub?: string; className?: string }) {
  return (
    <span className={`lockup ${className ?? ""}`} style={{ fontSize: size }}>
      <Mark size={size * 1.62} />
      <span className="lockup-t">
        <Wordmark size={size} />
        {sub && <span className="lockup-sub">{sub}</span>}
      </span>
    </span>
  );
}

export function AppIcon({ size = 96, bg = "paper" }: { size?: number; bg?: "paper" | "ink" | "red" }) {
  return (
    <span className={`appicon appicon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.225 }}>
      <Mark size={size * (size <= 32 ? 1 : 0.9)} />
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
    <div ref={ref} className={`scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later: pencil hatching and a figure label. */
export function Photo({ label = "photo", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`photo ${className ?? ""}`} style={style}>
      <span>Fig. — {label}</span>
    </div>
  );
}
