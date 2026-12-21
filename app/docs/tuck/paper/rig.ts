// Tuck, cut from paper. Every piece is a rigid scrap cut once with scissors (fixed seeds, so the
// server and the browser cut the same shapes) and joined to the next piece by a brass pin. A pose
// is only a list of pin angles, the way cut-out animation works under a rostrum camera.
//
// Units: one unit is roughly one cell of the old pixel Tuck. The origin is between his feet on
// the ground line, y grows downward, and he faces right. The renderer mirrors for left.

import { rng } from "./craft";

export type Pt = [number, number];

/* ---------------------------------------------------------------- the inks */

export const INK = {
  bond: "#F2EDE3",
  carbon: "#1B1A1F",
  baltic: "#0B6FB8",
  balticDeep: "#08568F",
  gum: "#FF4D9D",
  gumDeep: "#D63A82",
  bruise: "#0B2271",
  chip: "#BDB3A2",
  brass: "#C49A3E",
  core: "#FBF8F1",
} as const;

/** What each piece of Tuck is cut from. Swap any of these to recolour him. */
export type Paint = {
  cloak: string;
  shade: string;
  scarf: string;
  scarfShade: string;
  face: string;
  leg: string;
  eye: string;
  tassel: string;
  pin: string;
};

export const PAINT: Paint = {
  cloak: INK.baltic,
  shade: INK.balticDeep,
  scarf: INK.gum,
  scarfShade: INK.gumDeep,
  face: INK.carbon,
  leg: INK.carbon,
  eye: INK.bond,
  tassel: INK.bond,
  pin: INK.brass,
};

/* ---------------------------------------------------------------- scissors */

const f2 = (n: number) => Math.round(n * 100) / 100;

function bez(p0: Pt, c1: Pt, c2: Pt, p3: Pt, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}

/** Scissors never follow a curve: they take it in short straight snips, each a little off. */
function snip(pts: Pt[], seed: number, j = 0.07): Pt[] {
  const r = rng(seed);
  return pts.map(([x, y]) => [x + (r() - 0.5) * 2 * j, y + (r() - 0.5) * 2 * j]);
}

/** A torn edge between two points: fibres, drift, no straight runs. */
function tear(a: Pt, b: Pt, seed: number, amp = 0.32, step = 0.55): Pt[] {
  const r = rng(seed);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  const n = Math.max(2, Math.round(len / step));
  const out: Pt[] = [a];
  let drift = 0;
  for (let k = 1; k < n; k++) {
    const t = k / n;
    drift = drift * 0.5 + (r() - 0.5) * amp;
    const d = drift + (r() - 0.5) * amp * 0.8;
    out.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]);
  }
  return out;
}

const rrect = (cx: number, cy: number, w: number, h: number, rad: number, n = 3): Pt[] => {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const y0 = cy - h / 2;
  const y1 = cy + h / 2;
  const k = rad * 0.55;
  return [
    ...bez([x0 + rad, y0], [x0 + rad, y0], [x1 - rad, y0], [x1 - rad, y0], 1),
    ...bez([x1 - rad, y0], [x1 - rad + k, y0], [x1, y0 + rad - k], [x1, y0 + rad], n),
    ...bez([x1, y0 + rad], [x1, y0 + rad], [x1, y1 - rad], [x1, y1 - rad], 1),
    ...bez([x1, y1 - rad], [x1, y1 - rad + k], [x1 - rad + k, y1], [x1 - rad, y1], n),
    ...bez([x1 - rad, y1], [x1 - rad, y1], [x0 + rad, y1], [x0 + rad, y1], 1),
    ...bez([x0 + rad, y1], [x0 + rad - k, y1], [x0, y1 - rad + k], [x0, y1 - rad], n),
    ...bez([x0, y1 - rad], [x0, y1 - rad], [x0, y0 + rad], [x0, y0 + rad], 1),
    ...bez([x0, y0 + rad], [x0, y0 + rad - k], [x0 + rad - k, y0], [x0 + rad, y0], n),
  ];
};

