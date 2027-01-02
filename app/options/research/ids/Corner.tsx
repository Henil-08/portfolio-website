"use client";

// A paper's moving picture, in the top right corner of its box. It blurs and fades into the box at its left
// and bottom (ids.css).
import { useEffect, useRef } from "react";
import { play } from "../art/wheel";
import { H, SCENES, W } from "./scenes";

export default function Corner({ id, face }: { id: string; face: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!;
    const g = c.getContext("2d")!;
    const card = c.closest("article")!;
    const now = { t: 3.1, on: 0, x: W / 2, face: getComputedStyle(c).fontFamily };
    let over = false;
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      over = e.type !== "pointerleave";
      now.x = ((e.clientX - b.left) / b.width) * W;
    };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", move);
    document.fonts.load(`40px ${now.face}`);
    const stop = play(c, (dt) => {
      const dpr = Math.min(2, devicePixelRatio);
      const [w, h] = [Math.round(c.clientWidth * dpr), Math.round(c.clientHeight * dpr)];
      if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h];
      now.on += (+over - now.on) * (1 - Math.exp(-dt * 8));
      // it livens up when you point at it
      now.t += dt * (0.8 + 0.5 * now.on);
      const k = Math.max(w / W, h / H);
      g.setTransform(k, 0, 0, k, w - W * k, 0);
      SCENES[id](g, now);
    });
    return () => {
      stop();
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", move);
    };
  }, [id]);
  return (
    <div className="id" aria-hidden="true">
      <canvas ref={cv} className={face} />
      <i />
    </div>
  );
}
