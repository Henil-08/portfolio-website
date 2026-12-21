"use client";

// Brad. A cut-paper hare who stands up like he has somewhere to be. He is held together by
// thirteen brads (split pins): neck, shoulders, elbows, hips, ankles, and two in each ear. Every
// piece is a rigid scrap that can only turn at its pin, the way cut-out animation works. He moves
// on twelves (12 fps) and his pieces "boil" a touch between frames, like paper re-laid under a lens.
//
// Shape rules, all of them:
//   coat     = Press Blue paper; belly, muzzle, paws and tail = torn newsprint (the tear is his fur)
//   ears     = two pieces each, Flare lining, soot tips, so they can fold, droop and flatten
//   nose     = one Flare triangle, the only sharp thing on him
//   eyes     = hole-reinforcement rings, punched pupils, paper lids
//   whiskers = pencil, the only drawn line
// Light from the top left; the far side of every piece gets halftone.

import { useEffect, useId, useImperativeHandle, useRef, type Ref } from "react";
import { paperPath, rng } from "./craft";

/* ---------------------------------------------------------------- types */

export type View = "front" | "tq" | "side";
type Pair = [number, number];
export type Pose = {
  x: number;
  y: number;
  lean: number;
  head: number;
  aL: Pair;
  aR: Pair;
  lL: Pair;
  lR: Pair;
  eL: Pair;
  eR: Pair;
};
type MouthName = "flat" | "smirk" | "o" | "grin" | "frown" | "wavy" | "tight";
type Face = {
  lid: number;
  tilt: number;
  brow: number;
  btilt: number;
  mouth: MouthName;
  look: Pair;
  pupil?: number;
  shut?: "up" | "down";
  eL: Pair;
  eR: Pair;
};

/* ---------------------------------------------------------------- faces (ears are half of every face) */

export const FACES = {
  deadpan: { lid: 0.44, tilt: 0, brow: 0, btilt: 0, mouth: "flat", look: [0, 0], eL: [4, 16], eR: [2, 8] },
  pleased: { lid: 0.3, tilt: -9, brow: -2, btilt: -8, mouth: "smirk", look: [0, 0], eL: [-2, 4], eR: [-2, 6] },
  surprised: { lid: 0, tilt: 0, brow: -6, btilt: -4, mouth: "o", look: [0, 0], pupil: 0.7, eL: [-10, -4], eR: [-10, -4] },
  annoyed: { lid: 0.58, tilt: 16, brow: 2.5, btilt: 22, mouth: "frown", look: [0, 0], eL: [38, 30], eR: [38, 30] },
  smug: { lid: 0.55, tilt: -8, brow: -1, btilt: -6, mouth: "smirk", look: [0.7, -0.1], eL: [2, 0], eR: [10, 64] },
  worried: { lid: 0.16, tilt: -18, brow: -4, btilt: -24, mouth: "wavy", look: [0, 0.6], eL: [44, 110], eR: [44, 110] },
  laughing: { lid: 1, tilt: 0, brow: -4, btilt: -8, mouth: "grin", look: [0, 0], shut: "up", eL: [16, 26], eR: [16, 26] },
  asleep: { lid: 1, tilt: 6, brow: 1.5, btilt: 4, mouth: "tight", look: [0, 0], shut: "down", eL: [70, 40], eR: [70, 40] },
  focused: { lid: 0.38, tilt: 8, brow: 1.5, btilt: 12, mouth: "tight", look: [0.85, 0.25], eL: [-6, 0], eR: [-8, 0] },
} satisfies Record<string, Face>;
export type FaceName = keyof typeof FACES;

const MOUTHS: Record<MouthName, string> = {
  flat: "M-3.8,-0.7 L3.9,-0.9 L3.8,0.6 L-3.8,0.8Z",
  smirk: "M-3.6,0.2 L2,0 Q3.8,-0.5 4.7,-2.1 L5.4,-1.6 Q4.5,1.1 2.2,1.3 L-3.5,1.4Z",
  o: "M0,-2.4 C1.7,-2.4 2.1,-0.6 2.1,0.3 C2.1,1.7 1.2,2.5 0,2.5 C-1.2,2.5 -2.1,1.7 -2.1,0.3 C-2.1,-0.6 -1.7,-2.4 0,-2.4Z",
  grin: "M-4.5,-0.9 L4.7,-1.2 C4.5,2.3 2.5,4 0,4 C-2.5,4 -4.3,2.3 -4.5,-0.9Z",
  frown: "M-3.9,1.5 Q0,-1.6 4,1.2 L3.6,2.1 Q0,-0.4 -3.6,2.2Z",
  wavy: "M-4,0.1 L-2.3,-0.9 L-0.6,0.2 L1.2,-0.8 L2.9,0.3 L4.2,-0.4 L4.2,0.7 L2.9,1.5 L1.2,0.4 L-0.6,1.4 L-2.3,0.3 L-4,1.2Z",
  tight: "M-2,-0.6 L2.1,-0.7 L2,0.6 L-2,0.7Z",
};

/* ---------------------------------------------------------------- poses */

const Z: Pair = [0, 0];
const REST: Pose = { x: 0, y: 0, lean: 0, head: 0, aL: [8, -4], aR: [8, -4], lL: Z, lR: Z, eL: Z, eR: Z };
const P = (p: Partial<Pose>): Pose => ({ ...REST, ...p });

