// Resolve: the pixel engine. Two jobs.
// 1. Field: a picture painted once at full resolution, kept as a mip chain of quantised,
//    ordered-dithered levels (2, 4, 8, 16, 32 css px). Each frame it is drawn as a quadtree:
//    blocks near the lens use fine levels, blocks far away use the coarse base level.
// 2. Text resolve: rasterise real DOM text into a canvas, then step it 32 → 16 → 8 → 4 → 2
//    before handing back to the real, selectable text.

export type RGB = [number, number, number];

export const LEVELS = [1, 2, 4, 8, 16, 32] as const;

// 4x4 Bayer matrix, thresholds in (0, 1).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

export const hexRGB = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const deviceScale = () =>
  typeof window === "undefined" ? 1 : Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1)));

/** Halve a multi-channel float image, averaging only the pixels that exist. */
function halve(src: Float32Array[], w: number, h: number) {
  const w2 = Math.ceil(w / 2);
  const h2 = Math.ceil(h / 2);
  const out = src.map(() => new Float32Array(w2 * h2));
  for (let y = 0; y < h2; y++) {
    const y0 = y * 2;
    const y1 = Math.min(y0 + 1, h - 1);
    for (let x = 0; x < w2; x++) {
      const x0 = x * 2;
      const x1 = Math.min(x0 + 1, w - 1);
      const a = y0 * w + x0;
      const b = y0 * w + x1;
      const c = y1 * w + x0;
      const d = y1 * w + x1;
      const o = y * w2 + x;
      for (let k = 0; k < src.length; k++) {
        const s = src[k];
        out[k][o] = (s[a] + s[b] + s[c] + s[d]) * 0.25;
      }
    }
  }
  return { data: out, w: w2, h: h2 };
}

/** A mip chain keyed by device factor (1, 2, 4, ...). */
function chain(base: Float32Array[], w: number, h: number, maxFactor: number) {
  const out = new Map<number, { data: Float32Array[]; w: number; h: number }>();
  let cur = { data: base, w, h };
  out.set(1, cur);
  for (let f = 2; f <= maxFactor; f *= 2) {
    cur = halve(cur.data, cur.w, cur.h);
    out.set(f, cur);
  }
  return out;
}

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
};

// ---------------------------------------------------------------------------------------------
// Field
// ---------------------------------------------------------------------------------------------

export type Painter = (ink: CanvasRenderingContext2D, accent: CanvasRenderingContext2D, w: number, h: number, u: number) => void;

export type FieldLook = {
  /** Ink ramp, from the tile colour (t = 0) to full ink (t = 1). Four or five stops. */
  ramp: string[];
  accent: string;
  paint: Painter;
};

export type Lens = { x: number; y: number; r0: number; rw: number } | null;

export class Field {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private levels = new Map<number, HTMLCanvasElement>();
  private dpr = 1;
  private W = 0;
  private H = 0;
  private look: FieldLook;

