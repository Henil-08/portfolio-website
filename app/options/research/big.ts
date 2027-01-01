import type { Metal } from "@/components/metal/engine";
import { twoDrops } from "@/components/metal/rig";
import { FOOT, piece } from "@/components/research/objects";

/** One big shape. It stands in `stage()` and becomes its `data-want`; the two drops rest beside it and
 *  go in while it changes. When the stage is another element, it travels there. */
export function big(M: Metal, stage: () => HTMLElement) {
  let at = stage();
  const p = piece(at.dataset.want!);
  M.pieces.push(p);
  const drops = twoDrops(M, 1.2);
  let grown = 0;
  let speed = 0;
  let lean = 0;
  let was = M.sy;
  let far = 0; // how much of the way to a new stage is left, in pixels
  let y = 0;
  return (dt: number) => {
    const el = stage();
    const b = el.getBoundingClientRect();
    const step = Math.min(dt, 0.02);
    const full = b.width ? Math.min(b.width / 1.24, b.height / 1.1) : 0;
    const want = el.dataset.want!;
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
    if (at !== el) far = M.still ? 0 : y - ground;
    at = el;
    far *= Math.exp(-dt * 8);
    y = ground + far;
    p.y = y - p.em * FOOT;
    const beside = (off: number, r: number): [number, number, number] => (turning > 0.35 ? [p.x, p.y, full * 0.1] : [p.x + full * 0.62 + off, y - r, r]);
    drops([beside(0, full * 0.042), beside(Math.max(30, full * 0.1), full * 0.026)], dt, [b.left, b.top + M.sy]);
  };
}
