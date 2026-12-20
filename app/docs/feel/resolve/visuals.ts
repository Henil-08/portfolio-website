// The pictures. Each one is drawn from a real number in the project, in two channels:
// ink (a grey value, mapped onto the ink ramp) and accent (one flat colour). They are painted
// once at full resolution; the engine bakes the pixel levels from them.
import type { FieldLook, Painter } from "./engine";

export const PALETTE = {
  bone: "#EEEDE8",
  chalk: "#F7F6F2",
  tile: "#E4E3DD",
  haze: "#D3D2CC",
  ash: "#8C8E94",
  graphite: "#4A4D55",
  ink: "#111216",
  peak: "#FF4A1C",
} as const;

const TILE_RAMP = [PALETTE.tile, "#C4C3BD", "#8C8E94", "#3A3C43", PALETTE.ink];
const HERO_RAMP = [PALETTE.bone, "#CFCEC8", "#8F9197", "#3B3E45", PALETTE.ink];

const grey = (t: number) => {
  const v = Math.round(Math.max(0, Math.min(1, t)) * 255);
  return `rgb(${v},${v},${v})`;
};
const greyA = (t: number, a: number) => {
  const v = Math.round(Math.max(0, Math.min(1, t)) * 255);
  return `rgba(${v},${v},${v},${a})`;
};

// Deterministic noise so the picture is the same every visit.
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/** Hero: a lit sphere, its shadow, and one accent square that sits exactly on the 16 px grid. */
const hero: Painter = (ink, acc, w, h, u) => {
  const s = Math.min(w, h);
  const cx = w * 0.5;
  const cy = h * 0.47;
  const r = s * 0.3;

  // contact shadow
  const sh = ink.createRadialGradient(cx, cy + r * 1.12, 0, cx, cy + r * 1.12, r * 1.05);
  sh.addColorStop(0, greyA(0.55, 1));
  sh.addColorStop(0.5, greyA(0.22, 1));
  sh.addColorStop(1, greyA(0, 0));
  ink.save();
  ink.translate(cx, cy + r * 1.12);
  ink.scale(1, 0.17);
  ink.translate(-cx, -(cy + r * 1.12));
  ink.fillStyle = sh;
  ink.beginPath();
  ink.arc(cx, cy + r * 1.12, r * 1.05, 0, Math.PI * 2);
  ink.fill();
  ink.restore();

  // sphere, key light from the upper left
  const g = ink.createRadialGradient(cx - r * 0.42, cy - r * 0.48, r * 0.02, cx - r * 0.1, cy - r * 0.1, r * 1.32);
  g.addColorStop(0, grey(0.08));
  g.addColorStop(0.3, grey(0.32));
  g.addColorStop(0.7, grey(0.74));
  g.addColorStop(1, grey(0.97));
  ink.fillStyle = g;
  ink.beginPath();
  ink.arc(cx, cy, r, 0, Math.PI * 2);
  ink.fill();

  // bounce light on the lower right rim
  const b = ink.createRadialGradient(cx + r * 0.55, cy + r * 0.62, 0, cx + r * 0.55, cy + r * 0.62, r * 0.55);
  b.addColorStop(0, greyA(0.55, 0.55));
  b.addColorStop(1, greyA(0.55, 0));
  ink.save();
  ink.beginPath();
  ink.arc(cx, cy, r, 0, Math.PI * 2);
  ink.clip();
  ink.globalCompositeOperation = "darken";
  ink.fillStyle = b;
  ink.fillRect(cx - r, cy - r, r * 2, r * 2);
  ink.restore();

  // the accent square: 16 css px, snapped to the 16 px grid so it is identical at every level
  const g16 = 16 * u;
  const ax = Math.round((cx + r * 1.02) / g16) * g16;
  const ay = Math.round((cy - r * 1.02) / g16) * g16;
  acc.fillStyle = "#fff";
  acc.fillRect(ax, ay, g16, g16);
};

/** Waters: 50 hours of SQL validation as 50 hairlines. The 11 that are left are in accent. */
const waters: Painter = (ink, acc, w, h, u) => {
  const n = 50;
  const x0 = w * 0.14;
  const x1 = w * 0.86;
  const step = (x1 - x0) / (n - 1);
  const lw = 2 * u;
  const top = h * 0.3;
  const bottom = h * 0.7;
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + i * step - lw / 2);
    if (i < 11) {
      acc.fillStyle = "#fff";
      acc.fillRect(x, top, lw, bottom - top);
    } else {
      ink.fillStyle = grey(0.85);
      ink.fillRect(x, top + (bottom - top) * 0.18, lw, (bottom - top) * 0.82);
    }
  }
  ink.fillStyle = grey(0.5);
  ink.fillRect(x0 - 8 * u, bottom + 10 * u, x1 - x0 + 16 * u, u);
};

