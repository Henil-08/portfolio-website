import type { Metal, Piece } from "@/components/metal/engine";

export const piece = (ch: string): Piece => ({ ch, cb: ch, t: 0, x: 0, y: 0, em: 0, turn: 0 });
/** How far the middle of a shape is above the ground it stands on, in ems. */
export const FOOT = 0.36;

/** One metal shape for each [data-shape] element, standing on its bottom edge. They spring up one after
 *  another the first time they're on screen, and the one inside [data-on] is bigger and hops. `size`
 *  gives a shape's size in pixels per em. An element that isn't displayed has none. */
export function objects(M: Metal, els: HTMLElement[], size: (el: HTMLElement, on: boolean) => number) {
  const all = els.map((el, i) => ({ el, i, p: piece(el.dataset.shape!), v: 0, hop: 0, up: 0, was: false }));
  M.pieces.push(...all.map((o) => o.p));
  let seen = 0; // seconds since the first of them came on screen
  return (dt: number) => {
    const step = Math.min(dt, 0.02);
    const boxes = all.map((o) => o.el.getBoundingClientRect());
    const near = boxes.map((b) => b.width > 0 && b.bottom > -80 && b.top < innerHeight + 80);
    if (seen || near.some((n, i) => n && boxes[i].bottom < innerHeight * 0.92)) seen += dt;
    all.forEach((o, i) => {
      const b = boxes[i];
      if (!near[i]) {
        o.p.em = 0;
        return;
      }
      const on = o.el.closest("[data-on]") !== null;
      const full = size(o.el, on);
      const want = M.still || seen > i * 0.07 ? full : 0;
      if (M.still) o.p.em = want;
      o.v += ((want - o.p.em) * 210 - o.v * 17) * step;
      o.p.em = Math.max(0, o.p.em + o.v * step);
      if (on && !o.was && seen > 0.9 && !M.still) o.up = full * 2.6;
      o.was = on;
      o.up -= full * 15 * step;
      o.hop = Math.max(0, o.hop + o.up * step);
      if (!o.hop) o.up = Math.max(0, o.up);
      o.p.turn = o.hop ? Math.sin(Math.min(1, o.hop / 60)) * 0.12 * (o.up > 0 ? -1 : 1) * Math.min(1, Math.abs(o.up) / 200) : 0;
      o.p.x = b.left + b.width / 2;
      o.p.y = b.bottom + M.sy - o.p.em * FOOT - o.hop;
    });
  };
}
