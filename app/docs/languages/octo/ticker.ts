// One requestAnimationFrame for every live canvas on the page. Entries only tick while visible.
type Entry = { tick: (dt: number, now: number) => void; on: boolean };

const entries = new Set<Entry>();
let raf = 0;
let last = 0;

const loop = (now: number) => {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  for (const e of entries) if (e.on) e.tick(dt, now / 1000);
  raf = entries.size ? requestAnimationFrame(loop) : 0;
};

export function addTicker(tick: Entry["tick"]) {
  const e: Entry = { tick, on: true };
  entries.add(e);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  return {
    set(on: boolean) {
      e.on = on;
    },
    remove() {
      entries.delete(e);
      if (!entries.size && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
  };
}

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
