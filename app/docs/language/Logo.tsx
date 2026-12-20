"use client";

// The logo: "henil" in Geist Semibold, tight, lowercase, built on a dotless ı with a round raised
// dot that becomes Dot when the mascot layer is on. Plus a scaler for fixed-size artboards and
// the photo placeholder.
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import Dot, { type Mood, type Tone } from "./Dot";

/** The mascot is an optional layer. Off: the system stands on type, colour and a plain dot. */
export const MascotOn = createContext(false);
export const useMascot = () => useContext(MascotOn);

/** The plain dot: the tittle of the wordmark, and Dot when the mascot sleeps. */
export function Pip({ tone = "ink", size }: { tone?: Tone; size?: number }) {
  return <span className={`pip pip-${tone}`} style={size ? { width: size, height: size } : undefined} />;
}

export function Wordmark({ size = 64, dot = "ink", live = true, mood, className }: { size?: number; dot?: Tone; live?: boolean; mood?: Mood; className?: string }) {
  const on = useMascot();
  return (
    <span className={`wm ${className ?? ""}`} style={{ fontSize: size }} aria-label="henil">
      <span aria-hidden>hen</span>
      <span className="wm-i" aria-hidden>
        ı
        {on ? (
          <span className="wm-dot">
            <Dot size="100%" tone={dot} live={live} mood={mood} label="" />
          </span>
        ) : (
          <span className={`wm-pip pip-${dot}`} />
        )}
      </span>
      <span aria-hidden>l</span>
    </span>
  );
}

export function AppIcon({ size = 96, bg = "volt" }: { size?: number; bg?: "volt" | "ink" | "paper" }) {
  const tone: Tone = bg === "ink" ? "volt" : "ink";
  const on = useMascot();
  return (
    <span className={`appicon appicon-${bg}`} style={{ width: size, height: size, borderRadius: size * 0.225 }}>
      {on ? (
        <Dot size={size * 0.66} tone={tone} live={size >= 48} />
      ) : (
        <span className="mono-h" style={{ fontSize: size * 0.72 }}>
          h<span className={`mono-pip pip-${tone}`} />
        </span>
      )}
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
