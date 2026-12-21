"use client";

// The bench: tape, brass pins, rubber stamps, label tape, torn edges, and a press that prints
// every headline twice, a hair out of register.

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { paperPath, rng, tilt, tornClip } from "./craft";

/** Filters every section shares. Rendered once at the root. */
export function PaperDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {/* Rubber stamp ink: drops out where the rubber didn't quite meet the paper. */}
        <filter id="tp-wear" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 3.1" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="w" />
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="6" result="d" />
          <feDisplacementMap in="w" in2="d" scale="2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Scissor edges: never quite straight. */}
        <filter id="tp-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="d" />
          <feDisplacementMap in="SourceGraphic" in2="d" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* For the don'ts only: what the mark must never become. */}
        <linearGradient id="tp-dont-grad" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset="1" stopColor="#0b2271" />
        </linearGradient>
        {/* Paper lifted off paper. */}
        <filter id="tp-lift" x="-10%" y="-10%" width="125%" height="130%">
          <feDropShadow dx="1.2" dy="2.4" stdDeviation="1.6" floodColor="#16122a" floodOpacity="0.34" />
        </filter>
      </defs>
    </svg>
  );
}

/** Two-ink headline: Carbon, with Gum printed again a hair out of register. */
export function Mis({ children, as: Tag = "span", className = "", style, ledge, spawn }: { children: string; as?: "span" | "h1" | "h2" | "h3" | "p"; className?: string; style?: CSSProperties; ledge?: string; spawn?: boolean }) {
  return (
    <Tag className={`tp-mis ${className}`} data-t={children} style={style} data-ledge={ledge} data-spawn={spawn ? "" : undefined}>
      {children}
    </Tag>
  );
}

const TAPE_CLIP = (() => {
  const r = rng(909);
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= 7; i++) {
    const y = (i / 7) * 100;
    left.push(`${(r() * 5).toFixed(1)}% ${y.toFixed(1)}%`);
    right.push(`${(100 - r() * 5).toFixed(1)}% ${(100 - y).toFixed(1)}%`);
  }
  return `polygon(${left.join(",")},${right.join(",")})`;
})();

/** A strip of matte tape. Position it with style. */
export function Tape({ style, className = "" }: { style?: CSSProperties; className?: string }) {
  return <span className={`tp-tape ${className}`} style={{ clipPath: TAPE_CLIP, ...style }} aria-hidden />;
}

/** A brass split pin, seen from above. */
export function Pin({ style, className = "", size = 14 }: { style?: CSSProperties; className?: string; size?: number }) {
  return (
    <svg className={`tp-pin ${className}`} viewBox="-10 -10 20 20" width={size} height={size} style={style} aria-hidden>
      <circle r="8.4" fill="rgba(22,18,40,.28)" cx="1.2" cy="1.8" />
      <circle r="8" fill="#c49a3e" />
      <circle r="8" fill="none" stroke="#8d6a22" strokeWidth="1.2" />
      <circle r="5.2" fill="none" stroke="#e2c27a" strokeWidth="1" opacity=".7" />
      <path d="M-4.6,1.4 L4.6,-1.4" stroke="#5b4314" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="-3" cy="-3.4" r="1.6" fill="#fff3d0" opacity=".85" />
    </svg>
  );
}

/** A torn or cut piece of paper with its own shadow. */
export function Scrap({
  seed,
  edges = [true, false, true, false],
  amp = 1.2,
  rot,
  className = "",
  style,
  children,
  as: Tag = "div",
  ledge,
}: {
  seed: number;
  edges?: [boolean, boolean, boolean, boolean];
  amp?: number;
  rot?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  as?: "div" | "figure" | "li" | "article" | "section";
  ledge?: string;
}) {
  return (
    <Tag className={`tp-scrap ${className}`} style={{ rotate: `${rot ?? tilt(seed, 1.2)}deg`, ...style }} data-ledge={ledge}>
      <div className="tp-scrap-in" style={{ clipPath: tornClip(seed, edges, amp) }}>
        {children}
      </div>
    </Tag>
  );
}

/**
 * The top edge of a band: one long tear across the page, with the white core of the paper
 * showing along it. Drawn in a 1000-unit-wide box and stretched; the fibres survive it.
 */
