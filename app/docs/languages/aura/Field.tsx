"use client";

// The living field. A handful of soft lights drift over a ground colour, breathe on an 8s cycle,
// gather under the pointer, and send out one ring when something succeeds. Drawn small on a 2D
// canvas and scaled up: radial light needs no resolution, so it costs almost nothing.
import { useEffect, useRef } from "react";
import { hex, type Palette, type RGB } from "./aura";

type Props = {
  palette: Palette;
  /** Animate. Off = one still frame, redrawn when the palette changes. */
  live?: boolean;
  /** Lights gather under the pointer. */
  follow?: boolean;
  /** Change this number to send a pulse from the centre (or from pulseAt). */
  pulseKey?: number;
  pulseAt?: [number, number];
  /** Click anywhere on the field to pulse. */
  clickPulse?: boolean;
  seed?: number;
  /** Breath depth, 0 to 1.5. */
  breath?: number;
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

type Live = { base: RGB; stops: RGB[]; key: RGB };

const ANCHORS = [
  [0.24, 0.72, 0.62, 0.11, 0.08, 0.00021],
  [0.78, 0.3, 0.55, 0.09, 0.12, 0.00017],
  [0.62, 0.86, 0.5, 0.13, 0.07, 0.00013],
  [0.12, 0.18, 0.46, 0.08, 0.1, 0.00019],
];

const sine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
/** One breath: 3.2s in, 4.8s out. Returns 0..1. */
export function breathAt(ms: number) {
  const p = (ms % 8000) / 8000;
  return p < 0.4 ? sine(p / 0.4) : 1 - sine((p - 0.4) / 0.6);
}

function toLive(p: Palette): Live {
  return { base: hex(p.base), stops: p.stops.map(hex), key: hex(p.key) };
}

const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a))})`;
const lerp3 = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export default function AuraField({
  palette,
  live = true,
  follow = true,
  pulseKey = 0,
  pulseAt,
  clickPulse = false,
  seed = 0,
  breath = 1,
  className,
  children,
  style,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const target = useRef<Live>(toLive(palette));
  const pulses = useRef<{ x: number; y: number; t0: number }[]>([]);
  const redraw = useRef<() => void>(() => {});
  const opts = useRef({ follow, breath, seed });

  useEffect(() => {
    target.current = toLive(palette);
    redraw.current();
  }, [palette]);

  useEffect(() => {
    opts.current = { follow, breath, seed };
  }, [follow, breath, seed]);

  useEffect(() => {
    if (!pulseKey) return;
    pulses.current.push({ x: pulseAt?.[0] ?? 0.5, y: pulseAt?.[1] ?? 0.55, t0: performance.now() });
    redraw.current();
    // pulseAt is read once, at the moment of the pulse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulseKey]);

  useEffect(() => {
    const el = wrap.current;
    const c = cv.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animate = live && !reduce;

    const cur: Live = { ...target.current, stops: [...target.current.stops] };
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, want: 0 };
    let w = 0,
      h = 0,
      raf = 0,
      visible = true,
      last = performance.now();
    const t0 = performance.now() - opts.current.seed * 7919;

    const size = () => {
      const r = el.getBoundingClientRect();
      const k = Math.min(0.45, 560 / Math.max(1, r.width));
      w = Math.max(48, Math.round(r.width * k));
      h = Math.max(32, Math.round(r.height * k));
      c.width = w;
      c.height = h;
    };

    const draw = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      // Mood crossfade: ~2.4s to settle.
      const k = animate ? 1 - Math.exp(-dt / 520) : 1;
      cur.base = lerp3(cur.base, target.current.base, k);
      cur.key = lerp3(cur.key, target.current.key, k);
      cur.stops = cur.stops.map((s, i) => lerp3(s, target.current.stops[i], k));

      // Pointer: the light gathers slowly, never snaps.
      const g = animate ? 1 - Math.exp(-dt / 380) : 1;
      ptr.x += (ptr.tx - ptr.x) * g;
      ptr.y += (ptr.ty - ptr.y) * g;
      ptr.on += (ptr.want - ptr.on) * (animate ? 1 - Math.exp(-dt / 700) : 1);

      const t = now - t0;
      const b = animate ? breathAt(t) : 0.5;
      const { breath: depth, seed } = opts.current;
      const M = Math.max(w, h);

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(cur.base, 1);
      ctx.fillRect(0, 0, w, h);

      ANCHORS.forEach(([ax, ay, r, rx, ry, sp], i) => {
        const ph = i * 1.7 + seed * 2.3;
        let x = ax + (animate ? rx * Math.sin(t * sp + ph) : 0);
        let y = ay + (animate ? ry * Math.cos(t * sp * 0.8 + ph * 1.3) : 0);
        // Every light leans a little toward the pointer.
        x += (ptr.x - x) * 0.16 * ptr.on;
        y += (ptr.y - y) * 0.16 * ptr.on;
        const R = M * r * (1 + 0.09 * depth * (b - 0.5) * 2);
        const col = cur.stops[i];
        const gr = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, R);
        gr.addColorStop(0, rgba(col, 0.95));
        gr.addColorStop(0.35, rgba(col, 0.6));
        gr.addColorStop(0.7, rgba(col, 0.16));
        gr.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      });

      // The gathered light under the pointer.
      if (ptr.on > 0.01) {
        const R = M * 0.34 * (0.9 + 0.1 * b);
        const gr = ctx.createRadialGradient(ptr.x * w, ptr.y * h, 0, ptr.x * w, ptr.y * h, R);
        gr.addColorStop(0, rgba(cur.key, 0.85 * ptr.on));
        gr.addColorStop(0.4, rgba(cur.key, 0.4 * ptr.on));
        gr.addColorStop(1, rgba(cur.key, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      }

      // Pulses: one soft ring that travels out and fades. 1.4s.
      pulses.current = pulses.current.filter((p) => now - p.t0 < 1400);
      for (const p of pulses.current) {
        const a = (now - p.t0) / 1400;
        const e = 1 - Math.pow(1 - a, 3);
        const r = M * (0.04 + e * 0.85);
        const band = M * (0.05 + 0.12 * e);
        const gr = ctx.createRadialGradient(p.x * w, p.y * h, Math.max(0, r - band), p.x * w, p.y * h, r + band);
        gr.addColorStop(0, rgba(cur.key, 0));
        gr.addColorStop(0.5, rgba(cur.key, 0.75 * (1 - a)));
        gr.addColorStop(1, rgba(cur.key, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        const core = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, M * 0.3);
        core.addColorStop(0, rgba(cur.key, 0.5 * (1 - e)));
        core.addColorStop(1, rgba(cur.key, 0));
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, w, h);
      }
    };

    let settleUntil = 0;
    const loop = (now: number) => {
      draw(now);
      if (animate && visible) raf = requestAnimationFrame(loop);
      else if (now < settleUntil) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = (ms = 0) => {
      settleUntil = performance.now() + ms;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    redraw.current = () => kick(reduce ? 0 : 1500);

    size();
    draw(performance.now());
    if (animate) kick();

    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && animate) kick();
    });
    io.observe(el);

    const move = (e: PointerEvent) => {
      if (!opts.current.follow) return;
      const r = el.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left) / r.width;
      ptr.ty = (e.clientY - r.top) / r.height;
      if (ptr.want === 0) {
        // Enter: the light starts from where you are, then grows.
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
      }
      ptr.want = 1;
      if (!animate) kick(0);
    };
    const leave = () => {
      ptr.want = 0;
      if (!animate) kick(0);
    };
    const down = (e: PointerEvent) => {
      if (!clickPulse) return;
      if ((e.target as HTMLElement).closest("button, a, input, [data-nopulse]")) return;
      const r = el.getBoundingClientRect();
      pulses.current.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t0: performance.now() });
      kick(1500);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      redraw.current = () => {};
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
    };
  }, [live, clickPulse]);

  return (
    <div ref={wrap} className={`au-field ${className ?? ""}`} style={style}>
      <canvas ref={cv} aria-hidden />
      <span className="au-grain" aria-hidden />
      {children}
    </div>
  );
}
