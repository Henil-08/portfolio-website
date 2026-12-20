// A small rigid-body solver for boxes, written for this page. It follows the Box2D-Lite recipe:
// box-box SAT with edge clipping (two-point manifolds), sequential impulses with accumulated,
// clamped impulses and warm starting, plus a soft pointer joint and per-island sleeping.
// Units are metres (PX pixels each); y points down, so gravity is positive.

export const PX = 100;

export type Body = {
  id: number;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  w: number;
  // split-impulse velocities: they push overlapping bodies apart without adding real motion
  bvx: number;
  bvy: number;
  bw: number;
  hw: number; // half width
  hh: number; // half height
  invM: number;
  invI: number;
  friction: number;
  asleep: boolean;
  still: number; // seconds spent nearly motionless
  ghost: boolean; // ignored by collisions (while it is being animated elsewhere)
  island: number;
  bounce: number; // biggest normal impulse this frame, for landing effects
};

type Contact = {
  px: number;
  py: number;
  nx: number;
  ny: number;
  sep: number;
  key: number;
  pn: number;
  pt: number;
  r1x: number;
  r1y: number;
  r2x: number;
  r2y: number;
  mn: number;
  mt: number;
  bias: number;
  rest: number;
  pb: number;
};

type Arbiter = { a: Body; b: Body; contacts: Contact[]; friction: number; seen: number };

export type Grab = {
  body: Body;
  lx: number; // anchor in body space
  ly: number;
  tx: number; // target in world space
  ty: number;
  // solver scratch
  rx: number;
  ry: number;
  m00: number;
  m01: number;
  m11: number;
  cx: number;
  cy: number;
  gamma: number;
  ix: number;
  iy: number;
};

const NO_EDGE = 0;
const E1 = 1;
const E2 = 2;
const E3 = 3;
const E4 = 4;

type FP = { in1: number; in2: number; out1: number; out2: number };
type CV = { x: number; y: number; fp: FP };

const fpKey = (f: FP) => f.in1 + f.in2 * 5 + f.out1 * 25 + f.out2 * 125;

function clip(vin: CV[], nx: number, ny: number, offset: number, edge: number): CV[] {
  const out: CV[] = [];
  const d0 = nx * vin[0].x + ny * vin[0].y - offset;
  const d1 = nx * vin[1].x + ny * vin[1].y - offset;
  if (d0 <= 0) out.push(vin[0]);
  if (d1 <= 0) out.push(vin[1]);
  if (d0 * d1 < 0) {
    const t = d0 / (d0 - d1);
    const p: CV = {
      x: vin[0].x + t * (vin[1].x - vin[0].x),
      y: vin[0].y + t * (vin[1].y - vin[0].y),
      fp: { in1: 0, in2: 0, out1: 0, out2: 0 },
    };
    if (d0 > 0) {
      p.fp = { ...vin[0].fp, in1: edge, in2: NO_EDGE };
    } else {
      p.fp = { ...vin[1].fp, out1: edge, out2: NO_EDGE };
    }
    out.push(p);
  }
  return out;
}

// The incident edge of box (h, pos, rot) that faces against the reference normal n.
function incidentEdge(hx: number, hy: number, px: number, py: number, a: number, nx: number, ny: number): CV[] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  // n in the box's frame, flipped
  const lx = -(c * nx + s * ny);
  const ly = -(-s * nx + c * ny);
  let v0: [number, number], v1: [number, number];
  let f0: FP, f1: FP;
  if (Math.abs(lx) > Math.abs(ly)) {
    if (lx > 0) {
      v0 = [hx, -hy];
      f0 = { in1: 0, in2: E3, out1: 0, out2: E4 };
      v1 = [hx, hy];
      f1 = { in1: 0, in2: E4, out1: 0, out2: E1 };
    } else {
      v0 = [-hx, hy];
      f0 = { in1: 0, in2: E1, out1: 0, out2: E2 };
      v1 = [-hx, -hy];
      f1 = { in1: 0, in2: E2, out1: 0, out2: E3 };
    }
  } else if (ly > 0) {
    v0 = [hx, hy];
    f0 = { in1: 0, in2: E4, out1: 0, out2: E1 };
    v1 = [-hx, hy];
    f1 = { in1: 0, in2: E1, out1: 0, out2: E2 };
  } else {
    v0 = [-hx, -hy];
    f0 = { in1: 0, in2: E2, out1: 0, out2: E3 };
    v1 = [hx, -hy];
    f1 = { in1: 0, in2: E3, out1: 0, out2: E4 };
  }
  return [
    { x: px + c * v0[0] - s * v0[1], y: py + s * v0[0] + c * v0[1], fp: f0 },
    { x: px + c * v1[0] - s * v1[1], y: py + s * v1[0] + c * v1[1], fp: f1 },
  ];
}

