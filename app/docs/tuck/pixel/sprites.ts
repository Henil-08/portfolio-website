// Tuck, as data. Every frame is built from hand-placed pixels on one grid (facing right; the
// renderer mirrors for left). Parts are stacked like a paper doll so the hood, the tip, the scarf
// and the boots can each keep their own timing. Recoloured for the Iris & Lamp palette.
// Key: k pitch (outline, the face) · w iris (cloak) · s iris deep (cloak shade) · r lamp (scarf)
// · d lamp deep (scarf shade) · e chalk (eyes) · y lamp (tassel) · m putty (book) · "_" erases.

export const PAL: Record<string, string> = {
  k: "#131318", // pitch: outline and the hollow of the hood
  w: "#4B34F0", // iris: the cloak
  s: "#2C1EA8", // iris deep: the cloak, shaded
  r: "#FFE04A", // lamp: the scarf
  d: "#D99A16", // lamp deep: the scarf, shaded
  e: "#ECEAE4", // chalk: the eyes
  y: "#FFE04A", // lamp: the tassel, a book ribbon
  m: "#D3D0C6", // putty: book covers
  n: "#22222A", // lead
};

export type Cell = { x: number; y: number; k: string };
export type Frame = { cells: Cell[]; eye: [number, number] | null; expr?: string };
type Part = [rows: string[], dx?: number, dy?: number];

const build = (...parts: Part[]): Cell[] => {
  const m = new Map<string, Cell>();
  for (const [rows, dx = 0, dy = 0] of parts)
    rows.forEach((r, y) =>
      [...r].forEach((k, x) => {
        if (k === "." || k === " ") return;
        const key = `${x + dx},${y + dy}`;
        if (k === "_") m.delete(key);
        else m.set(key, { x: x + dx, y: y + dy, k });
      }),
    );
  return [...m.values()];
};

/* ---------------------------------------------------------------- parts */

// The hood, rows 1–10. The face is a dark hollow; eyes are drawn on top from EXPR.
const HOOD = [
  "....................",
  "......kkkkkkk.......",
  ".....kwwwwwwwkk.....",
  ".....kwwwwwwwwwk....",
  "....kswwwwwwkkkwk...",
  "....kswwwwwkkkkkwk..",
  "....kswwwwkkkkkkkwk.",
  "....kswwwwkkkkkkkwk.",
  "....kswwwwkkkkkkkwk.",
  "....ksswwwwkkkkkkwk.",
  ".....kssswwwwwwwwk..",
];
const EYE: [number, number] = [12, 6];

// Hood bowed (sleep, read, land): the brim drops over the top of the face.
const HOOD_BOW = [
  "....................",
  "....................",
  "......kkkkkkk.......",
  ".....kwwwwwwwkk.....",
  ".....kwwwwwwwwwk....",
  "....kswwwwwwwwwwk...",
  "....kswwwwwwwwwwwk..",
  "....kswwwwwkkkkkkwk.",
  "....kswwwwkkkkkkkwk.",
  "....ksswwwwkkkkkwwk.",
  ".....kssswwwwwwwwk..",
];
const EYE_BOW: [number, number] = [12, 8];

// Profile, for climbing and the model sheet: one eye, the brim at the front.
const HOOD_SIDE = [
  "....................",
  "......kkkkkkk.......",
  ".....kwwwwwwwkk.....",
  ".....kwwwwwwwwwk....",
  ".....kwwwwwwwwwwk...",
  "....kswwwwwwwwwwwk..",
  "....kswwwwwwwwwkkkk.",
  "....kswwwwwwwwkkkk..",
  "....kswwwwwwwwkkk...",
  "....ksswwwwwwwwkk...",
  ".....kssswwwwwwwk...",
];
const EYE_SIDE: [number, number] = [15, 7];

// The tip: Tuck's tell. It curls when calm, stands when alert, droops when tired.
const TIP = {
  curl: [["..kkkk", ".kwwwwk", ".kwkkk", ".kwk", ".kyk", "..k"], 0, 0],
  up: [["....kk", "...kyyk", "...kwwk", "...kwwwk", "....kwwwk", ".....kwwwk"], 0, -4],
  droop: [["......", ".kkkkk", "kwwwwk", "kwkk", "kwk", "kwk", "kyk", ".k"], 0, 1],
  stream: [["..kk", ".kyyk", ".kwwk", "..kwwk", "...kwwwk", "....kwwwk", ".....kwwwk"], 0, -5],
  pinch: [[".......kk", "......kyyk", "......kwwk", "......kwwk", ".....kwwwwk", ".....kwwwwk"], 0, -4],
} satisfies Record<string, Part>;

