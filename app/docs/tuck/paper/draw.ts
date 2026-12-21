// Putting Tuck under the camera. Each frame is laid out piece by piece on a small offscreen
// sheet: every scrap casts a short shadow on the one below it, gets a hair of white core where it
// was torn, then the whole puppet takes a pass of paper grain. Pieces "boil" between frames
// (a few hundredths of a unit, under a degree) the way paper never lands twice in the same place.

import { rng } from "./craft";
import { EXPR, INK, PAINT, eyesFor, rig, type Paint, type Pose, type Pt, type View } from "./rig";

export const FPS = 12; // he moves on twos at 24, which is to say twelve times a second

export type DrawOpts = {
  flip?: boolean;
  expr?: string;
  view?: View;
  paint?: Partial<Paint>;
  /** one flat colour, no eyes: the silhouette */
  mono?: string;
  /** frame counter for the boil; the same n always lays the paper the same way */
  n?: number;
  /** swing about the tip's end (degrees), for when he is held */
  swing?: number;
  shadow?: boolean;
};

const paths = new WeakMap<Pt[], Path2D>();
const pathOf = (pts: Pt[]) => {
  let p = paths.get(pts);
  if (!p) {
    p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p!.lineTo(x, y) : p!.moveTo(x, y)));
    p.closePath();
    paths.set(pts, p);
  }
  return p;
};

let grain: CanvasPattern | null = null;
function grainOf(ctx: CanvasRenderingContext2D) {
  if (grain) return grain;
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!;
  const r = rng(77);
  const img = g.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r();
    const dark = v < 0.5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 20 : 255;
    img.data[i + 3] = Math.round((dark ? (0.5 - v) * 70 : (v - 0.5) * 46) * (r() < 0.12 ? 2.2 : 1));
  }
  g.putImageData(img, 0, 0);
  // a few long fibres
  g.strokeStyle = "rgba(255,255,255,.35)";
  g.lineWidth = 0.6;
  for (let k = 0; k < 7; k++) {
    const x = r() * 96;
    const y = r() * 96;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + r() * 10, y + r() * 4, x + 6 + r() * 12, y + (r() - 0.5) * 8);
    g.stroke();
  }
  grain = ctx.createPattern(c, "repeat");
  return grain;
}

const hash = (n: number, id: string) => {
  let h = n * 2654435761;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 2246822519);
  return h >>> 0;
};

let sheet: HTMLCanvasElement | null = null;

/** Box Tuck can occupy around his feet, in units: generous for jumps, arms and the tip. */
export const BOX = { l: -14, r: 14, t: -40, b: 8 };

/**
 * Draw Tuck with his feet at (x, y) in the context's CSS pixels, s CSS pixels to a unit.
 */
export function drawTuck(ctx: CanvasRenderingContext2D, pose: Pose, x: number, y: number, s: number, o: DrawOpts = {}) {
  const dpr = Math.min(typeof window === "undefined" ? 1 : window.devicePixelRatio || 1, 2);
  const W = Math.ceil((BOX.r - BOX.l) * s * dpr);
  const H = Math.ceil((BOX.b - BOX.t) * s * dpr);
  if (!sheet) sheet = document.createElement("canvas");
  if (sheet.width < W || sheet.height < H) {
    sheet.width = Math.max(sheet.width, W);
    sheet.height = Math.max(sheet.height, H);
  }
  const g = sheet.getContext("2d")!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W + 2, H + 2);
  const k = s * dpr;
  g.setTransform(k, 0, 0, k, -BOX.l * k, -BOX.t * k);
  layTuck(g, pose, o, k);

  // paper grain, only where there is paper
  if (!o.mono) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    const pat = grainOf(g);
    if (pat) {
      g.fillStyle = pat;
      g.fillRect(0, 0, W, H);
    }
    g.globalCompositeOperation = "source-over";
  }
  const px = Math.round((x + BOX.l * s) * dpr) / dpr;
  const py = Math.round((y + BOX.t * s) * dpr) / dpr;
  ctx.drawImage(sheet, 0, 0, W, H, px, py, W / dpr, H / dpr);
}