const disc = (cx: number, cy: number, r: number, n = 9): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt);

/** A strip of paper along a centreline, tapering from w0 to w1. */
function strip(line: Pt[], w0: number, w1: number): Pt[] {
  const L: Pt[] = [];
  const R: Pt[] = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const w = (w0 + (w1 - w0) * (i / (line.length - 1))) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]);
    R.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return [...L, ...R.reverse()];
}

export const toPath = (pts: Pt[]) => "M" + pts.map(([x, y]) => `${f2(x)},${f2(y)}`).join(" L") + "Z";

/* ---------------------------------------------------------------- the pieces */

// The hood: one piece, cut with the curve taken in snips. Its back bulges, its brim overhangs.
const HOOD_TQ: Pt[] = snip(
  [
    ...bez([-6.2, -14.5], [-7.9, -17.6], [-7.9, -23.4], [-4.4, -26.2], 6),
    ...bez([-4.4, -26.2], [-1.4, -28.4], [4.6, -28.2], [7.2, -24.9], 6),
    ...bez([7.2, -24.9], [8.9, -22.6], [9.1, -17.4], [7.7, -14.6], 5),
    ...tear([7.7, -14.6], [-6.2, -14.5], 31, 0.22, 0.9),
  ],
  11,
);
const HOOD_FRONT: Pt[] = snip(
  [
    ...bez([-7.2, -14.5], [-8.6, -18.2], [-8.4, -23.8], [-4.8, -26.6], 6),
    ...bez([-4.8, -26.6], [-1.8, -28.6], [3.2, -28.6], [6.0, -26.6], 6),
    ...bez([6.0, -26.6], [9.4, -23.8], [9.6, -18.2], [8.2, -14.5], 5),
    ...tear([8.2, -14.5], [-7.2, -14.5], 32, 0.22, 0.9),
  ],
  12,
);
// The hood's shaded back panel, a second, darker sheet tucked under the brim.
const HOOD_SHADE: Pt[] = snip([...bez([-6.0, -15.0], [-7.4, -18], [-7.3, -22.6], [-4.4, -25.4], 5), [-3.1, -24.2], [-4.6, -20.4], [-4.3, -15.0]], 13);

const FACE = {
  tq: snip(rrect(4.15, -19.9, 6.5, 7.4, 2.6), 21, 0.06),
  front: snip(rrect(0.5, -19.9, 9.4, 7.6, 2.9), 22, 0.06),
  side: snip(rrect(6.2, -19.9, 3.6, 7.0, 1.6), 23, 0.06),
};
const EYES: Record<View, Pt[]> = {
  tq: [[2.75, -20.1], [5.55, -20.1]],
  front: [[-1.35, -20.1], [2.35, -20.1]],
  side: [[6.6, -20.1]],
  back: [],
};

const CLOAK: Pt[] = snip(
  [[-4.6, -13.4], [4.4, -13.4], [5.4, -9.2], [6.4, -4.3], ...tear([6.4, -4.3], [-6.6, -4.3], 41, 0.36, 0.7), [-5.6, -9.0]],
  14,
);
const CLOAK_SHADE: Pt[] = snip([[-4.6, -13.4], [-2.4, -13.4], [-3.4, -4.4], ...tear([-3.4, -4.4], [-6.6, -4.3], 42, 0.3, 0.7), [-5.6, -9]], 15);
const SCARF: Pt[] = snip([[-5.5, -14.9], [5.7, -15.1], [6.0, -12.0], ...tear([6.0, -12.0], [-5.7, -11.8], 51, 0.18, 0.8)], 16);
const SCARF_FOLD: Pt[] = snip([[-5.4, -13.6], [5.8, -13.7], [5.9, -12.9], [-5.5, -12.8]], 17);
// The scarf's tail hangs from a pin at the back of his neck and ends in a fishtail notch.
const TAIL: Pt[] = snip([[-1.0, -0.4], [1.0, -0.4], [0.8, 6.4], [0.0, 5.5], [-1.1, 6.6]], 18);
const LEG: Pt[] = snip([[-1.15, -0.4], [1.15, -0.4], [1.1, 3.5], [2.25, 3.6], [2.3, 4.9], [-1.25, 4.95]], 19);
const ARM: Pt[] = snip([[-1.0, -0.4], [1.0, -0.4], [0.9, 5.8], [-0.9, 5.8]], 20);
const MITT: Pt[] = snip(disc(0, 6.3, 1.55, 9), 24, 0.05);
const PIN: Pt[] = disc(0, 0, 0.55, 8);
const TASSEL: Pt[] = snip(disc(0, 0, 1.05, 8), 25, 0.06);
const BOOK: Pt[] = snip([[-0.2, -3.4], [5.4, -3.8], [5.6, 0.2], [0.0, 0.4]], 26);
const BOOK_PAGE: Pt[] = snip([[0.5, -3.0], [2.6, -3.3], [2.7, -0.3], [0.6, -0.1]], 27);

