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
const ball = (c: Pen, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};

export const DROP = "\ue000";
export const CAR = "\ue001";
export const WHEEL = "\ue002";
export const PLANE = "\ue003";

/** The car: half its wheelbase, how far its hubs are under its middle, and its wheels' radius. */
export const AXLE = { half: 0.42, down: 0.17, r: 0.19 };

export const SHAPES: Partial<Record<string, (c: Pen) => void>> = {
  [DROP]: (c) => ball(c, 0, 0, 0.13),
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
  [PLANE]: (c) => {
    c.beginPath();
    c.moveTo(0.64, 0.02);
    c.quadraticCurveTo(0.56, -0.06, 0.4, -0.065);
    c.lineTo(-0.36, -0.065);
    c.lineTo(-0.65, -0.04);
    c.quadraticCurveTo(-0.5, 0.05, -0.28, 0.07);
    c.lineTo(0.42, 0.07);
    c.quadraticCurveTo(0.58, 0.07, 0.64, 0.02);
    c.fill();
    fill(c, [-0.4, -0.05], [-0.57, -0.26], [-0.66, -0.26], [-0.6, -0.03]);
    fill(c, [-0.44, 0], [-0.6, 0.11], [-0.67, 0.11], [-0.58, 0]);
    fill(c, [0.17, 0.03], [-0.25, 0.36], [-0.34, 0.36], [-0.09, 0.03]);
    fill(c, [0.13, -0.05], [-0.06, -0.23], [-0.13, -0.23], [-0.04, -0.05]);
  },
};