function layTuck(g: CanvasRenderingContext2D, pose: Pose, o: DrawOpts, k: number) {
  const view = o.view ?? "tq";
  const R = rig(pose, view);
  const paint: Paint = { ...PAINT, ...o.paint };
  const colour = (f: string) => (o.mono ? o.mono : f === "core" ? INK.core : f === "chip" ? INK.chip : f === "bond" ? INK.bond : paint[f as keyof Paint]);
  const n = o.n ?? 0;
  const lift = o.shadow === false || o.mono ? 0 : 1;

  g.save();
  if (o.flip) g.scale(-1, 1);
  g.translate(R.dx, R.y);
  if (o.swing) {
    const [px, py] = R.tipEnd;
    g.translate(px, py);
    g.rotate((o.swing * Math.PI) / 180);
    g.translate(-px, -py);
  }

  const boil = (id: string) => {
    if (!n) return [0, 0, 0];
    const r = rng(hash(n, id));
    return [(r() - 0.5) * 0.16, (r() - 0.5) * 0.16, (r() - 0.5) * 1.6];
  };

  const lay = (pc: (typeof R.pieces)[number]) => {
    g.save();
    const [bx, by, br] = boil(pc.id);
    if (pc.head) {
      const h = R.head;
      g.translate(h.at[0], h.at[1] + h.dy);
      g.rotate((h.rot * Math.PI) / 180);
      g.translate(-h.at[0], -h.at[1]);
    }
    if (pc.squash && R.sq !== 1) {
      g.translate(0, -4.3);
      g.scale(1 + (1 - R.sq) * 0.45, R.sq);
      g.translate(0, 4.3);
    }
    if (pc.at) g.translate(pc.at[0], pc.at[1]);
    g.translate(bx, by);
    if (pc.rot) g.rotate(((pc.rot + br) * Math.PI) / 180);
    else if (br) g.rotate((br * Math.PI) / 180);
    const path = pathOf(pc.pts);
    if (lift) {
      g.shadowColor = "rgba(22,18,40,.32)";
      g.shadowBlur = 1.6 * (k / 3);
      g.shadowOffsetX = Math.max(1, 0.22 * k);
      g.shadowOffsetY = Math.max(1, 0.34 * k);
    }
    if (pc.rim && !o.mono) {
      g.lineJoin = "round";
      g.lineWidth = 0.42;
      g.strokeStyle = INK.core;
      g.stroke(path);
      g.shadowColor = "transparent";
    }
    g.fillStyle = colour(pc.fill);
    g.fill(path);
    g.shadowColor = "transparent";
    if (pc.id.startsWith("pin") && !o.mono) {
      g.fillStyle = "rgba(255,240,200,.85)";
      g.beginPath();
      g.arc(-0.18, -0.2, 0.18, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(60,40,10,.55)";
      g.lineWidth = 0.14;
      g.beginPath();
      g.moveTo(-0.3, 0.12);
      g.lineTo(0.3, -0.12);
      g.stroke();
    }
    g.restore();
    // eyes ride on the face
    if (pc.id === "face" && !o.mono) layEyes(pc.id);
  };

  const layEyes = (id: string) => {
    const expr = EXPR[o.expr ?? pose.expr ?? "calm"] ?? EXPR.calm;
    const eyes = eyesFor(view);
    const pairs: [Pt, (typeof expr)[0]][] = view === "side" ? [[eyes[0], expr[1]]] : eyes.map((e, i) => [e, expr[i]] as [Pt, (typeof expr)[0]]);
    pairs.forEach(([at, chips], i) => {
      g.save();
      const h = R.head;
      g.translate(h.at[0], h.at[1] + h.dy);
      g.rotate((h.rot * Math.PI) / 180);
      g.translate(-h.at[0], -h.at[1]);
      const [bx, by] = boil(id + "eye" + i);
      g.translate(at[0] + bx * 0.5, at[1] + by * 0.5);
      chips.forEach((c) => {
        g.fillStyle = c.dot ? paint.face : paint.eye;
        g.fill(pathOf(c.pts));
      });
      g.restore();
    });
  };

  for (const pc of R.pieces) lay(pc);
  g.restore();
}

/* ---------------------------------------------------------------- shared helpers */

/** Size a canvas to its CSS box at device pixels and return a context in CSS units. */
export function fit(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One clock for every small canvas on the page; each draws only while it is on screen, and only
// when the twelve-a-second frame changes.
type Tick = (t: number, n: number) => void;
const subs = new Set<Tick>();
let raf = 0;
let t0 = 0;
let lastN = -1;
const loop = (now: number) => {
  if (!t0) t0 = now;
  const t = (now - t0) / 1000;
  const n = Math.floor(t * FPS);
  if (n !== lastN) {
    lastN = n;
    subs.forEach((f) => f(n / FPS, n));
  }
  raf = subs.size ? requestAnimationFrame(loop) : 0;
};
export const sub = (f: Tick) => {
  subs.add(f);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(f);
  };
};
