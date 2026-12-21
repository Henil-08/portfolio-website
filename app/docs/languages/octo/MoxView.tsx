"use client";

import { useEffect, useRef } from "react";
import { FX, Octo, rgb, type Mood } from "./mox";
import { SCRIPTS, type Scene } from "./scripts";
import { addTicker, prefersReduced } from "./ticker";

type Props = {
  mood?: Mood;
  script?: keyof typeof SCRIPTS;
  /** head size as a fraction of the canvas height */
  size?: number;
  /** home position, as fractions of the canvas */
  at?: [number, number];
  yaw?: number;
  tilt?: number;
  silhouette?: string;
  bg?: string;
  seed?: number;
  className?: string;
  label?: string;
};

const AT: [number, number] = [0.5, 0.45];

// A puppet: a live canvas with its own Mox, running one script. Reacts to the pointer inside it.
export default function MoxView({ mood = "calm", script = "look", size = 0.16, at = AT, yaw = 0, tilt = 0, silhouette, bg, seed = 1, className, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ax, ay] = at;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const o = new Octo(seed);
    o.reduced = prefersReduced();
    o.snapMood(mood);
    o.yaw = yaw;
    o.tilt = tilt;
    if (silhouette) o.silhouette = silhouette;
    if (bg) o.bg = rgb(bg);
    const fx = new FX();
    const S = SCRIPTS[script];
    let w = 0;
    let h = 0;
    let started = false;
    const sc: Scene = { w: 0, h: 0, t: 0, dt: 0, fx, ctx, px: 0, py: 0, pin: false, bx: 0, by: 0, mood };

    const size_ = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      const box = cv.getBoundingClientRect();
      const k = w ? box.width / w : 1;
      const dpr = Math.min(2, window.devicePixelRatio || 1) * Math.max(1, k);
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(cv.width / Math.max(1, w), 0, 0, cv.height / Math.max(1, h), 0, 0);
      o.s = h * size;
      sc.w = w;
      sc.h = h;
      sc.bx = w * ax;
      sc.by = h * ay;
      if (!started) {
        o.x = sc.bx;
        o.y = sc.by;
      }
    };
    size_();
    const ro = new ResizeObserver(size_);
    ro.observe(cv);

    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const k = r.width / Math.max(1, w);
      sc.px = (e.clientX - r.left) / k;
      sc.py = (e.clientY - r.top) / k;
      sc.pin = sc.px > -40 && sc.py > -40 && sc.px < w + 40 && sc.py < h + 40;
    };
    window.addEventListener("pointermove", move, { passive: true });

    const tk = addTicker((dt) => {
      sc.t += o.reduced ? dt * 0.5 : dt;
      sc.dt = dt;
      if (!started) {
        S.setup?.(o, sc);
        started = true;
      }
      S.frame?.(o, sc);
      if (!S.frame) {
        o.x = sc.bx;
        o.y = sc.by;
      }
      o.update(dt);
      fx.update(dt);
      ctx.clearRect(0, 0, w, h);
      S.under?.(o, sc);
      fx.draw(ctx);
      o.draw(ctx);
      S.over?.(o, sc);
    });
    const io = new IntersectionObserver(([en]) => tk.set(en.isIntersecting), { rootMargin: "120px" });
    io.observe(cv);
    return () => {
      tk.remove();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [mood, script, size, ax, ay, yaw, tilt, silhouette, bg, seed]);

  return <canvas ref={ref} className={className ?? "oc-view"} aria-label={label} role={label ? "img" : undefined} />;
}