export const POSES = {
  stand: REST,
  akimbo: P({ head: -4, lean: -1, aL: [50, -112], aR: [50, -112] }),
  wave: P({ head: -6, aL: [50, -112], aR: [150, -24] }),
  point: P({ head: -5, aR: [100, 2], aL: [8, -4], lean: -2 }),
  sign: P({ head: 3, aR: [166, -6], aL: [50, -112] }),
  shrug: P({ head: 9, aL: [60, 92], aR: [60, 92] }),
  think: P({ head: 8, aL: [18, -124], aR: [22, -150] }),
  fold: P({ head: -3, aL: [22, -130], aR: [22, -130] }),
  cheer: P({ y: -14, aL: [162, 8], aR: [162, 8], lL: [10, 30], lR: [10, 30], eL: [-6, -6], eR: [-6, -6] }),
  hop: P({ y: -20, lL: [18, 40], lR: [18, 40], aL: [40, 30], aR: [40, 30], eL: [20, 30], eR: [20, 30] }),
  loaf: P({ y: 10, lean: 4, head: 10, aL: [-6, -20], aR: [-6, -20], eL: [50, 20], eR: [50, 20] }),
  sleep: P({ y: 12, lean: 9, head: 18, aL: [-8, -30], aR: [-8, -30], eL: [64, 30], eR: [64, 30] }),
  blown: P({ lean: 10, head: 12, aL: [-6, 20], aR: [128, 36], lR: [10, -10] }),
  stamp: P({ head: 6, aR: [34, -12], aL: [50, -112] }),
  lean: P({ lean: -7, head: -6, aL: [58, 18], aR: [10, -6], lR: [10, -6] }),
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

type Step = { p: Partial<Pose>; f?: FaceName; n: number; h?: number };

export const ACTIONS = {
  wave: [
    { p: POSES.wave, f: "pleased", n: 3, h: 1 },
    { p: { aR: [150, 26] }, n: 2 },
    { p: { aR: [150, -24] }, n: 2 },
    { p: { aR: [150, 26] }, n: 2 },
    { p: { aR: [150, -22] }, n: 2, h: 4 },
  ],
  shrug: [{ p: POSES.shrug, f: "smug", n: 3, h: 10 }],
  cheer: [
    { p: POSES.cheer, f: "laughing", n: 2, h: 2 },
    { p: { y: 0, lL: Z, lR: Z }, n: 2, h: 1 },
    { p: { y: -14, lL: [10, 30], lR: [10, 30] }, n: 2, h: 5 },
  ],
  think: [{ p: POSES.think, f: "focused", n: 4, h: 16 }],
  hop: [
    { p: { y: 4, lean: 5, eL: [10, 10], eR: [10, 10] }, n: 1, h: 1 },
    { p: POSES.hop, f: "pleased", n: 2, h: 1 },
    { p: { y: 0, lL: Z, lR: Z, aL: [8, -4], aR: [8, -4], eL: [-4, -8], eR: [-4, -8], lean: 0 }, n: 2 },
    { p: { eL: Z, eR: Z }, n: 2, h: 2 },
  ],
  stamp: [
    { p: { aR: [122, 64], head: -4 }, f: "focused", n: 3, h: 2 },
    { p: POSES.stamp, f: "pleased", n: 1, h: 6 },
  ],
  startle: [
    { p: { y: -20, aL: [64, 44], aR: [64, 44], lL: [12, 20], lR: [12, 20], eL: [-12, -8], eR: [-12, -8] }, f: "surprised", n: 1, h: 2 },
    { p: { y: 0, aL: [12, -4], aR: [12, -4], lL: Z, lR: Z }, f: "surprised", n: 2, h: 7 },
  ],
  akimbo: [{ p: POSES.akimbo, f: "deadpan", n: 4, h: 30 }],
  fold: [{ p: POSES.fold, f: "deadpan", n: 4, h: 30 }],
  sign: [{ p: POSES.sign, f: "deadpan", n: 3, h: 44 }],
  groom: [
    { p: { aL: [30, -150], aR: [30, -150], head: 10, eL: [30, 60], eR: [-10, 0] }, f: "focused", n: 3, h: 1 },
    { p: { aL: [40, -140], eL: [34, 80] }, n: 2 },
    { p: { aL: [30, -150], eL: [30, 60] }, n: 2 },
    { p: { aL: [40, -140], eL: [34, 80] }, n: 2, h: 4 },
  ],
  tap: [
    { p: { lR: [8, -14], head: -6 }, f: "deadpan", n: 2 },
    { p: { lR: Z }, n: 1, h: 1 },
    { p: { lR: [8, -14] }, n: 1 },
    { p: { lR: Z }, n: 1, h: 1 },
    { p: { lR: [8, -14] }, n: 1 },
    { p: { lR: Z }, n: 1, h: 5 },
  ],
  listen: [
    { p: { head: -8, eL: [-14, -6], eR: [24, 0] }, f: "focused", n: 1, h: 8 },
    { p: { head: 8, eL: [24, 0], eR: [-14, -6] }, f: "focused", n: 1, h: 8 },
  ],
  point: [{ p: POSES.point, f: "focused", n: 3, h: 26 }],
  blown: [{ p: POSES.blown, f: "annoyed", n: 2, h: 10 }],
  loaf: [{ p: POSES.loaf, f: "deadpan", n: 5, h: 30 }],
} satisfies Record<string, Step[]>;
export type ActionName = keyof typeof ACTIONS;

/* ---------------------------------------------------------------- geometry per view */

type Pt = [number, number];
type Geo = {
  body: string;
  bodyCore: string;
  belly: string;
  head: string;
  headCore: string;
  muzzle: string;
  nose: string;
  whiskers: string;
  mouth: Pt;
  neck: Pt;
  sh: [Pt, Pt];
  hip: [Pt, Pt];
  ears: [Pt, Pt];
  earRest: number;
  earFlip: [boolean, boolean];
  eyes: { x: number; y: number; sx: number }[];
  brows: { x: number; y: number }[];
  far: boolean;
  armFlip: boolean;
  legFlip: [boolean, boolean];
  foot: string;
  haunch: number;
  tail: Pt | null;
};

const HIP_Y = -26;
const sh = (pts: Pt[], dx: number, sx = 1): Pt[] => pts.map(([x, y]) => [x * sx + dx, y]);

function tornEdges(pts: Pt[], idx: number[] | true, seed: number, amp: number) {
  return paperPath(pts, idx === true ? true : pts.map((_, i) => idx.includes(i)), seed, amp, 3.4);
}
// Along a tear the white core of the paper shows: same tear, pushed out a little.
function withCore(pts: Pt[], idx: number[], seed: number, amp: number) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return {
    main: tornEdges(pts, idx, seed, amp),
    core: tornEdges(pts.map(([x, y]) => [cx + (x - cx) * 1.045, cy + (y - cy) * 1.035] as Pt), idx, seed, amp),
  };
}

const BODY_F: Pt[] = [[-19, 7], [19, 7], [24, -14], [20, -42], [12, -60], [-12, -60], [-20, -42], [-24, -14]];
const BELLY_F: Pt[] = [[-8, 2], [9, 3], [11, -17], [6, -38], [-5, -37], [-10, -18]];
const HEAD_F: Pt[] = [[-17, 4], [-22, -8], [-20, -24], [-12, -34], [12, -34], [20, -24], [22, -8], [17, 4]];
const MUZ_F: Pt[] = [[-9, 3], [9, 3], [10, -7], [0, -12.5], [-10, -7]];

