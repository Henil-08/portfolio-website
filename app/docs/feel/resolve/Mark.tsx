// The mark: a quadtree walk. Each square is half the last, stepping into one corner, until the
// last one stops halving and turns accent: the point where the picture is fully resolved.
export function Mark({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`rs-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0" y="0" width="16" height="16" fill="currentColor" />
      <rect x="16" y="16" width="8" height="8" fill="currentColor" />
      <rect x="24" y="24" width="4" height="4" fill="currentColor" />
      <rect x="28" y="28" width="4" height="4" fill="var(--peak)" />
    </svg>
  );
}

/** A letter whose round tittle is covered by a square one (placed by placeTittles). */
export function T({ ch, accent = false }: { ch: "i" | "j"; accent?: boolean }) {
  return (
    <span className="rs-t">
      {ch}
      <span className={`rs-sq${accent ? " rs-sq-accent" : ""}`} data-rs-box aria-hidden="true" />
    </span>
  );
}

/** Find each tittle in the real font, then size and place its square to cover it exactly. */
export function placeTittles(root: HTMLElement) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  root.querySelectorAll<HTMLElement>(".rs-t").forEach((t) => {
    const sq = t.querySelector<HTMLElement>(".rs-sq");
    const text = t.firstChild;
    if (!sq || !text || text.nodeType !== Node.TEXT_NODE) return;
    const cs = getComputedStyle(t);
    const fs = parseFloat(cs.fontSize);
    const S = 4; // supersample
    const W = Math.ceil(fs * 1.4 * S);
    const H = Math.ceil(fs * 1.6 * S);
    c.width = W;
    c.height = H;
    const font = `${cs.fontStyle} ${cs.fontWeight} ${fs * S}px ${cs.fontFamily}`;
    ctx.font = font;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#000";
    const ox = fs * 0.2 * S;
    const base = fs * 1.2 * S;
    ctx.clearRect(0, 0, W, H);
    ctx.fillText(text.textContent ?? "", ox, base);
    const px = ctx.getImageData(0, 0, W, H).data;
    const on = (x: number, y: number) => px[(y * W + x) * 4 + 3] > 110;
    let top = -1;
    let bottom = -1;
    let left = W;
    let right = -1;
    for (let y = 0; y < H; y++) {
      let any = false;
      for (let x = 0; x < W; x++) {
        if (on(x, y)) {
          any = true;
          if (top >= 0 || bottom < 0) {
            left = Math.min(left, x);
            right = Math.max(right, x);
          }
        }
      }
      if (any && top < 0) top = y;
      if (!any && top >= 0) {
        bottom = y;
        break;
      }
    }
    if (top < 0 || bottom < 0) return;
    // Recompute the left/right extent from the dot rows only.
    left = W;
    right = -1;
    for (let y = top; y < bottom; y++)
      for (let x = 0; x < W; x++)
        if (on(x, y)) {
          left = Math.min(left, x);
          right = Math.max(right, x);
        }
    const dw = (right - left + 1) / S;
    const dh = (bottom - top) / S;
    const size = Math.max(dw, dh) * 1.02;
    const cxg = (left + right + 1) / 2 / S - ox / S;
    const cyg = (top + bottom) / 2 / S - base / S;

    // Where is the baseline of this letter in the page?
    const range = document.createRange();
    range.selectNodeContents(text);
    const r = range.getBoundingClientRect();
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const mt = ctx.measureText(text.textContent ?? "");
    const asc = mt.fontBoundingBoxAscent;
    const desc = mt.fontBoundingBoxDescent;
    const tr = t.getBoundingClientRect();
    const baseY = r.top + (r.height - (asc + desc)) / 2 + asc - tr.top;
    const x = r.left - tr.left + cxg - size / 2;
    const y = baseY + cyg - size / 2;
    sq.style.width = `${size}px`;
    sq.style.height = `${size}px`;
    sq.style.left = `${x}px`;
    sq.style.top = `${y}px`;
    sq.dataset.placed = "";
  });
}
