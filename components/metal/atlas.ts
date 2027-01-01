// Every letter in every loose setting, as distances to its edge, packed into one texture.
import { LOOSE } from "@/lib/loose";
import { SHAPES } from "./shapes";

/** letter size, tile width and height, left pad and baseline inside a tile, in pixels */
export const E = 128;
export const TW = 196;
export const TH = 200;
export const PAD = 30;
export const BASE = 138;

const STRETCH: Record<number, string> = { 62: "extra-condensed", 75: "condensed", 87: "semi-condensed", 100: "normal", 112: "semi-expanded", 125: "expanded" };
export const fontOf = ([width, weight]: readonly [number, number], px: number, family: string) => `${weight} ${STRETCH[width]} ${px}px ${family}`;

export type Dot = { x: number; y: number; r: number };
export type Glyph = { id: number; adv: number; dot: Dot | null };
export type Atlas = { glyphs: Record<string, Glyph[]>; data: Float32Array; w: number; h: number };

/** Exact squared distance to the nearest zero, columns then rows. */
function edt(f: Float32Array, n: number, m: number) {
  const size = Math.max(n, m);
  const d = new Float32Array(size);
  const g = new Float32Array(size);
  const v = new Int16Array(size);
  const z = new Float32Array(size + 1);
  const line = (at: number, step: number, len: number) => {
    for (let i = 0; i < len; i++) g[i] = f[at + i * step];
    let k = 0;
    v[0] = 0;
    z[0] = -1e9;
    z[1] = 1e9;
    for (let q = 1; q < len; q++) {
      let s: number;
      do {
        const r = v[k];
        s = (g[q] - g[r] + q * q - r * r) / (2 * (q - r));
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e9;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k];
      d[q] = g[r] + (q - r) * (q - r);
    }
    for (let i = 0; i < len; i++) f[at + i * step] = d[i];
  };
  for (let x = 0; x < n; x++) line(x, n, m);
  for (let y = 0; y < m; y++) line(y * n, 1, n);
}

// how far a pixel is outside (or inside) a soft edge, squared
const outside = (v: number) => (v >= 1 ? 0 : v <= 0 ? 1e8 : Math.max(0, 0.5 - v) ** 2);
const inside = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1e8 : Math.max(0, v - 0.5) ** 2);

/** Draws and measures the letters a few at a time, so the page never freezes while it works. */
export async function buildAtlas(chars: string[], family: string, signal: AbortSignal): Promise<Atlas | null> {
  const canvas = document.createElement("canvas");
  canvas.width = TW;
  canvas.height = TH;
  const x = canvas.getContext("2d", { willReadFrequently: true });
  if (!x) return null;
  const cols = 16;
  const rows = Math.ceil((chars.length * LOOSE.length) / cols);
  const w = cols * TW;
  const data = new Float32Array(w * rows * TH);
  const glyphs: Record<string, Glyph[]> = {};
  const N = TW * TH;
  const O = new Float32Array(N);
  const I = new Float32Array(N);
  const S = new Float32Array(N);
  let since = performance.now();

  for (const [ci, ch] of chars.entries()) {
    glyphs[ch] = [];
    const shape = SHAPES[ch];
    for (const [vi, setting] of LOOSE.entries()) {
      // a shape has one setting
      if (shape && vi) {
        glyphs[ch].push(glyphs[ch][0]);
        continue;
      }
      if (performance.now() - since > 9) {
        await new Promise((r) => setTimeout(r));
        if (signal.aborted) return null;
        since = performance.now();
      }
      x.clearRect(0, 0, TW, TH);
      x.font = fontOf(setting, E, family);
      if (shape) {
        x.save();
        x.translate(PAD + E * 0.5, BASE - E * 0.36);
        x.scale(E, E);
        shape(x);
        x.restore();
      } else x.fillText(ch, PAD, BASE);
      const adv = shape ? 1 : x.measureText(ch).width / E;
      const a = x.getImageData(0, 0, TW, TH).data;

      // the dots come off i and j: they are drops
      let dot: Dot | null = null;
      let cut = 0;
      if (ch === "i" || ch === "j") {
        let top = -1;
        let l = 1e9;
        let r = -1;
        for (let Y = 0; Y < TH; Y++) {
          let any = false;
          for (let X = 0; X < TW; X++)
            if (a[(Y * TW + X) * 4 + 3] > 120) {
              any = true;
              if (top < 0) top = Y;
              l = Math.min(l, X);
              r = Math.max(r, X);
            }
          if (top >= 0 && !any) {
            cut = Y;
            break;
          }
        }
        dot = { x: ((l + r + 1) / 2 - PAD) / E, y: ((top + cut) / 2 - BASE) / E, r: Math.max(0.072, (Math.max(cut - top, r - l) / 2 / E) * 1.12) };
      }
      for (let i = 0; i < N; i++) {
        const v = i / TW < cut ? 0 : a[i * 4 + 3] / 255;
        O[i] = outside(v);
        I[i] = inside(v);
      }
      edt(O, TW, TH);
      edt(I, TW, TH);
      for (let i = 0; i < N; i++) S[i] = Math.sqrt(I[i]) - Math.sqrt(O[i]);

      // no corner on a liquid is sharp: shrink the letter, measure again, let it swell back
      const R = (shape ? 0.012 : setting[1] < 600 ? 0.034 : 0.043) * E;
      for (let i = 0; i < N; i++) O[i] = outside(Math.max(0, Math.min(1, S[i] - R + 0.5)));
      edt(O, TW, TH);
      for (let i = 0; i < N; i++) {
        const o = Math.sqrt(O[i]);
        S[i] = o > 0 ? R - o : Math.max(R, S[i]);
      }
      for (let k = 0; k < 3; k++) {
        O.set(S);
        for (let Y = 2; Y < TH - 2; Y++)
          for (let X = 2, i = Y * TW + 2; X < TW - 2; X++, i++)
            S[i] = (O[i] * 2 + O[i - 2] + O[i + 2] + O[i - 2 * TW] + O[i + 2 * TW] + O[i - 1 - TW] + O[i + 1 - TW] + O[i - 1 + TW] + O[i + 1 + TW]) / 10;
      }
      const id = ci * LOOSE.length + vi;
      const ox = (id % cols) * TW;
      const oy = Math.floor(id / cols) * TH;
      for (let Y = 0; Y < TH; Y++) data.set(S.subarray(Y * TW, Y * TW + TW), (oy + Y) * w + ox);
      glyphs[ch].push({ id, adv, dot });
    }
  }
  return { glyphs, data, w, h: rows * TH };
}
