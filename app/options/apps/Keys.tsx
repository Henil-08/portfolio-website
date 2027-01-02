"use client";

// D: seven keys on a pad of metal (scripts/films/keys.py). Point at one, or press 1 to 7, and it goes down. The
// pad is one picture with every key up; a key on its way down is a strip of six, cut to its own place.
import { useEffect, useState } from "react";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { apps, TITLE } from "./apps";
import places from "./places.json";

const STEPS = 6;
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

export default function Keys() {
  const [at, setAt] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  if (at !== null && at !== last) setLast(at);
  useEffect(() => {
    // at first a hand runs over them, from left to right
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const roll: number[] = [];
    const pad = document.querySelector(".ky")!;
    const see = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        see.disconnect();
        if (!still) for (let i = 0; i <= apps.length; i++) roll.push(window.setTimeout(() => setAt(i < apps.length ? i : null), 500 + i * 115));
      },
      { threshold: 0.6 },
    );
    see.observe(pad);
    const keys = (e: KeyboardEvent) => {
      const n = +e.key - 1;
      if (e.metaKey || e.ctrlKey || e.altKey || !apps[n]) return;
      setAt(e.type === "keydown" ? n : null);
    };
    addEventListener("keydown", keys);
    addEventListener("keyup", keys);
    return () => {
      see.disconnect();
      roll.forEach(clearTimeout);
      removeEventListener("keydown", keys);
      removeEventListener("keyup", keys);
    };
  }, []);
  useEffect(
    () =>
      rig((M) => {
        const strips = [...document.querySelectorAll<HTMLElement>(".ky button i")].map((el) => ({ el, u: 0, v: 0 }));
        const pad = document.querySelector(".ky")!;
        const drops = twoDrops(M, 1.2);
        return (dt) => {
          strips.forEach((s) => {
            const down = s.el.parentElement!.dataset.on === "";
            const step = Math.min(dt, 0.02);
            s.v += (((down ? 1 : 0) - s.u) * (down ? 900 : 420) - s.v * (down ? 50 : 30)) * step;
            s.u = M.still ? +down : Math.max(0, Math.min(1, s.u + s.v * step));
            const f = Math.round(s.u * STEPS);
            s.el.style.opacity = f ? "1" : "0";
            s.el.style.backgroundPositionY = `${(Math.max(0, f - 1) / (STEPS - 1)) * 100}%`;
          });
          const r = pad.querySelector("[data-last] span")!.getBoundingClientRect();
          const s = innerWidth > 820 ? 1 : 0.7;
          const y = r.bottom + 17 * s + M.sy;
          drops([[r.left + r.width / 2 - 13, y, 7 * s], [r.left + r.width / 2 + 13, y, 7 * s]], dt);
        };
      }),
    [],
  );
  return (
    <section className="ap" id="apps">
      <Spare />
      <h2>
        <Loose text={TITLE} />
      </h2>
      <div className="ky">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/options/keys/up.webp" alt="" width={2560} height={760} draggable={false} />
        {apps.map((a, i) => {
          const [x0, y0, x1, y1] = places[i];
          return (
            <button
              key={a.id}
              type="button"
              aria-label={a.name}
              data-on={i === at ? "" : undefined}
              data-last={i === last ? "" : undefined}
              style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) }}
              onPointerEnter={() => setAt(i)}
              onPointerDown={() => setAt(i)}
              onPointerLeave={() => setAt(null)}
              onFocus={() => setAt(i)}
              onBlur={() => setAt(null)}
            >
              <i style={{ backgroundImage: `url(/options/keys/${a.id}.webp)`, backgroundSize: `100% ${STEPS * 100}%` }} />
              <span aria-hidden="true">{a.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