const KNOT = [
  "....................",
  "....krrrrrrrrrrrk...",
  "...krrddrrrrrrrrk...",
];

const TAIL = {
  hang: [["krdk", "kdk", "kdk", ".k"], 2, 13],
  wave1: [["kkk", "krrdk", ".kkdk", "...k"], 0, 12],
  wave2: [[".kkk", "krrrk", "kddk", "kk"], 0, 12],
  wave3: [["kk", "krkk", "kdrrk", ".kkk"], 0, 12],
  up: [["kk.", "krk", "krk", "kdk", ".kdk"], 2, 8],
  sit: [["krdk", "kdk", "kdk", "kdk", ".kk"], 2, 13],
} satisfies Record<string, Part>;

const CLOAK = [
  "......kswwwwwwwk....",
  "......kswwwwwwwk....",
  "......kswwwwwwwwk...",
  "......kswwwwwwwwk...",
  "......ksswwwwwwwk...",
  "......kkkkkkkkkkk...",
];
const CLOAK_SQUASH = [
  ".....kswwwwwwwwwk...",
  ".....kswwwwwwwwwwk..",
  ".....ksswwwwwwwwwk..",
  ".....kkkkkkkkkkkkk..",
];

const LEGS = {
  stand: [".......kkk..kkk....."],
  stride: [".....kkk....kkk....."],
  pass: ["........kkkkk......."],
  lift: [".......kk..kk.......", ".......kk...kkk....."],
  stride2: ["......kkk...kkkk...."],
  lift2: ["........kk.kk.......", "......kkk..kk......."],
  kick1: [".......kk.kk........", "........k..kk.......", "............kk......"],
  kick2: [".......kk.kk........", ".......kk...k.......", "......kk............"],
  hang: [".......kk..kk.......", ".......kk..kk.......", "......kkk..kkk......"],
  spread: ["......kk....kk......", ".....kkk....kkk....."],
  sit: ["...........k..k.....", "...........k..k.....", "..........kk.kk....."],
  sitB: ["...........k..k.....", "............k..k....", "............kk.kk..."],
  tuck: ["......kkkkkkkkkk...."],
} satisfies Record<string, string[]>;

// Mittens. Hidden in the cloak until there is something to do.
const MITT = {
  wave1: [["....kkk", "...kwwwk", "...kwwwk", "...kwwk", "...kwwk", "..kwwk", "..kwwk", ".kwwk", "kwwk"], 15, 5],
  wave2: [["......kkk", ".....kwwwk", ".....kwwwk", "....kwwk", "...kwwk", "..kwwk", ".kwwk"], 15, 8],
  chin: [["kkkk", "kwwwk", "kwwwk", ".kkk"], 15, 11],
  front: [["kkkk", "kwwwk", "kwwwk", "kkkk"], 15, 14],
  out: [["....kkk", "kkkkwwwk", "wwwwwwwk", "kkkkkkk"], 14, 13],
  outB: [["kkk....", "kwwwkkkk", "kwwwwwww", ".kkkkkkk"], 0, 13],
  wallLo: [["...kkk", "kkkwwwk", "wwwwwwk", "kkkkkk"], 15, 12],
  carry1: [["kkk", "kwwk", "kwwk", "kwwk"], 13, -2],
  carry2: [["kkk", "kwwk", "kwwk", "kwwk"], 6, -2],
} satisfies Record<string, Part>;

const BOOK: Part = [["kkkkkkk", "kmmmymk", "kmmmymk", "kmmmymk", "kkkkkkk", ".kwwk", ".kkk"], 13, 14];
const BOOK2: Part = [["kkkkkkk", "kmmymmk", "kmmymmk", "kmmymmk", "kkkkkkk", ".kwwk", ".kkk"], 13, 14];