/** The tip: Tuck's tell. Calm it curls, alert it stands, tired it droops, falling it streams. */
const TIP_LINES = {
  curl: [[0, 0], [-0.6, -2.2], [-2.2, -3.9], [-4.2, -4.1], [-5.4, -2.8], [-5.1, -1.3], [-3.9, -0.9]],
  up: [[0, 0], [0.4, -2.5], [1.1, -4.8], [2.2, -6.6], [3.4, -7.6]],
  droop: [[0, 0], [-1.8, -1.0], [-3.8, -0.8], [-5.3, 0.6], [-6.0, 2.6], [-6.0, 4.2]],
  stream: [[0, 0], [0.1, -2.6], [-0.3, -5.2], [-1.0, -7.6], [-1.9, -9.6]],
  pinch: [[0, 0], [0.1, -2.2], [0.6, -4.4], [0.4, -6.2]],
} satisfies Record<string, Pt[]>;
export type TipName = keyof typeof TIP_LINES;
const TIPS = Object.fromEntries(
  Object.entries(TIP_LINES).map(([k, line], i) => [k, { body: snip(strip(line as Pt[], 2.5, 1.3), 60 + i, 0.05), end: line[line.length - 1] as Pt }]),
) as Record<TipName, { body: Pt[]; end: Pt }>;

/* ---------------------------------------------------------------- joints */

export const J = {
  neck: [0.4, -14.4] as Pt,
  tip: [-3.3, -26.1] as Pt,
  hipB: [-2.1, -4.7] as Pt,
  hipF: [2.2, -4.7] as Pt,
  shB: [-3.3, -12.6] as Pt,
  shF: [3.4, -12.6] as Pt,
  tail: [-4.4, -13.0] as Pt,
};

/* ---------------------------------------------------------------- eyes */

// Two chips of paper do all the acting. Each is drawn about its eye's centre.
type Eye = { pts: Pt[]; dot?: boolean };
const pill = (w: number, h: number, dx = 0, dy = 0): Pt[] => rrect(dx, dy, w, h, Math.min(w, h) * 0.48, 2);
const chev = (dir: 1 | -1, dy = 0): Pt[] => [
  [-0.95, dy + 0.55 * dir],
  [0, dy - 0.45 * dir],
  [0.95, dy + 0.55 * dir],
  [0.95, dy + 1.05 * dir],
  [0, dy + 0.05 * dir],
  [-0.95, dy + 1.05 * dir],
];
const side = (dir: 1 | -1): Pt[] => [
  [-0.6 * dir, -1],
  [0.7 * dir, 0],
  [-0.6 * dir, 1],
  [-0.6 * dir, 0.45],
  [0.0 * dir, 0],
  [-0.6 * dir, -0.45],
];

