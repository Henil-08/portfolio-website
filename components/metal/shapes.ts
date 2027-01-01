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
export const BOLT = "\ue010";
export const WAVE = "\ue011";
export const SEDAN = "\ue012";
export const HOUSE = "\ue013";
export const BATTERY = "\ue014";
export const PAD = "\ue015";
export const STEER = "\ue016";
export const QUOTE = "\ue017";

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
  // a charter plane from above, short and chubby: a round nose and swept wings
  [PLANE]: (c) => {
    c.beginPath();
    c.moveTo(0.47, 0);
    c.bezierCurveTo(0.47, -0.08, 0.38, -0.115, 0.26, -0.115);
    c.lineTo(-0.1, -0.11);
    c.bezierCurveTo(-0.26, -0.1, -0.38, -0.06, -0.48, -0.03);
    c.lineTo(-0.48, 0.03);
    c.bezierCurveTo(-0.38, 0.06, -0.26, 0.1, -0.1, 0.11);
    c.lineTo(0.26, 0.115);
    c.bezierCurveTo(0.38, 0.115, 0.47, 0.08, 0.47, 0);
    c.fill();
    for (const d of [-1, 1]) {
      const wing: At[] = [[0.17, d * 0.07], [-0.12, d * 0.46], [-0.19, d * 0.46], [-0.1, d * 0.07]];
      fill(c, ...wing);
      bar(c, 0.06, ...wing, wing[0]);
      const tail: At[] = [[-0.33, d * 0.03], [-0.46, d * 0.19], [-0.5, d * 0.19], [-0.46, d * 0.03]];
      fill(c, ...tail);
      bar(c, 0.045, ...tail, tail[0]);
    }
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
  // what the papers are about. They stand on the ground, 0.36 under their middle
  [BOLT]: (c) => {
    const p: At[] = [[0.1, -0.5], [-0.24, 0], [-0.03, 0], [-0.12, 0.34], [0.25, -0.12], [0.03, -0.12]];
    fill(c, ...p);
    bar(c, 0.05, ...p, p[0]);
  },
  [WAVE]: (c) => [0.2, 0.5, 0.76, 0.42, 0.24].forEach((h, i) => bar(c, 0.12, [-0.38 + i * 0.19, -0.03 - h / 2], [-0.38 + i * 0.19, -0.03 + h / 2])),
  [SEDAN]: (c) => {
    c.beginPath();
    c.roundRect(-0.52, -0.06, 1.04, 0.27, [0.1, 0.14, 0.07, 0.07]);
    c.fill();
    const top: At[] = [[-0.32, -0.04], [-0.2, -0.27], [0.11, -0.27], [0.27, -0.04]];
    fill(c, ...top);
    bar(c, 0.07, ...top, top[0]);
    ball(c, -0.29, 0.2, 0.155);
    ball(c, 0.29, 0.2, 0.155);
    cut(c, () => {
      const glass: At[] = [[-0.2, -0.07], [-0.13, -0.19], [-0.07, -0.19], [-0.07, -0.07]];
      const front: At[] = [[0.03, -0.07], [0.03, -0.19], [0.07, -0.19], [0.15, -0.07]];
      for (const g of [glass, front]) {
        fill(c, ...g);
        bar(c, 0.03, ...g, g[0]);
      }
      ball(c, -0.29, 0.2, 0.045);
      ball(c, 0.29, 0.2, 0.045);
    });
  },
  [HOUSE]: (c) => {
    const roof: At[] = [[-0.4, -0.06], [0, -0.42], [0.4, -0.06]];
    fill(c, ...roof);
    bar(c, 0.08, ...roof, roof[0]);
    box(c, -0.31, -0.1, 0.62, 0.46, 0.04);
    cut(c, () => c.fillRect(-0.085, 0.09, 0.17, 0.3));
  },
  [BATTERY]: (c) => {
    box(c, -0.42, -0.2, 0.84, 0.56, 0.07);
    box(c, -0.3, -0.32, 0.16, 0.16, 0.03);
    box(c, 0.14, -0.32, 0.16, 0.16, 0.03);
    cut(c, () => {
      bar(c, 0.07, [-0.1, 0.08], [0.1, 0.08]);
      bar(c, 0.07, [0, -0.02], [0, 0.18]);
    });
  },
  [PAD]: (c) => {
    box(c, -0.4, -0.18, 0.8, 0.32, 0.15);
    bar(c, 0.2, [-0.3, 0], [-0.38, 0.24]);
    bar(c, 0.2, [0.3, 0], [0.38, 0.24]);
    cut(c, () => {
      bar(c, 0.045, [-0.29, -0.03], [-0.15, -0.03]);
      bar(c, 0.045, [-0.22, -0.1], [-0.22, 0.04]);
      ball(c, 0.16, 0.0, 0.036);
      ball(c, 0.27, -0.07, 0.036);
    });
  },
  [STEER]: (c) => {
    c.lineWidth = 0.1;
    c.beginPath();
    c.arc(0, -0.04, 0.35, 0, 7);
    c.stroke();
    ball(c, 0, -0.02, 0.11);
    bar(c, 0.085, [-0.32, -0.06], [0.32, -0.06]);
    bar(c, 0.085, [0, 0], [0, 0.3]);
  },
  // half of an opening quotation mark: a drop with its tail up
  [QUOTE]: (c) => {
    ball(c, 0, 0.12, 0.21);
    c.beginPath();
    c.moveTo(-0.21, 0.12);
    c.bezierCurveTo(-0.22, -0.14, -0.08, -0.32, 0.14, -0.38);
    c.quadraticCurveTo(0.2, -0.36, 0.17, -0.31);
    c.bezierCurveTo(0.03, -0.22, -0.01, -0.12, 0.02, -0.04);
    c.lineTo(0.05, 0.12);
    c.fill();
  },
};
