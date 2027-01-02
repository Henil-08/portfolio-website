// Every letter in every loose setting, as distances to its edge, packed into one texture.
import { LOOSE } from "@/lib/loose";
import { SHAPES } from "./shapes";
import { swell, TH, TW } from "./swell";

export { TH, TW };

/** letter size, tile width and height, left pad and baseline inside a tile, in pixels */
export const E = 128;
export const PAD = 30;
export const BASE = 138;

const STRETCH: Record<number, string> = { 62: "extra-condensed", 75: "condensed", 87: "semi-condensed", 100: "normal", 112: "semi-expanded", 125: "expanded" };
export const fontOf = ([width, weight]: readonly [number, number], px: number, family: string) => `${weight} ${STRETCH[width]} ${px}px ${family}`;

export type Dot = { x: number; y: number; r: number };
export type Glyph = { id: number; adv: number; dot: Dot | null };
export type Atlas = { glyphs: Record<string, Glyph[]>; data: Float32Array; w: number; h: number };

type Job = { alpha: Uint8Array; cut: number; R: number; done: (S: Float32Array) => void };

/** A few workers that share the measuring. A job whose worker fails is done here. */
function workers() {
  const here = ({ alpha, cut, R, done }: Job) => done(swell(alpha, cut, R));
  const all: { w: Worker; jobs: Job[]; dead: boolean }[] = [];
  try {
    for (let i = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)); i--; ) {
      const me = { w: new Worker(new URL("./swell.worker.ts", import.meta.url), { type: "module" }), jobs: [] as Job[], dead: false };
      me.w.onmessage = (e: MessageEvent<Float32Array>) => me.jobs.shift()?.done(e.data);
      me.w.onerror = () => {
        me.dead = true;
        for (const job of me.jobs.splice(0)) here(job);
      };
      all.push(me);
    }
  } catch {
    // no workers in this browser
  }
  return {
    measure: (alpha: Uint8Array, cut: number, R: number) =>
      new Promise<Float32Array>((done) => {
        const job = { alpha, cut, R, done };
        const me = all.filter((x) => !x.dead).sort((p, q) => p.jobs.length - q.jobs.length)[0];
        if (!me) return here(job);
        me.jobs.push(job);
        me.w.postMessage({ alpha, cut, R });
      }),
    close: () => all.forEach((x) => x.w.terminate()),
  };
}

/** Draws the letters here, a few at a time so the page never freezes, and has the workers measure them. */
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
  const tiles: Promise<void>[] = [];
  const { measure, close } = workers();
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
        if (signal.aborted) {
          close();
          return null;
        }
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
      const alpha = new Uint8Array(N);
      for (let i = 0; i < N; i++) alpha[i] = a[i * 4 + 3];
      const id = ci * LOOSE.length + vi;
      const ox = (id % cols) * TW;
      const oy = Math.floor(id / cols) * TH;
      glyphs[ch].push({ id, adv, dot });
      tiles.push(
        measure(alpha, cut, (shape ? 0.012 : setting[1] < 600 ? 0.034 : 0.043) * E).then((S) => {
          for (let Y = 0; Y < TH; Y++) data.set(S.subarray(Y * TW, Y * TW + TW), (oy + Y) * w + ox);
        }),
      );
    }
  }
  await Promise.all(tiles);
  close();
  return signal.aborted ? null : { glyphs, data, w, h: rows * TH };
}