type Hit = { px: number; py: number; nx: number; ny: number; sep: number; key: number };

// Box A vs box B. The normal points from A to B.
function collide(A: Body, B: Body): Hit[] {
  const ca = Math.cos(A.a);
  const sa = Math.sin(A.a);
  const cb = Math.cos(B.a);
  const sb = Math.sin(B.a);
  // rotation matrices as columns: col1 = (c, s), col2 = (-s, c)
  const dpx = B.x - A.x;
  const dpy = B.y - A.y;
  const dAx = ca * dpx + sa * dpy;
  const dAy = -sa * dpx + ca * dpy;
  const dBx = cb * dpx + sb * dpy;
  const dBy = -sb * dpx + cb * dpy;
  // C = RotA^T * RotB
  const c11 = ca * cb + sa * sb;
  const c21 = -sa * cb + ca * sb;
  const c12 = -ca * sb + sa * cb;
  const c22 = sa * sb + ca * cb;
  const a11 = Math.abs(c11);
  const a12 = Math.abs(c12);
  const a21 = Math.abs(c21);
  const a22 = Math.abs(c22);

  const faceAx = Math.abs(dAx) - A.hw - (a11 * B.hw + a12 * B.hh);
  const faceAy = Math.abs(dAy) - A.hh - (a21 * B.hw + a22 * B.hh);
  if (faceAx > 0 || faceAy > 0) return [];
  const faceBx = Math.abs(dBx) - (a11 * A.hw + a21 * A.hh) - B.hw;
  const faceBy = Math.abs(dBy) - (a12 * A.hw + a22 * A.hh) - B.hh;
  if (faceBx > 0 || faceBy > 0) return [];

  const relTol = 0.95;
  const absTol = 0.01;
  let axis = 0;
  let sep = faceAx;
  let nx = dAx > 0 ? ca : -ca;
  let ny = dAx > 0 ? sa : -sa;
  if (faceAy > relTol * sep + absTol * A.hh) {
    axis = 1;
    sep = faceAy;
    nx = dAy > 0 ? -sa : sa;
    ny = dAy > 0 ? ca : -ca;
  }
  if (faceBx > relTol * sep + absTol * B.hw) {
    axis = 2;
    sep = faceBx;
    nx = dBx > 0 ? cb : -cb;
    ny = dBx > 0 ? sb : -sb;
  }
  if (faceBy > relTol * sep + absTol * B.hh) {
    axis = 3;
    sep = faceBy;
    nx = dBy > 0 ? -sb : sb;
    ny = dBy > 0 ? cb : -cb;
  }

  let fnx: number, fny: number, snx: number, sny: number, front: number, negSide: number, posSide: number;
  let negEdge: number, posEdge: number;
  let inc: CV[];
  if (axis === 0) {
    fnx = nx;
    fny = ny;
    front = A.x * fnx + A.y * fny + A.hw;
    snx = -sa;
    sny = ca;
    const side = A.x * snx + A.y * sny;
    negSide = -side + A.hh;
    posSide = side + A.hh;
    negEdge = E3;
    posEdge = E1;
    inc = incidentEdge(B.hw, B.hh, B.x, B.y, B.a, fnx, fny);
  } else if (axis === 1) {
    fnx = nx;
    fny = ny;
    front = A.x * fnx + A.y * fny + A.hh;
    snx = ca;
    sny = sa;
    const side = A.x * snx + A.y * sny;
    negSide = -side + A.hw;
    posSide = side + A.hw;
    negEdge = E2;
    posEdge = E4;
    inc = incidentEdge(B.hw, B.hh, B.x, B.y, B.a, fnx, fny);
  } else if (axis === 2) {
    fnx = -nx;
    fny = -ny;
    front = B.x * fnx + B.y * fny + B.hw;
    snx = -sb;
    sny = cb;
    const side = B.x * snx + B.y * sny;
    negSide = -side + B.hh;
    posSide = side + B.hh;
    negEdge = E3;
    posEdge = E1;
    inc = incidentEdge(A.hw, A.hh, A.x, A.y, A.a, fnx, fny);
  } else {
    fnx = -nx;
    fny = -ny;
    front = B.x * fnx + B.y * fny + B.hh;
    snx = cb;
    sny = sb;
    const side = B.x * snx + B.y * sny;
    negSide = -side + B.hw;
    posSide = side + B.hw;
    negEdge = E2;
    posEdge = E4;
    inc = incidentEdge(A.hw, A.hh, A.x, A.y, A.a, fnx, fny);
  }

  const cp1 = clip(inc, -snx, -sny, negSide, negEdge);
  if (cp1.length < 2) return [];
  const cp2 = clip(cp1, snx, sny, posSide, posEdge);
  if (cp2.length < 2) return [];

  const hits: Hit[] = [];
  for (let i = 0; i < 2; i++) {
    const s = fnx * cp2[i].x + fny * cp2[i].y - front;
    if (s <= 0) {
      let f = cp2[i].fp;
      if (axis >= 2) f = { in1: f.in2, in2: f.in1, out1: f.out2, out2: f.out1 };
      hits.push({ px: cp2[i].x - s * fnx, py: cp2[i].y - s * fny, nx, ny, sep: s, key: fpKey(f) });
    }
  }
  return hits;
}

