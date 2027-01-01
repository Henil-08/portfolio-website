"use client";

// U. My story has a shape: flat ground, a dip, a steep climb, a jump over the sea, a washboard of
// interviews, and high ground at the end. It is one drawn line, and the drop rolls along it.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { type Homes, mix, newDrops, smooth } from "./metal";
import Picture from "./Picture";
import { light, sideways, stops, useSideways, Years } from "./sideways";
import { FULL, told } from "./tale";

// The land, left to right: x in units (a window is 800 of them high), y as a share of the window's height.
const LAND: [x: number, y: number][] = [[0, 0.76], [1290, 0.76], [1520, 0.86], [2010, 0.4], [2640, 0.4], [3290, 0.74], [3760, 0.74], [4180, 0.66], [4860, 0.66], [5250, 0.38], [6900, 0.38]];
const SEA = [2640, 3290];
const BUMPS = { from: 4210, to: 4830, n: 8, high: 0.045 };
const RATE = 1.5;
/** How high the land is, or over the sea how high the drop flies. */
const land = (x: number) => {
  const i = Math.max(0, Math.min(LAND.length - 2, LAND.findLastIndex(([a]) => a <= x)));
  const [[a, p], [b, q]] = [LAND[i], LAND[i + 1]];
  if (a === SEA[0]) {
    const u = (x - a) / (b - a);
    return mix(p, q, u) - 0.62 * u * (1 - u);
  }
  const bump = x > BUMPS.from && x < BUMPS.to ? BUMPS.high * Math.sin((Math.PI * BUMPS.n * (x - BUMPS.from)) / (BUMPS.to - BUMPS.from)) ** 2 : 0;
  return mix(p, q, smooth(a, b, x)) - bump;
};

// Where the words and the pictures are. `on` stands on the line, otherwise `y` is its top.
type Spot = { x: number; y: number; wide: number; size?: number; pic?: { x: number; w: number; h: number; y?: number } };
const SPOTS: Record<string, Spot> = {
  start: { x: 0, y: 0.19, wide: 380, size: 66, pic: { x: 420, w: 330, h: 240 } },
  car: { x: 830, y: 0.17, wide: 470, size: 54, pic: { x: 830, w: 400, h: 250 } },
  found: { x: 1330, y: 0.34, wide: 420, size: 54 },
  startup: { x: 2030, y: 0.47, wide: 380, size: 44, pic: { x: 2440, w: 220, h: 270, y: 0.47 } },
  boston: { x: 2790, y: 0.66, wide: 400, size: 50, pic: { x: 3330, w: 390, h: 270 } },
  taught: { x: 3790, y: 0.24, wide: 330, size: 54, pic: { x: 3800, w: 0, h: 0 } },
  interviews: { x: 4250, y: 0.3, wide: 480, size: 66 },
  interned: { x: 4960, y: 0.63, wide: 330, size: 44, pic: { x: 5290, w: 270, h: 220, y: 0.45 } },
  now: { x: 5640, y: 0.46, wide: 760, size: 84 },
};
const scale = () => (innerWidth > 820 ? innerHeight / 800 : Math.min(0.74, innerHeight / 1000));
/** How long the land is: it ends with the last sentence wholly in the window. */
const longOf = () => SPOTS.now.x + Math.min(860, innerWidth / scale());
const edgeOf = () => (innerWidth > 820 ? 44 : 20);
const atOf = (id: string) => {
  const s = scale();
  return (SPOTS[id].x * s) / (longOf() * s - 2 * edgeOf());
};

export default function Hills() {
  useSideways(RATE);
  const [see, setSee] = useState<{ s: number; H: number; e: number; long: number; most: number } | null>(null);
  useEffect(() => {
    const fit = () => setSee({ s: scale(), H: innerHeight, e: edgeOf(), long: longOf(), most: innerWidth - 2 * edgeOf() });
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  const { s, H, e, long, most } = see ?? { s: 1, H: 800, e: 44, long: 6500, most: 1192 };
  const draw = (from: number, to: number) => {
    let d = "";
    for (let x = from; x <= to; x += 6) d += `${d ? "L" : "M"}${(e + x * s).toFixed(1)} ${(land(Math.min(x, to - 0.01)) * H).toFixed(1)}`;
    return d;
  };
  return (
    <section className="tl hz hl" id="experience">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="hz-row" style={{ width: long * s }}>
          <svg width={long * s} height={H} aria-hidden="true">
            <path d={draw(-e / s - 10, SEA[0])} />
            <path d={draw(SEA[1], long)} />
          </svg>
          {told.map((t) => {
            const { x, y, wide, size = 54, pic } = SPOTS[t.id];
            const m = pic?.w ? stops.find((q) => q.id === t.pic) : null;
            return (
              <div key={t.id}>
                <div className="hl-at" style={{ left: e + x * s, top: y * H, width: Math.min(most, wide * s) }}>
                  <p className="hl-say" style={{ fontSize: size * s }}>
                    {t.say}.
                  </p>
                  {t.id === "now" ? (
                    <a className="btn" href={FULL}>
                      See everything I did
                    </a>
                  ) : null}
                </div>
                {m && pic ? (
                  <div className="hl-pic" style={{ left: e + pic.x * s, width: pic.w * s, height: pic.h * s, top: pic.y ? pic.y * H : land(pic.x + 5) * H - pic.h * s }}>
                    <Picture m={m} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        <Years all={told.flatMap((t) => (t.tab ? [{ tab: t.tab, at: () => atOf(t.id) }] : []))} />
      </div>
    </section>
  );
}

export function hillsStep(M: Metal) {
  const move = sideways(M);
  const pin = document.querySelector<HTMLElement>(".hz-pin")!;
  const [drop] = newDrops(M, 1);
  return (dt: number): Homes => {
    const { u, x, px, edge } = move(dt);
    const s = scale();
    const H = innerHeight;
    const r = innerWidth > 820 ? 17 : 13;
    const at = (x + px - edge) / s;
    const slope = ((land(at + 2) - land(at - 2)) * H) / (4 * s);
    const n = Math.hypot(1, slope);
    Object.assign(drop, { x: px + (slope / n) * r, y: pin.getBoundingClientRect().top + M.sy + land(at) * H - r / n - 1, r });
    light(
      u,
      told.filter((t) => t.tab).map((t) => atOf(t.id)),
    );
    return [[px, 0, 0], [px, 0, 0]];
  };
}
