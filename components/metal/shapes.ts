// Pictures the metal can melt into, drawn in ems around their middle (y goes down). Each has a
// character of its own, so it lives in the atlas beside the letters. They all face right.
type Pen = CanvasRenderingContext2D;
type At = readonly [x: number, y: number];

const fill = (c: Pen, ...p: At[]) => {
  c.beginPath();
  p.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
};
const bar = (c: Pen, w: number, ...p: At[]) => {
  c.beginPath();
  p.forEach(([x, y]) => c.lineTo(x, y));
  c.lineWidth = w;
  c.lineCap = c.lineJoin = "round";
  c.stroke();
};
const box = (c: Pen, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
/** Takes out what `draw` draws. */
const cut = (c: Pen, draw: () => void) => {
  c.globalCompositeOperation = "destination-out";
  draw();
  c.globalCompositeOperation = "source-over";
};
const ball = (c: Pen, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};

export const DROP = "\ue000";
export const CAR = "\ue001";
export const WHEEL = "\ue002";
export const PLANE = "\ue003";
export const CHIP = "\ue004";
export const HELIOS = "\ue005";
export const HUSKY = "\ue006";
export const THIGH = "\ue007";
export const SHIN = "\ue008";
export const BUBBLE = "\ue009";
export const CASE = "\ue00a";

/** The drop's radius. */
export const BALL = 0.15;
/** The car: half its wheelbase, how far its hubs are under its middle, and its wheels' radius. */
export const AXLE = { half: 0.42, down: 0.17, r: 0.19 };
/** The husky: where its front and back legs start, and how long each half of a leg is. */
export const LEG = { front: 0.2, back: -0.25, down: 0.075, bone: 0.175 };

export const SHAPES: Partial<Record<string, (c: Pen) => void>> = {
  [DROP]: (c) => ball(c, 0, 0, BALL),
  // his student team's off-road car: a tall roll cage, a driver in it, a low nose. The wheels are apart.
  [CAR]: (c) => {
    fill(c, [-0.26, 0.19], [-0.29, -0.05], [0.1, -0.08], [0.35, -0.01], [0.4, 0.09], [0.31, 0.21]);
    fill(c, [-0.28, 0], [-0.21, -0.43], [-0.15, -0.43], [-0.17, 0]);
    bar(c, 0.05, [-0.19, -0.42], [0.07, -0.42], [0.25, 0]);
    bar(c, 0.05, [-0.2, -0.36], [-0.38, 0], [-0.24, 0.08]);
    ball(c, -0.045, -0.225, 0.088);
    fill(c, [-0.14, -0.14], [0.0, -0.15], [0.06, -0.02], [-0.16, -0.02]);
    bar(c, 0.045, [0, -0.09], [0.13, -0.1]);
    bar(c, 0.055, [-0.2, 0.13], [-AXLE.half, AXLE.down]);
    bar(c, 0.055, [0.26, 0.13], [AXLE.half, AXLE.down]);
    bar(c, 0.05, [0.19, -0.1], [0.38, 0.13]);
  },
  // bigger than the others: it's drawn at a smaller size
  [WHEEL]: (c) => {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      bar(c, 0.1, [Math.cos(a) * 0.4, Math.sin(a) * 0.4], [Math.cos(a) * 0.452, Math.sin(a) * 0.452]);
    }
    c.lineWidth = 0.28;
    c.beginPath();
    c.arc(0, 0, 0.335, 0, 7);
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      bar(c, 0.075, [0, 0], [Math.cos(a) * 0.26, Math.sin(a) * 0.26]);
    }
  },
  // an airliner from above, banking a little towards you
  [PLANE]: (c) => {
    c.beginPath();
    c.moveTo(0.65, 0);
    c.bezierCurveTo(0.63, -0.045, 0.54, -0.066, 0.44, -0.066);
    c.lineTo(-0.3, -0.06);
    c.quadraticCurveTo(-0.52, -0.05, -0.66, -0.012);
    c.lineTo(-0.66, 0.012);
    c.quadraticCurveTo(-0.52, 0.05, -0.3, 0.06);
    c.lineTo(0.44, 0.066);
    c.bezierCurveTo(0.54, 0.066, 0.63, 0.045, 0.65, 0);
    c.fill();
    fill(c, [0.2, 0.03], [0.1, 0.09], [-0.24, 0.57], [-0.32, 0.57], [-0.12, 0.09], [-0.15, 0.03]);
    fill(c, [0.2, -0.03], [0.11, -0.09], [-0.15, -0.47], [-0.22, -0.47], [-0.1, -0.09], [-0.13, -0.03]);
    fill(c, [-0.42, 0.02], [-0.6, 0.21], [-0.67, 0.21], [-0.58, 0.02]);
    fill(c, [-0.42, -0.02], [-0.57, -0.18], [-0.64, -0.18], [-0.58, -0.02]);
    bar(c, 0.07, [0.1, 0.235], [0.0, 0.235]);
    bar(c, 0.065, [0.1, -0.2], [0.01, -0.2]);
  },
  [CHIP]: (c) => {
    box(c, -0.205, -0.205, 0.41, 0.41, 0.05);
    for (const k of [-0.125, 0, 0.125]) {
      bar(c, 0.055, [k, -0.245], [k, 0.245]);
      bar(c, 0.055, [-0.245, k], [0.245, k]);
    }
    cut(c, () => ball(c, -0.11, -0.11, 0.034));
  },
  // Hyperlab's laser trainer: a column, a tower at its back, and a head on it that looks forward
  [HELIOS]: (c) => {
    box(c, -0.21, -0.14, 0.42, 0.49, 0.07);
    c.beginPath();
    c.roundRect(-0.21, -0.54, 0.22, 0.6, [0.09, 0.07, 0, 0]);
    c.fill();
    c.beginPath();
    c.roundRect(0.035, -0.45, 0.2, 0.25, [0.03, 0.09, 0.05, 0.05]);
    c.fill();
    bar(c, 0.09, [-0.02, -0.31], [0.08, -0.31]);
    box(c, -0.28, 0.29, 0.56, 0.07, 0.035);
  },
  // Northeastern's husky, without its legs: those run (THIGH and SHIN)
  [HUSKY]: (c) => {
    c.beginPath();
    c.moveTo(-0.37, -0.04);
    c.bezierCurveTo(-0.36, -0.19, -0.16, -0.18, 0.02, -0.18);
    c.bezierCurveTo(0.1, -0.19, 0.13, -0.28, 0.2, -0.36);
    c.bezierCurveTo(0.27, -0.42, 0.38, -0.42, 0.43, -0.34);
    c.bezierCurveTo(0.45, -0.31, 0.48, -0.3, 0.53, -0.29);
    c.bezierCurveTo(0.58, -0.27, 0.57, -0.2, 0.51, -0.19);
    c.bezierCurveTo(0.45, -0.18, 0.42, -0.17, 0.38, -0.12);
    c.bezierCurveTo(0.37, 0.02, 0.32, 0.13, 0.17, 0.14);
    c.bezierCurveTo(0.02, 0.15, -0.08, 0.09, -0.17, 0.1);
    c.bezierCurveTo(-0.32, 0.13, -0.38, 0.08, -0.37, -0.04);
    c.fill();
    fill(c, [0.19, -0.33], [0.215, -0.52], [0.31, -0.38]);
    fill(c, [0.3, -0.37], [0.355, -0.51], [0.41, -0.34]);
    // a thick tail, curled over its back
    c.beginPath();
    c.moveTo(-0.32, -0.06);
    c.bezierCurveTo(-0.5, -0.14, -0.5, -0.38, -0.34, -0.385);
    c.bezierCurveTo(-0.25, -0.385, -0.2, -0.33, -0.19, -0.27);
    c.lineWidth = 0.135;
    c.lineCap = "round";
    c.stroke();
  },
  [THIGH]: (c) => fill(c, [-0.08, -0.1], [0.08, -0.1], [0.042, 0.1], [-0.042, 0.1]),
  [SHIN]: (c) => {
    bar(c, 0.072, [0, -LEG.bone / 2], [0, LEG.bone / 2 - 0.01]);
    bar(c, 0.072, [0, LEG.bone / 2 - 0.01], [0.035, LEG.bone / 2 - 0.005]);
  },
  [BUBBLE]: (c) => {
    box(c, -0.36, -0.28, 0.72, 0.46, 0.15);
    fill(c, [-0.24, 0.1], [-0.22, 0.34], [0.02, 0.14]);
    cut(c, () => [-0.17, 0, 0.17].forEach((x) => ball(c, x, -0.05, 0.05)));
  },
  [CASE]: (c) => {
    box(c, -0.36, -0.14, 0.72, 0.5, 0.07);
    c.lineWidth = 0.06;
    c.beginPath();
    c.roundRect(-0.14, -0.27, 0.28, 0.2, 0.06);
    c.stroke();
    cut(c, () => {
      bar(c, 0.026, [-0.4, 0.08], [-0.07, 0.08]);
      bar(c, 0.026, [0.07, 0.08], [0.4, 0.08]);
    });
  },
};
