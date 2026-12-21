"use client";

// The fold engine. Two exact pieces of geometry carry the whole language:
//  1. CornerSheet: pick up any corner of a sheet and fold it. The crease is the perpendicular
//     bisector between the corner and your pointer, the flap is the cut-off part reflected across
//     it, and the flap shows the sheet's reverse side (Fold). Whatever lay under the sheet shows.
//  2. Miura: a real Miura-ori crease pattern in 3D. One motion folds the whole sheet; each facet is
//     shaded from its normal against a light that follows the pointer.
import { useCallback, useEffect, useRef, useState } from "react";

type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const len = (a: V) => Math.hypot(a[0], a[1]);

/** Keep the part of a polygon where (X - m)·n <= 0 (Sutherland–Hodgman against one line). */
function clipHalf(poly: V[], m: V, n: V): V[] {
  const out: V[] = [];
  const s = (p: V) => dot(sub(p, m), n);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = s(a);
    const sb = s(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

export type FoldGeo = { visible: V[]; flap: V[] | null; crease: [V, V] | null; tip: V; m: V };

export function foldRect(w: number, h: number, c: V, p: V | null): FoldGeo {
  const rect: V[] = [[0, 0], [w, 0], [w, h], [0, h]];
  if (!p || len(sub(c, p)) < 0.75) return { visible: rect, flap: null, crease: null, tip: c, m: c };
  const d = sub(c, p);
  const u: V = [d[0] / len(d), d[1] / len(d)];
  const m: V = [(c[0] + p[0]) / 2, (c[1] + p[1]) / 2];
  const visible = clipHalf(rect, m, u);
  const cut = clipHalf(rect, m, [-u[0], -u[1]]);
  const flap = cut.map((x): V => {
    const k = 2 * dot(sub(x, m), u);
    return [x[0] - k * u[0], x[1] - k * u[1]];
  });
  const onLine = cut.filter((x) => Math.abs(dot(sub(x, m), u)) < 0.01);
  const crease: [V, V] | null = onLine.length >= 2 ? [onLine[0], onLine[onLine.length - 1]] : null;
  return { visible, flap: flap.length >= 3 ? flap : null, crease, tip: p, m };
}

const poly = (p: V[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const cssPoly = (p: V[]) => `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A sheet you can fold by any corner. `under` is what lies beneath it (shown as the sheet is
 * folded away), `children` is printed on the sheet. Release a small fold and it falls flat;
 * release a big one and it stays, like paper.
 */
export function CornerSheet({
  children,
  under,
  className,
  peek = true,
  inset = 0,
  label = "Pick up a corner",
  initial,
}: {
  children: React.ReactNode;
  under?: React.ReactNode;
  className?: string;
  peek?: boolean;
  inset?: number;
  label?: string;
  /** Start folded: the bottom-right corner already lifted, offset by this fraction of the sheet. */
  initial?: V;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<V>([0, 0]);
  const [corner, setCorner] = useState<V>([0, 0]);
  const [p, setP] = useState<V | null>(null);
  const cur = useRef<{ p: V | null; t: V | null; c: V; drag: boolean; raf: number; peeked: boolean }>({ p: null, t: null, c: [0, 0], drag: false, raf: 0, peeked: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = cur.current;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - inset * 2;
      const h = el.clientHeight - inset * 2;
      setSize([w, h]);
      // First measurement: lay the sheet down already folded, if asked.
      if (initial && !s.peeked && w > 0) {
        s.peeked = true;
        s.c = [w, h];
        // A tall sheet (phones) lifts the corner more sideways so the fold doesn't bury the page.
        const f = h > w ? [initial[0] * 1.7, initial[1] * 0.6] : initial;
        s.p = [w + f[0] * w, h + f[1] * h];
        s.t = s.p;
        setCorner(s.c);
        setP(s.p);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [inset, initial]);

  // Ease the corner toward its target: used for hover peeks, release and reset. Drags set it direct.
  const animate = useCallback(() => {
    const s = cur.current;
    cancelAnimationFrame(s.raf);
    const step = () => {
      if (s.drag) return;
      const from = s.p ?? s.c;
      const to = s.t ?? s.c;
      const k = reduced() ? 1 : 0.2;
      const nx: V = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      const done = len(sub(nx, to)) < 0.6;
      s.p = done ? (s.t ? to : null) : nx;
      setP(s.p);
      if (!done) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, []);

  // One unprompted peek, so the sheet tells you it can be lifted.
  useEffect(() => {
    if (!peek || size[0] === 0 || cur.current.peeked || reduced()) return;
    cur.current.peeked = true;
    const s = cur.current;
    const c: V = [size[0], size[1]];
    const t1 = window.setTimeout(() => {
      if (s.drag || s.p) return;
      s.c = c;
      setCorner(c);
      s.t = [c[0] - 150, c[1] - 90];
      animate();
    }, 900);
    const t2 = window.setTimeout(() => {
      if (s.drag) return;
      s.t = null;
      animate();
    }, 2300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [peek, size, animate]);

  useEffect(() => {
    const s = cur.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  const local = (e: React.PointerEvent): V => {
    const r = ref.current!.getBoundingClientRect();
    return [e.clientX - r.left - inset, e.clientY - r.top - inset];
  };
  const clamp = (v: V): V => [Math.max(-20, Math.min(size[0] + 20, v[0])), Math.max(-20, Math.min(size[1] + 20, v[1]))];
  const corners: V[] = [[0, 0], [size[0], 0], [size[0], size[1]], [0, size[1]]];
  const reach = Math.min(170, Math.min(size[0], size[1]) * 0.32);

  const onDown = (e: React.PointerEvent) => {
    const x = local(e);
    const s = cur.current;
    let c: V | null = null;
    if (s.p && len(sub(x, s.p)) < 80) c = s.c;
    else {
      const near = corners.map((k) => [len(sub(x, k)), k] as const).sort((a, b) => a[0] - b[0])[0];
      if (near[0] < reach) c = near[1];
    }
    if (!c) return;
    if (c !== s.c) s.p = null;
    s.c = c;
    setCorner(c);
    s.drag = true;
    cancelAnimationFrame(s.raf);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    s.p = clamp(x);
    s.t = s.p;
    setP(s.p);
  };
  const onMove = (e: React.PointerEvent) => {
    const x = local(e);
    const s = cur.current;
    if (s.drag) {
      s.p = clamp(x);
      s.t = s.p;
      setP(s.p);
      return;
    }
    // Hover near a flat corner: it lifts a little.
    const folded = s.t && len(sub(s.t, s.c)) > 60;
    if (folded) return;
    const near = corners.map((k) => [len(sub(x, k)), k] as const).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < reach) {
      const k = near[1];
      const toward: V = [size[0] / 2 - k[0], size[1] / 2 - k[1]];
      const l = len(toward);
      if (s.c !== k) s.p = null;
      s.c = k;
      setCorner(k);
      s.t = [k[0] + (toward[0] / l) * 46, k[1] + (toward[1] / l) * 30];
    } else s.t = null;
    animate();
  };
  const onUp = () => {
    const s = cur.current;
    if (!s.drag) return;
    s.drag = false;
    if (!s.p || len(sub(s.p, s.c)) < 90) s.t = null;
    animate();
  };
  const onLeave = () => {
    const s = cur.current;
    if (s.drag) return;
    if (s.t && len(sub(s.t, s.c)) < 60) s.t = null;
    animate();
  };
  const flatten = () => {
    cur.current.t = null;
    animate();
  };

  const g = foldRect(size[0], size[1], corner, p);
  const folded = !!g.flap && len(sub(g.tip, corner)) > 90;
  const id = "cr-flapgrad";
  return (
    <div
      ref={ref}
      className={`cr-sheet ${className ?? ""} ${g.flap ? "is-lifted" : ""}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onLeave}
      onDoubleClick={flatten}
    >
      <div className="cr-sheet-under">{under}</div>
      <div className="cr-sheet-drop" style={{ inset }}>
        <div className="cr-sheet-face" style={{ clipPath: size[0] ? cssPoly(g.visible) : undefined }}>
          {children}
        </div>
      </div>
      {g.flap && (
        <svg className="cr-sheet-flap" style={{ inset }} width={size[0]} height={size[1]} aria-hidden>
          <defs>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={g.m[0]} y1={g.m[1]} x2={g.tip[0]} y2={g.tip[1]}>
              <stop offset="0" stopColor="var(--fold-lit)" />
              <stop offset="0.18" stopColor="var(--fold)" />
              <stop offset="1" stopColor="var(--fold-shade)" />
            </linearGradient>
            <filter id="cr-flapshadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          <polygon points={poly(g.flap)} transform="translate(5 9)" fill="rgba(10,10,8,.32)" filter="url(#cr-flapshadow)" />
          <polygon points={poly(g.flap)} fill={`url(#${id})`} />
          {g.crease && <line x1={g.crease[0][0]} y1={g.crease[0][1]} x2={g.crease[1][0]} y2={g.crease[1][1]} stroke="var(--fold-lit)" strokeWidth="1.5" />}
        </svg>
      )}
      <div className={`cr-sheet-ui ${folded ? "is-on" : ""}`}>
        <span>{label}</span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={flatten}
          tabIndex={folded ? 0 : -1}
        >
          Flatten
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------- */
/* Miura-ori                                                                                    */
/* ------------------------------------------------------------------------------------------- */

type V3 = [number, number, number];
const hex = (h: string): V3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const RAMP_FOLD = ["#00362a", "#006d53", "#00a67c", "#4fcda6", "#c0eedd"].map(hex);
export const RAMP_PAPER = ["#999284", "#d6d0c3", "#f3f0e9", "#ffffff", "#ffffff"].map(hex);
function shadeOf(ramp: V3[], t: number) {
  const x = Math.max(0, Math.min(0.9999, t)) * (ramp.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = ramp[i];
  const b = ramp[i + 1];
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}

/** Vertex (i, j) of a Miura-ori sheet folded to angle theta (0 flat, π/2 shut). Schenk & Guest. */
function miura(m: number, n: number, theta: number, a = 1, b = 1, gamma = (62 * Math.PI) / 180) {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const tg = Math.tan(gamma);
  const q = Math.sqrt(1 + ct * ct * tg * tg);
  const H = a * st * Math.sin(gamma);
  const S = (b * ct * tg) / q;
  const L = a * Math.sqrt(1 - st * st * Math.sin(gamma) ** 2);
  const Vv = b / q;
  const v: V3[][] = [];
  for (let i = 0; i <= m; i++) {
    v[i] = [];
    for (let j = 0; j <= n; j++) v[i][j] = [i * Vv - (m * Vv) / 2, j * L + (i % 2 ? S : 0) - (n * L + S) / 2, j % 2 ? H : 0];
  }
  return v;
}

export function Miura({
  className,
  m = 10,
  n = 8,
  side = "fold",
  start = 0.95,
  auto = true,
  pitch = 0.62,
  yaw = -0.42,
  zoom = 1,
  onTheta,
}: {
  className?: string;
  m?: number;
  n?: number;
  side?: "fold" | "paper";
  start?: number;
  auto?: boolean;
  pitch?: number;
  yaw?: number;
  zoom?: number;
  onTheta?: (t: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({ theta: start, target: start, px: 0, py: 0, lx: 0, ly: 0, drag: false, dx0: 0, th0: 0, touched: false, raf: 0, t0: 0 });
  const sideRef = useRef(side);
  const cb = useRef(onTheta);
  useEffect(() => {
    sideRef.current = side;
    cb.current = onTheta;
  }, [side, onTheta]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const s = st.current;
    const still = reduced();
    let w = 0;
    let h = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    const draw = (now: number) => {
      if (!s.t0) s.t0 = now;
      if (auto && !s.touched && !still) s.target = 0.72 + 0.5 * Math.sin((now - s.t0) / 1900);
      s.theta += (s.target - s.theta) * (still ? 1 : 0.12);
      s.lx += (s.px - s.lx) * 0.08;
      s.ly += (s.py - s.ly) * 0.08;
      cb.current?.(s.theta);

      const verts = miura(m, n, s.theta);
      const ya = yaw + s.lx * 0.35;
      const pa = pitch + s.ly * 0.18;
      const cy = Math.cos(ya);
      const sy = Math.sin(ya);
      const cp = Math.cos(pa);
      const sp = Math.sin(pa);
      const scale = (Math.min(w / (m * 0.95), h / (n * 0.95)) * 0.78) * zoom;
      const D = 22;
      const view = (p: V3): V3 => {
        const x1 = p[0] * cy - p[1] * sy;
        const y1 = p[0] * sy + p[1] * cy;
        const z1 = p[2];
        return [x1, y1 * cp - z1 * sp, y1 * sp + z1 * cp];
      };
      const proj = (p: V3): V => {
        const k = D / (D - p[2]);
        return [w / 2 + p[0] * k * scale, h / 2 + 0.04 * h - p[1] * k * scale];
      };
      const vv = verts.map((r) => r.map(view));
      const L: V3 = (() => {
        const l: V3 = [-0.78 + s.lx * 0.9, 0.42 - s.ly * 0.6, 0.5];
        const k = Math.hypot(...l);
        return [l[0] / k, l[1] / k, l[2] / k];
      })();
      const faces: { z: number; pts: V[]; fill: string }[] = [];
      for (let i = 0; i < m; i++)
        for (let j = 0; j < n; j++) {
          const a = vv[i][j];
          const b = vv[i + 1][j];
          const c = vv[i + 1][j + 1];
          const d = vv[i][j + 1];
          const e1: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const e2: V3 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
          let nx = e1[1] * e2[2] - e1[2] * e2[1];
          let ny = e1[2] * e2[0] - e1[0] * e2[2];
          let nz = e1[0] * e2[1] - e1[1] * e2[0];
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl;
          ny /= nl;
          nz /= nl;
          if (nz < 0) {
            nx = -nx;
            ny = -ny;
            nz = -nz;
          }
          const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
          const ramp = sideRef.current === "fold" ? RAMP_FOLD : RAMP_PAPER;
          faces.push({ z: (a[2] + b[2] + c[2] + d[2]) / 4, pts: [a, b, c, d].map(proj), fill: shadeOf(ramp, 0.08 + lam * 0.9) });
        }
      faces.sort((x, y) => x.z - y.z);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      for (const f of faces) {
        ctx.beginPath();
        ctx.moveTo(f.pts[0][0], f.pts[0][1]);
        for (let k = 1; k < 4; k++) ctx.lineTo(f.pts[k][0], f.pts[k][1]);
        ctx.closePath();
        ctx.fillStyle = f.fill;
        ctx.strokeStyle = f.fill;
        ctx.lineWidth = 0.8;
        ctx.fill();
        ctx.stroke();
      }
      s.raf = requestAnimationFrame(draw);
    };
    s.raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(s.raf);
      ro.disconnect();
    };
  }, [m, n, auto, pitch, yaw, zoom]);

  return (
    <canvas
      ref={ref}
      className={`cr-miura ${className ?? ""}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const s = st.current;
        s.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        s.py = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (s.drag) s.target = Math.max(0.02, Math.min(1.45, s.th0 + ((e.clientX - s.dx0) / r.width) * 2.4));
      }}
      onPointerDown={(e) => {
        const s = st.current;
        s.drag = true;
        s.touched = true;
        s.dx0 = e.clientX;
        s.th0 = s.target;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={() => (st.current.drag = false)}
      onPointerCancel={() => (st.current.drag = false)}
      aria-label="A Miura-ori sheet. Drag sideways to fold and unfold it."
      role="img"
    />
  );
}

/** Imperative fold control for Miura, used by the slider in the motion section. */
export function useFoldReadout() {
  const [deg, setDeg] = useState(0);
  const last = useRef(0);
  const on = useCallback((t: number) => {
    const d = Math.round((t * 180) / Math.PI);
    if (d !== last.current) {
      last.current = d;
      setDeg(d);
    }
  }, []);
  return [deg, on] as const;
}

/** A still Miura sheet as SVG, for templates and print. Same geometry and light as the live one. */
export function MiuraSVG({
  w,
  h,
  m = 12,
  n = 8,
  theta = 0.9,
  pitch = 0.62,
  yaw = -0.42,
  side = "fold",
  zoom = 1,
  className,
}: {
  w: number;
  h: number;
  m?: number;
  n?: number;
  theta?: number;
  pitch?: number;
  yaw?: number;
  side?: "fold" | "paper";
  zoom?: number;
  className?: string;
}) {
  const verts = miura(m, n, theta);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const scale = Math.min(w / (m * 0.95), h / (n * 0.95)) * 0.78 * zoom;
  const D = 22;
  const L: V3 = [-0.78 / 1.02, 0.42 / 1.02, 0.5 / 1.02];
  const faces: { z: number; d: string; fill: string }[] = [];
  const vv = verts.map((r) =>
    r.map((p): V3 => {
      const x1 = p[0] * cy - p[1] * sy;
      const y1 = p[0] * sy + p[1] * cy;
      return [x1, y1 * cp - p[2] * sp, y1 * sp + p[2] * cp];
    }),
  );
  const proj = (p: V3) => {
    const k = D / (D - p[2]);
    return `${(w / 2 + p[0] * k * scale).toFixed(1)},${(h / 2 - p[1] * k * scale).toFixed(1)}`;
  };
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const a = vv[i][j];
      const b = vv[i + 1][j];
      const c = vv[i + 1][j + 1];
      const d = vv[i][j + 1];
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let nx = e1[1] * e2[2] - e1[2] * e2[1];
      let ny = e1[2] * e2[0] - e1[0] * e2[2];
      let nz = e1[0] * e2[1] - e1[1] * e2[0];
      const nl = Math.hypot(nx, ny, nz) || 1;
      const sg = nz >= 0 ? 1 : -1;
      nx = (nx / nl) * sg;
      ny = (ny / nl) * sg;
      nz = (nz / nl) * sg;
      const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const ramp = side === "fold" ? RAMP_FOLD : RAMP_PAPER;
      faces.push({ z: (a[2] + b[2] + c[2] + d[2]) / 4, d: [a, b, c, d].map(proj).join(" "), fill: shadeOf(ramp, 0.08 + lam * 0.9) });
    }
  faces.sort((x, y) => x.z - y.z);
  return (
    <svg className={className} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {faces.map((f, i) => (
        <polygon key={i} points={f.d} fill={f.fill} stroke={f.fill} strokeWidth={0.8} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** A still corner fold, for templates. */
export function StaticFold({ w, h, c, p, fill = "var(--surface)", className, children }: { w: number; h: number; c: V; p: V; fill?: string; className?: string; children?: React.ReactNode }) {
  const g = foldRect(w, h, c, p);
  const gid = `cr-sf-${Math.round(w)}-${Math.round(h)}-${Math.round(p[0])}`;
  return (
    <div className={`cr-staticfold ${className ?? ""}`} style={{ width: w, height: h }}>
      <div className="cr-staticfold-face" style={{ clipPath: cssPoly(g.visible), background: fill }}>
        {children}
      </div>
      {g.flap && (
        <svg width={w} height={h} className="cr-staticfold-flap" aria-hidden>
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={g.m[0]} y1={g.m[1]} x2={g.tip[0]} y2={g.tip[1]}>
              <stop offset="0" stopColor="#4fcda6" />
              <stop offset="0.18" stopColor="#00a67c" />
              <stop offset="1" stopColor="#008a68" />
            </linearGradient>
            <filter id={`${gid}-s`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={Math.max(4, w / 160)} />
            </filter>
          </defs>
          <polygon points={poly(g.flap)} transform={`translate(${w / 220} ${w / 120})`} fill="rgba(10,10,8,.3)" filter={`url(#${gid}-s)`} />
          <polygon points={poly(g.flap)} fill={`url(#${gid})`} />
        </svg>
      )}
    </div>
  );
}