/** AI in Verification: ten planted bugs, ten caught. */
const verify: Painter = (ink, acc, w, h, u) => {
  const cols = 5;
  const pitch = Math.min((w * 0.72) / cols, (h * 0.62) / 2);
  const r = pitch * 0.34;
  const gx = (w - pitch * (cols - 1)) / 2;
  const gy = h / 2 - pitch / 2;
  // two faint rails, one per row
  ink.fillStyle = grey(0.16);
  for (let row = 0; row < 2; row++) ink.fillRect(gx - pitch * 0.6, gy + row * pitch - u, pitch * (cols - 1) + pitch * 1.2, 2 * u);
  for (let i = 0; i < 10; i++) {
    const x = gx + (i % cols) * pitch;
    const y = gy + Math.floor(i / cols) * pitch;
    ink.fillStyle = grey(0);
    ink.beginPath();
    ink.arc(x, y, r + 2 * u, 0, Math.PI * 2);
    ink.fill();
    ink.strokeStyle = grey(0.88);
    ink.lineWidth = 3 * u;
    ink.beginPath();
    ink.arc(x, y, r, 0, Math.PI * 2);
    ink.stroke();
    acc.fillStyle = "#fff";
    acc.beginPath();
    acc.arc(x, y, r * 0.42, 0, Math.PI * 2);
    acc.fill();
  }
};

/** Verilog Coder: pass@1 from 17.3% (accent) to 44.9% (ink) of one disc. */
const verilog: Painter = (ink, acc, w, h) => {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.34;
  const top = -Math.PI / 2;
  ink.fillStyle = grey(0.16);
  ink.beginPath();
  ink.arc(cx, cy, r, 0, Math.PI * 2);
  ink.fill();
  ink.fillStyle = grey(0.86);
  ink.beginPath();
  ink.moveTo(cx, cy);
  ink.arc(cx, cy, r, top, top + Math.PI * 2 * 0.449);
  ink.closePath();
  ink.fill();
  acc.fillStyle = "#fff";
  acc.beginPath();
  acc.moveTo(cx, cy);
  acc.arc(cx, cy, r, top, top + Math.PI * 2 * 0.173);
  acc.closePath();
  acc.fill();
};

/** Freemoji: noise settling into one smooth form, the way a diffusion model draws. */
const freemoji: Painter = (ink, acc, w, h, u) => {
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.27;
  const cell = 6 * u;
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      const d = Math.hypot(x + cell / 2 - cx, y + cell / 2 - cy) / R;
      if (d < 1.02) continue;
      const p = Math.max(0, 1 - (d - 1) / 1.5) * 0.85;
      const q = hash(x / cell, y / cell);
      if (q < p) {
        ink.fillStyle = grey(0.18 + 0.6 * hash(y / cell + 7, x / cell + 3) * p);
        ink.fillRect(x, y, cell, cell);
      }
    }
  }
  // the form: a superellipse, lit from the top left
  const g = ink.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R * 1.35);
  g.addColorStop(0, grey(0.12));
  g.addColorStop(0.55, grey(0.55));
  g.addColorStop(1, grey(0.95));
  ink.fillStyle = g;
  ink.beginPath();
  const n = 4.2;
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const x = cx + R * Math.sign(c) * Math.abs(c) ** (2 / n);
    const y = cy + R * Math.sign(s) * Math.abs(s) ** (2 / n);
    if (i) ink.lineTo(x, y);
    else ink.moveTo(x, y);
  }
  ink.closePath();
  ink.fill();
  const a = 12 * u;
  acc.fillStyle = "#fff";
  acc.fillRect(cx + R * 0.38, cy - R * 0.62, a, a);
};

/** AppSageAI: a conversation, with the last reply still streaming. */
const appsage: Painter = (ink, acc, w, h, u) => {
  const lines = [
    { right: false, len: 0.46 },
    { right: true, len: 0.62 },
    { right: true, len: 0.38 },
    { right: false, len: 0.3 },
    { right: true, len: 0.55 },
  ];
  const lh = Math.min(h * 0.1, 26 * u);
  const gap = lh * 0.62;
  const total = lines.length * lh + (lines.length - 1) * gap;
  const x0 = w * 0.16;
  const x1 = w * 0.84;
  let y = (h - total) / 2;
  lines.forEach((l, i) => {
    const len = (x1 - x0) * l.len;
    const x = l.right ? x1 - len : x0;
    const last = i === lines.length - 1;
    ink.fillStyle = grey(l.right ? 0.82 : 0.3);
    ink.beginPath();
    ink.roundRect(x, y, last ? len * 0.7 : len, lh, lh / 2);
    ink.fill();
    if (last) {
      acc.fillStyle = "#fff";
      acc.fillRect(x + len * 0.7 + 6 * u, y, 8 * u, lh);
    }
    y += lh + gap;
  });
};

export const LOOKS: Record<string, FieldLook> = {
  hero: { ramp: HERO_RAMP, accent: PALETTE.peak, paint: hero },
  waters: { ramp: TILE_RAMP, accent: PALETTE.peak, paint: waters },
  verify: { ramp: TILE_RAMP, accent: PALETTE.peak, paint: verify },
  verilog: { ramp: TILE_RAMP, accent: PALETTE.peak, paint: verilog },
  freemoji: { ramp: TILE_RAMP, accent: PALETTE.peak, paint: freemoji },
  appsage: { ramp: TILE_RAMP, accent: PALETTE.peak, paint: appsage },
};
