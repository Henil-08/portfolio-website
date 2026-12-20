"use client";

// Logos and small shared pieces for the identity routes.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* ---------- Signal: an "h" on a 5×7 dot grid that resolves out of noise ---------- */
const H_GRID = ["X....", "X....", "X.XX.", "XX..X", "X...X", "X...X", "X...X"];
const SEEDS = Array.from({ length: 35 }, (_, i) => ((i * 7919) % 97) / 97);

export function DotH({ size = 64, on = "currentColor", off = "currentColor", offOpacity = 0.14, run = 0, dur = 900 }: { size?: number; on?: string; off?: string; offOpacity?: number; run?: number; dur?: number }) {
  const [{ k, seeds }, setSt] = useState({ k: 1, seeds: SEEDS });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fresh = SEEDS.map(() => Math.random());
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const v = Math.min(1, (now - t0) / dur);
      setSt({ k: v, seeds: fresh });
      if (v < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [run, dur]);
  const gap = 10;
  return (
    <svg viewBox="0 0 50 70" width={size * (50 / 70)} height={size} aria-hidden>
      {H_GRID.flatMap((row, y) =>
        [...row].map((ch, x) => {
          const i = y * 5 + x;
          const settled = k >= seeds[i];
          const lit = settled ? ch === "X" : (seeds[i] * 1000 + k * 37) % 1 > 0.5;
          return <circle key={i} cx={x * gap + 5} cy={y * gap + 5} r={4.1} fill={lit ? on : off} opacity={lit ? 1 : offOpacity} />;
        }),
      )}
    </svg>
  );
}

/* ---------- Proof: the logic turnstile ⊢ ("proves") with a leg: it reads as h ---------- */
export function ProofMark({ size = 40, ink = "currentColor", pass = "#5cf29a" }: { size?: number; ink?: string; pass?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <path d="M8 4 V28" stroke={ink} strokeWidth="4.2" strokeLinecap="square" />
      <path d="M8 16 H24" stroke={pass} strokeWidth="4.2" strokeLinecap="square" />
      <path d="M24 16 V28" stroke={ink} strokeWidth="4.2" strokeLinecap="square" />
    </svg>
  );
}

/* ---------- Scale a fixed-size artboard (banner, résumé) to its column ---------- */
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
    <div ref={ref} className={className} style={{ height: h * s, position: "relative", overflow: "hidden" }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/* ---------- A value that resolves from noise characters (used by Signal) ---------- */
const NOISE = "▖▗▘▙▚▛▜▝▞▟░▒";
export function Resolve({ text, run = 0, dur = 1100, delay = 0 }: { text: string; run?: number; dur?: number; delay?: number }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const order = [...text].map(() => Math.random());
    let raf = 0;
    const t0 = performance.now() + delay;
    const loop = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      setOut([...text].map((ch, i) => (ch === " " || k >= order[i] ? ch : NOISE[(Math.random() * NOISE.length) | 0])).join(""));
      if (k < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [text, run, dur, delay]);
  return <span aria-label={text}>{out}</span>;
}

/* ---------- Tiny caption used on every artboard ---------- */
export function Tag({ children }: { children: React.ReactNode }) {
  return <div className="id-tag">{children}</div>;
}
