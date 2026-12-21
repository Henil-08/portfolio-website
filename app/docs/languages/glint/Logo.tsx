"use client";

// The marks. The rule behind all of them: light catches the highest edge first. In the wordmark
// that is the top of the final l; in the symbol it is a cut facet on the top of the h's stem.
// The glint (a catchlight with a long horizontal arm, like a star filter on a lens) sits there.
import { useId, useLayoutEffect, useRef, useState } from "react";

const clean = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "");

/** The catchlight. Arms thicken as it gets smaller, so it survives at 12px. */
export function Flare({ size = 40, className, style, lit }: { size?: number; className?: string; style?: React.CSSProperties; lit?: boolean }) {
  const id = clean(useId());
  const t = Math.min(7.5, Math.max(1.6, (1.6 * 72) / size));
  return (
    <svg className={`gl-flare ${className ?? ""}`} viewBox="-50 -50 100 100" width={size} height={size} aria-hidden data-lit={lit ? "" : undefined} style={style}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0" style={{ stopColor: "var(--flare-glow)", stopOpacity: 0.6 }} />
          <stop offset="0.45" style={{ stopColor: "var(--flare-glow)", stopOpacity: 0.12 }} />
          <stop offset="1" style={{ stopColor: "var(--flare-glow)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle r="30" fill={`url(#${id}g)`} className="gl-flare-glow" />
      <path d={`M-50 0Q0 ${-2 * t} 50 0Q0 ${2 * t} -50 0Z`} className="gl-flare-arm" />
      <path d={`M0 -27Q${-1.7 * t} 0 0 27Q${1.7 * t} 0 0 -27Z`} className="gl-flare-arm" />
      <circle r={Math.max(3.4, t * 1.35)} className="gl-flare-core" />
    </svg>
  );
}

/** The h, drawn on a 100 grid. Stem 18, shoulder 16, the stem's top-right corner cut at 45°. */
export const H_PATH = "M18 10H27L36 19V44C40.5 38.6 47.4 35 56 35C72 35 82 45 82 60V90H64V62C64 55 60 51 53 51C45 51 39 56 36 63V90H18Z";

export function Mark({ size = 96, lit, tone = "auto", flare = true }: { size?: number; lit?: boolean; tone?: "auto" | "ink" | "porcelain"; flare?: boolean }) {
  const id = clean(useId());
  return (
    <span className={`gl-sym gl-sym-${tone} ${lit ? "gl-sym-lit" : ""}`} style={{ width: size, height: size }} data-lit={lit ? "" : undefined} role="img" aria-label="Henil Gajjar symbol">
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--sym-top)" }} />
            <stop offset="1" style={{ stopColor: "var(--sym-bot)" }} />
          </linearGradient>
        </defs>
        {lit && <path d={H_PATH} className="gl-sym-rim" />}
        <path d={H_PATH} className="gl-sym-face" fill={lit ? `url(#${id}f)` : undefined} />
        <path d="M27.7 10.7 35.3 18.3" className="gl-sym-facet" />
      </svg>
      {flare && <Flare size={size * 0.56} className="gl-sym-flare" lit={lit} />}
    </span>
  );
}

/** "henil", Mona Sans 620 at width 116, on a dotless ı with a square-cut tittle. The glint sits on the top of the l. */
export function Wordmark({ size = 64, lit = false, className, flare = true }: { size?: number; lit?: boolean; className?: string; flare?: boolean }) {
  return (
    <span className={`gl-wm ${lit ? "gl-wm-lit" : ""} ${className ?? ""}`} style={{ fontSize: size }} role="img" aria-label="henil" data-lit={lit ? "" : undefined}>
      {lit && (
        <span className="gl-wm-rim" aria-hidden>
          hen<span className="gl-wm-i">ı</span>l
        </span>
      )}
      <span className="gl-wm-face" aria-hidden>
        hen
        <span className="gl-wm-i">
          ı<i className="gl-wm-tittle" />
        </span>
        l
      </span>
      {flare && <Flare size={Math.max(12, size * 0.6)} className="gl-wm-flare" lit={lit} />}
    </span>
  );
}

export function AppIcon({ size = 96, bg = "graphite" }: { size?: number; bg?: "graphite" | "porcelain" | "lamp" }) {
  return (
    <span className={`gl-icon gl-icon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.235 }} data-lit="">
      <Mark size={size * 0.7} tone={bg === "graphite" ? "porcelain" : "ink"} flare={size >= 24} />
    </span>
  );
}

export function Lockup({ stacked, size = 1 }: { stacked?: boolean; size?: number }) {
  return stacked ? (
    <span className="gl-lock gl-lock-stack" style={{ fontSize: 16 * size }}>
      <Mark size={72 * size} />
      <b>Henil Gajjar</b>
      <em>AI/ML Software Engineer</em>
    </span>
  ) : (
    <span className="gl-lock" style={{ fontSize: 16 * size }}>
      <Mark size={52 * size} />
      <i />
      <span>
        <b>Henil Gajjar</b>
        <em>AI/ML Software Engineer</em>
      </span>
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
    <div ref={ref} className={`gl-scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later. Never a face drawn in. */
export function Hatch({ label = "image", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`gl-hatch ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
