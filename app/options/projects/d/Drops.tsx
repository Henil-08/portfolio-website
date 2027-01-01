"use client";

// D. Ten drops of mercury, one for each project. They float, lean away from the pointer, and join when
// you push two together. Press one and it opens; the others line up underneath.
import { useEffect, useRef, useState } from "react";
import type { Drop } from "@/components/metal/engine";
import Media from "../Media";
import { projects, rig, slab } from "../rig";
import Story from "../Story";

const SIZE = [1.1, 0.92, 1.02, 0.86, 1.06, 0.9, 1.12, 0.88, 1, 0.95];

export default function Drops() {
  const [open, setOpen] = useState<number | null>(null);
  const now = useRef<number | null>(null);
  const held = useRef<{ i: number; x: number; y: number; moved: number } | null>(null);
  useEffect(() => {
    now.current = open;
  }, [open]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 19);
        const box = document.querySelector<HTMLElement>(".d")!;
        const buttons = [...document.querySelectorAll<HTMLElement>(".d-drop")];
        const all: Drop[] = projects.map(() => ({ x: innerWidth / 2, y: box.offsetTop + innerHeight * 0.5, r: 0, vx: 0, vy: 0 }));
        M.drops.push(...all);
        let last: number | null = null;
        return (dt, t) => {
          const W = innerWidth;
          const H = box.offsetHeight;
          const small = W <= 820;
          const top = box.offsetTop;
          const at = now.current;
          const cols = small ? 2 : 5;
          const rows = projects.length / cols;
          const R = small ? Math.min(40, H * 0.048) : Math.min(68, H * 0.083, W * 0.05);
          const px = M.pointer.x;
          const py = M.pointer.y + M.sy;
          all.forEach((d, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const k = Math.sin(i * 12.9) * 0.5;
            let x = W * (small ? 0.27 + c * 0.46 : 0.12 + c * 0.19) + k * (small ? 14 : 40);
            let y = top + (small ? H * 0.2 + (r * H * 0.76) / rows : H * 0.345 + r * H * 0.335) + Math.cos(i * 7.7) * (small ? 8 : 24);
            let size = R * SIZE[i];
            if (at !== null) {
              // in line underneath, with the open one out of the way
              x = small ? W * 0.5 + (i - 4.5) * Math.min(33, W / 11.5) : W * 0.5 + (i - 4.5) * Math.min(114, W / 11);
              y = top + (small ? 86 : H - 92);
              size = i === at ? 0 : small ? 8 : 20;
            } else if (!M.still) {
              x += Math.sin(t * 0.5 + i * 2.1) * 9;
              y += Math.cos(t * 0.43 + i * 1.7) * 8;
            }
            const h = held.current;
            if (h?.i === i && h.moved > 6) {
              x = h.x;
              y = h.y + M.sy;
            } else if (at === null && !M.still) {
              const away = Math.hypot(d.x - px, d.y - py);
              const reach = R * 2.6;
              // the one under the pointer stays put, so it can be pressed
              if (away > d.r && away < reach) {
                x += ((d.x - px) / away) * (reach - away) * 0.35;
                y += ((d.y - py) / away) * (reach - away) * 0.35;
              }
            }
            if (M.still) Object.assign(d, { x, y, r: size });
            const s = h?.i === i && h.moved > 6 ? 260 : 46;
            const f = h?.i === i && h.moved > 6 ? 22 : 8.5;
            d.vx += ((x - d.x) * s - d.vx * f) * dt;
            d.vy += ((y - d.y) * s - d.vy * f) * dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.r += (size - d.r) * (1 - Math.exp(-dt * (size < d.r ? 9 : 4)));
            const q = Math.max(d.r, small ? 15 : 20);
            const b = buttons[i].style;
            b.width = b.height = `${q * 2}px`;
            b.transform = `translate(${d.x - q}px,${d.y - top - q}px)`;
          });
          if (last !== at && at !== null) M.hit(all[at].x, all[at].y - M.sy, 140, 1.6);
          last = at;
          pour(at === null ? null : document.querySelector(".d-card"), dt, t);
        };
      }),
    [],
  );

  const p = open === null ? null : projects[open];
  return (
    <section className={p ? "d open" : "d"}>
      <div id="spare" data-metal="o" />
      <h2 className="d-say">Ten things I&apos;ve built. Pick one.</h2>
      {projects.map((q, i) => (
        <button
          key={q.slug}
          className="d-drop"
          aria-pressed={i === open}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = { i, x: e.clientX, y: e.clientY, moved: 0 };
          }}
          onPointerMove={(e) => {
            const h = held.current;
            if (h?.i !== i) return;
            h.moved += Math.hypot(e.clientX - h.x, e.clientY - h.y);
            h.x = e.clientX;
            h.y = e.clientY;
          }}
          onPointerCancel={() => (held.current = null)}
          onClick={() => {
            // a throw isn't a press
            const thrown = (held.current?.moved ?? 0) > 6;
            held.current = null;
            if (!thrown) setOpen(i);
          }}
        >
          <span>{q.short}</span>
        </button>
      ))}
      {p ? (
        <article className="d-card" key={p.slug}>
          <div className="d-text">
            <Story p={p}>
              <button className="pill" onClick={() => setOpen(null)}>
                Close
              </button>
            </Story>
          </div>
          <Media p={p} />
        </article>
      ) : null}
    </section>
  );
}
