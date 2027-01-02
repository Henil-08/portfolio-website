// For pages without a metal word of their own: start the metal (rig, with <Spare /> on the page), and the
// pieces they share, a slab around a picture and the two drops.
import { createMetal, type Drop, type Metal } from "./engine";

/** Starts the metal and hands every frame to `begin`'s step. */
export function rig(begin: (M: Metal) => (dt: number, t: number) => void) {
  const stop = new AbortController();
  document.documentElement.classList.remove("nometal");
  let step: ((dt: number, t: number) => void) | null = null;
  createMetal({ hero: document.getElementById("spare")!, signal: stop.signal, onStep: (dt, t) => step?.(dt, t) }).then((M) => {
    if (stop.signal.aborted) return;
    if (!M) return document.documentElement.classList.add("nometal");
    step = begin(M);
    M.start();
  });
  return () => stop.abort();
}

/** With reduced motion the metal is drawn once per scroll. This draws it again after the page has changed. */
export const drawAgain = () => {
  const soon = requestAnimationFrame(() => dispatchEvent(new Event("scroll")));
  return () => cancelAnimationFrame(soon);
};

const NO_HOLES = new Float32Array(48);
const spring = (v: number, d: number, dt: number, k: number, c: number) => v + (d * k - v * c) * dt;

/** A slab of metal that pours itself around an element and follows it, with a little weight. */
export function slab(M: Metal, rim: number) {
  const at = { x: 0, y: 0, w: 0, h: 0 };
  const v = { x: 0, y: 0, w: 0, h: 0 };
  let open = 0;
  let set = false;
  return (el: Element | null, dt: number, t: number) => {
    const step = Math.min(dt, 0.02);
    if (el) {
      const r = el.getBoundingClientRect();
      const to = { x: r.left + r.width / 2, y: r.top + r.height / 2 + M.sy, w: r.width / 2, h: r.height / 2 };
      for (const k of ["x", "y", "w", "h"] as const) {
        if (!set || M.still || open < 0.02) {
          at[k] = to[k];
          v[k] = 0;
        } else {
          v[k] = spring(v[k], to[k] - at[k], step, 190, 21);
          at[k] += v[k] * step;
        }
      }
      set = true;
    }
    open = M.still ? +!!el : open + ((el ? 1 : 0) - open) * (1 - Math.exp(-dt * (el ? 6 : 14)));
    if (open < 0.015) {
      M.sheet = null;
      return;
    }
    M.sheet = {
      x: at.x,
      y: at.y - M.sy,
      r: Math.hypot(at.w, at.h * 1.12) * 1.3 * open + 20,
      box: [at.x, at.y - M.sy, at.w * open - 60 + rim, at.h * open - 60 + rim],
      holes: NO_HOLES,
      er: 0,
      t,
      emb: 0,
      dk: 0,
      key: null,
      bar: null,
    };
  };
}

/** Are the two drops small and next to each other where they're going? */
export const sideBySide = ([a, b]: [number, number, number][]) => Math.max(a[2], b[2]) < 14 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 60;

/** The two drops, on springs. More `drag`, less bounce. Give `on`, the corner of what they sit on, and
 *  they ride along with it when the page scrolls, so they only travel when their own place changes. */
export function twoDrops(M: Metal, drag = 1) {
  const pair: Drop[] = [0, 1].map(() => ({ x: -500, y: -500, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...pair);
  let was: [number, number] | null = null;
  return (homes: [number, number, number][], dt: number, on?: [number, number]) => {
    const [dx, dy] = on && was ? [on[0] - was[0], on[1] - was[1]] : [0, 0];
    was = on ?? null;
    const calm = sideBySide(homes);
    pair.forEach((d, i) => {
      const [x, y, r] = homes[i];
      d.calm = calm;
      d.x += dx;
      d.y += dy;
      if (d.x < -400 || M.still) Object.assign(d, { x, y, r });
      const k = calm ? 150 : i ? 130 : 180;
      const c = (calm ? 15 : i ? 14 : 16) * drag;
      d.vx = spring(d.vx, x - d.x, dt, k, c);
      d.vy = spring(d.vy, y - d.y, dt, k, c);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += (r - d.r) * (1 - Math.exp(-dt * 8));
    });
  };
}
