"use client";

// Everything I wrote and patented. The thing each one is about stands beside the text, big and in metal,
// and turns into the next one as you read on. On a phone each one has its own, above its title.
import { useEffect, useMemo } from "react";
import type { Metal } from "@/components/metal/engine";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import { useReading } from "@/components/site/useReading";
import { FOOT, objects, piece } from "./objects";
import type { Work } from "./works";
import "./research.css";

const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** The big one. It stands in the stage and becomes `data-want`; the two drops rest beside it and go in
 *  while it changes. */
function big(M: Metal, stage: HTMLElement) {
  const p = piece(stage.dataset.want!);
  M.pieces.push(p);
  const drops = twoDrops(M, 1.2);
  let grown = 0;
  let speed = 0;
  let lean = 0;
  let was = M.sy;
  return (dt: number) => {
    const b = stage.getBoundingClientRect();
    const step = Math.min(dt, 0.02);
    const full = b.width ? Math.min(b.width / 1.24, b.height / 1.1) : 0;
    const want = stage.dataset.want!;
    if (M.still) Object.assign(p, { ch: want, cb: want, t: 0 });
    else if (p.t >= 1) Object.assign(p, { ch: p.cb, t: 0 });
    else if (p.ch !== p.cb) p.t = Math.min(1, p.t + dt / 0.55);
    else p.cb = want;
    speed += ((1 - grown) * 120 - speed * 13) * step;
    grown = M.still ? 1 : grown + speed * step;
    // it leans against the scroll, like something carried
    const pace = dt ? Math.max(-1, Math.min(1, (M.sy - was) / dt / 2600)) : 0;
    was = M.sy;
    lean += (pace * -0.13 - lean) * (1 - Math.exp(-dt * 7));
    const turning = Math.sin(Math.PI * p.t);
    p.em = full * Math.max(0, grown) * (1 - 0.16 * turning);
    p.turn = M.still ? 0 : lean;
    p.x = b.left + b.width * 0.46;
    const ground = b.top + b.height * 0.81 + M.sy;
    p.y = ground - p.em * FOOT;
    const beside = (far: number, r: number): [number, number, number] => (turning > 0.35 ? [p.x, p.y, full * 0.1] : [p.x + full * far, ground - r, r]);
    drops([beside(0.62, full * 0.042), beside(0.72, full * 0.026)], dt, [b.left, b.top + M.sy]);
  };
}

export default function Papers({ works, scholar }: { works: Work[]; scholar: string }) {
  const ids = useMemo(() => works.map((w) => w.id), [works]);
  const [at] = useReading(ids, 0.5);
  const total = works.reduce((sum, w) => sum + (w.cites ?? 0), 0);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig((M) => {
        const one = big(M, document.querySelector<HTMLElement>(".rp-stage")!);
        const each = objects(M, [...document.querySelectorAll<HTMLElement>(".rp-list [data-shape]")], (el) => parseFloat(getComputedStyle(el).fontSize));
        return (dt) => {
          one(dt);
          each(dt);
        };
      }),
    [],
  );
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Back to="/#research">Back to home</Back>
      <h1>
        <Loose text="Papers and patents" />
      </h1>
      <p className="rp-sum">
        I’ve written six papers and have two patents.{total ? ` Other papers have cited mine ${total} times, by OpenAlex’s count.` : ""}{" "}
        <a href={scholar} target="_blank" rel="noopener">
          See me on Google Scholar
        </a>
      </p>
      <div className="rp-body">
        <div className="rp-side">
          <div className="rp-stage" data-want={works.find((w) => w.id === at)!.shape} />
        </div>
        <div className="rp-list">
          {works.map((w) => (
            <article key={w.id} id={w.id} data-at={w.id === at ? "" : undefined}>
              <i data-shape={w.shape} />
              <h2>{w.title}</h2>
              <p>{w.about}</p>
              <p className="rp-facts">
                {w.where}.{w.others.length ? <> With {listed(w.others).replace(/\.$/, "")}.</> : null}
              </p>
              {w.cites || w.href ? (
                <div className="rp-end">
                  {w.href ? (
                    <a className="pill on" href={w.href} target="_blank" rel="noopener">
                      Read it
                    </a>
                  ) : null}
                  {w.cites ? <span>{w.cites === 1 ? "Cited once" : `Cited ${w.cites} times`}</span> : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