export const EXPR: Record<string, [Eye[], Eye[]]> = {
  calm: [[{ pts: pill(1.05, 2.15) }], [{ pts: pill(1.05, 2.15) }]],
  blink: [[{ pts: pill(1.5, 0.42, 0, 0.5) }], [{ pts: pill(1.5, 0.42, 0, 0.5) }]],
  shut: [[{ pts: pill(1.8, 0.45, 0, 0.35) }], [{ pts: pill(1.8, 0.45, 0, 0.35) }]],
  up: [[{ pts: pill(1.05, 2.1, 0, -0.6) }], [{ pts: pill(1.05, 2.1, 0, -0.6) }]],
  upBlink: [[{ pts: pill(1.5, 0.42, 0, -0.3) }], [{ pts: pill(1.5, 0.42, 0, -0.3) }]],
  down: [[{ pts: pill(1.05, 2.0, 0, 0.6) }], [{ pts: pill(1.05, 2.0, 0, 0.6) }]],
  right: [[{ pts: pill(1.05, 2.15, 0.55) }], [{ pts: pill(1.05, 2.15, 0.55) }]],
  back: [[{ pts: pill(1.05, 2.15, -0.55) }], [{ pts: pill(1.05, 2.15, -0.55) }]],
  shock: [[{ pts: disc(0, 0, 1.2, 10) }, { pts: disc(0, 0, 0.42, 7), dot: true }], [{ pts: disc(0, 0, 1.2, 10) }, { pts: disc(0, 0, 0.42, 7), dot: true }]],
  flat: [[{ pts: pill(1.25, 1.05, 0, 0.5) }], [{ pts: pill(1.25, 1.05, 0, 0.5) }]],
  happy: [[{ pts: chev(1) }], [{ pts: chev(1) }]],
  sleep: [[{ pts: chev(-1, 0.4) }], [{ pts: chev(-1, 0.4) }]],
  sleepy: [[{ pts: pill(1.35, 0.62, 0, 0.55) }], [{ pts: pill(1.35, 0.62, 0, 0.55) }]],
  struggle: [[{ pts: side(1) }], [{ pts: side(-1) }]],
  curious: [[{ pts: pill(1.0, 1.9) }], [{ pts: pill(1.5, 2.6) }]],
  squint: [[{ pts: pill(1.5, 0.45, 0, 0.4) }], [{ pts: pill(1.05, 2.15) }]],
  one: [[], [{ pts: pill(1.05, 2.15) }]],
};

/* ---------------------------------------------------------------- poses */

export type View = "tq" | "front" | "side" | "back";

export type Pose = {
  /** whole puppet up/down (units, negative is up) */
  y?: number;
  dx?: number;
  /** head drop and bow (degrees, positive bows forward) */
  hy?: number;
  hr?: number;
  /** cloak drop and squash (scale from the hem) */
  by?: number;
  sq?: number;
  lean?: number;
  /** [back, front] leg angles: 0 hangs straight, positive swings forward */
  legs?: [number, number];
  ly?: number;
  tip?: TipName;
  tipR?: number;
  /** scarf tail: 0 hangs, positive streams back */
  tail?: number;
  /** [back, front] arm angles; null tucks the arm inside the cloak */
  arms?: [number | null, number | null];
  expr?: string;
  prop?: "book" | "book2";
};

export type Anim = { fps: number; frames: Pose[]; loop?: boolean };

const walk = (extra: Partial<Pose> = {}): Pose[] =>
  (
    [
      { legs: [24, -20], tail: 18, tipR: -3 },
      { legs: [8, -6], tail: 30, y: -0.5, tipR: 2 },
      { legs: [-12, 12], tail: 22, y: -0.2, tipR: 5 },
      { legs: [-20, 24], tail: 14, tipR: -2 },
      { legs: [-6, 8], tail: 28, y: -0.5, tipR: 3 },
      { legs: [12, -12], tail: 20, y: -0.2, tipR: 6 },
    ] as Pose[]
  ).map((p) => ({ ...p, ...extra }));

const SIT: Pose = { y: 2.7, legs: [38, 52], tail: 4, dx: 2.4 };
const SLEEP: Pose = { y: 2.5, legs: [86, 92], ly: -0.3, hr: 15, hy: 0.9, tip: "droop", expr: "sleep", tail: 6 };

