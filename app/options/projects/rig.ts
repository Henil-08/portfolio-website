import { createMetal, type Drop, type Metal, type Sheet } from "@/components/metal/engine";
import { projects as all, type Project } from "@/content/projects";

// the mutation screenshot is of another design (9 of 10 caught), so it stays out next to 10/10
export const projects: Project[] = all.map((p) => ({ ...p, shots: p.shots?.filter((s) => !s.src.includes("mutants")) }));
export const builtWith = (p: Project) => `Built with ${p.tags.slice(0, -1).join(", ")} and ${p.tags[p.tags.length - 1]}.`;
export const linksOf = (p: Project) => [...(p.repo ? [{ label: "GitHub", href: p.repo }] : []), ...p.links];
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Starts the metal and hands every frame to `begin`'s step. */
export function rig(heroId: string, begin: (M: Metal) => (dt: number, t: number) => void) {
  const stop = new AbortController();
  document.documentElement.classList.remove("nometal");
  let step: ((dt: number, t: number) => void) | null = null;
  createMetal({ hero: document.getElementById(heroId)!, signal: stop.signal, onStep: (dt, t) => step?.(dt, t) }).then((M) => {
    if (!M) return;
    step = begin(M);
    M.start();
  });
  return () => stop.abort();
}

const NO_HOLES = new Float32Array(48);
const spring = (v: number, d: number, dt: number, k: number, c: number) => v + (d * k - v * c) * dt;

/** A slab of metal that pours itself around an element and follows it, with a little weight. */
export function slab(M: Metal, rim: number) {
  const at = { x: 0, y: 0, w: 0, h: 0 };
  const v = { x: 0, y: 0, w: 0, h: 0 };
  let open = 0;
  let dark = 0;
  let set = false;
  return (el: Element | null, dt: number, t: number, look: { dk?: number; key?: Sheet["key"]; bar?: Sheet["bar"] } = {}) => {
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
    dark = M.still || open < 0.02 ? (look.dk ?? 0) : dark + ((look.dk ?? 0) - dark) * (1 - Math.exp(-dt * 7));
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
      dk: dark,
      key: look.key ?? null,
      bar: look.bar ?? null,
    };
  };
}

/** The two drops, on springs. More `drag`, less bounce. Give `on`, the corner of what they sit on, and
 *  they ride along with it when the page scrolls, so they only travel when their own place changes. */
export function twoDrops(M: Metal, drag = 1) {
  const pair: Drop[] = [0, 1].map(() => ({ x: -500, y: -500, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...pair);
  let was: [number, number] | null = null;
  return (homes: [number, number, number][], dt: number, on?: [number, number]) => {
    const [dx, dy] = on && was ? [on[0] - was[0], on[1] - was[1]] : [0, 0];
    was = on ?? null;
    pair.forEach((d, i) => {
      const [x, y, r] = homes[i];
      d.x += dx;
      d.y += dy;
      if (d.x < -400 || M.still) Object.assign(d, { x, y, r });
      const k = i ? 130 : 180;
      d.vx = spring(d.vx, x - d.x, dt, k, (i ? 14 : 16) * drag);
      d.vy = spring(d.vy, y - d.y, dt, k, (i ? 14 : 16) * drag);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += (r - d.r) * (1 - Math.exp(-dt * 8));
    });
  };
}

const text = (p: Project) => [p.name, ...p.tags, ...p.points].join(" ").toLowerCase();
/** How many of these tools a project's own facts mention. */
export const fit = (p: Project, tools: string[]) => tools.filter((t) => text(p).includes(t.toLowerCase())).length;