export type WorldOptions = { gravity: number; iterations: number };

export class World {
  bodies: Body[] = [];
  arbiters = new Map<string, Arbiter>();
  grab: Grab | null = null;
  gravity: number;
  iterations: number;
  frame = 0;
  private nextId = 1;

  constructor(opts: WorldOptions) {
    this.gravity = opts.gravity;
    this.iterations = opts.iterations;
  }

  add(x: number, y: number, w: number, h: number, mass: number, friction = 0.6): Body {
    const b: Body = {
      id: this.nextId++,
      x,
      y,
      a: 0,
      vx: 0,
      vy: 0,
      w: 0,
      bvx: 0,
      bvy: 0,
      bw: 0,
      hw: w / 2,
      hh: h / 2,
      invM: mass > 0 ? 1 / mass : 0,
      invI: mass > 0 ? 12 / (mass * (w * w + h * h)) : 0,
      friction,
      asleep: false,
      still: 0,
      ghost: false,
      island: 0,
      bounce: 0,
    };
    this.bodies.push(b);
    return b;
  }

  remove(b: Body) {
    this.bodies = this.bodies.filter((o) => o !== b);
    for (const [k, arb] of this.arbiters) if (arb.a === b || arb.b === b) this.arbiters.delete(k);
    if (this.grab?.body === b) this.grab = null;
  }

  wake(b: Body) {
    if (b.invM === 0) return;
    b.asleep = false;
    b.still = 0;
  }

  wakeAll() {
    for (const b of this.bodies) this.wake(b);
  }

  /** Sets the pointer joint on a body at a world point. */
  pick(b: Body, wx: number, wy: number) {
    const c = Math.cos(b.a);
    const s = Math.sin(b.a);
    const dx = wx - b.x;
    const dy = wy - b.y;
    this.grab = {
      body: b,
      lx: c * dx + s * dy,
      ly: -s * dx + c * dy,
      tx: wx,
      ty: wy,
      rx: 0,
      ry: 0,
      m00: 0,
      m01: 0,
      m11: 0,
      cx: 0,
      cy: 0,
      gamma: 0,
      ix: 0,
      iy: 0,
    };
    this.wake(b);
  }

