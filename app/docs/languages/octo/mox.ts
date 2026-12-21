// Mox, drawn live. One model, one light (top left), no outlines: shape and tone only.
// Construction: an egg (mantle) leaning back, a soft collar, two eye bulges with ambergris eyes
// and slot pupils, a papilla "horn" over each eye, eight tapered arms on verlet chains with
// suckers straddling the inner edge. Everything is in head units (1 unit = s px).

export type RGB = [number, number, number];

export const PAL = {
  tyrian: "#2b0d2c",
  abyss: "#14070f",
  murex: "#4a1a4c",
  coral: "#b23a2e",
  flush: "#f26b3a",
  nacre: "#f2e6d8",
  sepia: "#3b2318",
  amber: "#dcbb72",
  glow: "#9ff0d2",
} as const;

export const rgb = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const shade = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const TAU = Math.PI * 2;

export type Mood = "calm" | "curious" | "smug" | "startled" | "bored" | "asleep" | "focused" | "annoyed" | "pleased";
export type ArmMode = "idle" | "curl" | "spread" | "droop" | "wave" | "tuck" | "reach" | "trail";
export type PropKind = "jar" | "pearl" | "hourglass" | "bottle" | "lantern" | "pebble" | "pebble2" | "pebble3";

type Face = {
  lid: number; // upper lid, 0 open, 1 shut
  tilt: number; // + inner corners down (cross), - inner corners up (worried)
  low: number; // lower lid rise (smug squint)
  pw: number; // pupil width, in eyeball radii
  ph: number; // pupil height
  brow: number; // horn raise -1..1
  ba: number; // horn asymmetry (one up, one down)
  color: RGB;
  pap: number; // skin papillae 0..1
  spread: number;
  curl: number;
  amp: number;
  dots: number; // chromatophore activity
  rip: number; // ripple speed
};

const F = (f: Omit<Face, "color"> & { color: string }): Face => ({ ...f, color: rgb(f.color) });

export const FACES: Record<Mood, Face> = {
  calm: F({ lid: 0.42, tilt: 0.06, low: 0.06, pw: 1.05, ph: 0.26, brow: 0, ba: 0, color: "#a93629", pap: 0, spread: 1, curl: 0.8, amp: 0.1, dots: 0.6, rip: 1 }),
  curious: F({ lid: 0.1, tilt: -0.12, low: 0, pw: 0.92, ph: 0.52, brow: 0.85, ba: 0.25, color: "#ee6a3c", pap: 0.1, spread: 1.15, curl: 0.6, amp: 0.15, dots: 0.9, rip: 2.2 }),
  smug: F({ lid: 0.56, tilt: -0.04, low: 0.3, pw: 1, ph: 0.22, brow: 0.2, ba: 0.6, color: "#c0432e", pap: 0, spread: 0.95, curl: 1.15, amp: 0.08, dots: 0.5, rip: 0.8 }),
  startled: F({ lid: 0, tilt: -0.2, low: 0, pw: 0.34, ph: 0.34, brow: 1, ba: 0, color: "#ecd8c6", pap: 1, spread: 1.75, curl: 0.05, amp: 0.3, dots: 0, rip: 4 }),
  bored: F({ lid: 0.64, tilt: 0, low: 0.12, pw: 1.1, ph: 0.2, brow: -0.45, ba: 0, color: "#7d3142", pap: 0.35, spread: 0.8, curl: 0.5, amp: 0.05, dots: 1, rip: 0.4 }),
  asleep: F({ lid: 1, tilt: 0, low: 0.25, pw: 1, ph: 0.2, brow: -0.6, ba: 0, color: "#6e2a3e", pap: 0, spread: 0.55, curl: 1.4, amp: 0.03, dots: 0.4, rip: 0.3 }),
  focused: F({ lid: 0.3, tilt: 0.34, low: 0.2, pw: 0.95, ph: 0.11, brow: -0.3, ba: 0, color: "#bd3b2c", pap: 0, spread: 0.9, curl: 0.85, amp: 0.06, dots: 0.4, rip: 1.4 }),
  annoyed: F({ lid: 0.5, tilt: 0.52, low: 0.06, pw: 1, ph: 0.22, brow: -0.85, ba: 0, color: "#7a1d29", pap: 0.5, spread: 1.1, curl: 0.4, amp: 0.12, dots: 1, rip: 3 }),
  pleased: F({ lid: 0.46, tilt: -0.22, low: 0.42, pw: 1, ph: 0.3, brow: 0.45, ba: 0, color: "#dc5436", pap: 0, spread: 1.1, curl: 1.1, amp: 0.14, dots: 0.7, rip: 1.6 }),
};

const lerpFace = (a: Face, b: Face, k: number) => {
  (Object.keys(b) as (keyof Face)[]).forEach((key) => {
    if (key === "color") a.color = mix(a.color, b.color, k);
    else (a[key] as number) += ((b[key] as number) - (a[key] as number)) * k;
  });
};

// deterministic noise
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const N = 16;
const ARM_LEN = 1.9;

