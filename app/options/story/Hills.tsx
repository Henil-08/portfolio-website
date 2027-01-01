"use client";

// U. My story has a shape, and my car drives it: see land.ts for the ground and ride.ts for the car.
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { CAR, DROP, PLANE, WHEEL } from "@/components/metal/shapes";
import { flight, land, SEA } from "./land";
import { type Homes, smooth } from "./metal";
import Picture from "./Picture";
import { pour, ride, years } from "./ride";
import { goTo, light, sideways, stops, useSideways } from "./sideways";
import { FULL, told } from "./tale";

const RATE = 1.7;
const still = (id: string) => <Picture m={stops.find((q) => q.id === id)!} />;
const clip = (src: string, poster: string, alt: string) => <video src={src} poster={poster} aria-label={alt} autoPlay muted loop playsInline />;

// Where the words and the pictures are. A picture stands on the line, or has a top, `y`.
type Pic = { x: number; w: number; h: number; y?: number; show: React.ReactNode };
const SPOTS: Record<string, { x: number; y: number; wide: number; size?: number; pics?: Pic[] }> = {
  start: { x: 0, y: 0.19, wide: 380, size: 66, pics: [{ x: 420, w: 330, h: 240, show: still("nirma") }] },
  car: {
    x: 880,
    y: 0.15,
    wide: 520,
    pics: [{ x: 880, w: 470, h: 313, show: <Image src="/story/car.jpg" alt="Our off-road car, number E14, taking a mound of dirt at speed" loading="eager" fill sizes="(max-width: 820px) 90vw, 50vw" /> }],
  },
  steer: { x: 1410, y: 0.15, wide: 430, pics: [{ x: 1410, w: 360, h: 220, show: clip("/projects/solar-vehicle/cones.mp4", "/projects/solar-vehicle/cones.jpg", "The detector boxing cones on the test track") }] },
  found: { x: 1880, y: 0.15, wide: 420 },
  startup: { x: 2580, y: 0.47, wide: 400, size: 44 },
  laser: {
    x: 3020,
    y: 0.47,
    wide: 640,
    size: 44,
    pics: [
      { x: 3020, w: 356, h: 200, y: 0.625, show: clip("/story/helios.mp4", "/story/helios-clip.jpg", "Helios on a badminton court: its green laser shows a player where to step next") },
      { x: 3392, w: 176, h: 200, y: 0.625, show: <Helios /> },
    ],
  },
  boston: { x: 3640, y: 0.66, wide: 420, size: 50, pics: [{ x: 4850, w: 390, h: 270, show: still("boston") }] },
  taught: { x: 5290, y: 0.24, wide: 330 },
  interviews: { x: 5740, y: 0.17, wide: 480, size: 66 },
  interned: { x: 6430, y: 0.17, wide: 330, size: 44, pics: [{ x: 6430, w: 280, h: 200, show: still("interviews") }] },
  now: { x: 7190, y: 0.24, wide: 860, size: 66 },
};

function Helios() {
  return (
    <span className="hl-dev">
      <Image src="/story/helios.webp" alt="Helios, a black column with two eyes on a head that turns" width={301} height={472} />
    </span>
  );
}

const scale = () => (innerWidth > 820 ? innerHeight / 800 : Math.min(0.74, innerHeight / 1000));
const edgeOf = () => (innerWidth > 820 ? 44 : 20);
/** Size of the last word, in pixels per em. */
const bigOf = () => Math.min(250 * scale(), (innerWidth - 2 * edgeOf()) / 3.75);
/** How long the land is: it ends with the last word wholly in the window. */
const longOf = () => SPOTS.now.x + Math.min(1010, innerWidth / scale());
const atOf = (id: string) => {
  const s = scale();
  return (SPOTS[id].x * s) / (longOf() * s - 2 * edgeOf());
};
const tabs = told.filter((t) => t.tab);

export default function Hills() {
  useSideways(RATE);
  const [see, setSee] = useState({ s: 1, H: 800, e: 44, long: 8200, most: 1192, big: 250 });
  useEffect(() => {
    const fit = () => setSee({ s: scale(), H: innerHeight, e: edgeOf(), long: longOf(), most: innerWidth - 2 * edgeOf(), big: bigOf() });
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  const { s, H, e, long, most, big } = see;
  const ground = (from: number, to: number) => {
    let d = "";
    for (let x = from; x <= to; x += 6) d += `${d ? "L" : "M"}${(e + x * s).toFixed(1)} ${(land(Math.min(x, to - 0.01)) * H).toFixed(1)}`;
    return d;
  };
  // the way the plane goes
  let route = "";
  for (let i = 2; i <= 198; i++) {
    const [x, y] = flight(i / 200, s, most + 2 * e, H);
    route += `${route ? "L" : "M"}${(e + x * s).toFixed(1)} ${(y - 50 * s * smooth(0, 0.2, i / 200) * smooth(1, 0.8, i / 200)).toFixed(1)}`;
  }
  return (
    <section className="tl hz hl" id="experience">
      <div id="spare" data-metal="o" data-chars={DROP + CAR + WHEEL + PLANE} />
      <h2 className="sr">Experience</h2>
      <div className="hz-pin">
        <div className="hz-row" style={{ width: long * s }}>
          <svg width={long * s} height={H} aria-hidden="true">
            <path d={ground(-e / s - 10, SEA[0])} />
            <path className="route" d={route} />
            <path d={ground(SEA[1], long)} />
          </svg>
          {told.map((t) => {
            const { x, y, wide, size = 54, pics = [] } = SPOTS[t.id];
            const last = t.id === "now";
            return (
              <div key={t.id}>
                {pics.map((p) => (
                  <div key={p.x} className="hl-pic" style={{ left: e + p.x * s, width: p.w * s, height: p.h * s, top: p.y ? p.y * H : land(p.x + 5) * H - p.h * s }}>
                    {p.show}
                  </div>
                ))}
                <div className="hl-at" style={{ left: e + x * s, top: y * H, width: Math.min(most, wide * s) }}>
                  <p className="hl-say" style={{ fontSize: size * s }}>
                    {t.say}
                    {last ? <span className="sr"> Waters.</span> : null}
                  </p>
                </div>
                {last ? (
                  <>
                    <div className="big" data-metal="Waters" aria-hidden="true" style={{ left: e + x * s, top: land(x) * H - big * 0.72 - 3, height: big * 0.72, width: big * 3.7, fontSize: big }} />
                    <a className="btn" href={FULL} style={{ position: "absolute", left: e + x * s, top: land(x) * H }}>
                      See everything I did
                    </a>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="hz-years">
          {tabs.map((t) => (
            <button key={t.id} data-metal={t.tab} data-set="5" onClick={() => goTo(atOf(t.id))}>
              {t.tab}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function hillsStep(M: Metal) {
  const move = sideways(M);
  const pin = document.querySelector<HTMLElement>(".hz-pin")!;
  const go = ride(M);
  const word = pour(M);
  const year = years(M);
  return (dt: number): Homes => {
    const { u, x, px, edge } = move(dt);
    const s = scale();
    const at = (x + px - edge) / s;
    const top = pin.getBoundingClientRect().top + M.sy;
    go(at, edge - x, top, s, innerHeight, word(px, bigOf()), dt);
    const ats = tabs.map((t) => atOf(t.id));
    light(u, ats);
    year(Math.max(0, ats.findLastIndex((a) => u >= a - 0.006)), dt);
    return [[px, 0, 0], [px, 0, 0]];
  };
}