export function Tear({ seed, fill, className = "" }: { seed: number; fill: string; className?: string }) {
  const pts: [number, number][] = [
    [0, 14],
    [1000, 14],
    [1000, 90],
    [0, 90],
  ];
  const body = paperPath(pts, [true, false, false, false], seed, 5, 7);
  const core = paperPath(
    pts.map(([x, y]) => [x, y - 2.2] as [number, number]),
    [true, false, false, false],
    seed,
    5,
    7,
  );
  return (
    <svg className={`tp-tear ${className}`} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
      <path d={core} transform="translate(0 4)" fill="rgba(22,18,40,.16)" />
      <path d={core} fill="#fbf8f1" />
      <path d={body} fill={fill} />
    </svg>
  );
}

/** Label-maker tape: letters pressed up out of plastic. Tuck talks in it. */
export function Label({ children, tone = "carbon", className = "", style }: { children: ReactNode; tone?: "carbon" | "baltic" | "gum"; className?: string; style?: CSSProperties }) {
  return (
    <span className={`tp-label tp-label-${tone} ${className}`} style={style}>
      {children}
    </span>
  );
}

export type StampKind = "ok" | "cut" | "boston" | "proof" | "tuck";

/** Rubber stamp impressions. Drawn in SVG, eroded by tp-wear. */
export function Stamp({ kind, ink = "gum", size = 110, rot = 0, style, className = "" }: { kind: StampKind; ink?: "gum" | "baltic" | "carbon"; size?: number; rot?: number; style?: CSSProperties; className?: string }) {
  const c = ink === "gum" ? "var(--tp-gum)" : ink === "baltic" ? "var(--tp-baltic)" : "var(--tp-carbon)";
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={`tp-stamp ${className}`} style={{ rotate: `${rot}deg`, ...style }} aria-hidden>
      <g filter="url(#tp-wear)" fill={c} stroke={c}>
        {kind === "ok" ? (
          <>
            <rect x="-42" y="-22" width="84" height="44" rx="4" fill="none" strokeWidth="3.6" />
            <text y="12" textAnchor="middle" className="tp-stamp-big" stroke="none">
              PASSED
            </text>
          </>
        ) : null}
        {kind === "proof" ? (
          <>
            <circle r="44" fill="none" strokeWidth="3.4" />
            <circle r="36" fill="none" strokeWidth="1.2" />
            <text y="-8" textAnchor="middle" className="tp-stamp-mid" stroke="none">
              PROOF
            </text>
            <text y="14" textAnchor="middle" className="tp-stamp-mid" stroke="none">
              2 INKS
            </text>
          </>
        ) : null}
        {kind === "boston" ? (
          <>
            <rect x="-46" y="-18" width="92" height="36" fill="none" strokeWidth="2.2" />
            <text y="-2" textAnchor="middle" className="tp-stamp-small" stroke="none">
              PRINTED IN
            </text>
            <text y="13" textAnchor="middle" className="tp-stamp-mid" stroke="none">
              BOSTON MA
            </text>
          </>
        ) : null}
        {kind === "cut" ? (
          <>
            <path d="M-46,10 L46,10" fill="none" strokeWidth="2.4" strokeDasharray="6 4" />
            <circle cx="-34" cy="-6" r="5" fill="none" strokeWidth="2.4" />
            <circle cx="-34" cy="-20" r="5" fill="none" strokeWidth="2.4" />
            <path d="M-30,-9 L-12,2 M-30,-17 L-12,-6" fill="none" strokeWidth="2.6" />
            <text x="-4" y="-4" className="tp-stamp-mid" stroke="none">
              CUT
            </text>
          </>
        ) : null}
        {kind === "tuck" ? (
          <>
            <circle r="44" fill="none" strokeWidth="3" />
            <path d="M-20,22 C-24,10 -24,-6 -14,-16 C-7,-22 2,-24 8,-24 C20,-24 28,-14 28,0 C28,10 26,18 24,22 Z" stroke="none" />
            <path d="M-12,-17 C-14,-26 -22,-30 -28,-26 C-32,-22 -30,-16 -25,-16" fill="none" strokeWidth="5" strokeLinecap="round" />
            <rect x="-1" y="-12" width="22" height="22" rx="8" fill="#f2ede3" stroke="none" />
            <rect x="4" y="-6" width="3.4" height="8" rx="1.7" stroke="none" />
            <rect x="12" y="-6" width="3.4" height="8" rx="1.7" stroke="none" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

/** A template at its true pixel size, scaled to fit the column it sits in. */
export function Fit({ w, h, children, className = "", label }: { w: number; h: number; children: ReactNode; className?: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => el.style.setProperty("--s", String(el.clientWidth / w));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={`tp-fit ${className}`} style={{ aspectRatio: `${w} / ${h}` }} role="img" aria-label={label}>
      <div className="tp-fit-in" style={{ width: w, height: h }}>
        {children}
      </div>
    </div>
  );
}
