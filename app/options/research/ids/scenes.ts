// The moving picture in the corner of each paper's box: its own colours, its own interface, one thing it
// does. All drawn in a space of 360 by 250. The left and the bottom fade into the box, so what matters
// stays between x 130 and 350, above y 175.
import { bendAt } from "../art/wheel";

export const W = 360;
export const H = 250;
type Pen = CanvasRenderingContext2D;
type At = [x: number, y: number];
/** `on` goes to 1 while you point at the box, `x` is where (in the picture), `face` is its typeface. */
export type Now = { t: number; on: number; x: number; face: string };

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u));
const ball = (g: Pen, x: number, y: number, r: number, colour: string) => {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
const box = (g: Pen, x: number, y: number, w: number, h: number, r: number, colour: string) => {
  g.fillStyle = colour;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const line = (g: Pen, p: At[], width: number, colour: string, shut = false) => {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.lineJoin = g.lineCap = "round";
  g.beginPath();
  p.forEach(([x, y]) => g.lineTo(x, y));
  if (shut) g.closePath();
  g.stroke();
};
const say = (g: Pen, text: string, x: number, y: number, size: number, colour: string, n: Now, align: CanvasTextAlign = "left") => {
  g.font = `${size}px ${n.face}`;
  g.fillStyle = colour;
  g.textAlign = align;
  g.fillText(text, x, y);
};
const ground = (g: Pen, colour: string) => {
  g.fillStyle = colour;
  g.fillRect(0, 0, W, H);
};
/** Where you are after `u` of a bent line, and which way it goes there. */
const along = (p: At[], u: number): [x: number, y: number, a: number] => {
  const long = p.slice(1).map(([x, y], i) => Math.hypot(x - p[i][0], y - p[i][1]));
  let left = clamp(u) * long.reduce((a, b) => a + b, 0);
  const i = long.findIndex((l, k) => k === long.length - 1 || (left -= l) < 0);
  const [[x0, y0], [x1, y1]] = [p[i], p[i + 1]];
  const k = left < 0 ? 1 + left / long[i] : left / long[i];
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0)];
};

// two lines of a subway: the express has no stops
const EXPRESS: At[] = [[-30, 92], [112, 92], [148, 56], [400, 56]];
const LOCAL: At[] = [[-30, 106], [112, 106], [150, 144], [400, 144]];
const train = (g: Pen, way: At[], u: number) => {
  const [x, y, a] = along(way, u);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  box(g, -24, -11, 48, 22, 11, "#111");
  box(g, -20, -7, 40, 14, 7, "#fff");
  g.restore();
};
function haee(g: Pen, n: Now) {
  ground(g, "#f4eee0");
  line(g, LOCAL, 13, "#1454e0");
  line(g, EXPRESS, 13, "#f0381e");
  for (const x of [196, 254, 312]) ball(g, x, 144, 4.5, "#111");
  box(g, 99, 79, 18, 40, 9, "#111");
  box(g, 103, 83, 10, 32, 5, "#fff");
  say(g, "Express", 176, 38, 21, "#111", n);
  say(g, "Local", 176, 126, 21, "#111", n);
  for (const k of [0, 0.5]) train(g, EXPRESS, (n.t / 3.2 + k) % 1);
  // the local waits at each of its stops
  const at = (n.t / 9) % 1;
  const stops = [0, 0.52, 0.658, 0.793, 1];
  const leg = Math.min(3, Math.floor(at * 4));
  train(g, LOCAL, stops[leg] + (stops[leg + 1] - stops[leg]) * ease((at * 4 - leg) * 1.5));
}