  constructor(canvas: HTMLCanvasElement, look: FieldLook) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.look = look;
  }

  get ready() {
    return this.W > 0;
  }

  /** Paint the source at full resolution and bake every level. Call on mount and resize. */
  build(cssW: number, cssH: number) {
    const dpr = deviceScale();
    const W = Math.max(1, Math.round(cssW * dpr));
    const H = Math.max(1, Math.round(cssH * dpr));
    this.dpr = dpr;
    this.W = W;
    this.H = H;
    this.canvas.width = W;
    this.canvas.height = H;

    const inkC = makeCanvas(W, H);
    const accC = makeCanvas(W, H);
    const ink = inkC.getContext("2d")!;
    const acc = accC.getContext("2d")!;
    ink.fillStyle = "#000";
    ink.fillRect(0, 0, W, H);
    acc.fillStyle = "#000";
    acc.fillRect(0, 0, W, H);
    this.look.paint(ink, acc, W, H, dpr);

    const ip = ink.getImageData(0, 0, W, H).data;
    const ap = acc.getImageData(0, 0, W, H).data;
    const k = new Float32Array(W * H);
    const a = new Float32Array(W * H);
    for (let i = 0, j = 0; i < k.length; i++, j += 4) {
      k[i] = ip[j] / 255;
      a[i] = ap[j] / 255;
    }

    const ramp = this.look.ramp.map(hexRGB);
    const accent = hexRGB(this.look.accent);
    const n = ramp.length - 1;
    const mips = chain([k, a], W, H, 32 * dpr);
    this.levels.clear();

    for (const L of LEVELS) {
      const f = L === 1 ? 1 : L * dpr;
      const m = mips.get(f)!;
      const c = makeCanvas(m.w, m.h);
      const cx = c.getContext("2d")!;
      const img = cx.createImageData(m.w, m.h);
      const px = img.data;
      const [mk, ma] = m.data;
      for (let y = 0; y < m.h; y++) {
        for (let x = 0; x < m.w; x++) {
          const i = y * m.w + x;
          const o = i * 4;
          const t = Math.min(1, Math.max(0, mk[i]));
          const ta = Math.min(1, Math.max(0, ma[i]));
          let r: number, g: number, b: number;
          if (L === 1) {
            // Sharp: continuous ramp, accent mixed by coverage.
            const p = t * n;
            const i0 = Math.min(n - 1, Math.floor(p));
            const fr = p - i0;
            const c0 = ramp[i0];
            const c1 = ramp[i0 + 1];
            r = c0[0] + (c1[0] - c0[0]) * fr;
            g = c0[1] + (c1[1] - c0[1]) * fr;
            b = c0[2] + (c1[2] - c0[2]) * fr;
            r += (accent[0] - r) * ta;
            g += (accent[1] - g) * ta;
            b += (accent[2] - b) * ta;
          } else {
            // Quantised: ordered dither between neighbouring ramp stops, accent dithered on top.
            // Thin strokes lose coverage in big blocks; lift the coarse levels so they still read.
            const th = bayer(x, y);
            const lift = L >= 8 ? 1.5 : 1.2;
            if (ta * lift > bayer(x + 2, y + 1)) {
              [r, g, b] = accent;
            } else {
              const p = Math.min(1, t * (L >= 8 ? 1.25 : 1.1)) * n;
              const i0 = Math.min(n - 1, Math.floor(p));
              const c = p - i0 > th ? ramp[i0 + 1] : ramp[i0];
              [r, g, b] = c;
            }
          }
          px[o] = r;
          px[o + 1] = g;
          px[o + 2] = b;
          px[o + 3] = 255;
        }
      }
      cx.putImageData(img, 0, 0);
      this.levels.set(L, c);
    }
  }

  private blit(L: number, x: number, y: number, s: number) {
    const src = this.levels.get(L)!;
    const f = L === 1 ? 1 : L * this.dpr;
    this.ctx.drawImage(src, x / f, y / f, s / f, s / f, x, y, s, s);
  }

  /**
   * Draw the field. base: the resting level everywhere (1 = sharp). lens: css px, relative to
   * the canvas; inside r0 it is sharp, and every rw further out the block size doubles.
   */
  draw(base: number, lens: Lens) {
    if (!this.ready) return;
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    if (!lens || lens.r0 <= 0 || base === 1) {
      this.blit(base, 0, 0, Math.max(this.W, this.H));
      return;
    }
    const dpr = this.dpr;
    const lx = lens.x * dpr;
    const ly = lens.y * dpr;
    const r0 = lens.r0;
    const rw = lens.rw;
    const req = (dCss: number) => {
      if (dCss < r0) return 1;
      const L = 2 ** (1 + Math.floor((dCss - r0) / rw));
      return Math.min(base, L);
    };
    const block = (x: number, y: number, s: number) => {
      const dx = Math.max(x - lx, 0, lx - (x + s));
      const dy = Math.max(y - ly, 0, ly - (y + s));
      const fx = Math.max(Math.abs(lx - x), Math.abs(lx - (x + s)));
      const fy = Math.max(Math.abs(ly - y), Math.abs(ly - (y + s)));
      const fine = req(Math.hypot(dx, dy) / dpr);
      const coarse = req(Math.hypot(fx, fy) / dpr);
      if (fine === coarse || s <= fine * dpr) {
        this.blit(fine, x, y, s);
        return;
      }
      const h = s / 2;
      block(x, y, h);
      block(x + h, y, h);
      block(x, y + h, h);
      block(x + h, y + h, h);
    };
    const S = 32 * dpr;
    for (let y = 0; y < this.H; y += S) for (let x = 0; x < this.W; x += S) block(x, y, S);
  }
}

// ---------------------------------------------------------------------------------------------
// Text resolve
// ---------------------------------------------------------------------------------------------

const FROM_DEFAULT = (fontPx: number) => (fontPx >= 72 ? 32 : fontPx >= 30 ? 16 : 8);