export type Arm = {
  k: number;
  phi: number;
  x: Float32Array;
  y: Float32Array;
  ox: Float32Array;
  oy: Float32Array;
  fx: Float32Array;
  fy: Float32Array;
  mode: ArmMode;
  tx: number;
  ty: number;
  grab: number; // tip wrap 0..1
  stiff: number;
  stretch: number;
  maxStretch: number;
  ph: number;
  fq: number;
  sgn: number;
  z: number;
  xn: number;
  hold: PropKind | null;
  holdRot: number;
  init: boolean;
};

export class Octo {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  s = 60;
  yaw = 0;
  tilt = 0;
  sq = 0; // squash, + = wide
  sqv = 0;
  sx = 1;
  sy = 1;
  alpha = 1;
  camo = 0;
  bg: RGB = rgb(PAL.tyrian);
  mood: Mood = "calm";
  face: Face = { ...FACES.calm, color: [...FACES.calm.color] as RGB };
  lookX = 0;
  lookY = 0;
  lookTX = 0;
  lookTY = 0;
  blink = 0;
  nextBlink = 2.5;
  t = 0;
  reduced = false;
  silhouette: string | null = null;
  arms: Arm[] = [];
  moodRate = 3;

  constructor(seed = 1) {
    for (let k = 0; k < 8; k++) {
      const phi = ((k + 0.5) / 8) * TAU;
      this.arms.push({
        k,
        phi,
        x: new Float32Array(N + 1),
        y: new Float32Array(N + 1),
        ox: new Float32Array(N + 1),
        oy: new Float32Array(N + 1),
        fx: new Float32Array(N + 1),
        fy: new Float32Array(N + 1),
        mode: "idle",
        tx: 0,
        ty: 0,
        grab: 0,
        stiff: 0.12,
        stretch: 1,
        maxStretch: 1.7,
        ph: hash(seed * 13 + k) * TAU,
        fq: 0.7 + hash(seed * 7 + k * 3) * 0.6,
        sgn: hash(seed * 5 + k * 11) > 0.5 ? 1 : -1,
        z: 0,
        xn: 0,
        hold: null,
        holdRot: 0,
        init: false,
      });
    }
  }

  setMood(m: Mood) {
    this.mood = m;
  }
  snapMood(m: Mood) {
    this.mood = m;
    this.face = { ...FACES[m], color: [...FACES[m].color] as RGB };
  }
  allArms(mode: ArmMode) {
    for (const a of this.arms) if (a.mode !== "reach") a.mode = mode;
  }

  // local head units -> world px
  toWorld(lx: number, ly: number): [number, number] {
    const ax = lx * this.s * (1 + this.sq) * this.sx;
    const ay = ly * this.s * (1 - this.sq * 0.8) * this.sy;
    const c = Math.cos(this.tilt);
    const si = Math.sin(this.tilt);
    return [this.x + ax * c - ay * si, this.y + ax * si + ay * c];
  }

  rootOf(a: Arm) {
    const psi = a.phi + this.yaw * 1.25;
    a.xn = Math.sin(psi);
    a.z = Math.cos(psi);
    return this.toWorld(a.xn * 0.6, 0.3 + a.z * 0.08);
  }

  siphon(): [number, number] {
    const side = this.yaw >= 0 ? -1 : 1;
    return this.toWorld(side * (0.5 + Math.abs(this.yaw) * 0.15), 0.12);
  }

  // closest arm whose natural direction points at (px, py)
  pickArm(px: number, py: number, exclude: Set<number> = new Set()) {
    let best = -1;
    let bd = Infinity;
    for (const a of this.arms) {
      if (exclude.has(a.k) || a.hold) continue;
      const [rx, ry] = this.rootOf(a);
      const d = Math.hypot(px - rx, py - ry) - a.z * this.s * 0.4;
      if (d < bd) {
        bd = d;
        best = a.k;
      }
    }
    return best;
  }

  hit(px: number, py: number) {
    const [mx, my] = this.toWorld(-this.yaw * 0.35, -0.55);
    return Math.hypot(px - mx, py - my) < this.s * 1.05;
  }