// The far arm: the near one mirrored about the body's centre and pushed into shade.
const far = (p: Part, axis = 22): Part => {
  const w = Math.max(...p[0].map((r) => r.length));
  const rows = p[0].map((r) => [...r.padEnd(w, ".")].reverse().join("").replaceAll("w", "s"));
  return [rows, axis - ((p[1] ?? 0) + w - 1), p[2] ?? 0];
};
const UP_R = MITT.wave1;
const UP_L = far(MITT.wave1);

/* ---------------------------------------------------------------- frames */

type Pose = { back?: Part[]; head?: string[]; hy?: number; tip?: Part; tipdy?: number; tail?: Part; body?: string[]; by?: number; legs?: string[]; ly?: number; extra?: Part[]; expr?: string; noEye?: boolean; dx?: number };

const shift = (p: Part, dx: number, dy: number): Part => [p[0], (p[1] ?? 0) + dx, (p[2] ?? 0) + dy];

function pose(o: Pose): Frame {
  const hy = o.hy ?? 0;
  const by = o.by ?? 0;
  const head = o.head ?? HOOD;
  const eye = head === HOOD_BOW ? EYE_BOW : head === HOOD_SIDE ? EYE_SIDE : EYE;
  const tip = o.tip ?? TIP.curl;
  const parts: Part[] = [
    ...(o.back ?? []),
    shift(o.tail ?? TAIL.hang, 0, by),
    [o.body ?? CLOAK, 0, 13 + by],
    [o.legs ?? LEGS.stand, 0, (o.ly ?? 19)],
    [KNOT, 0, 10 + by],
    [head, 0, hy],
    shift(tip, 0, hy + (o.tipdy ?? 0)),
    ...(o.extra ?? []),
  ];
  const cells = build(...parts).map((c) => ({ ...c, x: c.x + (o.dx ?? 0) }));
  return { cells, eye: o.noEye ? null : [eye[0] + (o.dx ?? 0), eye[1] + hy], expr: o.expr };
}