/** Rasterise an element's text (and [data-rs-box] fills) at device resolution, relative to rect. */
function rasterise(el: HTMLElement, rect: DOMRect, pad: number, dpr: number) {
  const w = Math.ceil((rect.width + pad * 2) * dpr);
  const h = Math.ceil((rect.height + pad * 2) * dpr);
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.textBaseline = "alphabetic";
  const ox = rect.left - pad;
  const oy = rect.top - pad;
  let maxFont = 0;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || parent.closest("[aria-hidden='true'].rs-skip")) continue;
    const cs = getComputedStyle(parent);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const size = parseFloat(cs.fontSize);
    maxFont = Math.max(maxFont, size);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.fillStyle = cs.color;
    const ls = cs.letterSpacing;
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = ls === "normal" ? "0px" : ls;
    const text = node.data;
    const upper = cs.textTransform === "uppercase";
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const rects = range.getClientRects();
      if (!rects.length) continue;
      const r = rects[0];
      const word = upper ? m[0].toUpperCase() : m[0];
      const mt = ctx.measureText(word);
      const asc = mt.fontBoundingBoxAscent;
      const desc = mt.fontBoundingBoxDescent;
      const base = r.top + (r.height - (asc + desc)) / 2 + asc;
      ctx.fillText(word, r.left - ox, base - oy);
    }
  }
  // SVG marks are drawn from their rects (the mark is all squares).
  el.querySelectorAll<SVGRectElement>("svg rect").forEach((b) => {
    const r = b.getBoundingClientRect();
    ctx.fillStyle = getComputedStyle(b).fill;
    ctx.fillRect(r.left - ox, r.top - oy, r.width, r.height);
  });
  el.querySelectorAll<HTMLElement>("[data-rs-box]").forEach((b) => {
    const cs = getComputedStyle(b);
    if (cs.visibility === "hidden" || cs.display === "none") return;
    const r = b.getBoundingClientRect();
    ctx.fillStyle = cs.backgroundColor;
    ctx.fillRect(r.left - ox, r.top - oy, r.width, r.height);
  });
  return { canvas: c, w, h, maxFont };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type ResolveOpts = { from?: number; stepMs?: number; delay?: number };

/**
 * Resolve one element: hide the real text, draw it in coarse dithered blocks on an overlay
 * canvas, step the block size down by halves, then reveal the real text and drop the canvas.
 */
export async function resolveElement(el: HTMLElement, layer: HTMLElement, opts: ResolveOpts = {}) {
  if (el.dataset.rsState) return;
  el.dataset.rsState = "running";
  if (opts.delay) await sleep(opts.delay);
  const dpr = deviceScale();
  const pad = 4;
  const rect = el.getBoundingClientRect();
  const lrect = layer.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) {
    el.dataset.rsState = "done";
    return;
  }
  const src = rasterise(el, rect, pad, dpr);
  const from = Number(el.dataset.rsFrom) || opts.from || FROM_DEFAULT(src.maxFont);
  const stepMs = opts.stepMs ?? 84;

  const sctx = src.canvas.getContext("2d")!;
  const px = sctx.getImageData(0, 0, src.w, src.h).data;
  const n = src.w * src.h;
  const ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const al = px[j + 3] / 255;
    ch[0][i] = (px[j] / 255) * al;
    ch[1][i] = (px[j + 1] / 255) * al;
    ch[2][i] = (px[j + 2] / 255) * al;
    ch[3][i] = al;
  }
  const mips = chain(ch, src.w, src.h, from * dpr);

  const view = makeCanvas(src.w, src.h);
  view.className = "rs-ghost";
  view.setAttribute("aria-hidden", "true");
  view.style.left = `${rect.left - lrect.left - pad}px`;
  view.style.top = `${rect.top - lrect.top - pad}px`;
  view.style.width = `${src.w / dpr}px`;
  view.style.height = `${src.h / dpr}px`;
  layer.appendChild(view);
  const vctx = view.getContext("2d")!;
  vctx.imageSmoothingEnabled = false;

  for (let L = from; L >= 2; L /= 2) {
    const m = mips.get(L * dpr)!;
    const c = makeCanvas(m.w, m.h);
    const cx = c.getContext("2d")!;
    const img = cx.createImageData(m.w, m.h);
    const d = img.data;
    const [r, g, b, a] = m.data;
    // Coarse steps read as shapes: lift coverage a little so strokes survive the averaging.
    const lift = L >= 16 ? 1.3 : L >= 8 ? 1.25 : 1.15;
    for (let y = 0; y < m.h; y++) {
      for (let x = 0; x < m.w; x++) {
        const i = y * m.w + x;
        const al = a[i];
        if (al <= 0.001 || Math.min(1, al * lift) <= bayer(x, y)) continue;
        const o = i * 4;
        d[o] = (r[i] / al) * 255;
        d[o + 1] = (g[i] / al) * 255;
        d[o + 2] = (b[i] / al) * 255;
        d[o + 3] = 255;
      }
    }
    cx.putImageData(img, 0, 0);
    vctx.clearRect(0, 0, src.w, src.h);
    const f = L * dpr;
    vctx.drawImage(c, 0, 0, m.w, m.h, 0, 0, m.w * f, m.h * f);
    await sleep(stepMs);
  }
  el.dataset.rsState = "done";
  view.remove();
}