  update(dtIn: number) {
    const dt = Math.min(dtIn, 1 / 20);
    const f = dt * 60;
    this.t += dt;
    const t = this.t;
    lerpFace(this.face, FACES[this.mood], 1 - Math.exp(-dt * this.moodRate));
    // blink
    this.nextBlink -= dt;
    if (this.nextBlink < 0 && this.mood !== "asleep") {
      this.blink = 1;
      this.nextBlink = 2.2 + hash(t) * 4;
    }
    this.blink = Math.max(0, this.blink - dt * 7);
    this.lookX += (this.lookTX - this.lookX) * (1 - Math.exp(-dt * 10));
    this.lookY += (this.lookTY - this.lookY) * (1 - Math.exp(-dt * 10));
    // squash spring
    this.sqv += (-this.sq * 90 - this.sqv * 9) * dt;
    this.sq += this.sqv * dt;
    this.sq = clamp(this.sq, -0.4, 0.4);

    const seg = (ARM_LEN / N) * this.s;
    const amp = this.reduced ? this.face.amp * 0.35 : this.face.amp;
    for (const a of this.arms) {
      const [rx, ry] = this.rootOf(a);
      const xn = a.xn;
      const cs = xn > 0.12 ? -1 : xn < -0.12 ? 1 : a.sgn;
      const L = seg * a.stretch;
      a.fx[0] = rx;
      a.fy[0] = ry;
      if (a.mode === "reach") {
        this.solveReach(a, rx, ry, seg, cs, t, amp);
      } else {
        let th = Math.PI / 2 + this.tilt;
        let base = 0;
        if (a.mode === "idle" || a.mode === "trail") th -= xn * this.face.spread * 0.78;
        else if (a.mode === "spread") th -= xn * 1.75;
        else if (a.mode === "droop") th -= xn * 0.35;
        else if (a.mode === "curl") th -= xn * 0.9;
        else if (a.mode === "tuck") th -= xn * 0.25;
        else if (a.mode === "wave") th = -Math.PI / 2 + xn * 0.5 + this.tilt;
        let x = rx;
        let y = ry;
        a.stretch += ((a.mode === "tuck" ? 0.8 : 1) - a.stretch) * 0.1;
        for (let i = 1; i <= N; i++) {
          const u = i / N;
          const w = Math.sin(t * a.fq * 2.2 - i * 0.5 + a.ph) * amp * (0.25 + u);
          let c = 0;
          if (a.mode === "idle" || a.mode === "trail") c = cs * this.face.curl * Math.pow(u, 2.2) * 0.62 + w;
          else if (a.mode === "spread") c = w * 1.2;
          else if (a.mode === "curl") c = cs * (0.1 + 0.62 * Math.pow(u, 1.2)) + w * 0.3;
          else if (a.mode === "droop") c = cs * 0.38 * u * u + w * 0.4;
          else if (a.mode === "tuck") c = cs * (0.28 + 0.5 * u) + w * 0.2;
          else if (a.mode === "wave") c = Math.sin(t * 7 - i * 0.55) * 0.16 * u + cs * 0.05;
          th += c + base;
          base = 0;
          x += Math.cos(th) * L;
          y += Math.sin(th) * L;
          a.fx[i] = x;
          a.fy[i] = y;
        }
      }
      if (!a.init) {
        a.x.set(a.fx);
        a.y.set(a.fy);
        a.ox.set(a.fx);
        a.oy.set(a.fy);
        a.init = true;
      }
      // verlet toward the pose
      const damp = Math.pow(a.mode === "trail" ? 0.93 : 0.86, f);
      const stiff = 1 - Math.pow(1 - (a.mode === "trail" ? 0.03 : a.stiff), f);
      a.x[0] = rx;
      a.y[0] = ry;
      for (let i = 1; i <= N; i++) {
        const vx = (a.x[i] - a.ox[i]) * damp;
        const vy = (a.y[i] - a.oy[i]) * damp;
        a.ox[i] = a.x[i];
        a.oy[i] = a.y[i];
        a.x[i] += vx + (a.fx[i] - a.x[i]) * stiff;
        a.y[i] += vy + (a.fy[i] - a.y[i]) * stiff - 0.02 * f;
      }
      for (let i = 1; i <= N; i++) {
        const dx = a.x[i] - a.x[i - 1];
        const dy = a.y[i] - a.y[i - 1];
        const d = Math.hypot(dx, dy) || 1;
        a.x[i] = a.x[i - 1] + (dx / d) * L;
        a.y[i] = a.y[i - 1] + (dy / d) * L;
      }
    }
  }

  private solveReach(a: Arm, rx: number, ry: number, seg: number, cs: number, t: number, amp: number) {
    const W = 4; // tip segments that wrap when grabbing
    const M = N - Math.round(W * a.grab);
    const dx = a.tx - rx;
    const dy = a.ty - ry;
    const d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const want = clamp(d / (M * seg * 0.94), 0.55, a.maxStretch);
    a.stretch += (want - a.stretch) * 0.2;
    const l = seg * a.stretch;
    // discrete circular arc: l * sin(M*dl/2) / sin(dl/2) = d
    let lo = 0;
    let hi = (TAU / M) * 0.98;
    const target = Math.min(d, M * l * 0.999);
    for (let it = 0; it < 26; it++) {
      const mid = (lo + hi) / 2;
      const ch = mid < 1e-6 ? M * l : (l * Math.sin((M * mid) / 2)) / Math.sin(mid / 2);
      if (ch > target) lo = mid;
      else hi = mid;
    }
    const dl = (lo + hi) / 2;
    let th = ang - (cs * (M * dl)) / 2 - cs * dl * 0.5;
    let x = rx;
    let y = ry;
    for (let i = 1; i <= N; i++) {
      if (i <= M) th += cs * dl + Math.sin(t * 3 - i * 0.6 + a.ph) * amp * 0.25 * (i / N);
      else th += -cs * 0.75 * a.grab;
      x += Math.cos(th) * l;
      y += Math.sin(th) * l;
      a.fx[i] = x;
      a.fy[i] = y;
    }
  }

