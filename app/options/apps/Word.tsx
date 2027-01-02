"use client";

// C: the name of an app is the metal. It melts from one into the next by itself, and into the one you point at.
// The two drops are the dots of its i's, or its full stop when it has none.
import { useEffect, useState } from "react";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { apps, LEAN, TITLE } from "./apps";

const LETTERS = [...new Set(apps.map((a) => a.name.replace(" ", "")).join(""))].join("");
/** the longest name's length: the others leave letters out */
const LONG = Math.max(...apps.map((a) => a.name.length));
const FIRST = apps.find((a) => a.name.length === LONG && !a.name.includes(" "))!.name;

export default function Word() {
  const [at, setAt] = useState(1);
  const [mine, setMine] = useState(false);
  useEffect(() => {
    if (mine || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = setInterval(() => setAt((i) => (i + 1) % apps.length), 2600);
    return () => clearInterval(next);
  }, [mine]);
  useEffect(
    () =>
      rig((M) => {
        const el = document.querySelector<HTMLElement>(".wd-metal")!;
        const word = M.words.find((w) => w.el === el)!;
        const drops = twoDrops(M, 1.1);
        let since = 0;
        for (const l of word.letters) {
          l.dur = 0.55;
          l.dot!.free = true;
          if (!M.still) l.grow = 0;
        }
        return (dt) => {
          const r = el.getBoundingClientRect();
          word.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
          if (since || r.top < innerHeight * 0.8) since += dt;
          const want = el.dataset.want!;
          const ease = (v: number) => (M.still ? 1 : 1 - Math.exp(-dt * v));
          let last = word.letters[0];
          word.letters.forEach((l, i) => {
            const c = want[i];
            const here = c && c !== " ";
            l.k += ((here ? 1 : c ? 0.38 : 0) - l.k) * ease(10);
            const up = here && (M.still || since > i * 0.06) ? 1 : 0;
            l.grow = M.still ? up : l.grow + Math.max(-dt * 4.5, Math.min(dt * 3, up - l.grow));
            if (here) last = l;
            if (here && c !== (l.cb ?? l.ch) && (l.t >= 1 || M.still)) {
              l.t = 1;
              M.redraw(l, c);
              if (M.still) l.t = 1;
              else M.hit(l.x + (l.w * word.em) / 2, l.y - word.em * 0.35 - M.sy, word.em * 0.16, 0.5);
            }
          });
          M.layout(word);
          const dots = word.letters.filter((l, i) => want[i] === "i" && l.dot!.r > 0).map((l) => l.dot!);
          const { em } = word;
          const stop = { x: last.x + last.w * em + em * 0.1, y: last.y - em * 0.085, r: em * 0.085 };
          const [a, b] = dots.length ? [dots[0], dots[1] ?? { ...dots[0], r: dots[0].r * 0.6 }] : [stop, { ...stop, r: stop.r * 0.6 }];
          drops([[a.x, a.y, since || M.still ? a.r : 0], [b.x, b.y, since || M.still ? b.r : 0]], dt);
        };
      }),
    [],
  );
  const name = apps[at].name;
  return (
    <section className="ap wd" id="apps" data-chars={LETTERS}>
      <Spare />
      <h2>
        <Loose text={TITLE} />
      </h2>
      <div className="wd-metal" data-metal={FIRST} data-want={name} data-deep="" />
      <ul onPointerLeave={() => setMine(false)}>
        {apps.map((a, i) => (
          <li key={a.id}>
            <button
              type="button"
              aria-label={a.name}
              data-on={i === at ? "" : undefined}
              style={{ "--lean": `${LEAN[i]}deg` } as React.CSSProperties}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setAt(i);
                setMine(true);
              }}
              onFocus={() => (setAt(i), setMine(true))}
              onBlur={() => setMine(false)}
              onClick={() => (setAt(i), setMine(true))}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.src} alt="" draggable={false} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
