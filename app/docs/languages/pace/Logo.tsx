"use client";

// The logo. "henil" in Anybody Black Italic at width 66, cut once through the x-height with the
// lower half a step ahead: the Split. A Surge pace line runs in from the left and into the cut.
// The symbol is a drawn h with the same cut, built to hold at 16px.
import { useId, useLayoutEffect, useRef, useState } from "react";

export function Wordmark({ size = 64, line = true, live = false, text = "henil", className }: { size?: number; line?: boolean; live?: boolean; text?: string; className?: string }) {
  return (
    <span className={`pc-wm ${live ? "pc-live" : ""} ${className ?? ""}`} style={{ fontSize: size }} role="img" aria-label={text}>
      <span className="pc-wm-a" aria-hidden>
        {text}
      </span>
      <span className="pc-wm-b" aria-hidden>
        {text}
      </span>
      {line && <span className="pc-wm-line" aria-hidden />}
    </span>
  );
}

// The h, drawn upright on a 100 grid, then leaned 12 degrees. Stem 18 wide, shoulder squared off.
const H = "M24 10 H42 V37 C45 33.5 49.5 31.5 55 31.5 H59 C70 31.5 77 38.5 77 49.5 V90 H59 V54 C59 51 57.5 49.5 54.5 49.5 H50.5 C45.5 49.5 42 52.5 42 57.5 V90 H24 Z";

/** The symbol. Under 28px the cut widens and the pace line drops, so it still reads as a cut. */
export function Symbol({ size = 96, fg = "currentColor", line = "var(--accent)", showLine = true }: { size?: number; fg?: string; line?: string; showLine?: boolean }) {
  const id = useId().replace(/:/g, "");
  const small = size < 28;
  const cut = 58.5;
  const gap = small ? 8 : 5;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="pc-sym" aria-hidden>
      <defs>
        <clipPath id={`${id}u`}>
          <rect x="-20" y="-10" width="140" height={cut + 10} />
        </clipPath>
        <clipPath id={`${id}l`}>
          <rect x="-20" y={cut + gap} width="140" height="60" />
        </clipPath>
      </defs>
      <g transform="translate(9 0)">
        <g clipPath={`url(#${id}u)`}>
          <path d={H} transform="skewX(-12)" fill={fg} />
        </g>
        <g clipPath={`url(#${id}l)`}>
          <path d={H} transform="translate(5 0) skewX(-12)" fill={fg} />
        </g>
      </g>
      {showLine && !small && <rect x="0" y={cut} width="21" height={gap} fill={line} />}
    </svg>
  );
}

export type IconBg = "carbon" | "surge" | "bone";
const ICON: Record<IconBg, { bg: string; fg: string; line: string }> = {
  carbon: { bg: "#0a0a0b", fg: "#eeebe4", line: "#ff2d6b" },
  surge: { bg: "#ff2d6b", fg: "#0a0a0b", line: "#0a0a0b" },
  bone: { bg: "#eeebe4", fg: "#0a0a0b", line: "#ff2d6b" },
};

export function AppIcon({ size = 96, bg = "carbon" }: { size?: number; bg?: IconBg }) {
  const c = ICON[bg];
  return (
    <span className={`pc-icon pc-icon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.225, background: c.bg }}>
      <Symbol size={size * 0.86} fg={c.fg} line={c.line} />
    </span>
  );
}

export function Lockup({ stacked, size = 1 }: { stacked?: boolean; size?: number }) {
  return (
    <span className={`pc-lockup ${stacked ? "pc-lockup-stack" : ""}`} style={{ fontSize: 16 * size }}>
      <Symbol size={stacked ? 72 * size : 52 * size} />
      {!stacked && <i className="pc-lockup-rule" />}
      <span className="pc-lockup-text">
        <b>Henil Gajjar</b>
        <span>AI/ML Software Engineer</span>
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
    <div ref={ref} className={`pc-scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later. Hatched, never a face. */
export function Photo({ label = "image", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`pc-photo ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