// where the next ball will go, and then where it goes
const SHOTS = [
  { a: -0.5, far: 1, runs: "4" },
  { a: -2.1, far: 0.55, runs: "1" },
  { a: 0.22, far: 1.25, runs: "6" },
  { a: -1.25, far: 0.72, runs: "2" },
  { a: 2.7, far: 1, runs: "4" },
];
function cricket(g: Pen, n: Now) {
  ground(g, "#1d8a46");
  const [x, y] = [214, 92];
  for (let i = 0; i < 8; i += 2) box(g, i * 48 - 10, 0, 48, H, 0, "#24974f");
  g.strokeStyle = "#fff";
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(x, y, 138, 104, 0, 0, TAU);
  g.stroke();
  box(g, x - 9, y - 30, 18, 60, 3, "#e9cf9a");
  const k = Math.floor(n.t / 2.6);
  const u = (n.t / 2.6) % 1;
  const end = (s: (typeof SHOTS)[0], r = s.far): At => [x + Math.cos(s.a) * 138 * r, y + 18 + Math.sin(s.a) * 104 * r];
  for (let i = 1; i < 5; i++) line(g, [[x, y + 18], end(SHOTS[(((k - i) % 5) + 5) % 5])], 2, `rgb(255 255 255 / ${0.5 - i * 0.1})`);
  const s = SHOTS[k % 5];
  const fan = ease(u * 4) * (1 - ease((u - 0.8) * 5));
  g.fillStyle = `rgb(255 255 255 / ${0.3 * fan})`;
  g.beginPath();
  g.moveTo(x, y + 18);
  for (let i = -6; i <= 6; i++) g.lineTo(...end({ ...s, a: s.a + i * 0.045 * fan }, s.far * 1.04));
  g.fill();
  const go = 1 - (1 - clamp((u - 0.3) / 0.3)) ** 2;
  const [bx, by] = end({ ...s, a: s.a + 0.07 }, s.far * go);
  if (u > 0.3) line(g, [[x, y + 18], [bx, by]], 2.5, "#fff");
  const up = Math.sin(Math.PI * go) * (s.runs === "6" ? 34 : 6);
  ball(g, bx + 2, by + 4, 6, "rgb(0 0 0 / .25)");
  ball(g, bx, by - up, 7, "#d4202a");
  const pop = clamp((u - 0.58) * 9);
  if (pop) say(g, s.runs, 330, 62, 64 * (0.7 + 0.3 * pop), "#fff", n, "right");
}

/** The same number for the same `i`, between -1 and 1. */
const rough = (i: number) => (Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1) * 2 - 1;
function noise(g: Pen, n: Now) {
  ground(g, "#c8b5ff");
  const cut = 205 + Math.sin(n.t * 0.8) * 62 * (1 - n.on) + (clamp(n.x, 120, 330) - 205) * n.on;
  const wave = (x: number) => 92 + Math.sin(x * 0.045 - n.t * 2.4) * 34 * Math.sin(x * 0.011 + 0.4);
  const clean: At[] = [];
  for (let x = cut; x < W + 10; x += 4) clean.push([x, wave(x)]);
  const noisy: At[] = [];
  const shake = Math.floor(n.t * 14);
  for (let x = -5, i = 0; x < cut; x += 5, i++) noisy.push([x, wave(x) + rough(i + shake * 31) * 44]);
  line(g, noisy, 4, "#8a6fe0");
  box(g, cut, 0, W, H, 0, "#efe8ff");
  line(g, clean, 9, "#2c1469");
  box(g, cut - 3, 0, 6, H, 0, "#2c1469");
  ball(g, cut, 92, 20, "#2c1469");
  for (const d of [-1, 1]) line(g, [[cut + d * 5, 86], [cut + d * 10, 92], [cut + d * 5, 98]], 3, "#fff");
}