function geo(o: {
  body: Pt[];
  belly: Pt[];
  head: Pt[];
  muzzle: Pt[];
  rest: Omit<Geo, "body" | "bodyCore" | "belly" | "head" | "headCore" | "muzzle">;
}): Geo {
  const b = withCore(o.body, [0, 7, 1], 11, 2.1);
  const h = withCore(o.head, [1, 6, 7, 0], 21, 1.8);
  return {
    body: b.main,
    bodyCore: b.core,
    belly: tornEdges(o.belly, true, 31, 1.6),
    head: h.main,
    headCore: h.core,
    muzzle: tornEdges(o.muzzle, true, 41, 1.3),
    ...o.rest,
  };
}

const WHISK = (x: number, y: number, dir: 1 | -1) =>
  `M${x},${y} L${x + dir * 13},${y - 3} M${x},${y + 2} L${x + dir * 14},${y + 2.4} M${x},${y + 4} L${x + dir * 12},${y + 7.4}`;

const FOOT_FRONT = "M5,-3 L6,6 L2,8.4 L-13,8.6 L-16.4,5.6 L-11.6,1 L-4,-3.6Z";
const FOOT_SIDE = "M6,-3 L6.6,6.6 L-27,8.6 L-30.4,5 L-23,1 L-4,-3.6Z";

const GEO: Record<View, Geo> = {
  front: geo({
    body: BODY_F,
    belly: BELLY_F,
    head: HEAD_F,
    muzzle: MUZ_F,
    rest: {
      nose: "M-3.6,-12.4 L3.8,-12.6 L0.2,-7.6Z",
      whiskers: WHISK(-8, -6, -1) + " " + WHISK(8, -6, 1),
      mouth: [0, -3],
      neck: [0, -56],
      sh: [[-14, -48], [14, -48]],
      hip: [[-13, 0], [13, 0]],
      ears: [[-8, -31], [8, -31]],
      earRest: 9,
      earFlip: [true, false],
      eyes: [{ x: -10, y: -21, sx: 1 }, { x: 10, y: -21, sx: 1 }],
      brows: [{ x: -10, y: -30 }, { x: 10, y: -30 }],
      far: false,
      armFlip: true,
      legFlip: [false, true],
      foot: FOOT_FRONT,
      haunch: 1.22,
      tail: null,
    },
  }),
  tq: geo({
    body: sh(BODY_F, 3, 0.9),
    belly: sh(BELLY_F, 7, 0.85),
    head: [[-13, 4], [-18, -8], [-17, -24], [-9, -34], [14, -34], [22, -24], [25, -8], [19, 4]],
    muzzle: sh(MUZ_F, 8, 0.95),
    rest: {
      nose: "M5,-12.6 L12.4,-12.8 L8.6,-7.6Z",
      whiskers: WHISK(1, -6, -1) + " " + WHISK(16, -6, 1),
      mouth: [8.4, -3],
      neck: [3, -56],
      sh: [[-8, -48], [17, -48]],
      hip: [[-9, 0], [14, 0]],
      ears: [[-3, -32], [12, -32]],
      earRest: 4,
      earFlip: [true, false],
      eyes: [{ x: -2, y: -21, sx: 0.66 }, { x: 15, y: -21, sx: 0.86 }],
      brows: [{ x: -2, y: -30 }, { x: 15, y: -30 }],
      far: true,
      armFlip: true,
      legFlip: [false, true],
      foot: FOOT_FRONT,
      haunch: 1.28,
      tail: null,
    },
  }),
  side: geo({
    body: [[-16, 7], [18, 7], [21, -14], [17, -42], [9, -60], [-9, -60], [-17, -42], [-21, -14]],
    belly: [[7, 3], [16, 3], [19, -18], [13, -38], [8, -38], [6, -18]],
    head: [[-14, 4], [-18, -10], [-15, -26], [-4, -34], [10, -32], [20, -22], [27, -10], [24, 2]],
    muzzle: [[10, 3], [24, 3], [28, -8], [20, -12.5], [12, -8]],
    rest: {
      nose: "M24.6,-12.6 L29.6,-10.6 L25.4,-7.4Z",
      whiskers: WHISK(22, -5, 1),
      mouth: [23, -2.6],
      neck: [3, -56],
      sh: [[4, -48], [7, -48]],
      hip: [[-6, 0], [-2, 0]],
      ears: [[-7, -31], [-3, -32]],
      earRest: -24,
      earFlip: [false, false],
      eyes: [{ x: 9, y: -21, sx: 0.66 }],
      brows: [{ x: 9, y: -30 }],
      far: true,
      armFlip: false,
      legFlip: [true, true],
      foot: FOOT_SIDE,
      haunch: 1.45,
      tail: [-20, -8],
    },
  }),
};

const EAR = "M-5.6,2 L5.6,2 L6.9,-13 L5.2,-28.6 L0,-31.4 L-5.2,-28.6 L-6.9,-13Z";
const EAR_IN = "M-2.5,-2 L2.6,-2 L3.4,-13 L2.1,-25.6 L-2,-25.6 L-3.4,-13Z";
const EAR_TIP = "M-5.1,2 L5.1,2 L5.7,-9.4 L3.2,-21 L0,-24.4 L-3.2,-21 L-5.7,-9.4Z";
const EAR_TIP_IN = "M-2.4,2 L2.4,2 L2.8,-7 L-2.8,-7Z";
const UPPER = "M-4.7,0 L-3.4,-3.4 L0,-4.7 L3.4,-3.4 L4.7,0 L4.2,20 L2.9,23 L0,24 L-2.9,23 L-4.2,20Z";
const LOWER = "M-4.2,0 L-3,-3 L0,-4.2 L3,-3 L4.2,0 L3.8,15.6 L-3.8,15.8Z";
const PAW = "M-5,13.6 L5,13.6 L5.8,18.4 L3.4,22.4 L-3.2,22.6 L-5.8,18.6Z";
const HAUNCH = "M-11,2 L-9.4,-6 L0,-9.4 L9.4,-6 L11.4,4 L9.4,15.6 L3.2,21.4 L-4,21.6 L-10.2,15Z";
const TAIL = tornEdges([[-6, -5], [5, -6], [7, 3], [0, 7], [-7, 3]], true, 51, 1.6);

/* ---------------------------------------------------------------- transforms */

type Off = { x: number; y: number; r: number };
type Part = "head" | "armL" | "armR" | "legL" | "legR" | "earL" | "earR" | "body";
const PARTS: Part[] = ["head", "armL", "armR", "legL", "legR", "earL", "earR", "body"];
const zero = (): Record<Part, Off> =>
  Object.fromEntries(PARTS.map((p) => [p, { x: 0, y: 0, r: 0 }])) as Record<Part, Off>;

