// The shape of my story: flat ground, a dip, a steep climb, a flight over the sea, a washboard of
// interviews, and high ground at the end. x in units (a window is 800 of them high), y as a share of
// the window's height.
import { mix, smooth } from "./metal";

const LAND: [x: number, y: number][] = [[0, 0.76], [1830, 0.76], [2050, 0.85], [2540, 0.4], [3600, 0.4], [4800, 0.8], [5250, 0.8], [5650, 0.74], [6790, 0.74], [7130, 0.62], [9000, 0.62]];
export const SEA = [3600, 4800] as const;
export const BUMPS = { from: 5690, to: 6310, n: 8, high: 0.045 };

/** How high the ground is. There is none over the sea: the edge goes on, level. */
export const land = (x: number) => {
  const i = Math.max(0, Math.min(LAND.length - 2, LAND.findLastIndex(([a]) => a <= x)));
  const [[a, p], [b, q]] = [LAND[i], LAND[i + 1]];
  if (a === SEA[0]) return x < (a + b) / 2 ? p : q;
  const bump = x > BUMPS.from && x < BUMPS.to ? BUMPS.high * Math.sin((Math.PI * BUMPS.n * (x - BUMPS.from)) / (BUMPS.to - BUMPS.from)) ** 2 : 0;
  return mix(p, q, smooth(a, b, x)) - bump;
};

/** The flight: off the edge, once around, and down in Boston. `u` is how far over the sea you are, 0 to 1.
 *  Returns x in units and y in pixels, for a window `W` by `H` where a unit is `s` pixels. */
export const flight = (u: number, s: number, W: number, H: number): [number, number] => {
  // on a phone the circle goes by quicker, or the plane would leave the window
  const LOOP = W > 820 ? [0.3, 0.7] : [0.38, 0.62];
  const long = SEA[1] - SEA[0];
  const mid = (SEA[0] + SEA[1]) / 2;
  const low = 0.55 * H;
  const r = Math.min(W > 820 ? 150 : 95, (low - 165) / 2 / s);
  // its speed in x where the circle starts and ends, so nothing jerks
  const fast = (r * 2 * Math.PI * LOOP[0]) / (LOOP[1] - LOOP[0]);
  const along = (v: number, v0: number, v1: number, d: number) => (v ** 3 - 2 * v * v + v) * v0 + (v ** 3 - v * v) * v1 + (3 * v * v - 2 * v ** 3) * d;
  if (u < LOOP[0]) {
    const v = u / LOOP[0];
    return [SEA[0] + along(v, long * LOOP[0], fast, long / 2), mix(land(SEA[0]) * H, low, smooth(0, 1, v))];
  }
  if (u > LOOP[1]) {
    const v = (u - LOOP[1]) / (1 - LOOP[1]);
    return [mid + along(v, fast, long * LOOP[0], long / 2), mix(low, land(SEA[1]) * H, smooth(0, 1, v))];
  }
  const a = ((u - LOOP[0]) / (LOOP[1] - LOOP[0])) * Math.PI * 2;
  return [mid + r * Math.sin(a), low - r * s * (1 - Math.cos(a))];
};

/** The one line the story is drawn with, at `at`: the ground, and the way through the air. */
export const line = (at: number, s: number, W: number, H: number): [number, number] =>
  at > SEA[0] && at < SEA[1] ? flight((at - SEA[0]) / (SEA[1] - SEA[0]), s, W, H) : [at, land(at) * H];
