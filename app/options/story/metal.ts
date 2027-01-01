import { clamp, mix, smooth } from "@/components/home/math";
import type { Drop, Metal } from "@/components/metal/engine";

const NO_HOLES = new Float32Array(48);
export type Box = { x: number; y: number; w: number; h: number };
export type Homes = [number, number, number][];

/** Metal in the shape of a rounded box (window coordinates), as much of it as is within `r` of a point. */
export function frame(M: Metal, b: Box, from: [number, number], r: number, t: number, rim = 16) {
  M.sheet =
    r < 6
      ? null
      : { x: from[0], y: from[1], r, box: [b.x + b.w / 2, b.y + b.h / 2, b.w / 2 - 60 + rim, b.h / 2 - 60 + rim], holes: NO_HOLES, er: 0, t, emb: 0, dk: 0, key: null, bar: null };
}

export const newDrops = (M: Metal, n: number) => {
  const all: Drop[] = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...all);
  return all;
};

/** Where you're reading, a beat behind the scroll. `line` is a share of the window's height. */
export function reader(M: Metal, line: number, speed = 7) {
  let at: number | null = null;
  return (dt: number) => {
    const to = M.sy + innerHeight * line;
    at = at === null || M.still || Math.abs(to - at) > innerHeight * 2.5 ? to : at + (to - at) * (1 - Math.exp(-dt * speed));
    return at;
  };
}

export { clamp, mix, smooth };