  tip(k: number): [number, number] {
    const a = this.arms[k];
    return [a.x[N], a.y[N]];
  }

  // ---------- drawing ----------
  draw(ctx: CanvasRenderingContext2D) {
    if (this.alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    const sil = this.silhouette ? rgb(this.silhouette) : null;
    const body = sil ?? mix(this.face.color, this.bg, this.camo * 0.82);
    const order = [...this.arms].sort((p, q) => p.z - q.z);
    for (const a of order) if (a.z < -0.05) this.drawArm(ctx, a, sil ?? shade(body, 0.74), !!sil);
    this.drawHead(ctx, body, !!sil);
    for (const a of order) if (a.z >= -0.05) this.drawArm(ctx, a, sil ?? shade(body, a.z > 0.6 ? 1 : 0.9), !!sil);
    ctx.restore();
  }

  private drawArm(ctx: CanvasRenderingContext2D, a: Arm, col: RGB, flat: boolean) {
    const s = this.s;
    const lx: number[] = [];
    const ly: number[] = [];
    const rx: number[] = [];
    const ry: number[] = [];
    const nx: number[] = [];
    const ny: number[] = [];
    const ws: number[] = [];
    for (let i = 0; i <= N; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(N, i + 1);
      let tx = a.x[i1] - a.x[i0];
      let ty = a.y[i1] - a.y[i0];
      const d = Math.hypot(tx, ty) || 1;
      tx /= d;
      ty /= d;
      const u = i / N;
      const w = s * (0.155 * Math.pow(1 - u, 0.85) + 0.02) * (a.stretch > 1 ? 1 / Math.sqrt(a.stretch) : 1);
      ws.push(w);
      nx.push(-ty);
      ny.push(tx);
      lx.push(a.x[i] - ty * w);
      ly.push(a.y[i] + tx * w);
      rx.push(a.x[i] + ty * w);
      ry.push(a.y[i] - tx * w);
    }
    ctx.beginPath();
    ctx.moveTo(lx[0], ly[0]);
    for (let i = 1; i < N; i++) ctx.quadraticCurveTo(lx[i], ly[i], (lx[i] + lx[i + 1]) / 2, (ly[i] + ly[i + 1]) / 2);
    ctx.lineTo(lx[N], ly[N]);
    ctx.arc(a.x[N], a.y[N], ws[N], Math.atan2(ly[N] - a.y[N], lx[N] - a.x[N]), Math.atan2(ry[N] - a.y[N], rx[N] - a.x[N]), true);
    for (let i = N - 1; i > 0; i--) ctx.quadraticCurveTo(rx[i], ry[i], (rx[i] + rx[i - 1]) / 2, (ry[i] + ry[i - 1]) / 2);
    ctx.lineTo(rx[0], ry[0]);
    ctx.closePath();
    ctx.fillStyle = css(col);
    ctx.fill();
    if (flat) return;
    // light edge: the side facing up-left catches the light
    ctx.lineCap = "round";
    ctx.lineWidth = s * 0.035;
    ctx.strokeStyle = css(mix(col, rgb(PAL.nacre), 0.28), 0.55);
    ctx.beginPath();
    let pen = false;
    for (let i = 1; i < N - 1; i++) {
      const lit = nx[i] * -0.6 + ny[i] * -0.8; // normal . (towards light)
      const sx = lit > 0 ? 1 : -1;
      const px = a.x[i] + nx[i] * ws[i] * 0.55 * sx;
      const py = a.y[i] + ny[i] * ws[i] * 0.55 * sx;
      if (Math.abs(lit) > 0.35) {
        if (!pen) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        pen = true;
      } else pen = false;
    }
    ctx.stroke();
    // suckers on the inner side of the curl
    const sucker = mix(col, rgb(PAL.nacre), 0.38);
    const pit = shade(col, 0.62);
    for (let i = 6; i < N; i++) {
      const cx1 = a.x[i] - a.x[i - 1];
      const cy1 = a.y[i] - a.y[i - 1];
      const cx2 = a.x[i + 1] - a.x[i];
      const cy2 = a.y[i + 1] - a.y[i];
      const cross = cx1 * cy2 - cy1 * cx2;
      const side = cross >= 0 ? 1 : -1;
      const w = ws[i];
      const r = w * 0.42;
      if (r < 0.9) continue;
      const px = a.x[i] + nx[i] * w * 0.86 * side;
      const py = a.y[i] + ny[i] * w * 0.86 * side;
      ctx.fillStyle = css(sucker);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = css(pit, 0.55);
      ctx.beginPath();
      ctx.arc(px + nx[i] * r * 0.15 * side, py + ny[i] * r * 0.15 * side, r * 0.42, 0, TAU);
      ctx.fill();
    }
  }

  private headPath(ctx: CanvasRenderingContext2D) {
    const f = this.face;
    const t = this.t;
    const yaw = this.yaw;
    // mantle: an egg leaning back, breathing
    const mx = -yaw * 0.38;
    const my = -0.74;
    const rot = -yaw * 0.5 - 0.06;
    const br = this.reduced ? 0 : Math.sin(t * 1.7);
    const rxm = 0.6 * (1 + br * 0.025);
    const rym = 0.84 * (1 - br * 0.02);
    const pap = f.pap;
    const P: [number, number][] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // egg: fuller at the top-back, papillae spikes
      const egg = 1 + 0.08 * -sa;
      const sp = 1 + pap * 0.045 * Math.pow(Math.max(0, Math.sin(a * 13 + t * 0.6)), 6);
      const lx = ca * rxm * egg * sp;
      const ly = sa * rym * sp;
      P.push([mx + lx * Math.cos(rot) - ly * Math.sin(rot), my + lx * Math.sin(rot) + ly * Math.cos(rot)]);
    }
    const W = (p: [number, number]) => this.toWorld(p[0], p[1]);
    const w0 = W(P[0]);
    ctx.moveTo(w0[0], w0[1]);
    for (let i = 0; i < P.length; i++) {
      const p = W(P[i]);
      const q = W(P[(i + 1) % P.length]);
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    ctx.closePath();
    return { mx, my, rot, rxm, rym };
  }

  private ellipseW(ctx: CanvasRenderingContext2D, lx: number, ly: number, rx: number, ry: number, rot = 0) {
    const [x, y] = this.toWorld(lx, ly);
    const s = this.s;
    ctx.moveTo(x + rx * s * (1 + this.sq) * this.sx * Math.cos(this.tilt + rot), y + rx * s * Math.sin(this.tilt + rot));
    ctx.ellipse(x, y, Math.max(0.1, rx * s * (1 + this.sq) * this.sx), Math.max(0.1, ry * s * (1 - this.sq * 0.8) * this.sy), this.tilt + rot, 0, TAU);
  }

  private eyes() {
    const out: { side: number; x: number; y: number; c: number }[] = [];
    for (const side of [-1, 1]) {
      const a = side * 1.0 + this.yaw * 1.25;
      const c = Math.cos(a);
      out.push({ side, x: Math.sin(a) * 0.6, y: -0.16, c });
    }
    return out;
  }

  private horn(ctx: CanvasRenderingContext2D, e: { side: number; x: number; y: number; c: number }) {
    const f = this.face;
    const br = clamp(f.brow + e.side * f.ba * 0.5, -1, 1);
    const len = 0.3 + 0.12 * br;
    const ang = e.side * (0.62 - br * 0.3) - this.yaw * 0.3;
    const bx = e.x + e.side * 0.05;
    const by = e.y - 0.2;
    // a soft papilla that curls outward at the tip
    const mx = bx + Math.sin(ang) * len * 0.55;
    const my = by - Math.cos(ang) * len * 0.55;
    const a2 = ang + e.side * 0.75;
    const tx = mx + Math.sin(a2) * len * 0.5;
    const ty = my - Math.cos(a2) * len * 0.5;
    const nx = Math.cos(ang);
    const ny = Math.sin(ang);
    const w0 = 0.085;
    const p1 = this.toWorld(bx - nx * w0, by - ny * w0);
    const p3 = this.toWorld(bx + nx * w0, by + ny * w0);
    const c1 = this.toWorld(mx - nx * w0 * 0.45, my - ny * w0 * 0.45);
    const c2 = this.toWorld(mx + nx * w0 * 0.45, my + ny * w0 * 0.45);
    const tp = this.toWorld(tx, ty);
    ctx.moveTo(p1[0], p1[1]);
    ctx.quadraticCurveTo(c1[0], c1[1], tp[0], tp[1]);
    ctx.quadraticCurveTo(c2[0], c2[1], p3[0], p3[1]);
    ctx.closePath();
  }

  private drawHead(ctx: CanvasRenderingContext2D, body: RGB, flat: boolean) {
    const s = this.s;
    const f = this.face;
    const eyes = this.eyes();
    // silhouette = mantle + collar + eye bulges + horns
    ctx.beginPath();
    const m = this.headPath(ctx);
    this.ellipseW(ctx, 0, 0.06, 0.74, 0.42);
    for (const e of eyes) if (e.c > -0.3) this.ellipseW(ctx, e.x, e.y, 0.3 * (0.55 + 0.45 * Math.max(0, e.c)), 0.3);
    for (const e of eyes) if (e.c > -0.1) this.horn(ctx, e);
    ctx.fillStyle = css(body);
    ctx.fill("nonzero");
    // siphon on the near side in turned views
    if (Math.abs(this.yaw) > 0.18) {
      const side = this.yaw > 0 ? -1 : 1;
      const k = Math.min(1, (Math.abs(this.yaw) - 0.18) * 3);
      const [x0, y0] = this.toWorld(side * 0.5, 0.2);
      const [x1, y1] = this.toWorld(side * (0.6 + 0.08 * k), 0.3);
      ctx.strokeStyle = css(shade(body, 0.86));
      ctx.lineCap = "round";
      ctx.lineWidth = s * 0.11;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      if (!flat) {
        ctx.fillStyle = css(shade(body, 0.5));
        ctx.beginPath();
        ctx.arc(x1, y1, s * 0.03, 0, TAU);
        ctx.fill();
      }
    }
    if (flat) return;

    // light: soft highlight top-left of the mantle, shade under the collar
    ctx.save();
    ctx.beginPath();
    this.headPath(ctx);
    this.ellipseW(ctx, 0, 0.06, 0.74, 0.42);
    ctx.clip("nonzero");
    const [hx, hy] = this.toWorld(m.mx - 0.32, m.my - 0.42);
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, s * 0.95);
    g.addColorStop(0, css(rgb(PAL.nacre), 0.26));
    g.addColorStop(1, css(rgb(PAL.nacre), 0));
    ctx.fillStyle = g;
    ctx.fillRect(this.x - s * 3, this.y - s * 3, s * 6, s * 6);
    const [cx, cy] = this.toWorld(0.15, 0.32);
    const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.8);
    g2.addColorStop(0, css(rgb(PAL.abyss), 0.32));
    g2.addColorStop(1, css(rgb(PAL.abyss), 0));
    ctx.fillStyle = g2;
    ctx.fillRect(this.x - s * 3, this.y - s * 3, s * 6, s * 6);
    // chromatophores ripple down the mantle
    if (f.dots > 0.02) {
      ctx.beginPath();
      this.headPath(ctx);
      ctx.clip();
      ctx.fillStyle = css(mix(shade(body, 0.7), rgb(PAL.flush), this.mood === "curious" ? 0.25 : 0), 0.55);
      const rip = this.reduced ? 0 : this.t * 2.2 * f.rip;
      ctx.beginPath();
      for (let gx = -4; gx <= 4; gx++)
        for (let gy = -6; gy <= 4; gy++) {
          const h = hash(gx * 31 + gy * 17);
          const lx = m.mx + gx * 0.17 + (gy % 2) * 0.085 + (h - 0.5) * 0.08;
          const ly = m.my + gy * 0.15 + (hash(gx * 3 + gy * 7) - 0.5) * 0.07;
          const wv = Math.max(0, Math.sin(rip - ly * 5 + h * 1.2));
          const r = (0.008 + 0.05 * wv * wv * wv) * f.dots * (0.5 + h * 0.9);
          if (r * s < 0.6) continue;
          const [x, y] = this.toWorld(lx, ly);
          ctx.moveTo(x + r * s, y);
          ctx.arc(x, y, r * s, 0, TAU);
        }
      ctx.fill();
    }
    ctx.restore();