const n1 = (v: number) => Math.round(v * 100) / 100;

function xf(pose: Pose, g: Geo, off: Record<Part, Off>, face: Face) {
  const b = off.body;
  const limb = (pt: Pt, o: Off, flip: boolean, a: number) =>
    `translate(${n1(pt[0] + o.x)} ${n1(pt[1] + o.y)})${flip ? " scale(-1 1)" : ""} rotate(${n1(a + o.r)})`;
  const ear = (i: 0 | 1, e: Pair, fe: Pair, o: Off) =>
    limb(g.ears[i], o, g.earFlip[i], g.earRest + e[0] + fe[0]);
  return {
    hips: `translate(${n1(pose.x + b.x)} ${n1(HIP_Y + pose.y + b.y)}) rotate(${n1(b.r)})`,
    torso: `rotate(${n1(pose.lean)})`,
    torso2: `rotate(${n1(pose.lean)})`,
    head: `translate(${n1(g.neck[0] + off.head.x)} ${n1(g.neck[1] + off.head.y)}) rotate(${n1(pose.head + off.head.r)}) scale(1.16)`,
    armL: limb(g.sh[0], off.armL, false, pose.aL[0]),
    armLl: `translate(0 20) rotate(${n1(pose.aL[1])})`,
    armR: limb(g.sh[1], off.armR, g.armFlip, pose.aR[0]),
    armRl: `translate(0 20) rotate(${n1(pose.aR[1])})`,
    legL: limb(g.hip[0], off.legL, g.legFlip[0], pose.lL[0]),
    legLl: `translate(0 18) rotate(${n1(pose.lL[1])})`,
    legR: limb(g.hip[1], off.legR, g.legFlip[1], pose.lR[0]),
    legRl: `translate(0 18) rotate(${n1(pose.lR[1])})`,
    earL: ear(0, pose.eL, face.eL, off.earL),
    earLl: `translate(0 -27) rotate(${n1(pose.eL[1] + face.eL[1])})`,
    earR: ear(1, pose.eR, face.eR, off.earR),
    earRl: `translate(0 -27) rotate(${n1(pose.eR[1] + face.eR[1])})`,
  };
}

const SHUT_DOWN = "M-8.6,-0.6 Q0,4.6 8.6,-0.6 L8.4,1.9 Q0,7.4 -8.4,1.9Z";
const SHUT_UP = "M-8.4,3 Q0,-5.6 8.4,3 L8.2,5.3 Q0,-3 -8.2,5.3Z";

function faceXf(face: Face, g: Geo) {
  const two = g.eyes.length > 1;
  const lids = g.eyes.map((_, i) => `rotate(${n1(face.tilt * (two && i === 0 ? 1 : -1))}) translate(0 ${n1(face.lid * 18.6)})`);
  const brows = g.brows.map((b, i) => `translate(${b.x} ${n1(b.y + face.brow)}) rotate(${n1(face.btilt * (two && i === 0 ? 1 : -1))})`);
  const pup: Pair = [n1(face.look[0] * 3.4), n1(face.look[1] * 3)];
  const shut = face.lid >= 0.95 ? (face.shut === "up" ? SHUT_UP : SHUT_DOWN) : "";
  return { lids, brows, pup, shut, mouth: MOUTHS[face.mouth], pr: n1(3.9 * (face.pupil ?? 1)) };
}

/* ---------------------------------------------------------------- drawing */

function Brass({ b, x = 0, y = 0, s = 1 }: { b: string; x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g data-b={b}>
        <circle r="2.6" className="zn-b-brass" />
        <circle r="2.6" className="zn-b-brass-rim" />
        <path d="M-1.3,-0.4 L1.3,0.4" className="zn-b-slit" />
        <circle cx="-0.85" cy="-0.95" r="0.7" className="zn-b-glint" />
      </g>
    </g>
  );
}

function Eye({ e, uid, lid, pup, pr, shut }: { e: Geo["eyes"][number]; uid: string; lid: string; pup: Pair; pr: number; shut: string }) {
  return (
    <g transform={`translate(${e.x} ${e.y}) scale(${n1(e.sx * 0.7)} 0.7)`}>
      <g data-p="eyeopen" style={shut ? { display: "none" } : undefined}>
        <circle r="8.7" className="zn-b-ring" />
        <circle r="5.2" className="zn-b-ring-line" />
        <circle data-p="pup" cx={pup[0]} cy={pup[1]} r={pr} className="zn-b-soot" />
        <g clipPath={`url(#${uid}-eye)`}>
          <g data-p="lid" transform={lid}>
            <rect x="-12" y="-42" width="24" height="33" className="zn-b-lid" />
            <rect x="-12" y="-10.6" width="24" height="2.4" className="zn-b-soot" />
          </g>
        </g>
      </g>
      <path data-p="eyeshut" d={shut || SHUT_DOWN} className="zn-b-soot" style={shut ? undefined : { display: "none" }} />
    </g>
  );
}

function HeadArt({ g, face, uid }: { g: Geo; face: Face; uid: string }) {
  const fx = faceXf(face, g);
  return (
    <>
      <path d={g.headCore} className="zn-b-fibre" />
      <path d={g.head} className="zn-b-blue" />
      <path d={g.head} fill={`url(#${uid}-htb)`} mask={`url(#${uid}-mk)`} />
      <path d={g.muzzle} className="zn-b-news" />
      {g.eyes.map((e, i) => (
        <Eye key={i} e={e} uid={uid} lid={fx.lids[i]} pup={fx.pup} pr={fx.pr} shut={fx.shut} />
      ))}
      {g.brows.map((_, i) => (
        <rect key={i} data-p="brow" x="-5.2" y="-1.6" width="10.4" height="3.2" rx="0.8" transform={fx.brows[i]} className="zn-b-soot" />
      ))}
      <path d={g.whiskers} className="zn-b-pencil" />
      <path d={g.nose} className="zn-b-o" />
      <path data-p="mouth" d={fx.mouth} transform={`translate(${g.mouth[0]} ${g.mouth[1]})`} className="zn-b-soot" />
    </>
  );
}