export const ANIM: Record<string, { frames: Frame[]; fps: number; loop?: boolean }> = {
  idle: {
    fps: 3,
    frames: [pose({}), pose({}), pose({ hy: 1, tipdy: 0 }), pose({ hy: 1 })],
  },
  walk: {
    fps: 10,
    frames: [
      pose({ legs: LEGS.stride, tail: TAIL.wave1 }),
      pose({ legs: LEGS.pass, tail: TAIL.wave2, tipdy: 1 }),
      pose({ legs: LEGS.lift, ly: 18, hy: -1, by: -1, tail: TAIL.wave3, tipdy: 1 }),
      pose({ legs: LEGS.stride2, tail: TAIL.wave1 }),
      pose({ legs: LEGS.pass, tail: TAIL.wave2, tipdy: 1 }),
      pose({ legs: LEGS.lift2, ly: 18, hy: -1, by: -1, tail: TAIL.wave3, tipdy: 1 }),
    ],
  },
  climb: {
    fps: 6,
    frames: [
      pose({ extra: [UP_R], legs: LEGS.kick1, tail: TAIL.hang, expr: "up" }),
      pose({ hy: -1, by: -1, extra: [MITT.wallLo], legs: LEGS.stand, tail: TAIL.hang, expr: "up" }),
      pose({ extra: [MITT.wallLo], legs: LEGS.kick2, tail: TAIL.hang, expr: "up" }),
      pose({ hy: -1, by: -1, extra: [UP_R], legs: LEGS.stand, tail: TAIL.hang, expr: "up" }),
    ],
  },
  sit: {
    fps: 3,
    frames: [
      pose({ hy: 2, by: 2, legs: LEGS.sit, ly: 20, tail: TAIL.sit, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]) }),
      pose({ hy: 2, by: 2, legs: LEGS.sitB, ly: 20, tail: TAIL.sit, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]) }),
    ],
  },
  fall: {
    fps: 8,
    frames: [
      pose({ tip: TIP.stream, tail: TAIL.up, legs: LEGS.spread, back: [UP_L], extra: [UP_R], expr: "shock" }),
      pose({ tip: TIP.stream, tipdy: -1, tail: TAIL.up, legs: LEGS.spread, back: [UP_L], extra: [UP_R], expr: "shock" }),
    ],
  },
  land: {
    fps: 8,
    loop: false,
    frames: [
      pose({ head: HOOD_BOW, hy: 2, by: 2, body: CLOAK_SQUASH, tip: TIP.droop, tail: TAIL.hang, expr: "shut" }),
      pose({ hy: 1, by: 1, body: CLOAK.slice(1), tip: TIP.curl, expr: "shut" }),
    ],
  },
  carried: {
    fps: 4,
    frames: [
      pose({ tip: TIP.pinch, legs: LEGS.hang, ly: 19, tail: TAIL.hang, expr: "flat" }),
      pose({ tip: TIP.pinch, legs: LEGS.hang, ly: 19, tail: TAIL.hang, expr: "flat" }),
    ],
  },
  struggle: {
    fps: 10,
    frames: [
      pose({ tip: TIP.pinch, legs: LEGS.kick1, ly: 19, tail: TAIL.wave1, extra: [MITT.out], expr: "struggle" }),
      pose({ tip: TIP.pinch, legs: LEGS.kick2, ly: 19, tail: TAIL.wave3, extra: [MITT.outB], expr: "struggle" }),
    ],
  },
  sleep: {
    fps: 1.5,
    frames: [
      pose({ head: HOOD_BOW, hy: 3, by: 2, tip: TIP.droop, legs: LEGS.tuck, ly: 19, tail: TAIL.hang, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]), expr: "sleep" }),
      pose({ head: HOOD_BOW, hy: 4, by: 2, tip: TIP.droop, legs: LEGS.tuck, ly: 19, tail: TAIL.hang, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]), expr: "sleep" }),
    ],
  },
  wave: {
    fps: 5,
    frames: [pose({ extra: [MITT.wave1], expr: "happy", tip: TIP.up }), pose({ extra: [MITT.wave2], expr: "happy", tip: TIP.up, tipdy: 1 })],
  },
  think: {
    fps: 2,
    frames: [pose({ extra: [MITT.chin], expr: "up" }), pose({ extra: [MITT.chin], expr: "upBlink" }), pose({ extra: [MITT.chin], expr: "up" }), pose({ extra: [MITT.chin], expr: "up" })],
  },
  celebrate: {
    fps: 8,
    frames: [
      pose({ head: HOOD_BOW, hy: 2, by: 2, body: CLOAK_SQUASH, expr: "happy" }),
      pose({ hy: -4, by: -4, ly: 15, legs: LEGS.lift, tip: TIP.up, tipdy: 2, back: [shift(UP_L, 0, -4)], extra: [shift(UP_R, 0, -4)], tail: TAIL.up, expr: "happy" }),
      pose({ hy: -5, by: -5, ly: 14, legs: LEGS.lift2, tip: TIP.up, tipdy: 3, back: [shift(UP_L, 0, -5)], extra: [shift(UP_R, 0, -5)], tail: TAIL.up, expr: "happy" }),
      pose({ hy: -2, by: -2, ly: 17, legs: LEGS.spread, tip: TIP.up, back: [shift(UP_L, 0, -2)], extra: [shift(UP_R, 0, -2)], expr: "happy" }),
    ],
  },
  read: {
    fps: 1,
    frames: [
      pose({ head: HOOD_BOW, hy: 2, by: 2, legs: LEGS.sit, ly: 20, tail: TAIL.sit, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]), extra: [BOOK], expr: "blink" }),
      pose({ head: HOOD_BOW, hy: 2, by: 2, legs: LEGS.sit, ly: 20, tail: TAIL.sit, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]), extra: [BOOK], expr: "blink" }),
      pose({ head: HOOD_BOW, hy: 2, by: 2, legs: LEGS.sitB, ly: 20, tail: TAIL.sit, body: CLOAK.slice(0, 4).concat(["......kkkkkkkkkkk..."]), extra: [BOOK2], expr: "blink" }),
    ],
  },
  yawn: {
    fps: 3,
    loop: false,
    frames: [
      pose({ expr: "shut" }),
      pose({ hy: -1, by: -1, ly: 18, legs: LEGS.lift, tip: TIP.up, back: [shift(UP_L, 0, -1)], extra: [shift(UP_R, 0, -1)], expr: "shut" }),
      pose({ hy: -1, by: -1, ly: 18, legs: LEGS.lift, tip: TIP.up, back: [shift(UP_L, 0, -1)], extra: [shift(UP_R, 0, -1)], expr: "shut" }),
      pose({ tip: TIP.droop, expr: "sleepy" }),
      pose({ expr: "calm" }),
    ],
  },
  carry: {
    fps: 10,
    frames: [
      pose({ legs: LEGS.stride, tail: TAIL.wave1, extra: [MITT.carry1, MITT.carry2], expr: "up" }),
      pose({ legs: LEGS.pass, tail: TAIL.wave2, tipdy: 1, extra: [MITT.carry1, MITT.carry2], expr: "up" }),
      pose({ legs: LEGS.lift, ly: 18, hy: -1, by: -1, tail: TAIL.wave3, tipdy: 1, extra: [shift(MITT.carry1, 0, -1), shift(MITT.carry2, 0, -1)], expr: "up" }),
      pose({ legs: LEGS.stride2, tail: TAIL.wave1, extra: [MITT.carry1, MITT.carry2], expr: "up" }),
      pose({ legs: LEGS.pass, tail: TAIL.wave2, tipdy: 1, extra: [MITT.carry1, MITT.carry2], expr: "up" }),
      pose({ legs: LEGS.lift2, ly: 18, hy: -1, by: -1, tail: TAIL.wave3, tipdy: 1, extra: [shift(MITT.carry1, 0, -1), shift(MITT.carry2, 0, -1)], expr: "up" }),
    ],
  },
  knock: {
    fps: 6,
    frames: [pose({ extra: [MITT.front], expr: "right" }), pose({ extra: [shift(MITT.front, 1, 0)], expr: "right" }), pose({ extra: [MITT.front], expr: "right" }), pose({ extra: [shift(MITT.front, 1, 0)], expr: "right" }), pose({ expr: "flat" }), pose({ expr: "flat" })],
  },
  peek: {
    fps: 2,
    frames: [pose({ expr: "right" }), pose({ expr: "right" }), pose({ expr: "blink" }), pose({ expr: "right" })],
  },
};

