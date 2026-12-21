"use client";

// The Halo: a ring of light with its weight pooled on one side, like a corona caught low.
// Geometry (100 unit box): outer circle r 46 at the centre; the opening is r 30, pushed 10 units
// away from the light. That gives a 26 : 6 stroke, about 4 : 1. In the live mark the opening
// drifts, so the heavy side turns toward you. Flat, it is one shape in one colour.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { breathAt } from "./Field";
import type { Palette } from "./aura";

const R = 46;
const r = 30;
const D = 10;
const circle = (cx: number, cy: number, rad: number) =>
  `M${(cx - rad).toFixed(2)} ${cy.toFixed(2)}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0Z`;

/** The halo path. lean = direction of the heavy side, in degrees (0 = right, 90 = down). */
export function haloPath(lean = 50, d = D) {
  const a = (lean * Math.PI) / 180;
  return circle(50, 50, R) + circle(50 - d * Math.cos(a), 50 - d * Math.sin(a), r);
}

type HaloProps = {
  size?: number;
  /** flat: one colour (currentColor). light: filled with the palette's light. */
  tone?: "flat" | "light";
  palette?: Palette;
  lean?: number;
  glow?: boolean;
  className?: string;
  title?: string;
};

export function Halo({ size = 48, tone = "flat", palette, lean = 50, glow = false, className, title }: HaloProps) {
  const id = useId().replace(/:/g, "");
  const d = haloPath(lean);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`au-halo ${className ?? ""}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {tone === "light" && palette && <HaloDefs id={id} p={palette} lean={lean} />}
      {glow && tone === "light" && <path d={d} fillRule="evenodd" fill={`url(#g${id})`} filter={`url(#b${id})`} opacity={0.85} />}
      <path d={d} fillRule="evenodd" fill={tone === "light" && palette ? `url(#g${id})` : "currentColor"} />
    </svg>
  );
}

function HaloDefs({ id, p, lean }: { id: string; p: Palette; lean: number }) {
  const a = (lean * Math.PI) / 180;
  const x = Math.cos(a) * 50,
    y = Math.sin(a) * 50;
  return (
    <defs>
      <linearGradient id={`g${id}`} gradientUnits="userSpaceOnUse" x1={50 - x} y1={50 - y} x2={50 + x} y2={50 + y}>
        <stop offset="0" stopColor={p.stops[2]} />
        <stop offset="0.45" stopColor={p.stops[0]} />
        <stop offset="1" stopColor={p.stops[1]} />
      </linearGradient>
      <filter id={`b${id}`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
    </defs>
  );
}

/**
 * The live mark. The heavy side turns toward the pointer (it is where the light is), and the
 * opening breathes on the same 8s cycle as the field. Writes straight to the DOM: no re-renders.
 */
export function HaloLive({ size = 160, palette, glow = true, tone = "light", className }: { size?: number; palette?: Palette; glow?: boolean; tone?: "flat" | "light"; className?: string }) {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const grad = useRef<SVGLinearGradientElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paths = el.querySelectorAll<SVGPathElement>("path");
    let lean = 50,
      want = 50,
      raf = 0;
    const t0 = performance.now();
    const set = (now: number) => {
      const b = reduce ? 0.5 : breathAt(now - t0);
      const d = haloPath(lean, D - 1.6 + 3.2 * b);
      paths.forEach((p) => p.setAttribute("d", d));
      const g = grad.current;
      if (g) {
        const a = (lean * Math.PI) / 180;
        g.setAttribute("x1", String(50 - Math.cos(a) * 50));
        g.setAttribute("y1", String(50 - Math.sin(a) * 50));
        g.setAttribute("x2", String(50 + Math.cos(a) * 50));
        g.setAttribute("y2", String(50 + Math.sin(a) * 50));
      }
    };
    const loop = (now: number) => {
      // Shortest way round, eased: the light turns, it doesn't jump.
      const diff = ((want - lean + 540) % 360) - 180;
      lean += diff * 0.06;
      set(now);
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height / 2);
      if (Math.hypot(dx, dy) < 4) return;
      want = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (reduce) {
        lean = want;
        set(performance.now());
      }
    };
    window.addEventListener("pointermove", move);
    if (!reduce) raf = requestAnimationFrame(loop);
    else set(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  const d = haloPath(50);
  const light = tone === "light" && palette;
  return (
    <svg ref={svg} width={size} height={size} viewBox="0 0 100 100" className={`au-halo au-halo-live ${className ?? ""}`} aria-hidden>
      {light && (
        <defs>
          <linearGradient ref={grad} id={`g${id}`} gradientUnits="userSpaceOnUse" x1="18" y1="12" x2="82" y2="88">
            <stop offset="0" stopColor={palette.stops[2]} style={{ transition: "stop-color 2.4s" }} />
            <stop offset="0.45" stopColor={palette.stops[0]} style={{ transition: "stop-color 2.4s" }} />
            <stop offset="1" stopColor={palette.stops[1]} style={{ transition: "stop-color 2.4s" }} />
          </linearGradient>
          <filter id={`b${id}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
      )}
      {glow && light && <path d={d} fillRule="evenodd" fill={`url(#g${id})`} filter={`url(#b${id})`} opacity={0.9} />}
      <path d={d} fillRule="evenodd" fill={light ? `url(#g${id})` : "currentColor"} />
    </svg>
  );
}

/** The wordmark: lowercase, light, tracked tight. Set in Hanken Grotesk 300 at −4.5%. */
export function Wordmark({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <span className={`au-word ${className ?? ""}`} style={{ fontSize: size }}>
      henil
    </span>
  );
}

/** Horizontal lockup: the halo is 0.78× the type size, gap 0.24em, optically centred on the x-height. */
export function Lockup({ size = 48, tone = "flat", palette, className }: { size?: number; tone?: "flat" | "light"; palette?: Palette; className?: string }) {
  return (
    <span className={`au-lockup ${className ?? ""}`} style={{ fontSize: size }}>
      <Halo size={size * 0.78} tone={tone} palette={palette} />
      <Wordmark size={size} />
    </span>
  );
}

export function Stacked({ size = 40, tone = "flat", palette }: { size?: number; tone?: "flat" | "light"; palette?: Palette }) {
  return (
    <span className="au-stacked" style={{ fontSize: size }}>
      <Halo size={size * 1.9} tone={tone} palette={palette} />
      <span className="au-stacked-name">Henil Gajjar</span>
    </span>
  );
}

/** App icon: the mood's light inside a squircle, the halo in white on top. */
export function AppIcon({ size = 96, palette, flat = false }: { size?: number; palette: Palette; flat?: boolean }) {
  const small = size < 40;
  return (
    <span
      className={`au-appicon ${flat ? "is-flat" : ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.235,
        background: flat
          ? "#171615"
          : `radial-gradient(80% 80% at 70% 78%, ${palette.stops[0]} 0%, ${palette.stops[0]}00 70%), radial-gradient(70% 70% at 22% 18%, ${palette.stops[2]} 0%, ${palette.stops[2]}00 72%), radial-gradient(60% 60% at 85% 20%, ${palette.stops[1]}cc 0%, ${palette.stops[1]}00 70%), ${palette.base}`,
      }}
    >
      <Halo size={size * (small ? 0.72 : 0.56)} />
    </span>
  );
}

/** A frame at a real pixel size, scaled down to fit its column. */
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
    <div ref={ref} className={`au-scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later. Hatched, never a face. */
export function Photo({ label = "image", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`au-photo ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