function Ear({ side, xfm, uid }: { side: "L" | "R"; xfm: X; uid: string }) {
  return (
    <g data-p={`ear${side}`} data-grab={`ear${side}`} transform={xfm[`ear${side}`]} filter={`url(#${uid}-lift)`}>
      <g data-p={`ear${side}l`} transform={xfm[`ear${side}l`]}>
        <path d={EAR_TIP} className="zn-b-soot" />
        <path d={EAR_TIP_IN} className="zn-b-o2" />
        <Brass b={`ear${side}`} s={0.8} />
      </g>
      <path d={EAR} className="zn-b-blue" />
      <path d={EAR_IN} className="zn-b-o2" />
      <Brass b={`ear${side}`} s={0.85} />
    </g>
  );
}

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <clipPath id={`${uid}-eye`}>
        <circle r="8.8" />
      </clipPath>
      <pattern id={`${uid}-htb`} width="2.8" height="2.8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <circle cx="1.4" cy="1.4" r="0.85" className="zn-b-dot-blue" />
      </pattern>
      <linearGradient id={`${uid}-g`} x1="0.1" x2="0.9" y1="0" y2="0.7">
        <stop offset="0.5" stopColor="#000" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
      <mask id={`${uid}-mk`} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${uid}-g)`} />
      </mask>
      <filter id={`${uid}-lift`} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0.7" dy="1.2" stdDeviation="0.6" floodColor="#1d1206" floodOpacity="0.34" />
      </filter>
    </defs>
  );
}

type X = ReturnType<typeof xf>;

function Arm({ side, uid, xfm }: { side: "L" | "R"; uid: string; xfm: X }) {
  return (
    <g data-p={`arm${side}`} data-grab={`arm${side}`} transform={xfm[`arm${side}`]} filter={`url(#${uid}-lift)`}>
      <path d={UPPER} className="zn-b-blue" />
      <g data-p={`arm${side}l`} transform={xfm[`arm${side}l`]}>
        <path d={PAW} className="zn-b-news" />
        <path d={LOWER} className="zn-b-blue" />
        <path d="M-1.6,18.6 L-1.8,22 M1.6,18.6 L1.8,22" className="zn-b-pencil" />
        <Brass b={`arm${side}`} s={0.85} />
      </g>
      <Brass b={`arm${side}`} />
    </g>
  );
}

