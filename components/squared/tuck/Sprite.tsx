"use client";

// Small live canvases of Tuck: model sheets, faces, moves, UI states, templates.
// One shared clock drives them all and a canvas only draws while it is on screen. By default he
// is drawn as a sticker (white die-cut edge); the CSS gives every sprite canvas its paper shadow.
import { useEffect, useRef } from "react";
import { cells, fit, frameAt, reduced, sub, tuck, type Paint } from "./draw";
import { ANIM, type Cell, type Frame } from "./sprites";

export type Step = { anim: string; expr?: string; dur: number; dx?: number; flip?: boolean };

export type SpriteProps = {
  anim?: string;
  expr?: string;
  /** play these in order, forever (overrides anim) */
  steps?: Step[];
  frame?: Frame;
  scale?: number;
  w?: number;
  h?: number;
  ox?: number;
  oy?: number;
  flip?: boolean;
  mono?: string;
  paint?: Paint;
  sticker?: boolean;
  /** only cells with y <= crop are drawn (for head crops) */
  crop?: number;
  /** extra pixels drawn under (before) Tuck, in cell coords; may animate */
  props?: (t: number) => Cell[];
  over?: (t: number) => Cell[];
  blink?: boolean;
  /** draw Tuck himself. Off draws only `props` and `over`: a scene he can walk into. Default on. */
  figure?: boolean;
  className?: string;
  label?: string;
};

/**
 * One small canvas of Tuck, at a whole-number scale. Plays an animation, a list of steps, or holds
 * a single frame. Still under reduced motion.
 */
export default function Sprite({
  anim = "idle", expr, steps, frame, scale = 4, w = 26, h = 28, ox = 2, oy = 5, flip = false, mono, paint, sticker = true, crop, props, over, blink = true, figure = true, className, label,
}: SpriteProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const W = w * scale;
    const H = h * scale;
    const still = reduced();
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(c);
    const total = steps ? steps.reduce((a, s) => a + s.dur, 0) : 0;

    const paintAt = (t: number) => {
      const ctx = fit(c, W, H);
      ctx.clearRect(0, 0, W, H);
      let f: Frame;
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
        f = frameAt(s.anim, tt);
        e = s.expr ?? e;
        fl = s.flip ?? fl;
        dx = Math.round(moved + (s.dx ?? 0) * tt);
      } else f = frame ?? frameAt(anim, t);
      if (!e && blink && !frame?.expr && (t % 3.7 < 0.12 || t % 5.3 < 0.1) && !steps) e = (f.expr ?? "calm") === "one" ? undefined : "blink";
      if (frame?.expr && !e) e = frame.expr;
      if (props) cells(ctx, props(t), ox * scale, oy * scale, scale, { paint, mono });
      const list = (crop != null ? { ...f, cells: f.cells.filter((q) => q.y <= crop) } : f) as Frame;
      if (figure) tuck(ctx, list, (ox + dx) * scale, oy * scale, scale, { flip: fl, expr: e, mono, paint, sticker });
      if (over) cells(ctx, over(t), ox * scale, oy * scale, scale, { paint, mono });
    };

    paintAt(0);
    if (still || (frame && !blink) || (!figure && !over)) return () => io.disconnect();
    const off = sub((t) => visible && paintAt(t));
    return () => {
      off();
      io.disconnect();
    };
  }, [anim, expr, steps, frame, scale, w, h, ox, oy, flip, mono, paint, sticker, crop, props, over, blink, figure]);

  return <canvas ref={ref} className={`sq-sprite ${className ?? ""}`} style={{ width: w * scale, height: h * scale }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export const fpsOf = (a: string) => ANIM[a]?.fps ?? 0;
export const framesOf = (a: string) => ANIM[a]?.frames.length ?? 0;
