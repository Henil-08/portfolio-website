"use client";

// The studio's tools: tape, torn scraps, rubber stamps, pencil arrows, and the press that prints
// everything twice a hair out of register.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { rng, tilt, tornClip } from "./craft";

/** Filters every page shares. Rendered once at the root. */
export function PaperDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {/* Rubber stamp ink: drops out where the rubber didn't quite meet the paper. */}
        <filter id="zn-wear" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.2 0 0 0 3.05" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="w" />
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="d" />
          <feDisplacementMap in="w" in2="d" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Scissor edges: never quite straight. */}
        <filter id="zn-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2" result="d" />
          <feDisplacementMap in="SourceGraphic" in2="d" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** Two-ink headline: Press Blue, with Flare printed again a hair out of register. */
export function Mis({ children, as: Tag = "span", className = "", style }: { children: string; as?: "span" | "h1" | "h2" | "h3" | "p"; className?: string; style?: CSSProperties }) {
  return (
    <Tag className={`zn-mis ${className}`} data-t={children} style={style}>
      {children}
    </Tag>
  );
}

const TAPE_CLIP = (() => {
  const r = rng(808);
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const y = (i / 8) * 100;
    left.push(`${(r() * 4).toFixed(1)}% ${y}%`);
    right.push(`${(100 - r() * 4).toFixed(1)}% ${100 - y}%`);
  }
  return `polygon(${left.join(",")},${right.join(",")})`;
})();

/** A strip of masking tape. Position it with style. */
export function Tape({ style, className = "" }: { style?: CSSProperties; className?: string }) {
  return <span className={`zn-tape ${className}`} style={{ clipPath: TAPE_CLIP, ...style }} aria-hidden />;
}

/** A torn or cut piece of paper with its own shadow. */
export function Scrap({
  seed,
  edges = [true, false, true, false],
  amp = 1.4,
  rot,
  className = "",
  style,
  children,
  as: Tag = "div",
}: {
  seed: number;
  edges?: [boolean, boolean, boolean, boolean];
  amp?: number;
  rot?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  as?: "div" | "figure" | "li" | "article";
}) {
  return (
    <Tag className={`zn-scrap ${className}`} style={{ rotate: `${rot ?? tilt(seed, 1.6)}deg`, ...style }}>
      <div className="zn-scrap-in" style={{ clipPath: tornClip(seed, edges, amp) }}>
        {children}
      </div>
    </Tag>
  );
}

export type StampKind = "ok" | "name" | "cut" | "hare" | "date";
export const STAMPS: StampKind[] = ["name", "ok", "hare", "date", "cut"];

/** Rubber stamp impressions. Drawn in SVG, eroded by zn-wear. */
export function StampMark({ kind, ink = "flare", size = 100, rot = 0, style, className = "" }: { kind: StampKind; ink?: "flare" | "blue"; size?: number; rot?: number; style?: CSSProperties; className?: string }) {
  const c = ink === "flare" ? "var(--zn-flare)" : "var(--zn-press)";
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={`zn-stampmark ${className}`} style={{ rotate: `${rot}deg`, ...style }} aria-hidden>
      <g filter="url(#zn-wear)" fill={c} stroke={c}>
        {kind === "name" ? (
          <>
            <circle r="44" fill="none" strokeWidth="3.4" />
            <circle r="37" fill="none" strokeWidth="1.2" />
            <path id="zn-arc" d="M-30,0 A30,30 0 1 1 30,0 A30,30 0 1 1 -30,0" fill="none" stroke="none" />
            <text className="zn-stamp-arc" stroke="none">
              <textPath href="#zn-arc" startOffset="0">HENIL GAJJAR · BOSTON MA · HENIL GAJJAR · </textPath>
            </text>
            <text y="8" textAnchor="middle" className="zn-stamp-mid" stroke="none">No. 1</text>
          </>
        ) : null}
        {kind === "ok" ? (
          <>
            <rect x="-40" y="-22" width="80" height="44" rx="3" fill="none" strokeWidth="3.4" />
            <text y="13" textAnchor="middle" className="zn-stamp-big" stroke="none">OK.</text>
          </>
        ) : null}
        {kind === "cut" ? (
          <>
            <path d="M-46,8 L46,8" fill="none" strokeWidth="2.4" strokeDasharray="6 4" />
            <circle cx="-34" cy="-6" r="5" fill="none" strokeWidth="2.4" />
            <circle cx="-34" cy="-20" r="5" fill="none" strokeWidth="2.4" />
            <path d="M-30,-9 L-12,2 M-30,-17 L-12,-6" fill="none" strokeWidth="2.6" />
            <text x="4" y="-4" className="zn-stamp-mid" stroke="none">CUT HERE</text>
          </>
        ) : null}
        {kind === "date" ? (
          <>
            <rect x="-44" y="-17" width="88" height="34" fill="none" strokeWidth="2" />
            <text y="-3" textAnchor="middle" className="zn-stamp-small" stroke="none">RECEIVED</text>
            <text y="12" textAnchor="middle" className="zn-stamp-mid" stroke="none">20 DEC 2026</text>
          </>
        ) : null}
        {kind === "hare" ? (
          <>
            <circle r="40" fill="none" strokeWidth="3" />
            <path d="M-11,-6 L-15,-36 L-6,-38 L-3,-8 Z M5,-8 L8,-38 L17,-36 L11,-6 Z" stroke="none" />
            <path d="M-17,-8 L17,-8 L19,8 L12,18 L-12,18 L-19,8Z" stroke="none" />
            <circle cx="-7" cy="2" r="3" fill="#f6edd8" stroke="none" />
            <circle cx="7" cy="2" r="3" fill="#f6edd8" stroke="none" />
            <text y="33" textAnchor="middle" className="zn-stamp-small" stroke="none">BRAD OK&apos;D</text>
          </>
        ) : null}
      </g>
    </svg>
  );
}

