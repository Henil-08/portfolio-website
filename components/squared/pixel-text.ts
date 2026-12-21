// Text as pixel cells, so words can be built and broken on the grid: printed type is drawn to a
// hidden canvas, then read back one cell at a time. A cell is "ink" when enough of it is covered.
// The cycling word in the hero and the loader's name both use it (R01: live things are pixels,
// settled things are print; this is the change between the two, done by hand).

export type PxCell = { x: number; y: number };
export type PxText = { w: number; h: number; cell: number; cells: PxCell[] };

/** The CSS font shorthand an element is set in, for a canvas. */
export function fontOf(el: Element) {
  const cs = getComputedStyle(el);
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
}

/**
 * Cells covering `text` set in `font`. Coordinates are px from the top left of the text's line
 * box (`lineHeight` px tall, the text on its alphabetic baseline as a browser would set it).
 */
export function sampleText(text: string, font: string, cell: number, lineHeight: number, cover = 0.38): PxText {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = font;
  const m = ctx.measureText(text);
  const w = Math.ceil(m.width + cell * 2);
  const h = Math.ceil(lineHeight);
  c.width = w;
  c.height = h;
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  // centre the glyph box in the line box, the way CSS half-leading does
  const asc = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
  const base = (h - (asc + desc)) / 2 + asc;
  ctx.fillStyle = "#000";
  ctx.fillText(text, 0, base);
  const data = ctx.getImageData(0, 0, w, h).data;
  const cells: PxCell[] = [];
  const need = cell * cell * cover;
  for (let y = 0; y + cell <= h; y += cell) {
    for (let x = 0; x + cell <= w; x += cell) {
      let n = 0;
      for (let yy = y; yy < y + cell; yy++) for (let xx = x; xx < x + cell; xx++) if (data[(yy * w + xx) * 4 + 3] > 110) n++;
      if (n >= need) cells.push({ x, y });
    }
  }
  return { w, h, cell, cells };
}

/** A sharp canvas of css size w × h, its context scaled for the device. */
export function crisp(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.ceil(w * dpr);
  canvas.height = Math.ceil(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** A small seeded random, so a word breaks the same way every time it breaks. */
export function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
