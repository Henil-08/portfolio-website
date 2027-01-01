// What goes through the story: a drop that turns into his car, flies as a plane, lands, drives on and
// pours itself into the last word. And the years, where the one you're in is metal.
import type { Metal, Piece } from "@/components/metal/engine";
import { AXLE, CAR, DROP, PLANE, WHEEL } from "@/components/metal/shapes";
import { flight, land, SEA } from "./land";
import { clamp, mix, newDrops, smooth } from "./metal";

/** The drop becomes the car between these. */
const BORN = [690, 850] as const;
/** The car's size: pixels per em, at a scale of 1. */
const SIZE = 172;
/** How high the plane's middle is when it's on the ground, in ems. The car's comes from its wheels. */
const BELLY = 0.3;

/** v, but no further than `far` from `mid`. */
const near = (v: number, mid: number, far: number) => Math.max(mid - far, Math.min(mid + far, v));

export function ride(M: Metal) {
  const piece = (ch: string): Piece => ({ ch, cb: ch, t: 0, x: 0, y: 0, em: 0, turn: 0 });
  const body = piece(DROP);
  const wheels = [piece(WHEEL), piece(WHEEL)];
  M.pieces.push(body, ...wheels);
  let lift = 0;
  let fall = 0;
  let lean = 0;
  let tip = 0;
  let set = false;
  /** `at` is where it is in the story, `left` the page's x where the story starts, `top` the window's y.
   *  `gone`, 0 to 1, is how much of it has been poured out. */
  return (at: number, left: number, top: number, s: number, H: number, gone: number, dt: number) => {
    const em = SIZE * s * Math.sqrt(1 - gone);
    const u = (at - SEA[0]) / (SEA[1] - SEA[0]);
    const plane = smooth(0.02, 0.2, u) * (1 - smooth(1, 1.13, u));
    const car = smooth(BORN[0], BORN[1], at);
    const unit = em / s;

    // the car stands on its two wheels
    const r = AXLE.r * em;
    const slope = (x: number) => ((land(x + 2) - land(x - 2)) * H) / (4 * s);
    let half = AXLE.half * unit;
    const rise = (land(at + half) - land(at - half)) * H;
    half *= Math.cos(Math.atan2(rise, 2 * half * s));
    const hubs = [-half, half].map((d) => {
      const k = slope(at + d);
      const n = Math.hypot(1, k);
      return [(at + d) * s + (k / n) * r, land(at + d) * H - r / n];
    });
    const [[ax, ay], [bx, by]] = hubs;
    const turn = Math.atan2(by - ay, bx - ax);
    const x = (ax + bx) / 2 + Math.sin(turn) * AXLE.down * em;
    const y = (ay + by) / 2 - Math.cos(turn) * AXLE.down * em;

    // and its body hangs on springs
    if (!set || M.still) {
      lift = y;
      lean = turn;
      fall = tip = 0;
      set = true;
    }
    const step = Math.min(dt, 0.02);
    fall += ((y - lift) * 260 - fall * 17) * step;
    lift = near(lift + fall * step, y, 0.06 * em);
    tip += ((turn - lean) * 260 - tip * 17) * step;
    lean = near(lean + tip * step, turn, 0.12);

    let to = { x, y: lift, turn: lean };
    if (car < 1) {
      const k = slope(at);
      const n = Math.hypot(1, k);
      const low = { x: at * s, y: land(at) * H - (0.13 * em) / n };
      to = { x: mix(low.x, x, car), y: mix(low.y, lift, car), turn: lean * car };
    }
    if (u > 0 && u < 1.13) {
      const over = u < 1;
      const [fx, fy] = over ? flight(u, s, innerWidth, H) : [at, land(at) * H];
      const [a, b] = over ? [flight(Math.max(0, u - 0.002), s, innerWidth, H), flight(Math.min(1, u + 0.002), s, innerWidth, H)] : [[0, 0], [1, 0]];
      const high = mix(AXLE.r + AXLE.down, BELLY, plane) * em;
      to = { x: fx * s, y: fy - high, turn: Math.atan2(b[1] - a[1], (b[0] - a[0]) * s) };
      // the last of it settles back onto the wheels
      if (!over) to.y = mix(lift, to.y, plane);
    }
    Object.assign(body, { ch: plane > 0 ? CAR : DROP, cb: plane > 0 ? PLANE : CAR, t: plane > 0 ? plane : car, x: left + to.x, y: top + to.y, turn: to.turn, em });
    const shown = smooth(0.45, 1, car) * (1 - smooth(0, 0.7, plane));
    const [c, d] = [Math.cos(to.turn), Math.sin(to.turn)];
    wheels.forEach((w, i) => {
      // on the ground they follow the ground, in the air the body
      const free = u > 0 && u < 1.0001;
      const bx = to.x + (i ? 1 : -1) * AXLE.half * em * c - AXLE.down * em * d;
      const by = to.y + (i ? 1 : -1) * AXLE.half * em * d + AXLE.down * em * c;
      const [hx, hy] = free ? [bx, by] : hubs[i];
      Object.assign(w, { x: left + mix(to.x, hx, 0.3 + 0.7 * shown), y: top + mix(to.y, hy, 0.3 + 0.7 * shown), em: (r / 0.5) * shown, turn: (at * s) / (AXLE.r * SIZE * s) });
    });
  };
}