export const ANIM: Record<string, Anim> = {
  idle: { fps: 3, frames: [{}, {}, { hy: 0.3, tipR: 4, tail: 3 }, { hy: 0.3, tipR: 4, tail: 3 }] },
  walk: { fps: 12, frames: walk() },
  carry: { fps: 12, frames: walk({ tip: "droop", expr: "up", hy: 0.4 }) },
  climb: {
    fps: 6,
    frames: [
      { arms: [40, 165], legs: [42, -8], expr: "up", tail: 4 },
      { arms: [100, 120], legs: [10, 10], y: -0.6, expr: "up", tail: 8 },
      { arms: [165, 40], legs: [-8, 42], expr: "up", tail: 4 },
      { arms: [120, 100], legs: [10, 10], y: -0.6, expr: "up", tail: 8 },
    ],
  },
  sit: { fps: 2, frames: [SIT, { ...SIT, legs: [52, 36], tail: 8 }] },
  fall: {
    fps: 12,
    frames: [
      { arms: [150, 160], legs: [32, -30], tip: "stream", tail: 150, expr: "shock" },
      { arms: [165, 142], legs: [24, -38], tip: "stream", tipR: -6, tail: 160, expr: "shock" },
    ],
  },
  land: {
    fps: 12,
    loop: false,
    frames: [
      { sq: 0.78, hy: 1.4, hr: 10, legs: [-26, 26], tip: "droop", expr: "shut", tail: 40 },
      { sq: 0.86, hy: 0.8, hr: 6, legs: [-16, 16], tip: "droop", expr: "shut", tail: 20 },
      { sq: 0.95, hy: 0.2, legs: [-6, 6], expr: "shut", tail: 8 },
    ],
  },
  carried: { fps: 4, frames: [{ tip: "pinch", legs: [-4, 4], tail: 0, expr: "flat" }, { tip: "pinch", legs: [-2, 6], tail: 3, expr: "flat" }] },
  struggle: {
    fps: 12,
    frames: [
      { tip: "pinch", legs: [44, -30], arms: [120, 58], tail: 40, expr: "struggle" },
      { tip: "pinch", legs: [-30, 44], arms: [58, 128], tail: 10, expr: "struggle", tipR: 4 },
    ],
  },
  sleep: { fps: 1.5, frames: [SLEEP, { ...SLEEP, hy: 1.35, hr: 17 }] },
  wave: {
    fps: 6,
    frames: [
      { arms: [null, 158], tip: "up", expr: "happy" },
      { arms: [null, 128], tip: "up", tipR: 5, expr: "happy" },
    ],
  },
  think: {
    fps: 2,
    frames: [
      { arms: [null, 118], expr: "up", hr: -4 },
      { arms: [null, 118], expr: "upBlink", hr: -4 },
      { arms: [null, 118], expr: "up", hr: -4, tipR: 6 },
      { arms: [null, 118], expr: "up", hr: -4, tipR: 6 },
    ],
  },
  celebrate: {
    fps: 8,
    frames: [
      { sq: 0.84, hy: 1, hr: 8, expr: "happy", tail: 6 },
      { y: -4, arms: [166, 170], legs: [22, -22], tip: "up", tail: 50, expr: "happy" },
      { y: -5.4, arms: [175, 178], legs: [30, -30], tip: "up", tipR: 8, tail: 70, expr: "happy" },
      { y: -2, arms: [150, 160], legs: [10, -10], tip: "up", tail: 30, expr: "happy" },
    ],
  },
  read: {
    fps: 1,
    frames: [
      { ...SIT, hr: 12, hy: 0.5, arms: [70, 74], prop: "book", expr: "down" },
      { ...SIT, hr: 12, hy: 0.5, arms: [70, 74], prop: "book", expr: "down" },
      { ...SIT, legs: [50, 38], hr: 12, hy: 0.5, arms: [72, 78], prop: "book2", expr: "blink" },
    ],
  },
  yawn: {
    fps: 4,
    loop: false,
    frames: [
      { expr: "shut" },
      { y: -0.7, arms: [172, 172], tip: "up", expr: "shut", hr: -8 },
      { y: -0.7, arms: [176, 168], tip: "up", expr: "shut", hr: -8 },
      { tip: "droop", expr: "sleepy", hr: 6 },
      { expr: "calm" },
    ],
  },
  knock: {
    fps: 6,
    frames: [
      { arms: [null, 92], expr: "right" },
      { arms: [null, 78], expr: "right" },
      { arms: [null, 92], expr: "right" },
      { arms: [null, 78], expr: "right" },
      { expr: "flat" },
      { expr: "flat" },
    ],
  },
  peek: { fps: 2, frames: [{ expr: "right" }, { expr: "right" }, { expr: "blink" }, { expr: "right" }] },
  point: { fps: 2, frames: [{ arms: [null, 96], expr: "right", tip: "up" }, { arms: [null, 96], expr: "right", tip: "up", tipR: 4 }] },
  shrug: { fps: 2, frames: [{ arms: [62, 62], expr: "flat", hr: -6 }, { arms: [66, 66], expr: "flat", hr: -6, y: -0.3 }] },
};