function lane(g: Pen, n: Now) {
  const top = 34;
  ground(g, "#4a4f58");
  box(g, 0, 0, W, top, 0, "#a9b0bb");
  const bend = bendAt(n.t * 0.9);
  const on = (near: number, across: number): At => [212 + bend * (1 - near) ** 2 * 120 + across * (190 * near + 2), top + near * (H - top)];
  const side = (across: number, from = 0, to = 1): At[] => Array.from({ length: 24 }, (_, i) => on(from + ((to - from) * i) / 23, across));
  const fill = (a: number, b: number, colour: string, from = 0, to = 1) => {
    g.fillStyle = colour;
    g.beginPath();
    [...side(a, from, to), ...side(b, from, to).reverse()].forEach((p) => g.lineTo(...p));
    g.fill();
  };
  fill(-1.7, 1.7, "#2b2e34");
  fill(-0.55, 0.55, "rgb(61 255 138 / .34)");
  const gone = (n.t * 3.2) % 1;
  for (const s of [-1, 1]) {
    fill(s * 1.58, s * 1.66, "#fff");
    for (let z = 1 - gone; z < 9; z++) fill(s * 0.52, s * 0.58, "#fff", 1 / (z + 1.5), Math.min(1, 1 / (z + 0.95)));
    // what it has found: points that settle on the line
    for (let i = 0; i < 7; i++) {
      const near = 0.06 + ((i + gone * 0.5) / 7) ** 1.7 * 0.7;
      const [x, y] = on(near, s * 0.55);
      const r = 2 + near * 7;
      box(g, x - r, y - r, r * 2, r * 2, 1, "#3dff8a");
    }
  }
  // the frame it looks through
  const [x0, y0, x1, y1] = [128, 16, 342, 166];
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) line(g, [[x, y + dy * 20], [x, y], [x + dx * 20, y]], 4, "#fff");
}

// one car for each of the two networks, and how often each was right
const track = (a: number, out = 0): At => {
  const r = 1 + 0.16 * Math.cos(2 * a + 0.6) + 0.07 * Math.sin(3 * a);
  return [228 + Math.cos(a) * (112 * r + out), 90 + Math.sin(a) * (70 * r + out)];
};
const LOOP = Array.from({ length: 90 }, (_, i) => track((i / 90) * TAU));
function sim(g: Pen, n: Now) {
  ground(g, "#12b5a6");
  line(g, LOOP, 46, "#fff", true);
  g.setLineDash([11, 22]);
  g.lineCap = "butt";
  g.strokeStyle = "#f0322b";
  g.stroke();
  g.setLineDash([]);
  line(g, LOOP, 37, "#24313a", true);
  g.setLineDash([7, 13]);
  line(g, LOOP, 1.5, "#8fa3ad", true);
  g.setLineDash([]);
  const car = (a: number, out: number, colour: string) => {
    const [x, y] = track(a, out);
    const [x1, y1] = track(a + 0.05, out);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(y1 - y, x1 - x));
    for (const [wx, wy] of [[-8, -9], [-8, 9], [8, -9], [8, 9]]) box(g, wx - 4, wy - 2.5, 8, 5, 1.5, "#0b1115");
    box(g, -15, -8, 30, 16, 6, colour);
    box(g, -3, -6, 9, 12, 3, "#0b1115");
    g.restore();
  };
  car(n.t * 0.82, 0, "#ffe03a");
  car(n.t * 0.74 + 2.2, Math.sin(n.t * 3.1) * 11, "#ff8fc7");
  say(g, "97%", 228, 90, 40, "#ffe03a", n, "center");
  say(g, "88%", 228, 116, 24, "#ff8fc7", n, "center");
}

