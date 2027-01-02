"use client";

// The steering wheel the three options share. It steers itself until you take it, as the patent does: the
// motor drives it, and comes off when a person wants to drive.
import { useEffect, useRef, useState } from "react";

/** `a` is its angle in radians, `off` how far the belt has come off, `bend` the road it is following. */
export const wheel = { a: 0, v: 0, to: 0, off: 0, mine: false, bend: 0 };

/** How much the road bends at a moment, -1 to 1. */
export const bendAt = (t: number) => Math.sin(t * 0.62) * 0.62 + Math.sin(t * 1.43 + 1) * 0.38;

/** Call once a frame. */
export function turn(dt: number, t: number, still = false) {
  const w = wheel;
  w.bend = bendAt(t);
  if (still) return Object.assign(w, { a: w.mine ? w.to : 0.35, v: 0, off: +w.mine, bend: 0.3 });
  const step = Math.min(dt, 0.02);
  w.v += (((w.mine ? w.to : w.bend * 1.25) - w.a) * 70 - w.v * 12) * step;
  w.a += w.v * step;
  w.off += (+w.mine - w.off) * (1 - Math.exp(-dt * 7));
}

/** Everything a picture of the wheel needs: put `hold` on its panel, and `press` on the button. */
export function useWheel() {
  const [mine, setMine] = useState(false);
  const from = useRef<{ x: number; a: number } | null>(null);
  useEffect(() => {
    wheel.mine = mine;
    if (mine) wheel.to = wheel.a;
  }, [mine]);
  useEffect(() => () => void Object.assign(wheel, { mine: false, to: 0 }), []);
  return {
    mine,
    hold: {
      "data-mine": mine ? "" : undefined,
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if ((e.target as Element).closest("button")) return;
        from.current = { x: e.clientX, a: wheel.a };
        e.currentTarget.setPointerCapture(e.pointerId);
        setMine(true);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (from.current) wheel.to = Math.max(-2.4, Math.min(2.4, from.current.a + (e.clientX - from.current.x) / 110));
      },
      onPointerUp: () => (from.current = null),
      onPointerCancel: () => (from.current = null),
    },
    press: {
      onClick: () => setMine(!mine),
      onKeyDown: (e: React.KeyboardEvent) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (way && mine) wheel.to = Math.max(-2.4, Math.min(2.4, wheel.to + way * 0.3));
      },
      children: mine ? "Let it steer" : "Take the wheel",
    },
  };
}

/** Runs `draw` every frame while `el` is on screen, once if the visitor wants no movement. */
export function play(el: Element, draw: (dt: number, t: number, still: boolean) => void) {
  let id = 0;
  let was = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame = (now: number) => {
    draw(was ? Math.min(0.05, (now - was) / 1000) : 0, now / 1000, still);
    was = now;
    id = still ? 0 : requestAnimationFrame(frame);
  };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    was = 0;
    if (e.isIntersecting) id = requestAnimationFrame(frame);
  });
  seen.observe(el);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(id);
  };
}

/** A belt around two wheels: where it leaves each one. */
export function belt(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
  const way = Math.atan2(y1 - y0, x1 - x0);
  const lean = Math.acos((r0 - r1) / Math.hypot(x1 - x0, y1 - y0));
  const on = (x: number, y: number, r: number, a: number) => `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
  const [p, q] = [way + lean, way - lean];
  return `M${on(x0, y0, r0, p)}A${r0} ${r0} 0 1 1 ${on(x0, y0, r0, q)}L${on(x1, y1, r1, q)}A${r1} ${r1} 0 0 1 ${on(x1, y1, r1, p)}Z`;
}
