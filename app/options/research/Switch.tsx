"use client";

// E. Switch. One screen. The two fields are the headline: press the other one and everything on the shelf
// melts into what that field is about. Point at a thing to read about it.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { drawAgain, rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { FOOT, piece } from "@/components/research/objects";
import type { Work } from "@/components/research/works";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import type { Field } from "@/content/publications";
import { MORE } from "./more";
import { FIELDS, inField, ReadIt, Tags, Total, Where } from "./parts";
import "./page.css";

/** As many pieces as the fuller field has. Each one goes to the nth thing on the shelf and becomes it. */
function shelf(M: Metal, most: number) {
  const all = Array.from({ length: most }, () => ({ p: piece("o"), v: 0, vx: 0, hop: 0, up: 0, was: "" }));
  M.pieces.push(...all.map((o) => o.p));
  return (dt: number) => {
    const step = Math.min(dt, 0.02);
    const slots = [...document.querySelectorAll<HTMLElement>(".sw-shelf button")];
    all.forEach((o, i) => {
      const { p } = o;
      const el = slots[i];
      const b = el?.getBoundingClientRect();
      const on = el?.ariaPressed === "true";
      const full = b ? Math.min(b.height * 0.86, b.width * (innerWidth > 820 ? 0.8 : 0.94)) * (on ? 1.16 : 0.92) : 0;
      const want = el?.dataset.want;
      if (want) {
        if (M.still || p.em < 2) Object.assign(p, { ch: want, cb: want, t: 0 });
        else if (p.t >= 1) Object.assign(p, { ch: p.cb, t: 0 });
        else if (p.ch !== p.cb) p.t = Math.min(1, p.t + dt / 0.5);
        else p.cb = want;
      }
      o.v += ((full - p.em) * 190 - o.v * 18) * step;
      p.em = M.still ? full : Math.max(0, p.em + o.v * step);
      if (!b) return;
      const key = on ? el.dataset.want! : "";
      if (key && key !== o.was && !M.still && p.em > 20) o.up = full * 2.2;
      o.was = key;
      o.up -= full * 15 * step;
      o.hop = Math.max(0, o.hop + o.up * step);
      if (!o.hop) o.up = Math.max(0, o.up);
      const x = b.left + b.width / 2;
      if (M.still || p.x === 0 || p.em < 4) p.x = x;
      o.vx += ((x - p.x) * 150 - o.vx * 20) * step;
      p.x = M.still ? x : p.x + o.vx * step;
      p.y = b.bottom + M.sy - p.em * FOOT - o.hop;
    });
  };
}

export default function Switch({ works, scholar }: { works: Work[]; scholar: string }) {
  const [field, setField] = useState<Field>(FIELDS[0]);
  const mine = inField(works, field);
  const [id, setId] = useState(works[0].id);
  const w = mine.find((x) => x.id === id) ?? mine[0];
  const most = Math.max(...FIELDS.map((f) => inField(works, f).length));
  useEffect(drawAgain, [id, field]);
  useEffect(
    () =>
      rig((M) => {
        const stand = shelf(M, most);
        const drops = twoDrops(M, 1.2);
        return (dt) => {
          stand(dt);
          const r = document.querySelector(".sw-tabs [aria-pressed='true']")!.getBoundingClientRect();
          const k = innerWidth > 820 ? 1 : 0.6;
          drops([0, 1].map((i) => [r.left + (13 + i * 32) * k, r.top + r.height * 0.54 + M.sy, 11 * k]), dt, [0, 0]);
        };
      }),
    [most],
  );
  return (
    <section className="rp sw">
      <Spare shapes={works.map((x) => x.shape).join("")} />
      <div>
        <Back to="/#research">Back to home</Back>
        <Total works={works} scholar={scholar} />
        <h1 className="sr">Papers and patents</h1>
        <div className="sw-tabs">
          {FIELDS.map((f) => (
            <button key={f} aria-pressed={f === field} onClick={() => setField(f)}>
              <Loose text={f} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="sw-shelf">
          {mine.map((x) => (
            <button key={x.id} data-want={x.shape} aria-pressed={x === w} aria-label={x.title} onClick={() => setId(x.id)} onFocus={() => setId(x.id)} onPointerEnter={(e) => e.pointerType === "mouse" && setId(x.id)} />
          ))}
        </div>
        <div className="sw-names" aria-hidden="true">
          {mine.map((x) => (
            <span key={x.id} data-on={x === w ? "" : undefined}>
              {MORE[x.id].name}
            </span>
          ))}
        </div>
      </div>
      <div className="sw-say" key={w.id} aria-live="polite">
        <div>
          <h2>{w.title}</h2>
          <Tags w={w} />
        </div>
        <div>
          <p>{w.about}</p>
          <Where w={w} />
          <ReadIt w={w} />
        </div>
      </div>
    </section>
  );
}