const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(" ")})`;
function home(g: Pen, n: Now) {
  const EVERY = 1.9;
  const k = Math.floor(n.t / EVERY);
  const u = (n.t / EVERY) % 1;
  const who = k % 3;
  // each tap changes the light
  const lit = k % 2 ? 1 - ease((u - 0.22) * 7) : ease((u - 0.22) * 7);
  ground(g, mix([34, 43, 82], [255, 196, 84], lit));
  g.fillStyle = `rgb(255 243 205 / ${0.75 * lit})`;
  g.beginPath();
  for (const p of [[196, 74], [284, 74], [352, 190], [128, 190]] as At[]) g.lineTo(...p);
  g.fill();
  line(g, [[240, -5], [240, 34]], 4, mix([110, 124, 176], [90, 44, 16], lit));
  g.fillStyle = mix([226, 92, 60], [214, 68, 34], lit);
  g.beginPath();
  for (const p of [[220, 32], [260, 32], [290, 76], [190, 76]] as At[]) g.lineTo(...p);
  g.fill();
  ball(g, 240, 78, 12, mix([70, 82, 130], [255, 255, 240], lit));
  const dark = mix([150, 163, 212], [92, 46, 18], lit);
  const inner = mix([34, 43, 82], [255, 226, 150], lit);
  [172, 240, 308].forEach((x, i) => {
    const y = 142;
    if (i === who && u < 0.75) {
      g.strokeStyle = dark;
      g.globalAlpha = 1 - u / 0.75;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 20 + u * 26, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
    const press = i === who ? 1 - 0.14 * Math.sin(Math.PI * clamp(u * 3)) : 1;
    g.save();
    g.translate(x, y);
    g.scale(press, press);
    ball(g, 0, 0, 21, dark);
    if (i === 0) {
      // the switch in the app
      box(g, -13, -7, 26, 14, 7, inner);
      ball(g, -6 + 12 * lit, 0, 5, dark);
    } else if (i === 1) for (const [dx, h] of [[-9, 5], [-3, 11], [3, 8], [9, 4]]) line(g, [[dx, -h], [dx, h]], 3.4, inner);
    else
      for (const r of [5, 10, 15]) {
        g.strokeStyle = inner;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(-7, 0, r, -0.8, 0.8);
        g.stroke();
      }
    g.restore();
  });
}

const PARTS: At[] = [[236, 22], [298, 22], [236, 98], [298, 98]];
function atv(g: Pen, n: Now) {
  const ink = "#1a1210";
  ground(g, "#ff7a1a");
  const k = Math.floor(n.t / 0.95);
  const u = (n.t / 0.95) % 1;
  const ORDER = [0, 3, 1, 2];
  const ways: At[][] = [
    [[166, 78], [200, 78], [222, 49], [240, 49]],
    [[166, 86], [286, 86], [291, 74], [324, 74], [324, 60]],
    [[166, 102], [204, 102], [222, 124], [240, 124]],
    [[166, 94], [286, 94], [291, 88], [324, 88], [324, 110]],
  ];
  ways.forEach((w) => line(g, w, 4, ink));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) line(g, [[140 + i * 13, 89 + s * 30], [140 + i * 13, 89 + s * 42]], 5, ink);
  box(g, 126, 56, 66, 66, 9, ink);
  ball(g, 139, 69, 4, "#ff7a1a");
  const now = ORDER[k % 4];
  PARTS.forEach(([x, y], i) => {
    const since = (((k - ORDER.indexOf(i)) % 4) + 4) % 4;
    const lit = since === 0 ? ease((u - 0.45) * 8) : since === 1 ? 1 - ease((u - 0.45) * 4) : 0;
    const on = ["#fff6c9", "#ffe03a", "#ff4b3a", "#7dffb0"][i];
    box(g, x, y, 52, 52, 12, ink);
    g.globalAlpha = lit;
    box(g, x, y, 52, 52, 12, on);
    g.globalAlpha = 1;
    const c = lit > 0.5 ? ink : "#ff7a1a";
    const [mx, my] = [x + 26, y + 26];
    if (i === 0) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(mx + 1, my, 11, -Math.PI / 2, Math.PI / 2);
      g.fill();
      for (const d of [-8, 0, 8]) line(g, [[mx - 5, my + d], [mx - 14, my + d * 1.2]], 3.5, c);
    } else if (i === 1) line(g, [[mx + 3, my - 14], [mx - 7, my + 2], [mx + 6, my - 1], [mx - 3, my + 14]], 5, c);
    else if (i === 2) {
      line(g, [[mx, my - 13], [mx + 14, my + 11], [mx - 14, my + 11]], 4, c, true);
      line(g, [[mx, my - 3], [mx, my + 3]], 4, c);
    } else {
      ball(g, mx - 7, my, 7, c);
      line(g, [[mx - 7, my], [mx + 12, my], [mx + 12, my + 7]], 4, c);
    }
  });
  const [x, y] = along(ways[now], ease(u * 2.1));
  if (u < 0.5) {
    ball(g, x, y, 7, ink);
    ball(g, x, y, 4.5, "#fff");
  }
}

export const SCENES: Record<string, (g: Pen, n: Now) => void> = { haee, cricket, noise, lane, "cnn-sim": sim, m5: home, atv };