/** A pencil arrow, drawn not built. */
export function Arrow({ d = "M4,30 C30,6 70,4 96,18", head = "M86,8 L96,18 L83,24", w = 100, h = 36, style, className = "" }: { d?: string; head?: string; w?: number; h?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`zn-arrow ${className}`} style={style} aria-hidden>
      <path d={d} />
      <path d={head} />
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
    <div ref={ref} className={`zn-fit ${className}`} style={{ aspectRatio: `${w} / ${h}` }} role="img" aria-label={label}>
      <div className="zn-fit-in" style={{ width: w, height: h }}>
        {children}
      </div>
    </div>
  );
}

/**
 * A cut-out you can pick up. It lifts while you hold it and gets a fresh piece of tape where you
 * drop it. Positions are percentages of the parent so it survives resizes.
 */
export function Drag({ x, y, seed, children, className = "", label }: { x: number; y: number; seed: number; children: ReactNode; className?: string; label: string }) {
  const [pos, setPos] = useState({ x, y });
  const [held, setHeld] = useState(false);
  const [tape, setTape] = useState({ n: 0, r: tilt(seed, 18) });
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number; moved: boolean } | null>(null);

  const down = (e: React.PointerEvent) => {
    const el = ref.current;
    const parent = el?.offsetParent as HTMLElement | null;
    if (!el || !parent) return;
    e.stopPropagation();
    el.setPointerCapture(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y, w: parent.clientWidth, h: parent.clientHeight, moved: false };
    setHeld(true);
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = ((e.clientX - s.px) / s.w) * 100;
    const dy = ((e.clientY - s.py) / s.h) * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.4) s.moved = true;
    setPos({ x: Math.max(-6, Math.min(96, s.x + dx)), y: Math.max(-6, Math.min(96, s.y + dy)) });
  };
  const up = () => {
    const s = start.current;
    start.current = null;
    setHeld(false);
    if (s?.moved) setTape((t) => ({ n: t.n + 1, r: tilt(seed + t.n * 31 + 7, 22) }));
  };
  const key = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 1.5;
    const m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = m[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    setPos((p) => ({ x: p.x + d[0], y: p.y + d[1] }));
    setTape((t) => ({ n: t.n + 1, r: tilt(seed + t.n * 31 + 7, 22) }));
  };

  return (
    <div
      ref={ref}
      className={`zn-drag ${held ? "is-held" : ""} ${className}`}
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, rotate: `${tilt(seed, 6)}deg` }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      tabIndex={0}
      role="button"
      aria-label={`${label}. Drag it, or use the arrow keys.`}
      data-drag
    >
      {children}
      {held ? null : <Tape key={tape.n} className="zn-drag-tape" style={{ rotate: `${tape.r}deg` }} />}
    </div>
  );
}
