// The mark: one arm, curled. A tapered log spiral with a tail, suckers on the inner edge.
// Built once, as numbers, so every size is the same drawing.

type Pt = [number, number];

function build() {
  const C: Pt[] = [];
  // tail: rises from lower left into the curl
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    C.push([-0.48 - 0.5 * (1 - u) * (1 - u), 1.2 * (1 - u)]);
  }
  // the curl: r = e^(-k th), clockwise, ending inside
  const k = 0.235;
  for (let i = 0; i <= 120; i++) {
    const th = (i / 120) * Math.PI * 3.15;
    const r = Math.exp(-k * th);
    const a = Math.PI - th; // start on the left, go over the top
    C.push([0.5 + Math.cos(a) * r * 0.98, -Math.sin(a) * r * 0.98]);
  }
  // arc length
  const L: number[] = [0];
  for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const total = L[L.length - 1];
  const left: Pt[] = [];
  const right: Pt[] = [];
  const nrm: Pt[] = [];
  const W: number[] = [];
  for (let i = 0; i < C.length; i++) {
    const a = C[Math.max(0, i - 1)];
    const b = C[Math.min(C.length - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const d = Math.hypot(tx, ty) || 1;
    const nx = -ty / d;
    const ny = tx / d;
    const u = L[i] / total;
    const w = 0.24 * Math.pow(1 - u, 0.9) + 0.022;
    W.push(w);
    nrm.push([nx, ny]);
    left.push([C[i][0] + nx * w, C[i][1] + ny * w]);
    right.push([C[i][0] - nx * w, C[i][1] - ny * w]);
  }
  const f = (n: number) => (n * 100).toFixed(1);
  let d = `M${f(left[0][0])} ${f(left[0][1])}`;
  for (let i = 1; i < left.length; i++) d += `L${f(left[i][0])} ${f(left[i][1])}`;
  const tip = C[C.length - 1];
  const tw = W[W.length - 1];
  d += `A${f(tw)} ${f(tw)} 0 0 1 ${f(right[right.length - 1][0])} ${f(right[right.length - 1][1])}`;
  for (let i = right.length - 2; i >= 0; i--) d += `L${f(right[i][0])} ${f(right[i][1])}`;
  d += "Z";
  void tip;
  // suckers on the inner edge (the side facing the centre of the curl: the right side here)
  const suckers: { x: string; y: string; r: string }[] = [];
  let next = total * 0.2;
  for (let i = 0; i < C.length; i++) {
    if (L[i] < next) continue;
    const w = W[i];
    if (w < 0.045) break;
    suckers.push({ x: f(C[i][0] - nrm[i][0] * w * 0.88), y: f(C[i][1] - nrm[i][1] * w * 0.88), r: f(w * 0.4) });
    next = L[i] + w * 0.95;
  }
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const p of [...left, ...right]) {
    minx = Math.min(minx, p[0]); miny = Math.min(miny, p[1]); maxx = Math.max(maxx, p[0]); maxy = Math.max(maxy, p[1]);
  }
  const pad = 0.06;
  const view = `${f(minx - pad)} ${f(miny - pad)} ${f(maxx - minx + pad * 2)} ${f(maxy - miny + pad * 2)}`;
  return { d, suckers, view };
}

export const MARK = build();