function Leg({ side, g, uid, xfm }: { side: "L" | "R"; g: Geo; uid: string; xfm: X }) {
  return (
    <g data-p={`leg${side}`} data-grab={`leg${side}`} transform={xfm[`leg${side}`]}>
      <g data-p={`leg${side}l`} transform={xfm[`leg${side}l`]}>
        <path d={g.foot} className="zn-b-blue" />
        <path d={g.foot} fill={`url(#${uid}-htb)`} mask={`url(#${uid}-mk)`} />
        <Brass b={`leg${side}`} s={0.85} />
      </g>
      <g transform={`scale(${g.haunch})`} filter={`url(#${uid}-lift)`}>
        <path d={HAUNCH} className="zn-b-blue" />
        <path d={HAUNCH} fill={`url(#${uid}-htb)`} mask={`url(#${uid}-mk)`} />
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------- component */

export type BradApi = {
  play: (a: ActionName, after?: () => void) => void;
  face: (f: FaceName, ticks?: number) => void;
  idle: (p: PoseName, f?: FaceName) => void;
  pointAt: (sx: number, sy: number, ticks?: number) => void;
  lookAt: (sx: number, sy: number) => void;
  sign: (text: string | null) => void;
  assemble: () => void;
  wind: (v: number) => void;
  busy: () => boolean;
  anchor: () => { x: number; y: number; scale: number } | null;
};

type Props = {
  view?: View;
  pose?: PoseName;
  face?: FaceName;
  loop?: ActionName;
  box?: [number, number, number, number];
  grab?: boolean;
  boil?: boolean;
  sil?: boolean;
  className?: string;
  label?: string;
  api?: Ref<BradApi>;
  onPulled?: (part: string) => void;
  onPoke?: () => void;
  /** Start in pieces and put himself together on mount. */
  enter?: boolean;
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const l2 = (u: Pair, v: Pair, t: number): Pair => [lerp(u[0], v[0], t), lerp(u[1], v[1], t)];
function mix(a: Pose, b: Pose, t: number): Pose {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    lean: lerp(a.lean, b.lean, t),
    head: lerp(a.head, b.head, t),
    aL: l2(a.aL, b.aL, t),
    aR: l2(a.aR, b.aR, t),
    lL: l2(a.lL, b.lL, t),
    lR: l2(a.lR, b.lR, t),
    eL: l2(a.eL, b.eL, t),
    eR: l2(a.eR, b.eR, t),
  };
}

const ASSEMBLY: { part: Part; from: Off; s: number; d: number }[] = [
  { part: "body", from: { x: -20, y: 240, r: -24 }, s: 0, d: 7 },
  { part: "legL", from: { x: -170, y: 60, r: -90 }, s: 4, d: 5 },
  { part: "legR", from: { x: 190, y: 50, r: 80 }, s: 6, d: 5 },
  { part: "armL", from: { x: -220, y: -90, r: 140 }, s: 9, d: 6 },
  { part: "armR", from: { x: 230, y: -120, r: -150 }, s: 11, d: 6 },
  { part: "head", from: { x: 40, y: -260, r: 60 }, s: 14, d: 7 },
  { part: "earL", from: { x: -120, y: -240, r: -120 }, s: 19, d: 5 },
  { part: "earR", from: { x: 140, y: -250, r: 130 }, s: 21, d: 5 },
];

export const BOX: [number, number, number, number] = [-66, -176, 132, 182];

export default function Brad({
  view = "tq",
  pose = "stand",
  face = "deadpan",
  loop,
  box = BOX,
  grab = false,
  boil = true,
  sil = false,
  className,
  label = "Brad, a cut-paper hare held together by brass split pins",
  api,
  onPulled,
  onPoke,
  enter = false,
}: Props) {
  const raw = useId();
  const uid = "b" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const engine = useRef<BradApi | null>(null);
  const g = GEO[view];
  const basePose = POSES[pose];
  const baseFace = FACES[face] as Face;
  const x0 = xf(basePose, g, zero(), baseFace);

  useImperativeHandle(api, () => ({
    play: (a, after) => engine.current?.play(a, after),
    face: (f, t) => engine.current?.face(f, t),
    idle: (p, f) => engine.current?.idle(p, f),
    pointAt: (sx, sy, t) => engine.current?.pointAt(sx, sy, t),
    lookAt: (sx, sy) => engine.current?.lookAt(sx, sy),
    sign: (t) => engine.current?.sign(t),
    assemble: () => engine.current?.assemble(),
    wind: (v) => engine.current?.wind(v),
    busy: () => engine.current?.busy() ?? false,
    anchor: () => engine.current?.anchor() ?? null,
  }));

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = <T extends SVGElement = SVGGElement>(s: string) => svg.querySelector<T>(`[data-p="${s}"]`);
    const keys = ["hips", "torso", "torso2", "head", "armL", "armLl", "armR", "armRl", "legL", "legLl", "legR", "legRl", "earL", "earLl", "earR", "earRl"] as const;
    const els = keys.map((k) => [k, q(k)] as const);
    const lids = Array.from(svg.querySelectorAll<SVGGElement>('[data-p="lid"]'));
    const brows = Array.from(svg.querySelectorAll<SVGRectElement>('[data-p="brow"]'));
    const pups = Array.from(svg.querySelectorAll<SVGCircleElement>('[data-p="pup"]'));
    const opens = Array.from(svg.querySelectorAll<SVGGElement>('[data-p="eyeopen"]'));
    const shuts = Array.from(svg.querySelectorAll<SVGPathElement>('[data-p="eyeshut"]'));
    const mouth = q<SVGPathElement>("mouth");
    const signG = q("sign");
    const signT = q<SVGTextElement>("signText");
    const bradEls = Array.from(svg.querySelectorAll<SVGGElement>("[data-b]"));

    let tick = 0;
    let idleName: PoseName = pose;
    let idleFace: FaceName = face;
    let cur: Pose = { ...POSES[pose] };
    let steps: Step[] = [];
    let si = 0;
    let st = 0;
    let from: Pose = cur;
    let after: (() => void) | undefined;
    const loopName: ActionName | undefined = loop;
    let faceName: FaceName = face;
    let faceUntil = 0;
    let shownShut = faceXf(baseFace, g).shut;
    let shownMouth = MOUTHS[baseFace.mouth];
    let blinkAt = 20 + Math.floor(Math.random() * 40);
    let lookT: Pair | null = null;
    let lookUntil = 0;
    let windV = 0;
    let signOn = false;
    const off = zero();
    const vel = zero();
    let asmT0 = -1;
    const popped = new Set<string>(PARTS);
    let drag: { part: Part; sx: number; sy: number; ox: number; oy: number; k: number } | null = null;
    const jit = { lean: 0, head: 0, aL: 0, aR: 0, lL: 0, lR: 0, x: 0, y: 0, a1: 0, eL: 0, eR: 0 };
    const r = rng(Math.floor(Math.random() * 1e9));

    function setFace(f: FaceName, ticks = 0) {
      faceName = f;
      faceUntil = ticks ? tick + ticks : 0;
    }
    const start = (s: Step[], done?: () => void) => {
      steps = s;
      si = 0;
      st = 0;
      from = { ...cur };
      after = done;
      if (s[0]?.f) setFace(s[0].f);
    };
    const play = (a: ActionName, done?: () => void) => start(ACTIONS[a] as Step[], done);

    const rect = () => svg.getBoundingClientRect();
    const toScreen = (hx: number, hy: number) => {
      const b = rect();
      const s = b.width / box[2];
      return { x: b.left + (cur.x + hx - box[0]) * s, y: b.top + (HIP_Y + cur.y + hy - box[1]) * s };
    };

    const ctl: BradApi = {
      play,
      face: (f, t) => setFace(f, t ?? 24),
      idle: (p, f) => {
        idleName = p;
        if (f) idleFace = f;
        if (!steps.length) start([{ p: POSES[p], f: f ?? idleFace, n: 4, h: 0 }]);
      },
      pointAt: (sx, sy, t = 26) => {
        const right = sx > toScreen(0, 0).x;
        const useR = view === "front" ? right : true;
        const s0 = useR ? g.sh[1] : g.sh[0];
        const s = toScreen(s0[0], s0[1]);
        const dx = sx - s.x;
        const dy = sy - s.y;
        const mirrored = useR && g.armFlip;
        const deg = (Math.atan2(mirrored ? dx : -dx, dy) * 180) / Math.PI;
        const arm: Partial<Pose> = useR ? { aR: [deg, 2] } : { aL: [deg, 2] };
        start([{ p: { ...arm, head: dy < 0 ? -6 : 4, eL: [-6, 0], eR: [-6, 0] }, f: "focused", n: 3, h: t }]);
        lookT = [dx > 0 ? 1 : -1, Math.max(-1, Math.min(1, dy / 260))];
        lookUntil = tick + t + 3;
      },
      lookAt: (sx, sy) => {
        const h = toScreen(g.neck[0], g.neck[1] - 20);
        const dx = sx - h.x;
        const dy = sy - h.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const k = Math.min(1, d / 220);
        lookT = [(dx / d) * k, (dy / d) * k];
        lookUntil = tick + 30;
      },
      sign: (text) => {
        signOn = !!text;
        if (signG) signG.style.display = text ? "" : "none";
        if (signT && text) {
          signT.textContent = "";
          const lines = text.split("\n");
          lines.forEach((line, i) => {
            const ts = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
            ts.setAttribute("x", "0");
            ts.setAttribute("dy", i ? "15" : lines.length > 1 ? "-5" : "2");
            ts.textContent = line;
            signT.appendChild(ts);
          });
        }
      },
      assemble: () => {
        if (reduce) return;
        asmT0 = tick;
        popped.clear();
        for (const a of ASSEMBLY) Object.assign(off[a.part], a.from);
      },
      wind: (v) => {
        if (reduce || drag) return;
        windV = Math.max(-1.6, Math.min(1.6, windV + v));
      },
      busy: () => steps.length > 0 || asmT0 >= 0 || !!drag,
      anchor: () => {
        const b = rect();
        const head = toScreen(g.neck[0], g.neck[1] - 40);
        return { x: head.x, y: head.y, scale: b.width / box[2] };
      },
    };
    engine.current = ctl;
    if (loopName) play(loopName);
    if (enter) ctl.assemble();

    const write = (p: Pose, f: Face) => {
      const t = xf(p, g, off, f);
      for (const [k, el] of els) el?.setAttribute("transform", t[k]);
      const fx = faceXf(f, g);
      lids.forEach((l, i) => l.setAttribute("transform", fx.lids[i] ?? ""));
      if (fx.shut !== shownShut) {
        opens.forEach((o) => (o.style.display = fx.shut ? "none" : ""));
        shuts.forEach((s) => {
          s.style.display = fx.shut ? "" : "none";
          if (fx.shut) s.setAttribute("d", fx.shut);
        });
        shownShut = fx.shut;
      }
      if (mouth && fx.mouth !== shownMouth) {
        mouth.setAttribute("d", fx.mouth);
        shownMouth = fx.mouth;
      }
      brows.forEach((b, i) => b.setAttribute("transform", fx.brows[i] ?? ""));
      pups.forEach((c) => {
        c.setAttribute("cx", String(fx.pup[0]));
        c.setAttribute("cy", String(fx.pup[1]));
        c.setAttribute("r", String(fx.pr));
      });
      if (signG && signOn) {
        // Forward kinematics to the right paw, so the stick stays in his grip.
        const rad = (d: number) => (d * Math.PI) / 180;
        const a0 = rad(p.aR[0]);
        const a1 = rad(p.aR[0] + p.aR[1]);
        const lx = -Math.sin(a0) * 20 - Math.sin(a1) * 18;
        const ly = Math.cos(a0) * 20 + Math.cos(a1) * 18;
        const tx = g.sh[1][0] + off.armR.x + (g.armFlip ? -lx : lx);
        const ty = g.sh[1][1] + off.armR.y + ly;
        const L = rad(p.lean);
        const hx = tx * Math.cos(L) - ty * Math.sin(L);
        const hy = tx * Math.sin(L) + ty * Math.cos(L);
        signG.setAttribute("transform", `translate(${n1(hx)} ${n1(hy)}) rotate(${n1(p.lean * 0.6 + jit.head * 2 - windV * 10)})`);
      }
    };

    const frame = () => {
      tick++;
      if (steps.length) {
        const s = steps[si];
        st++;
        const tgt = { ...from, ...s.p } as Pose;
        if (st <= s.n) cur = mix(from, tgt, ease(st / s.n));
        if (st >= s.n + (s.h ?? 0)) {
          si++;
          st = 0;
          from = { ...cur };
          if (si >= steps.length) {
            steps = [];
            const done = after;
            after = undefined;
            if (loopName) play(loopName);
            else start([{ p: POSES[idleName], f: idleFace, n: 3, h: 0 }]);
            done?.();
          } else if (steps[si].f) setFace(steps[si].f as FaceName);
        }
      }
      if (faceUntil && tick >= faceUntil) {
        faceUntil = 0;
        faceName = idleFace;
      }
      if (!steps.length && !faceUntil) faceName = idleFace;

      if (boil && !reduce && tick % 2 === 0) {
        const j = (m: number) => (r() - 0.5) * 2 * m;
        Object.assign(jit, { lean: j(0.6), head: j(1), aL: j(1.3), aR: j(1.3), lL: j(0.4), lR: j(0.4), x: j(0.3), y: j(0.25), a1: j(1.4), eL: j(2.4), eR: j(2.4) });
      }
      const p: Pose = {
        ...cur,
        x: cur.x + jit.x,
        y: cur.y + jit.y,
        lean: cur.lean + jit.lean,
        head: cur.head + jit.head,
        aL: [cur.aL[0] + jit.aL, cur.aL[1] + jit.a1],
        aR: [cur.aR[0] + jit.aR, cur.aR[1] - jit.a1],
        lL: [cur.lL[0] + jit.lL, cur.lL[1]],
        lR: [cur.lR[0] + jit.lR, cur.lR[1]],
        eL: [cur.eL[0] + jit.eL, cur.eL[1] + jit.eL * 1.5],
        eR: [cur.eR[0] + jit.eR, cur.eR[1] + jit.eR * 1.5],
      };
      // wind: lean away, ears and paws stream out, everything flutters
      if (Math.abs(windV) > 0.04) {
        const w = windV;
        const fl = () => (r() - 0.5) * 26 * Math.min(1, Math.abs(w));
        p.lean += w * 9;
        p.head += w * 10 + fl() * 0.3;
        p.aR = [p.aR[0] + Math.max(0, w) * 70 + fl(), p.aR[1] + w * 30 + fl()];
        p.aL = [p.aL[0] + Math.max(0, -w) * 70 + fl(), p.aL[1] - w * 30 + fl()];
        const earPush = (flipped: boolean) => (flipped ? -w : w) * 60;
        p.eL = [p.eL[0] + earPush(g.earFlip[0]) + fl(), p.eL[1] + earPush(g.earFlip[0]) * 0.8 + fl()];
        p.eR = [p.eR[0] + earPush(g.earFlip[1]) + fl(), p.eR[1] + earPush(g.earFlip[1]) * 0.8 + fl()];
        p.lR = [p.lR[0] + Math.max(0, w) * 10, p.lR[1]];
        p.lL = [p.lL[0] + Math.max(0, -w) * 10, p.lL[1]];
        windV *= 0.8;
      }
      if (asmT0 >= 0) {
        let all = true;
        for (const a of ASSEMBLY) {
          const k = Math.max(0, Math.min(1, (tick - asmT0 - a.s) / a.d));
          const e = k === 1 ? 1 : 1 - (1 - k) ** 3;
          off[a.part] = { x: a.from.x * (1 - e), y: a.from.y * (1 - e), r: a.from.r * (1 - e) };
          if (k === 1 && !popped.has(a.part)) {
            popped.add(a.part);
            bradEls.forEach((b) => b.dataset.b === a.part && b.setAttribute("transform", "scale(2)"));
          }
          if (k < 1) all = false;
        }
        if (all) asmT0 = -1;
      } else if (!drag) {
        for (const part of PARTS) {
          const o = off[part];
          const v = vel[part];
          if (Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.r) < 0.2 && Math.abs(v.x) + Math.abs(v.y) < 0.2) {
            o.x = o.y = o.r = 0;
            v.x = v.y = v.r = 0;
            continue;
          }
          for (const k of ["x", "y", "r"] as const) {
            v[k] = v[k] * 0.4 - o[k] * 0.52;
            o[k] += v[k];
          }
        }
      }
      // the speckle mask only covers his box: drop it while a piece is out of bounds
      const loose = asmT0 >= 0 || !!drag || PARTS.some((q) => off[q].x !== 0 || off[q].y !== 0);
      if (loose !== (svg.dataset.loose === "1")) {
        if (loose) svg.dataset.loose = "1";
        else delete svg.dataset.loose;
      }
      bradEls.forEach((b) => {
        const want = asmT0 >= 0 && !popped.has(b.dataset.b ?? "") ? "scale(0)" : "";
        const now = b.getAttribute("transform") ?? "";
        if (now === "scale(2)") b.setAttribute("transform", "scale(1.3)");
        else if (now !== want) b.setAttribute("transform", want);
      });

      let f: Face = { ...(FACES[faceName] as Face) };
      if (drag) f = { ...(FACES.surprised as Face) };
      else if (Math.abs(windV) > 0.35) f = { ...(FACES.annoyed as Face), lid: 0.64, eL: Z, eR: Z };
      if (lookT && tick < lookUntil && f.lid < 1) f.look = lookT;
      if (tick >= blinkAt) {
        if (f.lid < 0.9 && !reduce) {
          f.lid = 1;
          f.shut = "down";
        }
        if (tick >= blinkAt + 1) blinkAt = tick + 26 + Math.floor(r() * 50);
      }
      write(p, f);
      if (tick === 1) svg.style.visibility = "";
    };

    const id = window.setInterval(frame, reduce ? 250 : 1000 / 12);

    const down = (e: PointerEvent) => {
      const t = (e.target as Element).closest<SVGElement>("[data-grab]");
      if (!grab || !t) {
        onPoke?.();
        return;
      }
      const part = t.dataset.grab as Part;
      e.preventDefault();
      e.stopPropagation();
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        /* a pointer that is already gone can't be captured; the drag still works */
      }
      drag = { part, sx: e.clientX, sy: e.clientY, ox: off[part].x, oy: off[part].y, k: rect().width / box[2] };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const o = off[drag.part];
      o.x = drag.ox + (e.clientX - drag.sx) / drag.k;
      o.y = drag.oy + (e.clientY - drag.sy) / drag.k;
      o.r = Math.max(-50, Math.min(50, o.x * 0.35));
      vel[drag.part] = { x: 0, y: 0, r: 0 };
    };
    const up = () => {
      if (!drag) return;
      const moved = Math.hypot(off[drag.part].x, off[drag.part].y);
      const part = drag.part;
      drag = null;
      if (moved > 5) onPulled?.(part);
      else onPoke?.();
    };
    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    return () => {
      window.clearInterval(id);
      svg.removeEventListener("pointerdown", down);
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", up);
      svg.removeEventListener("pointercancel", up);
      engine.current = null;
    };
    // The rig is built once per mount; the props only seed it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const far = g.far;
  return (
    <svg
      ref={svgRef}
      viewBox={box.join(" ")}
      className={`zn-brad${sil ? " zn-sil" : ""}${grab ? " zn-grabby" : ""}${className ? " " + className : ""}`}
      role="img"
      aria-label={label}
      style={enter ? { visibility: "hidden" } : undefined}
    >
      <Defs uid={uid} />
      <ellipse cx="0" cy="1" rx="34" ry="3" className="zn-b-ground" />
      <g data-p="hips" transform={x0.hips}>
        {far ? (
          <g className="zn-b-far">
            <Leg side="L" g={g} uid={uid} xfm={x0} />
          </g>
        ) : null}
        <g data-p="torso" transform={x0.torso}>
          {far ? (
            <g className="zn-b-far">
              <Arm side="L" uid={uid} xfm={x0} />
            </g>
          ) : null}
          {g.tail ? <path d={TAIL} transform={`translate(${g.tail[0]} ${g.tail[1]})`} className="zn-b-news" /> : null}
          <path d={g.bodyCore} className="zn-b-fibre" />
          <g filter={`url(#${uid}-lift)`}>
            <path d={g.body} className="zn-b-blue" />
          </g>
          <path d={g.body} fill={`url(#${uid}-htb)`} mask={`url(#${uid}-mk)`} />
          <path d={g.belly} className="zn-b-news" />
          <circle cx={g.neck[0]} cy={g.neck[1]} r="1.6" className="zn-b-hole" />
          <circle cx={g.sh[1][0]} cy={g.sh[1][1]} r="1.6" className="zn-b-hole" />
          {far ? null : <circle cx={g.sh[0][0]} cy={g.sh[0][1]} r="1.6" className="zn-b-hole" />}
          <g data-p="head" data-grab="head" transform={x0.head}>
            {far ? (
              <g className="zn-b-far">
                <Ear side="L" xfm={x0} uid={uid} />
              </g>
            ) : (
              <Ear side="L" xfm={x0} uid={uid} />
            )}
            {far ? null : <Ear side="R" xfm={x0} uid={uid} />}
            <g filter={`url(#${uid}-lift)`}>
              <HeadArt g={g} face={baseFace} uid={uid} />
            </g>
            {far ? <Ear side="R" xfm={x0} uid={uid} /> : null}
          </g>
        </g>
        {far ? <Leg side="R" g={g} uid={uid} xfm={x0} /> : (
          <>
            <Leg side="L" g={g} uid={uid} xfm={x0} />
            <Leg side="R" g={g} uid={uid} xfm={x0} />
          </>
        )}
        <g transform={x0.torso} data-p="torso2">
          {far ? null : <Brass b="legL" x={g.hip[0][0]} y={g.hip[0][1]} s={0.9} />}
          <Brass b="legR" x={g.hip[1][0]} y={g.hip[1][1]} s={0.9} />
          {far ? null : <Arm side="L" uid={uid} xfm={x0} />}
          <Arm side="R" uid={uid} xfm={x0} />
        </g>
        <g data-p="sign" style={{ display: "none" }}>
          <rect x="-1.6" y="-40" width="3.4" height="44" className="zn-b-stick" />
          <path d={SIGN} className="zn-b-card" />
          <text data-p="signText" x="0" y="-60" textAnchor="middle" className="zn-b-signtext" />
        </g>
      </g>
    </svg>
  );
}

const SIGN = paperPath([[-44, -84], [44, -86], [42, -38], [-42, -36]], [true, false, false, false], 5, 2, 3.6);

/** Just the head (and ears), for avatars and the symbol. */
export function BradHead({ face = "deadpan", view = "front", className, label = "Brad" }: { face?: FaceName; view?: View; className?: string; label?: string }) {
  const raw = useId();
  const uid = "h" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const g = GEO[view];
  const f = FACES[face] as Face;
  const x0 = xf(REST, g, zero(), f);
  return (
    <svg viewBox="-34 -96 68 104" className={`zn-bhead${className ? " " + className : ""}`} role="img" aria-label={label}>
      <Defs uid={uid} />
      <Ear side="L" xfm={x0} uid={uid} />
      <Ear side="R" xfm={x0} uid={uid} />
      <g filter={`url(#${uid}-lift)`}>
        <HeadArt g={g} face={f} uid={uid} />
      </g>
    </svg>
  );
}