export const frameAt = (anim: string, t: number): Pose => {
  const a = ANIM[anim] ?? ANIM.idle;
  const i = Math.floor(t * a.fps + 1e-6);
  return a.frames[a.loop === false ? Math.min(i, a.frames.length - 1) : i % a.frames.length];
};

/* ---------------------------------------------------------------- the build */

/** One piece, ready to draw: an outline in its pin's frame, a paper, and how it sits. */
export type Piece = {
  id: string;
  pts: Pt[];
  fill: keyof Paint | "core" | "chip" | "bond";
  /** pin position and turn, applied before the outline */
  at?: Pt;
  rot?: number;
  /** extra placement inside the head group */
  head?: boolean;
  rim?: boolean;
  /** the cloak squashes from its hem */
  squash?: boolean;
  /** a cut edge you can see: draw a hair-thin white core */
  torn?: boolean;
};

export type Rig = { pieces: Piece[]; head: { at: Pt; rot: number; dy: number }; y: number; dx: number; sq: number; tipEnd: Pt };

const tipPos = (tip: TipName, tipR: number, hy: number): Pt => {
  const e = TIPS[tip].end;
  const a = (tipR * Math.PI) / 180;
  return [J.tip[0] + e[0] * Math.cos(a) - e[1] * Math.sin(a), J.tip[1] + hy + e[0] * Math.sin(a) + e[1] * Math.cos(a)];
};

/** The tip's end in body units for a pose, so whoever holds him can hold him by it. */
export const tipEnd = (p: Pose): Pt => tipPos(p.tip ?? "curl", p.tipR ?? 0, p.hy ?? 0);