    // eye bulge light, then eyes
    for (const e of eyes) {
      if (e.c < -0.15) continue;
      const sxE = 0.42 + 0.58 * Math.max(0, e.c);
      const [ex, ey] = this.toWorld(e.x, e.y);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(this.tilt);
      ctx.scale(sxE * (1 + this.sq) * this.sx, (1 - this.sq * 0.8) * this.sy);
      const r = 0.215 * s;
      // the bulge catches the light on its upper left
      const rim = ctx.createRadialGradient(-r * 0.55, -r * 0.75, 0, -r * 0.55, -r * 0.75, r * 1.1);
      rim.addColorStop(0, css(mix(body, rgb(PAL.nacre), 0.2), 0.8));
      rim.addColorStop(1, css(body, 0));
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.38, 0, TAU);
      ctx.fill();
      // eyeball
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.save();
      ctx.clip();
      const ig = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      ig.addColorStop(0, "#f2d996");
      ig.addColorStop(0.7, PAL.amber);
      ig.addColorStop(1, "#a9803f");
      ctx.fillStyle = ig;
      ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);
      // pupil: a slot
      const pw = r * f.pw * 1.15;
      const ph = Math.max(r * 0.08, r * f.ph * 1.15);
      const px = this.lookX * r * 0.38 * (1 / Math.max(0.5, sxE));
      const py = this.lookY * r * 0.3;
      ctx.fillStyle = "#170a0c";
      ctx.beginPath();
      ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, ph / 2);
      ctx.fill();
      // one small catchlight, top-left
      ctx.fillStyle = "rgba(255,248,236,0.85)";
      ctx.beginPath();
      ctx.arc(-r * 0.42 + px * 0.2, -r * 0.42, r * 0.11, 0, TAU);
      ctx.fill();
      // lids
      const lid = Math.max(f.lid, this.blink, this.mood === "asleep" ? 1 : 0);
      const yl = -r + 2.05 * r * lid;
      const inner = -e.side; // inner corner is toward the face centre
      const yIn = yl + f.tilt * r * 0.9;
      const yOut = yl - f.tilt * r * 0.5;
      const xIn = inner * r * 1.2;
      const xOut = -inner * r * 1.2;
      ctx.fillStyle = css(shade(body, 0.92));
      ctx.beginPath();
      ctx.moveTo(xIn, -r * 1.3);
      ctx.lineTo(xOut, -r * 1.3);
      ctx.lineTo(xOut, yOut);
      ctx.quadraticCurveTo(0, (yIn + yOut) / 2 + r * 0.28 * (1 - lid), xIn, yIn);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = css(shade(body, 0.58));
      ctx.lineWidth = s * 0.03;
      ctx.beginPath();
      ctx.moveTo(xOut, yOut);
      ctx.quadraticCurveTo(0, (yIn + yOut) / 2 + r * 0.28 * (1 - lid), xIn, yIn);
      ctx.stroke();
      if (f.low > 0.02) {
        const yb = r - 2 * r * f.low;
        ctx.fillStyle = css(shade(body, 0.96));
        ctx.beginPath();
        ctx.moveTo(-r * 1.3, r * 1.3);
        ctx.lineTo(r * 1.3, r * 1.3);
        ctx.lineTo(r * 1.2, yb + r * 0.15);
        ctx.quadraticCurveTo(0, yb - r * 0.25, -r * 1.2, yb + r * 0.15);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    }
  }
}

