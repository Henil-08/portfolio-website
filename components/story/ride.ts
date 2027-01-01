// What goes through the story: a drop that becomes whatever each part is about, and pours itself into
// the last word. And the years, where the one you're in is metal.
import type { Drop, Metal, Piece } from "@/components/metal/engine";
import { AXLE, BALL, BUBBLE, CAR, CASE, CHIP, DROP, HELIOS, HUSKY, LEG, PLANE, SHIN, THIGH, WHEEL } from "@/components/metal/shapes";
import { BUMPS, land, line, SEA } from "./land";
import { clamp, mix, smooth } from "@/components/home/math";

/** What it is from where on. In between it's the drop again. */
const PARTS: [from: number, shape: string][] = [
  [70, CHIP],
  [700, CAR],
  [2600, HELIOS],
  [SEA[0], PLANE],
  [SEA[1] + 130, HUSKY],
  [5620, BUBBLE],
  [6400, CASE],
  [7010, DROP],
];
/** Every shape the metal has to know for this. */
export const SHAPES = [DROP, ...PARTS.map(([, shape]) => shape), WHEEL, THIGH, SHIN].join("");
/** How long a change takes, there and back. */
const TURN = 80;
/** Its size: pixels per em, at a scale of 1. */
const SIZE = 172;
/** How far the middle of a shape is above the ground, in ems. */
const FOOT = 0.36;

type Pose = { x: number; y: number; turn: number };
/** v, but no further than `far` from `mid`. */
const near = (v: number, mid: number, far: number) => Math.max(mid - far, Math.min(mid + far, v));
const TAU = Math.PI * 2;