  bodyAt(wx: number, wy: number, pad = 0): Body | null {
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      if (b.invM === 0 || b.ghost) continue;
      const c = Math.cos(b.a);
      const s = Math.sin(b.a);
      const dx = wx - b.x;
      const dy = wy - b.y;
      const lx = c * dx + s * dy;
      const ly = -s * dx + c * dy;
      if (Math.abs(lx) <= b.hw + pad && Math.abs(ly) <= b.hh + pad) return b;
    }
    return null;
  }

  awakeCount() {
    let n = 0;
    for (const b of this.bodies) if (b.invM > 0 && !b.asleep && !b.ghost) n++;
    return n;
  }

  step(dt: number) {
    const inv = 1 / dt;
    this.frame++;
    const bodies = this.bodies;
    for (const b of bodies) b.bounce = 0;

    // Broad phase on bounding circles, narrow phase with SAT + clipping.
    for (let i = 0; i < bodies.length; i++) {
      const A = bodies[i];
      if (A.ghost) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const B = bodies[j];
        if (B.ghost) continue;
        if (A.invM === 0 && B.invM === 0) continue;
        const aIdle = A.invM === 0 || A.asleep;
        const bIdle = B.invM === 0 || B.asleep;
        const key = A.id < B.id ? `${A.id}:${B.id}` : `${B.id}:${A.id}`;
        if (aIdle && bIdle) {
          const arb = this.arbiters.get(key);
          if (arb) arb.seen = this.frame; // keep the resting contact (and its warm start) around
          continue;
        }
        const ra = Math.hypot(A.hw, A.hh);
        const rb = Math.hypot(B.hw, B.hh);
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        if (dx * dx + dy * dy > (ra + rb) * (ra + rb)) continue;
        const [P, Q] = A.id < B.id ? [A, B] : [B, A];
        const hits = collide(P, Q);
        if (hits.length === 0) continue;
        const old = this.arbiters.get(key);
        const contacts: Contact[] = hits.map((h) => {
          const prev = old?.contacts.find((c) => c.key === h.key);
          return {
            ...h,
            pn: prev ? prev.pn : 0,
            pt: prev ? prev.pt : 0,
            r1x: 0,
            r1y: 0,
            r2x: 0,
            r2y: 0,
            mn: 0,
            mt: 0,
            bias: 0,
            rest: 0,
            pb: 0,
          };
        });
        this.arbiters.set(key, {
          a: P,
          b: Q,
          contacts,
          friction: Math.sqrt(P.friction * Q.friction),
          seen: this.frame,
        });
        // A new touch, or a hard one, from a moving body wakes a sleeping one.
        const lively = (o: Body) =>
          o.invM > 0 && !o.asleep && (!old || o === this.grab?.body || o.vx * o.vx + o.vy * o.vy > 0.09 || Math.abs(o.w) > 0.4);
        if (P.asleep && lively(Q)) this.wake(P);
        if (Q.asleep && lively(P)) this.wake(Q);
      }
    }
    for (const [k, arb] of this.arbiters) {
      if (arb.seen === this.frame) continue;
      // Support went away: whatever was resting on it has to find out.
      if (arb.a.asleep) this.wake(arb.a);
      if (arb.b.asleep) this.wake(arb.b);
      this.arbiters.delete(k);
    }

    // Integrate forces.
    const MAXV = 18;
    for (const b of bodies) {
      if (b.invM === 0 || b.asleep || b.ghost) continue;
      b.vy += dt * this.gravity;
      // a whisper of air drag keeps long throws from feeling floaty-perfect
      b.vx *= 0.999;
      b.vy *= 0.999;
      b.w *= 0.995;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > MAXV) {
        b.vx *= MAXV / sp;
        b.vy *= MAXV / sp;
      }
      if (b.w > 14) b.w = 14;
      if (b.w < -14) b.w = -14;
    }

    // Pre-step contacts.
    const active: Arbiter[] = [];
    for (const arb of this.arbiters.values()) {
      const A = arb.a;
      const B = arb.b;
      if ((A.invM === 0 || A.asleep) && (B.invM === 0 || B.asleep)) continue;
      active.push(arb);
      for (const c of arb.contacts) {
        c.r1x = c.px - A.x;
        c.r1y = c.py - A.y;
        c.r2x = c.px - B.x;
        c.r2y = c.py - B.y;
        const aInvM = A.asleep ? 0 : A.invM;
        const aInvI = A.asleep ? 0 : A.invI;
        const bInvM = B.asleep ? 0 : B.invM;
        const bInvI = B.asleep ? 0 : B.invI;
        const rn1 = c.r1x * c.nx + c.r1y * c.ny;
        const rn2 = c.r2x * c.nx + c.r2y * c.ny;
        let k = aInvM + bInvM;
        k += aInvI * (c.r1x * c.r1x + c.r1y * c.r1y - rn1 * rn1) + bInvI * (c.r2x * c.r2x + c.r2y * c.r2y - rn2 * rn2);
        c.mn = 1 / k;
        const tx = c.ny;
        const ty = -c.nx;
        const rt1 = c.r1x * tx + c.r1y * ty;
        const rt2 = c.r2x * tx + c.r2y * ty;
        let kt = aInvM + bInvM;
        kt += aInvI * (c.r1x * c.r1x + c.r1y * c.r1y - rt1 * rt1) + bInvI * (c.r2x * c.r2x + c.r2y * c.r2y - rt2 * rt2);
        c.mt = 1 / kt;
        c.bias = -0.25 * inv * Math.min(0, c.sep + 0.004);
        c.pb = 0;
        // a touch of restitution on hard hits only, so resting stacks stay dead still
        const dvx = B.vx - B.w * c.r2y - A.vx + A.w * c.r1y;
        const dvy = B.vy + B.w * c.r2x - A.vy - A.w * c.r1x;
        const vn = dvx * c.nx + dvy * c.ny;
        c.rest = vn < -2.2 ? -0.18 * vn : 0;
      }
    }
    // Warm start only after every contact has read the incoming velocities (restitution needs them clean).
    for (const arb of active) {
      const A = arb.a;
      const B = arb.b;
      for (const c of arb.contacts) {
        const Px = c.pn * c.nx + c.pt * c.ny;
        const Py = c.pn * c.ny - c.pt * c.nx;
        if (!A.asleep) {
          A.vx -= A.invM * Px;
          A.vy -= A.invM * Py;
          A.w -= A.invI * (c.r1x * Py - c.r1y * Px);
        }
        if (!B.asleep) {
          B.vx += B.invM * Px;
          B.vy += B.invM * Py;
          B.w += B.invI * (c.r2x * Py - c.r2y * Px);
        }
      }
    }

    // Pointer joint: a stiff, damped spring with a force cap.
    const g = this.grab;
    if (g) {
      const b = g.body;
      const c = Math.cos(b.a);
      const s = Math.sin(b.a);
      g.rx = c * g.lx - s * g.ly;
      g.ry = s * g.lx + c * g.ly;
      const mass = 1 / b.invM;
      const omega = 2 * Math.PI * 4.2;
      const zeta = 0.9;
      const d = 2 * mass * zeta * omega;
      const k = mass * omega * omega;
      g.gamma = 1 / (dt * (d + dt * k));
      const beta = dt * k * g.gamma;
      const K00 = b.invM + b.invI * g.ry * g.ry + g.gamma;
      const K01 = -b.invI * g.rx * g.ry;
      const K11 = b.invM + b.invI * g.rx * g.rx + g.gamma;
      const det = 1 / (K00 * K11 - K01 * K01);
      g.m00 = det * K11;
      g.m01 = -det * K01;
      g.m11 = det * K00;
      g.cx = beta * (b.x + g.rx - g.tx);
      g.cy = beta * (b.y + g.ry - g.ty);
      b.w *= 0.96; // held things shouldn't spin like propellers
      b.vx += b.invM * g.ix;
      b.vy += b.invM * g.iy;
      b.w += b.invI * (g.rx * g.iy - g.ry * g.ix);
    }

    // Sequential impulses.
    for (let it = 0; it < this.iterations; it++) {
      for (const arb of active) {
        const A = arb.a;
        const B = arb.b;
        for (const c of arb.contacts) {
          let dvx = B.vx - B.w * c.r2y - A.vx + A.w * c.r1y;
          let dvy = B.vy + B.w * c.r2x - A.vy - A.w * c.r1x;
          const vn = dvx * c.nx + dvy * c.ny;
          let dPn = c.mn * (-vn + c.rest);
          const pn0 = c.pn;
          c.pn = Math.max(pn0 + dPn, 0);
          dPn = c.pn - pn0;
          let Px = dPn * c.nx;
          let Py = dPn * c.ny;
          if (!A.asleep) {
            A.vx -= A.invM * Px;
            A.vy -= A.invM * Py;
            A.w -= A.invI * (c.r1x * Py - c.r1y * Px);
          }
          if (!B.asleep) {
            B.vx += B.invM * Px;
            B.vy += B.invM * Py;
            B.w += B.invI * (c.r2x * Py - c.r2y * Px);
          }
          if (dPn > A.bounce) A.bounce = dPn;
          if (dPn > B.bounce) B.bounce = dPn;

          // position correction on the bias velocities only
          if (c.bias > 0) {
            const bvx = B.bvx - B.bw * c.r2y - A.bvx + A.bw * c.r1y;
            const bvy = B.bvy + B.bw * c.r2x - A.bvy - A.bw * c.r1x;
            const vnb = bvx * c.nx + bvy * c.ny;
            let dPb = c.mn * (-vnb + c.bias);
            const pb0 = c.pb;
            c.pb = Math.max(pb0 + dPb, 0);
            dPb = c.pb - pb0;
            const Bx = dPb * c.nx;
            const By = dPb * c.ny;
            if (!A.asleep) {
              A.bvx -= A.invM * Bx;
              A.bvy -= A.invM * By;
              A.bw -= A.invI * (c.r1x * By - c.r1y * Bx);
            }
            if (!B.asleep) {
              B.bvx += B.invM * Bx;
              B.bvy += B.invM * By;
              B.bw += B.invI * (c.r2x * By - c.r2y * Bx);
            }
          }

          dvx = B.vx - B.w * c.r2y - A.vx + A.w * c.r1y;
          dvy = B.vy + B.w * c.r2x - A.vy - A.w * c.r1x;
          const tx = c.ny;
          const ty = -c.nx;
          const vt = dvx * tx + dvy * ty;
          let dPt = c.mt * -vt;
          const maxPt = arb.friction * c.pn;
          const pt0 = c.pt;
          c.pt = Math.max(-maxPt, Math.min(pt0 + dPt, maxPt));
          dPt = c.pt - pt0;
          Px = dPt * tx;
          Py = dPt * ty;
          if (!A.asleep) {
            A.vx -= A.invM * Px;
            A.vy -= A.invM * Py;
            A.w -= A.invI * (c.r1x * Py - c.r1y * Px);
          }
          if (!B.asleep) {
            B.vx += B.invM * Px;
            B.vy += B.invM * Py;
            B.w += B.invI * (c.r2x * Py - c.r2y * Px);
          }
        }
      }
      if (g) {
        const b = g.body;
        const cdx = b.vx - b.w * g.ry;
        const cdy = b.vy + b.w * g.rx;
        const ex = -(cdx + g.cx + g.gamma * g.ix);
        const ey = -(cdy + g.cy + g.gamma * g.iy);
        let jx = g.m00 * ex + g.m01 * ey;
        let jy = g.m01 * ex + g.m11 * ey;
        const ox = g.ix;
        const oy = g.iy;
        g.ix += jx;
        g.iy += jy;
        const maxI = (1 / b.invM) * 600 * dt;
        const mag = Math.hypot(g.ix, g.iy);
        if (mag > maxI) {
          g.ix *= maxI / mag;
          g.iy *= maxI / mag;
        }
        jx = g.ix - ox;
        jy = g.iy - oy;
        b.vx += b.invM * jx;
        b.vy += b.invM * jy;
        b.w += b.invI * (g.rx * jy - g.ry * jx);
      }
    }

    // Integrate velocities.
    for (const b of bodies) {
      if (b.invM === 0 || b.asleep || b.ghost) continue;
      b.x += dt * (b.vx + b.bvx);
      b.y += dt * (b.vy + b.bvy);
      b.a += dt * (b.w + b.bw);
      b.bvx = 0;
      b.bvy = 0;
      b.bw = 0;
    }

    this.sleep(dt);
  }

  // Islands of touching bodies go to sleep together once all of them have been still for a moment.
  private sleep(dt: number) {
    const bodies = this.bodies;
    const parent = new Map<Body, Body>();
    const find = (b: Body): Body => {
      let r = b;
      while (parent.get(r) !== r) r = parent.get(r)!;
      let c = b;
      while (c !== r) {
        const n = parent.get(c)!;
        parent.set(c, r);
        c = n;
      }
      return r;
    };
    for (const b of bodies) if (b.invM > 0) parent.set(b, b);
    for (const arb of this.arbiters.values()) {
      if (arb.a.invM === 0 || arb.b.invM === 0) continue;
      const ra = find(arb.a);
      const rb = find(arb.b);
      if (ra !== rb) parent.set(ra, rb);
    }
    const minStill = new Map<Body, number>();
    const anyAwake = new Map<Body, boolean>();
    const moving = new Set<Body>();
    const held = this.grab?.body;
    for (const b of bodies) {
      if (b.invM === 0 || b.ghost) continue;
      if (!b.asleep) {
        const slow = b.vx * b.vx + b.vy * b.vy < 0.0025 && Math.abs(b.w) < 0.05;
        b.still = slow && b !== held ? b.still + dt : 0;
      }
      const r = find(b);
      const s = b.asleep ? Infinity : b.still;
      minStill.set(r, Math.min(minStill.get(r) ?? Infinity, s));
      if (!b.asleep) anyAwake.set(r, true);
      if (!b.asleep && b.still === 0) moving.add(r);
    }
    for (const b of bodies) {
      if (b.invM === 0 || b.ghost) continue;
      const r = find(b);
      // Islands wake and sleep as one: anything moving in a pile wakes the whole pile.
      if (b.asleep && moving.has(r)) {
        this.wake(b);
        continue;
      }
      if (anyAwake.get(r) && (minStill.get(r) ?? 0) > 0.45) {
        b.asleep = true;
        b.vx = 0;
        b.vy = 0;
        b.w = 0;
      }
    }
  }
}