/** The last word rises out of the ground letter by letter, as far as `x` has come. Returns how much of it is there. */
export function pour(M: Metal) {
  const g = M.words.find((w) => w.el.classList.contains("big"))!;
  return (x: number, em: number) => {
    const b = g.el.getBoundingClientRect();
    const wide = g.letters.reduce((n, l) => n + l.w, 0);
    g.r = { x: b.left, y: b.bottom + M.sy - em * 0.71, w: wide * em, h: em * 0.72 };
    let pen = b.left;
    for (const l of g.letters) {
      l.grow = smooth(pen - em * 0.1, pen + l.w * em * 0.9, x);
      pen += l.w * em;
    }
    return clamp((x - b.left) / (wide * em * 0.97));
  };
}

/** The year you're in is metal. When the next one starts, the metal leaves it as a drop and jumps there. */
export function years(M: Metal) {
  const all = M.words.filter((w) => w.el.parentElement?.classList.contains("hz-years"));
  const [drop] = newDrops(M, 1);
  const mid = (i: number): [number, number] => {
    const b = all[i].el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2 + M.sy];
  };
  let on = -1;
  let from: [number, number] = [0, 0];
  let t = 1;
  for (const g of all) for (const l of g.letters) l.grow = 0;
  return (now: number, dt: number) => {
    if (now !== on) {
      if (on >= 0 && !M.still) {
        from = t < 1 ? [drop.x, drop.y] : mid(on);
        t = 0;
      }
      on = now;
    }
    t = Math.min(1, t + dt / 0.55);
    const em = innerWidth > 820 ? 40 : 30;
    const k = smooth(0.12, 0.92, t);
    const [x, y] = mid(on);
    Object.assign(drop, {
      x: mix(from[0], x, k),
      y: mix(from[1], y, k) - em * 1.25 * 4 * k * (1 - k),
      r: t < 1 ? em * 0.27 * smooth(0, 0.18, t) * (1 - smooth(0.86, 1, t)) : 0,
    });
    all.forEach((g, i) => {
      const [cx, cy] = mid(i);
      const wide = g.letters.reduce((n, l) => n + l.w, 0) * em;
      g.r = { x: cx - wide / 2, y: cy - em * 0.37, w: wide, h: em * 0.72 };
      const want = i === on && t > 0.62 ? 1 : 0;
      for (const l of g.letters) l.grow = M.still ? +(i === on) : clamp(l.grow + (want ? dt / 0.24 : -dt / 0.16));
    });
  };
}