/* ---------------------------------------------------------------- model sheet */

const VIEW_FRONT = build([
  [
    ".........kkkk.........",
    "........kwwwwk........",
    "........kyk.kwk.......",
    ".........k..kwk.......",
    "......kkkkkkwwkkkk....",
    ".....kwwwwwwwwwwwwk...",
    "....kswwwwwwwwwwwwwk..",
    "....kswwwwwwwwwwwwwk..",
    "...kswwwkkkkkkkkwwwwk.",
    "...kswwkkkkkkkkkkwwwk.",
    "...kswwkkkkkkkkkkwwwk.",
    "...kswwkkkkkkkkkkwwwk.",
    "...ksswwkkkkkkkkwwwwk.",
    "....ksswwwwwwwwwwwwk..",
    "....krrrrrrrrrrrrrrk..",
    "....krrrrrrrrrdrrrrk..",
    ".....kswwwwwkrdkwwk...",
    ".....kswwwwwkrdkwwk...",
    "....kswwwwwwwkdkwwwk..",
    "....kswwwwwwwwkwwwwk..",
    "....ksswwwwwwwwwwwwk..",
    "....kkkkkkkkkkkkkkkk..",
    ".......kkk....kkk.....",
  ],
  0,
  -3,
]);
const VIEW_SIDE = build(TIP.curl, [HOOD_SIDE], [KNOT, 0, 10], TAIL.hang, [CLOAK, 0, 13], [LEGS.stand, 0, 19]);
const VIEW_BACK = build([
  [
    "......................",
    "......................",
    "......................",
    "......................",
    "..kkkk..kkkkkkkk......",
    ".kwwwwkkwwwwwwwwkk....",
    ".kwkkkwwwwwwwwwwwwk...",
    ".kwk.kswwwwwwwwwwwwk..",
    ".kyk.kswwwwwwwwwwwwk..",
    "..k.kswwwwwwwwwwwwwwk.",
    "....kswwwwwwwwwwwwwwk.",
    "....kswwwwwwwwwwwwwwk.",
    "....ksswwwwwwwwwwwwwk.",
    "....kssswwwwwwwwwwwk..",
    "....krrrrrrrkkrrrrrrk.",
    "....krrrrrrkrrkrrrrrk.",
    ".....kswwwkdrkrdkwwk..",
    ".....kswwwkdk.kdkwwk..",
    "....kswwwwkdk.kdkwwwk.",
    "....kswwwwwkk.kkwwwwk.",
    "....ksswwwwwwwwwwwwwk.",
    "....kkkkkkkkkkkkkkkkk.",
    ".......kkk....kkk.....",
  ],
  0,
  -3,
]);