export function rig(p: Pose, view: View = "tq"): Rig {
  const legs = p.legs ?? [0, 0];
  const arms = p.arms ?? [null, null];
  const tip = p.tip ?? "curl";
  const tipR = p.tipR ?? 0;
  const ly = p.ly ?? 0;
  const pieces: Piece[] = [];
  const front = view === "front";
  const back = view === "back";
  const sideV = view === "side";

  // behind the body
  if (arms[0] != null) pieces.push({ id: "armB", pts: ARM, fill: "shade", at: J.shB, rot: -arms[0] }, { id: "mittB", pts: MITT, fill: "shade", at: J.shB, rot: -arms[0] });
  if (!front && !back) pieces.push({ id: "tail", pts: TAIL, fill: "scarfShade", at: J.tail, rot: p.tail ?? 0 });
  const hipB: Pt = sideV ? [0.2, J.hipB[1]] : front ? [-2.4, J.hipB[1]] : J.hipB;
  const hipF: Pt = sideV ? [0.2, J.hipF[1]] : front ? [2.4, J.hipF[1]] : J.hipF;
  pieces.push({ id: "legB", pts: LEG, fill: "leg", at: [hipB[0], hipB[1] + ly], rot: -legs[0] });
  pieces.push({ id: "legF", pts: LEG, fill: "leg", at: [hipF[0], hipF[1] + ly], rot: -legs[1] });

  // the body
  pieces.push({ id: "cloak", pts: CLOAK, fill: "cloak", squash: true, rim: true, torn: true });
  if (!front) pieces.push({ id: "cloakShade", pts: CLOAK_SHADE, fill: "shade", squash: true });
  pieces.push({ id: "scarf", pts: SCARF, fill: "scarf", squash: true, torn: true });
  pieces.push({ id: "scarfFold", pts: SCARF_FOLD, fill: "scarfShade", squash: true });
  if (front || back) pieces.push({ id: "tail", pts: TAIL, fill: "scarfShade", at: [back ? 0.6 : 2.6, -12.8], rot: (p.tail ?? 0) * 0.3 });
  if (!front && !back) pieces.push({ id: "pinTail", pts: PIN, fill: "pin", at: J.tail });

  // the head: tip behind, hood, shade, face, eyes, the tip's pin on top
  const tipBody = TIPS[tip].body;
  const tipAt: Pt = front ? [-3.6, -26.4] : J.tip;
  pieces.push({ id: "tip", pts: tipBody, fill: "cloak", at: tipAt, rot: tipR, head: true, rim: true });
  const tEnd = TIPS[tip].end;
  const a = (tipR * Math.PI) / 180;
  pieces.push({ id: "tassel", pts: TASSEL, fill: "tassel", at: [tipAt[0] + tEnd[0] * Math.cos(a) - tEnd[1] * Math.sin(a), tipAt[1] + tEnd[0] * Math.sin(a) + tEnd[1] * Math.cos(a)], head: true });
  pieces.push({ id: "hood", pts: front || back ? HOOD_FRONT : HOOD_TQ, fill: "cloak", head: true, rim: true, torn: true });
  if (!front && !back) pieces.push({ id: "hoodShade", pts: HOOD_SHADE, fill: "shade", head: true });
  if (!back) pieces.push({ id: "face", pts: FACE[front ? "front" : sideV ? "side" : "tq"], fill: "face", head: true });
  pieces.push({ id: "pinTip", pts: PIN, fill: "pin", at: tipAt, head: true });

  // in front
  if (arms[1] != null) {
    pieces.push({ id: "armF", pts: ARM, fill: "cloak", at: J.shF, rot: -arms[1], rim: true });
    pieces.push({ id: "mittF", pts: MITT, fill: "cloak", at: J.shF, rot: -arms[1], rim: true });
    pieces.push({ id: "pinShF", pts: PIN, fill: "pin", at: J.shF });
  }
  if (p.prop) {
    pieces.push({ id: "book", pts: BOOK, fill: "scarf", at: [3.2, -6.4], rot: -8 });
    pieces.push({ id: "page", pts: BOOK_PAGE, fill: "core", at: [p.prop === "book2" ? 5.6 : 3.2, -6.4], rot: p.prop === "book2" ? -14 : -8 });
  }

  return {
    pieces,
    head: { at: J.neck, rot: p.hr ?? 0, dy: p.hy ?? 0 },
    y: p.y ?? 0,
    dx: p.dx ?? 0,
    sq: p.sq ?? 1,
    tipEnd: tipEnd(p),
  };
}

export const eyesFor = (view: View) => EYES[view];
export const HOOD_PATH = toPath(HOOD_TQ);
export const FACE_PATH = toPath(FACE.tq);

/** Model sheet poses. */
export const VIEWS: { id: View; label: string; pose: Pose; expr?: string }[] = [
  { id: "front", label: "Front", pose: {} },
  { id: "tq", label: "Three-quarter", pose: {} },
  { id: "side", label: "Side", pose: {}, expr: "one" },
  { id: "back", label: "Back", pose: {} },
];
