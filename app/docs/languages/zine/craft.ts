// Paper maths. Everything that looks hand-cut is generated here from fixed seeds, so the server
// and the browser cut exactly the same shapes (no hydration drift) and a scrap keeps its tear.

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];
const f = (n: number) => Math.round(n * 10) / 10;

/**
 * A closed paper outline through `pts`. Edges marked torn get a ragged fibre edge; the rest are
 * scissor cuts, straight but never ruler-straight (one tiny wobble per edge).
 */
export function paperPath(pts: Pt[], torn: boolean[] | boolean, seed: number, amp = 2.2, step = 4.5): string {
  const r = rng(seed);
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    out.push([x0, y0]);
    const isTorn = Array.isArray(torn) ? torn[i] : torn;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    if (isTorn) {
      const n = Math.max(2, Math.round(len / step));
      let drift = 0;
      for (let k = 1; k < n; k++) {
        const t = k / n;
        drift = drift * 0.55 + (r() - 0.5) * amp * 1.2;
        const d = drift + (r() - 0.5) * amp;
        out.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
      }
    } else if (len > 12) {
      const t = 0.35 + r() * 0.3;
      const d = (r() - 0.5) * amp * 0.35;
      out.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
    }
  }
  return "M" + out.map(([x, y]) => `${f(x)},${f(y)}`).join(" L") + "Z";
}

/** CSS clip-path polygon (percentages) for an HTML scrap. edges: top, right, bottom, left. */
export function tornClip(seed: number, edges: [boolean, boolean, boolean, boolean], amp = 1.4, steps = 26): string {
  const r = rng(seed);
  const pts: string[] = [];
  const edge = (torn: boolean, from: Pt, to: Pt, inward: Pt) => {
    const n = torn ? steps : 2;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const d = torn ? (r() * amp) : (k === 1 ? r() * 0.4 : 0);
      const x = from[0] + (to[0] - from[0]) * t + inward[0] * d;
      const y = from[1] + (to[1] - from[1]) * t + inward[1] * d;
      pts.push(`${f(x)}% ${f(y)}%`);
    }
  };
  edge(edges[0], [0, 0], [100, 0], [0, 1]);
  edge(edges[1], [100, 0], [100, 100], [-1, 0]);
  edge(edges[2], [100, 100], [0, 100], [0, -1]);
  edge(edges[3], [0, 100], [0, 0], [1, 0]);
  return `polygon(${pts.join(", ")})`;
}

/** A scissor-cut chip: a quadrilateral whose corners wander a little. */
export function chipClip(seed: number, wander = 3): string {
  const r = rng(seed);
  const j = () => f(r() * wander);
  return `polygon(${j()}% ${j()}%, ${f(100 - r() * wander)}% ${j()}%, ${f(100 - r() * wander)}% ${f(100 - r() * wander)}%, ${j()}% ${f(100 - r() * wander)}%)`;
}

/** Fixed little rotations for things laid down by hand, so the same scrap always lands the same way. */
export function tilt(seed: number, max = 3): number {
  return f((rng(seed)() - 0.5) * 2 * max);
}
