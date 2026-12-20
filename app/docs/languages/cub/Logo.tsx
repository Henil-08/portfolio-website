"use client";

// The logo system. The mark is Gir's face (the logo cut: no mouth, no blush). The wordmark is
// "henil" in Fraunces, soft and a little wonky, with a marigold rosette for the tittle: the same
// scallop as Gir's mane. The h monogram is the small-size fallback. Plus the rosette sticker, a
// scaler for fixed-size artboards and the photo placeholder.
import { useLayoutEffect, useRef, useState } from "react";
import Gir, { GIR, scallop } from "./Gir";

const ROSETTE = scallop(50, 50, 40, 12, 11.5);

/** The rosette: Gir's mane on its own. Tittle of the wordmark, and the sticker for a key number. */
export function Rosette({ size = 24, fill = GIR.fur, className }: { size?: number | string; fill?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <path d={ROSETTE} fill={fill} />
    </svg>
  );
}

export function Wordmark({ size = 64, tittle = GIR.fur, className }: { size?: number; tittle?: string; className?: string }) {
  return (
    <span className={`wm ${className ?? ""}`} style={{ fontSize: size }} aria-label="henil">
      <span aria-hidden>hen</span>
      <span className="wm-i" aria-hidden>
        ı
        <Rosette size="0.27em" fill={tittle} className="wm-tittle" />
      </span>
      <span aria-hidden>l</span>
    </span>
  );
}

/** The mark: Gir's face, still. */
export function Mark({ size = 40, mood = "idle", gaze }: { size?: number; mood?: "idle" | "happy" | "sleep"; gaze?: { x: number; y: number } }) {
  return <Gir size={size} mood={mood} live={false} mark={mood === "idle"} gaze={gaze ?? { x: 0, y: 0 }} label="Henil Gajjar" />;
}

/** Primary logo: mark + wordmark. */
export function Lockup({ size = 64, tittle, className }: { size?: number; tittle?: string; className?: string }) {
  return (
    <span className={`lockup-h ${className ?? ""}`} style={{ fontSize: size }}>
      <Mark size={size * 1.18} />
      <Wordmark size={size} tittle={tittle} />
    </span>
  );
}

/** The h monogram: a pill stem and an arch. For sizes where a face stops reading. */
export function Monogram({ size = 48, color = GIR.ink }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <path d="M35 22 V78 M35 57 A15.5 15.5 0 0 1 66 57 V78" fill="none" stroke={color} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type IconBg = "marigold" | "cocoa" | "cream";

export function AppIcon({ size = 96, bg = "cream", glyph = "gir" }: { size?: number; bg?: IconBg; glyph?: "gir" | "h" }) {
  return (
    <span className={`appicon appicon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.26 }}>
      {glyph === "gir" ? <Mark size={size * 0.86} /> : <Monogram size={size * 0.74} color={bg === "cocoa" ? GIR.fur : GIR.ink} />}
    </span>
  );
}

/** A key number on a rosette, stuck on at an angle. */
export function Sticker({ value, label, size = 120, tilt = -8, fill = GIR.fur }: { value: string; label?: string; size?: number; tilt?: number; fill?: string }) {
  return (
    <span className="sticker" style={{ width: size, height: size, transform: `rotate(${tilt}deg)`, fontSize: size }}>
      <Rosette size={size} fill={fill} />
      <span className="sticker-in">
        <b>{value}</b>
        {label && <em>{label}</em>}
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