export function ride(M: Metal) {
  const piece = (ch: string): Piece => ({ ch, cb: ch, t: 0, x: 0, y: 0, em: 0, turn: 0 });
  const body = piece(DROP);
  const wheels = [WHEEL, WHEEL].map(piece);
  const legs = [0, 1, 2, 3].map(() => [piece(THIGH), piece(SHIN)]);
  M.pieces.push(...legs.flat(), body, ...wheels);
  let lift = 0;
  let fall = 0;
  let lean = 0;
  let tip = 0;
  let sway = 0;
  let swing = 0;
  let was: number | null = null;
  /** `at` is where it is in the story, `left` the page's x where the story starts, `top` the window's y.
   *  `gone`, 0 to 1, is how much of it has been poured out. */
  const go = (at: number, left: number, top: number, s: number, H: number, gone: number, dt: number): [number, number] => {
    const em = SIZE * s * Math.sqrt(1 - gone);
    const W = innerWidth;
    const first = was === null || M.still;
    const speed = first || !dt ? 0 : ((at - was!) * s) / dt;
    was = at;
    const step = Math.min(dt, 0.02);

    const i = PARTS.findLastIndex(([a]) => at >= a);
    const shape = i < 0 ? DROP : PARTS[i][1];
    const formed = i < 0 ? 0 : smooth(PARTS[i][0], PARTS[i][0] + TURN, at) * (1 - smooth((PARTS[i + 1]?.[0] ?? 1e9) - TURN, PARTS[i + 1]?.[0] ?? 1e9, at));

    /** On the ground, on two feet `half` apart (ems), its middle `up` above them. */
    const stand = (half: number, up: number): Pose => {
      let d = (half * em) / s;
      const rise = (land(at + d) - land(at - d)) * H;
      d *= Math.cos(Math.atan2(rise, 2 * d * s));
      const [a, b] = [land(at - d) * H, land(at + d) * H];
      const turn = Math.atan2(b - a, 2 * d * s);
      return { x: at * s + Math.sin(turn) * up * em, y: (a + b) / 2 - Math.cos(turn) * up * em, turn };
    };
    // tall things lean back when they set off, and swing when they stop
    if (first) sway = swing = 0;
    swing += ((near(-speed / 5200, 0, 0.2) - sway) * 150 - swing * 9) * step;
    sway += swing * step;
    const leaning = (p: Pose, up: number, k: number): Pose => ({ x: p.x + Math.sin(sway * k) * up * em, y: p.y, turn: p.turn + sway * k });

    // the drop rolls on the line, and flies along it
    const [lx, ly] = line(at, s, W, H);
    const [ax, ay] = line(at - 26, s, W, H);
    const [bx, by] = line(at + 26, s, W, H);
    const air = smooth(SEA[0] - 10, SEA[0] + 130, at) * (1 - smooth(SEA[1] - 110, SEA[1] + 20, at));
    const along = Math.atan2(by - ay, (bx - ax) * s);
    const over = (up: number): Pose => ({ x: lx * s + Math.sin(along) * up * em * (1 - air), y: ly - Math.cos(along) * up * em * (1 - air), turn: along });
    const low = over(BALL);

    let to = low;
    let hubs: number[][] = [];
    if (shape === CHIP) {
      // it's square, so it tumbles from one side onto the next
      const half = 0.275 * em;
      const n = (at * s) / (half * 2.6);
      const a = (Math.PI / 2) * (Math.floor(n) + smooth(0.3, 0.8, n - Math.floor(n)));
      to = { x: at * s, y: land(at) * H - half * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))), turn: a % TAU };
    } else if (shape === CAR) {
      // it stands on its two wheels, and its body hangs on springs
      const r = AXLE.r * em;
      const p = stand(AXLE.half, FOOT);
      hubs = [-1, 1].map((d) => {
        const x = at + (d * AXLE.half * em * Math.cos(p.turn)) / s;
        const k = ((land(x + 2) - land(x - 2)) * H) / (4 * s);
        const n = Math.hypot(1, k);
        return [x * s + (k / n) * r, land(x) * H - r / n];
      });
      if (first || formed < 0.02) {
        lift = p.y;
        lean = p.turn;
        fall = tip = 0;
      }
      fall += ((p.y - lift) * 260 - fall * 17) * step;
      lift = near(lift + fall * step, p.y, 0.06 * em);
      tip += ((p.turn - lean) * 260 - tip * 17) * step;
      lean = near(lean + tip * step, p.turn, 0.12);
      to = { x: p.x, y: lift, turn: lean };
    } else if (shape === HELIOS) to = leaning(stand(0.2, FOOT), FOOT, 1);
    else if (shape === PLANE) to = over(0.46);
    else if (shape === HUSKY) to = stand(0.2, FOOT);
    else if (shape === BUBBLE) {
      // one hop for every interview
      const each = (BUMPS.to - BUMPS.from) / BUMPS.n;
      const n = (at - BUMPS.from) / each - 0.5;
      const f = n - Math.floor(n);
      const on = smooth(-0.5, 0, n) * (1 - smooth(BUMPS.n - 1, BUMPS.n - 0.5, n));
      const flat = (land(BUMPS.from) - BUMPS.high * on) * H;
      to = leaning({ x: at * s, y: flat - 0.35 * em - 4 * f * (1 - f) * 0.3 * em * on, turn: on * 0.13 * Math.sin(n * Math.PI) }, FOOT, 0.6);
    } else if (shape === CASE) to = leaning(stand(0.28, FOOT), FOOT, 0.7);

    // a chip or a plane turns with its own angle, so it isn't unwound on the way
    const at0 = { x: mix(low.x, to.x, formed), y: mix(low.y, to.y, formed), turn: to.turn };
    Object.assign(body, { ch: DROP, cb: shape, t: formed, x: left + at0.x, y: top + at0.y, turn: at0.turn, em });
    const grown = smooth(0.35, 1, formed);
    wheels.forEach((w, k) => {
      const on = shape === CAR ? grown : 0;
      const [hx, hy] = hubs[k] ?? [0, 0];
      Object.assign(w, { x: left + mix(at0.x, hx, on), y: top + mix(at0.y, hy, on), em: ((AXLE.r * em) / 0.5) * on, turn: ((at * s) / (AXLE.r * SIZE * s)) % TAU });
    });

    // the husky's feet stay where they land
    const [c, d] = [Math.cos(at0.turn), Math.sin(at0.turn)];
    const reach = 0.15;
    legs.forEach(([thigh, shin], k) => {
      if (shape !== HUSKY) {
        thigh.em = shin.em = 0;
        return;
      }
      const front = k < 2;
      const hip = front ? LEG.front : LEG.back;
      const hx = at0.x + (hip * c - LEG.down * d) * em;
      const hy = at0.y + (hip * d + LEG.down * c) * em;
      let p = (at * s) / (4 * reach * em) + (k === 0 || k === 3 ? 0 : 0.5) + (front ? 0 : 0.08);
      p -= Math.floor(p);
      const down = p < 0.5;
      const q = down ? p * 2 : p * 2 - 1;
      const fx = hx + (down ? 1 - 2 * q : 2 * smooth(0, 1, q) - 1) * reach * em;
      const fy = land(fx / s) * H - 0.04 * em - (down ? 0 : Math.sin(Math.PI * q) * 0.11 * em);
      // two bones from the hip to the foot; both bend backwards
      const bone = LEG.bone * em;
      const far = Math.min(Math.hypot(fx - hx, fy - hy), bone * 1.99);
      const a = Math.atan2(fy - hy, fx - hx);
      const bend = Math.acos(far / 2 / bone);
      const ka = a + (front ? bend : -bend);
      const [kx, ky] = [hx + Math.cos(ka) * bone, hy + Math.sin(ka) * bone];
      const [ex, ey] = [hx + Math.cos(a) * far, hy + Math.sin(a) * far];
      for (const [w, x0, y0, x1, y1] of [[thigh, hx, hy, kx, ky], [shin, kx, ky, ex, ey]] as const)
        Object.assign(w, { x: left + mix(at0.x, (x0 + x1) / 2, grown), y: top + mix(at0.y, (y0 + y1) / 2, grown), turn: Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, em: em * grown });
    });
    return [body.x, body.y];
  };
  const hide = () => {
    for (const p of [body, ...wheels, ...legs.flat()]) p.em = 0;
  };
  return Object.assign(go, { hide });
}

/** The last word rises out of the ground letter by letter, as far as `x` has come. Returns how much of it is there. */
export function pour(M: Metal) {
  const g = M.words.find((w) => w.el.classList.contains("big"))!;
  for (const l of g.letters) l.grow = 0;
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
  const drop: Drop = { x: 0, y: 0, r: 0, vx: 0, vy: 0 };
  M.drops.push(drop);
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
