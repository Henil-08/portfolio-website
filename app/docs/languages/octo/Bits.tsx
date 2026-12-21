"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MARK } from "./mark";
import { drawProp, type PropKind } from "./mox";
import { addTicker } from "./ticker";

export function Mark({ color = "#F26B3A", sucker = "rgba(242,230,216,0.55)", className, title }: { color?: string; sucker?: string; className?: string; title?: string }) {
  return (
    <svg viewBox={MARK.view} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={MARK.d} fill={color} />
      {MARK.suckers.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={sucker} />
      ))}
    </svg>
  );
}

// One of his objects, alive on a small canvas.
export function PropView({ kind, className }: { kind: PropKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let w = 0;
    let h = 0;
    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    let t = 0;
    const tk = addTicker((dt) => {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      drawProp(ctx, kind, w / 2, h / 2 + Math.sin(t * 1.2) * 3, Math.min(w, h) * 0.8, Math.sin(t * 0.9) * 0.08, t);
    });
    const io = new IntersectionObserver(([e]) => tk.set(e.isIntersecting));
    io.observe(cv);
    return () => {
      tk.remove();
      io.disconnect();
      ro.disconnect();
    };
  }, [kind]);
  return <canvas ref={ref} className={className ?? "oc-prop"} aria-hidden="true" />;
}

// Shows a design at its true pixel size, scaled to fit the column.
export function Frame({ w, h, children, label }: { w: number; h: number; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--k", String(el.clientWidth / w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <figure className="oc-frame">
      <div ref={ref} className="oc-frame-box" style={{ aspectRatio: `${w} / ${h}` }}>
        <div className="oc-frame-in" style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
      <figcaption>
        {label} <span>{w} × {h}</span>
      </figcaption>
    </figure>
  );
}

// rounded so the server and the browser agree on every digit
const q = (n: number) => Math.round(n * 10) / 10;

// An arm laid flat: the timeline. Root on the left, tip curling up at the right.
export function tentacle(width: number, stops: number) {
  const pts: [number, number, number][] = [];
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    let x = 20 + u * (width - 120);
    let y = 70 + Math.sin(u * Math.PI * 2.2 + 0.4) * 16 * (1 - u * 0.4);
    const w = 26 * Math.pow(1 - u, 0.75) + 3;
    if (u > 0.88) {
      const k = (u - 0.88) / 0.12;
      const a = k * Math.PI * 1.25;
      const r = 34 * (1 - k * 0.45);
      const x0 = 20 + 0.88 * (width - 120);
      const y0 = 70 + Math.sin(0.88 * Math.PI * 2.2 + 0.4) * 16 * (1 - 0.88 * 0.4);
      x = x0 + Math.sin(a) * r;
      y = y0 - (1 - Math.cos(a)) * r;
    }
    pts.push([x, y, w]);
  }
  const L: string[] = [];
  const R: string[] = [];
  const nrm: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const d = Math.hypot(tx, ty) || 1;
    const nx = -ty / d;
    const ny = tx / d;
    nrm.push([nx, ny]);
    L.push(`${(pts[i][0] + nx * pts[i][2]).toFixed(1)} ${(pts[i][1] + ny * pts[i][2]).toFixed(1)}`);
    R.push(`${(pts[i][0] - nx * pts[i][2]).toFixed(1)} ${(pts[i][1] - ny * pts[i][2]).toFixed(1)}`);
  }
  const d = `M${L.join("L")}L${R.reverse().join("L")}Z`;
  // stops sit along the underside, spaced over the first 85%
  const at = Array.from({ length: stops }, (_, k) => {
    const i = Math.round(6 + (k / (stops - 1)) * (n * 0.82 - 6));
    const [x, y, w] = pts[i];
    return { x: q(x + nrm[i][0] * w * 0.9), y: q(y + nrm[i][1] * w * 0.9), r: q(Math.max(7, w * 0.55)) };
  });
  // the small suckers in between
  const small: { x: number; y: number; r: number }[] = [];
  for (let i = 3; i < n - 4; i += 3) {
    const [x, y, w] = pts[i];
    if (at.some((s) => Math.hypot(s.x - x, s.y - y) < 22)) continue;
    small.push({ x: q(x + nrm[i][0] * w * 0.9), y: q(y + nrm[i][1] * w * 0.9), r: q(Math.max(2, w * 0.32)) });
  }
  return { d, at, small };
}
