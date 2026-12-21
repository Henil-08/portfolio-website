"use client";

// Momentum: the one behaviour the whole language shares. Speed comes in from scroll and drag,
// a spring turns it into --pc-v (0 at rest, 1 flat out, a little below 0 as it snaps back), and
// everything marked .pc-live reads it: display type widens on its wdth axis and leans further.
import { useEffect, useRef, useState } from "react";

export const REST_WDTH = 66;
export const SPAN_WDTH = 54; // 66 at rest, 120 flat out

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cubic bezier easing, solved by Newton steps. Same numbers as the CSS tokens. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
export const sprint = bezier(0.12, 0.9, 0.18, 1);

/** A damped spring, stepped by real time. Slightly under-damped so it snaps past rest once. */
export class Spring {
  x = 0;
  v = 0;
  constructor(public k = 170, public c = 15) {}
  step(target: number, dt: number) {
    const a = this.k * (target - this.x) - this.c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }
  rest(target: number) {
    return Math.abs(target - this.x) < 0.0008 && Math.abs(this.v) < 0.0008;
  }
}

/** The page engine. Writes --pc-v on the root and fills any [data-pc-read] readouts. */
export function useMomentum(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const spring = new Spring(170, 15);
    let target = 0;
    let raf = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let lastScrollT = last;
    let peak = 0;
    let dragging = false;
    let px = 0, py = 0, pt = 0;

    const write = () => {
      const v = spring.x;
      el.style.setProperty("--pc-v", v.toFixed(4));
      peak = Math.max(peak * 0.995, v);
      el.querySelectorAll<HTMLElement>("[data-pc-read]").forEach((n) => {
        const k = n.dataset.pcRead;
        if (k === "wdth") n.textContent = String(Math.round(REST_WDTH + v * SPAN_WDTH));
        else if (k === "pace") n.textContent = Math.max(0, v).toFixed(2);
        else if (k === "peak") n.textContent = peak.toFixed(2);
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      target *= Math.pow(0.82, dt * 60);
      spring.step(target, dt);
      spring.x = Math.max(-0.2, Math.min(1.15, spring.x));
      write();
      if (target < 0.001 && spring.rest(0)) {
        spring.x = 0;
        spring.v = 0;
        write();
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const kick = (speed: number) => {
      target = Math.max(target, Math.min(1, speed));
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onScroll = () => {
      const now = performance.now();
      const dy = Math.abs(window.scrollY - lastY);
      const dt = Math.max(8, now - lastScrollT);
      lastY = window.scrollY;
      lastScrollT = now;
      kick(dy / dt / 5); // 5 px/ms of scroll is flat out
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      px = e.clientX;
      py = e.clientY;
      pt = e.timeStamp;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dt = Math.max(8, e.timeStamp - pt);
      const d = Math.hypot(e.clientX - px, e.clientY - py);
      px = e.clientX;
      py = e.clientY;
      pt = e.timeStamp;
      kick(d / dt / 3);
    };
    const onUp = () => (dragging = false);
    window.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [ref]);
}

/** True once the element has been on screen. Fills and counts start here. */
export function useSeen<T extends Element>(margin = "0px 0px -15% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/** A number that sprints from zero to its value: fast off the line, a long lean at the end. */
export function Count({ to, decimals = 0, prefix = "", suffix = "", from = 0, dur = 900, run = 0, className }: { to: number; decimals?: number; prefix?: string; suffix?: string; from?: number; dur?: number; run?: number; className?: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen) return;
    const fmt = (v: number) => `${prefix}${v.toFixed(decimals)}${suffix}`;
    if (reduced()) {
      el.textContent = fmt(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(from + (to - from) * sprint(k));
      if (k < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, from, dur, decimals, prefix, suffix, run, ref]);
  return (
    <span ref={ref} className={className}>
      {`${prefix}${to.toFixed(decimals)}${suffix}`}
    </span>
  );
}

/**
 * Motion streaks. Fast pointer movement over the parent leaves short tapered lines behind it,
 * Surge when it's quick, bone when it's not. They're gone in a quarter second.
 */
export function Streaks({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    if (!cv || !host || reduced()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    type P = { x: number; y: number; t: number; s: number };
    let pts: P[] = [];
    let raf = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => {
      const r = host.getBoundingClientRect();
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(host);
    const accent = getComputedStyle(cv).getPropertyValue("--accent").trim() || "#ff2d6b";
    const ink = getComputedStyle(cv).color;
    const LIFE = 260;
    const draw = (now: number) => {
      pts = pts.filter((p) => now - p.t < LIFE);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (b.t - a.t > 60) continue;
        const life = 1 - (now - b.t) / LIFE;
        const fast = b.s > 1.6;
        const w = Math.min(10, 1 + b.s * 2.2) * life * dpr;
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        ctx.strokeStyle = fast ? accent : ink;
        ctx.globalAlpha = (fast ? 0.95 : 0.35) * life;
        ctx.lineCap = "round";
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(a.x * dpr, a.y * dpr);
        ctx.lineTo(b.x * dpr, b.y * dpr);
        ctx.stroke();
        if (b.s > 1.1) {
          // Two hairlines either side, offset by speed: the streak.
          ctx.lineWidth = 1 * dpr;
          ctx.globalAlpha = 0.5 * life;
          for (const o of [-1, 1]) {
            const off = (6 + b.s * 5) * o * dpr;
            ctx.beginPath();
            ctx.moveTo(a.x * dpr + nx * off, a.y * dpr + ny * off);
            ctx.lineTo(b.x * dpr + nx * off - dx * 0.6 * dpr, b.y * dpr + ny * off - dy * 0.6 * dpr);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      raf = pts.length ? requestAnimationFrame(draw) : 0;
    };
    let lx = 0, ly = 0, lt = 0;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const dt = Math.max(8, e.timeStamp - lt);
      const s = lt ? Math.hypot(x - lx, y - ly) / dt : 0;
      lx = x;
      ly = y;
      lt = e.timeStamp;
      pts.push({ x, y, t: performance.now(), s });
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onLeave = () => (lt = 0);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <canvas ref={ref} className={`pc-streaks ${className ?? ""}`} aria-hidden />;
}

/**
 * The flick. Grab the word, throw it. It follows your hand, widens with your speed, then springs
 * home and snaps condensed. Its own spring, so it doesn't wait on the page.
 */
export function Flick({ word = "pace" }: { word?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const readW = useRef<HTMLElement>(null);
  const readV = useRef<HTMLElement>(null);
  useEffect(() => {
    const t = track.current, c = chip.current;
    if (!t || !c) return;
    const still = reduced();
    const pos = new Spring(120, 13);
    const wid = new Spring(220, 16);
    let held = false;
    let grabX = 0, x = 0, lastX = 0, lastT = 0, speed = 0, peak = 0;
    let raf = 0, prev = performance.now();
    const paint = () => {
      const w = Math.max(-0.25, Math.min(1.2, wid.x));
      c.style.transform = `translateX(${pos.x}px) skewX(${-w * 10}deg)`;
      c.style.fontVariationSettings = `"wdth" ${REST_WDTH + w * SPAN_WDTH}`;
      t.style.setProperty("--flick-v", Math.max(0, w).toFixed(3));
      if (readW.current) readW.current.textContent = String(Math.round(REST_WDTH + w * SPAN_WDTH));
      if (readV.current) readV.current.textContent = String(Math.round(peak * 1000));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (held) pos.x = x;
      else pos.step(0, dt);
      speed *= Math.pow(0.85, dt * 60);
      wid.step(still ? 0 : Math.min(1, speed / 2.2), dt);
      paint();
      if (!held && pos.rest(0) && wid.rest(0) && speed < 0.01) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const down = (e: PointerEvent) => {
      held = true;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {}
      grabX = e.clientX - pos.x;
      lastX = e.clientX;
      lastT = e.timeStamp;
      peak = 0;
      t.classList.add("is-held");
      go();
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const half = t.clientWidth / 2 - c.offsetWidth / 2;
      x = Math.max(-half, Math.min(half, e.clientX - grabX));
      const dt = Math.max(8, e.timeStamp - lastT);
      const s = Math.abs(e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastT = e.timeStamp;
      speed = Math.max(speed * 0.6, s);
      peak = Math.max(peak, s);
    };
    const up = () => {
      held = false;
      pos.v = 0;
      t.classList.remove("is-held");
      go();
    };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <div className="pc-flick">
      <div className="pc-flick-track" ref={track}>
        <Streaks />
        <i className="pc-flick-lane" />
        <span className="pc-flick-chip" ref={chip} role="button" tabIndex={0} aria-label="Drag and throw">
          {word}
        </span>
      </div>
      <div className="pc-flick-read">
        <span>
          wdth <b ref={readW}>{REST_WDTH}</b>
        </span>
        <span>
          peak <b ref={readV}>0</b> px/s
        </span>
      </div>
    </div>
  );
}
