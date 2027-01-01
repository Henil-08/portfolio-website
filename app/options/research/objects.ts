import type { Metal, Piece } from "@/components/metal/engine";

/** One metal shape per element, standing on its bottom edge. They move on springs, and the one that's
 *  picked is bigger and hops. `size` gives a shape's size in pixels per em. */
export function objects(M: Metal, els: HTMLElement[], size: (el: HTMLElement, on: boolean) => number) {
  const all = els.map((el, i) => {
    const p: Piece = { ch: el.dataset.shape!, cb: el.dataset.shape!, t: 0, x: 0, y: 0, em: 0, turn: 0 };
    return { el, p, i, v: 0, hop: 0, up: 0, was: false, born: 0 };
  });
  M.pieces.push(...all.map((o) => o.p));
  let since = 0;
  return (dt: number) => {
    since += dt;
    const step = Math.min(dt, 0.02);
    for (const o of all) {
      const b = o.el.getBoundingClientRect();
      const on = o.el.closest("[data-on]") !== null;
      const want = since > o.i * 0.07 || M.still ? size(o.el, on) : 0;
      if (M.still) o.p.em = want;
      o.v += ((want - o.p.em) * 210 - o.v * 17) * step;
      o.p.em = Math.max(0, o.p.em + o.v * step);
      if (on && !o.was && since > 0.9 && !M.still) o.up = size(o.el, on) * 2.6;
      o.was = on;
      o.up -= size(o.el, on) * 15 * step;
      o.hop = Math.max(0, o.hop + o.up * step);
      if (!o.hop) o.up = Math.max(0, o.up);
      o.p.turn = o.hop ? Math.sin(Math.min(1, o.hop / 60)) * 0.12 * (o.up > 0 ? -1 : 1) * Math.min(1, Math.abs(o.up) / 200) : 0;
      o.p.x = b.left + b.width / 2;
      o.p.y = b.bottom + M.sy - o.p.em * 0.36 - o.hop;
    }
  };
}