// ---------- props: the things he holds ----------
export function drawProp(ctx: CanvasRenderingContext2D, kind: PropKind, x: number, y: number, size: number, rot: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const s = size;
  const nac = PAL.nacre;
  if (kind === "jar") {
    // a glass jar with ten tiny caught bugs
    ctx.fillStyle = "rgba(200,255,236,0.1)";
    ctx.strokeStyle = "rgba(220,250,240,0.5)";
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath();
    ctx.roundRect(-s * 0.42, -s * 0.38, s * 0.84, s * 0.86, s * 0.14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.amber;
    ctx.beginPath();
    ctx.roundRect(-s * 0.3, -s * 0.56, s * 0.6, s * 0.18, s * 0.05);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + t * (0.6 + (i % 3) * 0.2);
      const bx = Math.cos(a) * s * 0.24 * ((i % 4) / 4 + 0.4);
      const by = s * 0.08 + Math.sin(a * 1.3) * s * 0.22;
      ctx.fillStyle = PAL.glow;
      ctx.beginPath();
      ctx.ellipse(bx, by, s * 0.04, s * 0.025, a, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(242,230,216,0.55)";
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.24);
    ctx.lineTo(-s * 0.3, s * 0.3);
    ctx.stroke();
  } else if (kind === "pearl") {
    // an open shell holding a pearl that keeps growing
    ctx.fillStyle = "#e8cfc0";
    ctx.beginPath();
    ctx.ellipse(0, s * 0.12, s * 0.46, s * 0.2, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#cfa996";
    ctx.beginPath();
    ctx.ellipse(0, s * 0.1, s * 0.46, s * 0.08, 0, 0, TAU);
    ctx.fill();
    const r = s * (0.15 + 0.03 * Math.sin(t * 1.5));
    const g = ctx.createRadialGradient(-r * 0.4, -s * 0.05 - r * 0.4, r * 0.1, 0, -s * 0.02, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#cbbcd6");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -s * 0.02, r, 0, TAU);
    ctx.fill();
  } else if (kind === "hourglass") {
    // 50 hours of sand, down to 11
    ctx.fillStyle = PAL.amber;
    ctx.fillRect(-s * 0.3, -s * 0.48, s * 0.6, s * 0.08);
    ctx.fillRect(-s * 0.3, s * 0.4, s * 0.6, s * 0.08);
    ctx.fillStyle = "rgba(242,230,216,0.22)";
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, -s * 0.4);
    ctx.lineTo(s * 0.24, -s * 0.4);
    ctx.lineTo(s * 0.03, 0);
    ctx.lineTo(s * 0.24, s * 0.4);
    ctx.lineTo(-s * 0.24, s * 0.4);
    ctx.lineTo(-s * 0.03, 0);
    ctx.closePath();
    ctx.fill();
    const k = (t * 0.15) % 1;
    ctx.fillStyle = "#e9a15a";
    ctx.beginPath();
    ctx.moveTo(-s * 0.2 * (1 - k), -s * 0.06 - s * 0.26 * (1 - k));
    ctx.lineTo(s * 0.2 * (1 - k), -s * 0.06 - s * 0.26 * (1 - k));
    ctx.lineTo(0, -s * 0.03);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, s * 0.4);
    ctx.lineTo(s * 0.22, s * 0.4);
    ctx.lineTo(0, s * 0.4 - s * 0.3 * (0.2 + k * 0.8));
    ctx.closePath();
    ctx.fill();
  } else if (kind === "bottle") {
    // a message in a bottle, with a face scribbled on the note
    ctx.fillStyle = "rgba(159,240,210,0.2)";
    ctx.beginPath();
    ctx.roundRect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.62, s * 0.1);
    ctx.fill();
    ctx.fillRect(-s * 0.08, -s * 0.42, s * 0.16, s * 0.24);
    ctx.fillStyle = "#a47048";
    ctx.fillRect(-s * 0.09, -s * 0.5, s * 0.18, s * 0.1);
    ctx.fillStyle = nac;
    ctx.save();
    ctx.rotate(0.2);
    ctx.fillRect(-s * 0.1, -s * 0.06, s * 0.2, s * 0.32);
    ctx.fillStyle = PAL.sepia;
    ctx.beginPath();
    ctx.arc(-s * 0.035, s * 0.05, s * 0.018, 0, TAU);
    ctx.arc(s * 0.035, s * 0.05, s * 0.018, 0, TAU);
    ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.02);
    ctx.strokeStyle = PAL.sepia;
    ctx.beginPath();
    ctx.arc(0, s * 0.1, s * 0.045, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
  } else if (kind === "lantern") {
    // a lantern that answers fast
    const on = 0.75 + 0.25 * Math.sin(t * 5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.7);
    g.addColorStop(0, `rgba(159,240,210,${0.45 * on})`);
    g.addColorStop(1, "rgba(159,240,210,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PAL.amber;
    ctx.fillRect(-s * 0.22, -s * 0.36, s * 0.44, s * 0.08);
    ctx.fillRect(-s * 0.22, s * 0.28, s * 0.44, s * 0.08);
    ctx.fillStyle = `rgba(200,255,236,${0.7 * on})`;
    ctx.beginPath();
    ctx.roundRect(-s * 0.16, -s * 0.28, s * 0.32, s * 0.56, s * 0.12);
    ctx.fill();
    ctx.strokeStyle = PAL.amber;
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.arc(0, -s * 0.42, s * 0.1, Math.PI, 0);
    ctx.stroke();
  } else {
    const c = kind === "pebble" ? PAL.amber : kind === "pebble2" ? PAL.glow : PAL.nacre;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.2, s * 0.16, 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawJar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, lidLift: number, lidRot: number) {
  // glass jar drawn in front of him: a faint body, bright rims and two glints, then the lid
  ctx.save();
  const l = x - w / 2;
  const t = y - h / 2;
  ctx.fillStyle = "rgba(200,255,236,0.06)";
  ctx.beginPath();
  ctx.roundRect(l, t, w, h, w * 0.18);
  ctx.fill();
  ctx.strokeStyle = "rgba(220,250,240,0.38)";
  ctx.lineWidth = Math.max(1.5, w * 0.02);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2, w * 0.035);
  ctx.beginPath();
  ctx.moveTo(l + w * 0.14, t + h * 0.22);
  ctx.lineTo(l + w * 0.14, t + h * 0.62);
  ctx.moveTo(l + w * 0.86, t + h * 0.4);
  ctx.lineTo(l + w * 0.86, t + h * 0.5);
  ctx.stroke();
  ctx.fillStyle = "rgba(200,255,236,0.18)";
  ctx.fillRect(x - w * 0.34, t - h * 0.06, w * 0.68, h * 0.07);
  ctx.translate(x, t - h * 0.08 - lidLift);
  ctx.rotate(lidRot);
  ctx.fillStyle = PAL.amber;
  ctx.beginPath();
  ctx.roundRect(-w * 0.38, -h * 0.07, w * 0.76, h * 0.1, h * 0.03);
  ctx.fill();
  ctx.restore();
}

// ---------- ink and bubbles ----------
type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; kind: 0 | 1 };