export const VIEWS: { id: string; label: string; frame: Frame }[] = [
  { id: "front", label: "Front", frame: { cells: VIEW_FRONT, eye: [9, 6] } },
  { id: "three", label: "Three-quarter", frame: ANIM.idle.frames[0] },
  { id: "side", label: "Side", frame: { cells: VIEW_SIDE, eye: EYE_SIDE, expr: "one" } },
  { id: "back", label: "Back", frame: { cells: VIEW_BACK, eye: null } },
];

/* ---------------------------------------------------------------- eyes */

// Relative to the left eye's top pixel. Two pixels per eye do all the acting.
export const EXPR: Record<string, [number, number, string][]> = {
  calm: [[0, 0, "e"], [0, 1, "e"], [3, 0, "e"], [3, 1, "e"]],
  blink: [[0, 1, "e"], [3, 1, "e"]],
  shut: [[-1, 1, "e"], [0, 1, "e"], [3, 1, "e"], [4, 1, "e"]],
  up: [[0, -1, "e"], [0, 0, "e"], [3, -1, "e"], [3, 0, "e"]],
  upBlink: [[0, 0, "e"], [3, 0, "e"]],
  down: [[0, 1, "e"], [0, 2, "e"], [3, 1, "e"], [3, 2, "e"]],
  right: [[1, 0, "e"], [1, 1, "e"], [4, 0, "e"], [4, 1, "e"]],
  back: [[-1, 0, "e"], [-1, 1, "e"], [2, 0, "e"], [2, 1, "e"]],
  shock: [[-2, 0, "e"], [-1, 0, "e"], [0, 0, "e"], [-2, 1, "e"], [0, 1, "e"], [-2, 2, "e"], [-1, 2, "e"], [0, 2, "e"], [2, 0, "e"], [3, 0, "e"], [4, 0, "e"], [2, 1, "e"], [4, 1, "e"], [2, 2, "e"], [3, 2, "e"], [4, 2, "e"]],
  flat: [[-1, 1, "e"], [0, 1, "e"], [3, 1, "e"], [4, 1, "e"], [0, 0, "e"], [3, 0, "e"]],
  happy: [[-1, 1, "e"], [0, 0, "e"], [1, 1, "e"], [2, 1, "e"], [3, 0, "e"], [4, 1, "e"]],
  sleep: [[-1, 0, "e"], [0, 1, "e"], [1, 0, "e"], [2, 0, "e"], [3, 1, "e"], [4, 0, "e"]],
  sleepy: [[-1, 1, "e"], [0, 1, "e"], [3, 1, "e"], [4, 1, "e"], [0, 0, "s"], [3, 0, "s"]],
  struggle: [[-1, 0, "e"], [0, 1, "e"], [-1, 2, "e"], [3, 0, "e"], [2, 1, "e"], [3, 2, "e"]],
  curious: [[0, 0, "e"], [0, 1, "e"], [3, -1, "e"], [4, -1, "e"], [3, 0, "e"], [4, 0, "e"], [3, 1, "e"], [4, 1, "e"]],
  one: [[0, 0, "e"], [0, 1, "e"]],
  oneUp: [[0, -1, "e"], [0, 0, "e"]],
  oneShut: [[0, 1, "e"], [-1, 1, "e"]],
  squint: [[0, 1, "e"], [3, 1, "e"], [4, 1, "e"], [0, 0, "s"]],
};

export const renderCells = (f: Frame, expr?: string): Cell[] => {
  const e = expr ?? f.expr ?? "calm";
  if (!f.eye) return f.cells;
  return [...f.cells, ...(EXPR[e] ?? EXPR.calm).map(([dx, dy, k]) => ({ x: f.eye![0] + dx, y: f.eye![1] + dy, k }))];
};

export const SHEET: Record<string, Frame[]> = {
  ...Object.fromEntries(Object.entries(ANIM).map(([k, v]) => [k, v.frames])),
  views: VIEWS.map((v) => v.frame),
};
