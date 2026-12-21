"use client";

// Small live canvases of Tuck for the book: model sheet, faces, moves, UI states, templates.
// One shared twelve-a-second clock drives them all and a canvas only draws while it is on screen.
import { useEffect, useRef } from "react";
import { drawTuck, fit, reduced, sub } from "./draw";
import { frameAt, type Paint, type Pose, type View } from "./rig";

export type Step = { anim: string; expr?: string; dur: number; dx?: number; flip?: boolean };

export type PuppetProps = {
  anim?: string;
  expr?: string;
  /** play these in order, forever (overrides anim) */
  steps?: Step[];
  pose?: Pose;
  view?: View;
  /** CSS pixels per unit */
  scale?: number;
  /** canvas size in units */
  w?: number;
  h?: number;
  /** where his feet stand, in units from the top left */
  fx?: number;
  fy?: number;
  flip?: boolean;
  mono?: string;
  paint?: Partial<Paint>;
  blink?: boolean;
  /** false lays the paper the same way every frame */
  boil?: boolean;
  className?: string;
  label?: string;
};

export default function Puppet({
  anim = "idle", expr, steps, pose, view, scale = 4, w = 30, h = 40, fx = 15, fy = 36, flip = false, mono, paint, blink = true, boil = true, className, label,
}: PuppetProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const W = w * scale;
    const H = h * scale;
    const still = reduced();
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "120px" });
    io.observe(c);
    const total = steps ? steps.reduce((a, s) => a + s.dur, 0) : 0;

    const paintAt = (t: number, n: number) => {
      const ctx = fit(c, W, H);
      ctx.clearRect(0, 0, W, H);
      let p: Pose;
      let e = expr;
      let fl = flip;
      let dx = 0;
      if (steps) {
        let tt = t % total;
        let i = 0;
        let moved = 0;
        while (tt > steps[i].dur) {
          moved += (steps[i].dx ?? 0) * steps[i].dur;
          tt -= steps[i].dur;
          i++;
        }
        const s = steps[i];
        p = frameAt(s.anim, tt);
        e = s.expr ?? e;
        fl = s.flip ?? fl;
        dx = moved + (s.dx ?? 0) * tt;
      } else p = pose ?? frameAt(anim, t);
      if (!e && blink && !steps && !pose?.expr && (t % 3.7 < 0.17 || t % 5.3 < 0.09)) {
        const cur = p.expr ?? "calm";
        if (cur === "calm") e = "blink";
      }
      drawTuck(ctx, p, (fx + dx) * scale, fy * scale, scale, { flip: fl, expr: e, view, mono, paint, n: still || !boil ? 0 : n });
    };

    paintAt(0, 0);
    if (still || (pose && !blink)) return () => io.disconnect();
    const off = sub((t, n) => visible && paintAt(t, n));
    return () => {
      off();
      io.disconnect();
    };
  }, [anim, expr, steps, pose, view, scale, w, h, fx, fy, flip, mono, paint, blink, boil]);

  return (
    <canvas
      ref={ref}
      className={`tp-puppet ${className ?? ""}`}
      style={{ width: w * scale, height: h * scale }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