export class FX {
  ps: P[] = [];
  squirt(x: number, y: number, dx: number, dy: number, scale = 1) {
    const d = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 70; i++) {
      const sp = (2 + Math.random() * 7) * scale;
      const a = Math.atan2(dy / d, dx / d) + (Math.random() - 0.5) * 1.1;
      this.ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: (4 + Math.random() * 10) * scale, life: 0, max: 2.6 + Math.random() * 2.2, kind: 0 });
    }
  }
  bubble(x: number, y: number, r = 3) {
    this.ps.push({ x, y, vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.5, r, life: 0, max: 3, kind: 1 });
  }
  get busy() {
    return this.ps.length > 0;
  }
  update(dt: number) {
    const f = Math.min(dt, 1 / 20) * 60;
    for (const p of this.ps) {
      p.life += dt;
      if (p.kind === 0) {
        // curl-ish swirl and drag: ink billows, then hangs
        const n = Math.sin(p.y * 0.02 + p.life) + Math.cos(p.x * 0.018 - p.life * 0.7);
        p.vx += Math.cos(n * 2) * 0.06 * f;
        p.vy += Math.sin(n * 2) * 0.06 * f - 0.008 * f;
        p.vx *= Math.pow(0.93, f);
        p.vy *= Math.pow(0.93, f);
        p.r += 0.35 * f * (1 - p.life / p.max);
      } else {
        p.vx += Math.sin(p.life * 5) * 0.03 * f;
      }
      p.x += p.vx * f;
      p.y += p.vy * f;
    }
    this.ps = this.ps.filter((p) => p.life < p.max);
  }
  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.ps) {
      const k = p.life / p.max;
      if (p.kind === 0) {
        const a = 0.62 * Math.min(1, p.life * 6) * (1 - k) * (1 - k);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(8,3,5,${a})`);
        g.addColorStop(0.6, `rgba(40,20,16,${a * 0.75})`);
        g.addColorStop(1, "rgba(70,38,28,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(242,230,216,${0.5 * (1 - k)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + k * 0.5), 0, TAU);
        ctx.stroke();
      }
    }
  }
}
