// Little programs for the puppet canvases: each one is a pose, an action or a UI state.
import { drawJar, drawProp, FX, Octo, PAL, type Mood, type PropKind } from "./mox";

export type Scene = {
  w: number;
  h: number;
  t: number;
  dt: number;
  fx: FX;
  ctx: CanvasRenderingContext2D;
  px: number;
  py: number;
  pin: boolean;
  bx: number; // home position
  by: number;
  mood: Mood;
};

export type Script = {
  setup?: (o: Octo, sc: Scene) => void;
  frame?: (o: Octo, sc: Scene) => void;
  under?: (o: Octo, sc: Scene) => void;
  over?: (o: Octo, sc: Scene) => void;
};

export const drawHolds = (o: Octo, ctx: CanvasRenderingContext2D, size: number) => {
  for (const a of o.arms) {
    if (!a.hold) continue;
    const [x, y] = o.tip(a.k);
    drawProp(ctx, a.hold, x, y - size * 0.2, size, a.holdRot, o.t);
  }
};

const lookAt = (o: Octo, sc: Scene, x: number, y: number) => {
  const dx = x - o.x;
  const dy = y - o.y;
  const d = Math.hypot(dx, dy) || 1;
  o.lookTX = (dx / d) * Math.min(1, d / (o.s * 2));
  o.lookTY = (dy / d) * Math.min(1, d / (o.s * 2));
};

const follow = (o: Octo, sc: Scene) => {
  if (sc.pin) lookAt(o, sc, sc.px, sc.py);
  else {
    o.lookTX = Math.sin(sc.t * 0.4) * 0.6;
    o.lookTY = Math.sin(sc.t * 0.27) * 0.3;
  }
};

const bob = (o: Octo, sc: Scene, amp = 0.06) => {
  o.x = sc.bx + Math.sin(sc.t * 0.7) * o.s * amp;
  o.y = sc.by + Math.sin(sc.t * 1.1) * o.s * amp;
};

const reach = (o: Octo, k: number, x: number, y: number, grab = 0, stiff = 0.2) => {
  const a = o.arms[k];
  a.mode = "reach";
  a.tx = x;
  a.ty = y;
  a.grab += (grab - a.grab) * 0.1;
  a.stiff = stiff;
};

export const SCRIPTS: Record<string, Script> = {
  sheet: {
    // model sheet: the same height lines run through every view
    frame(o, sc) {
      o.x = sc.bx;
      o.y = sc.by;
      o.lookTX = 0;
      o.lookTY = 0;
    },
    under(o, sc) {
      const c = sc.ctx;
      c.save();
      c.strokeStyle = "rgba(59,35,24,0.3)";
      c.setLineDash([4, 5]);
      c.lineWidth = 1;
      for (const ly of [-1.66, -0.16, 0.48]) {
        const y = Math.round(sc.by + ly * o.s) + 0.5;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(sc.w, y);
        c.stroke();
      }
      c.restore();
    },
  },
  still: {
    frame(o, sc) {
      bob(o, sc, 0.03);
      follow(o, sc);
    },
  },
  look: {
    frame(o, sc) {
      bob(o, sc);
      follow(o, sc);
    },
  },
  wave: {
    setup(o) {
      o.arms[1].mode = "wave";
    },
    frame(o, sc) {
      bob(o, sc);
      follow(o, sc);
      o.tilt = Math.sin(sc.t * 2) * 0.05;
    },
  },
  think: {
    frame(o, sc) {
      bob(o, sc, 0.02);
      o.lookTX = 0.7;
      o.lookTY = -0.6;
      reach(o, 2, o.x + o.s * 0.3, o.y + o.s * 0.42, 1, 0.12);
      o.arms[1].mode = "curl";
      o.tilt = 0.08;
    },
  },
  examine: {
    setup(o) {
      o.arms[2].hold = "pearl";
    },
    frame(o, sc) {
      bob(o, sc, 0.02);
      const [ex, ey] = o.toWorld(0.62, -0.05);
      reach(o, 2, ex + o.s * 0.25, ey + o.s * 0.05, 0, 0.14);
      o.lookTX = 0.9;
      o.lookTY = 0.15;
      o.yaw = 0.25;
    },
    over(o, sc) {
      drawHolds(o, sc.ctx, o.s * 0.85);
    },
  },
  examineJar: {
    setup(o) {
      o.arms[2].hold = "jar";
    },
    frame(o, sc) {
      bob(o, sc, 0.02);
      const [ex, ey] = o.toWorld(0.62, -0.05);
      reach(o, 2, ex + o.s * 0.55, ey + o.s * 0.35, 0, 0.14);
      o.lookTX = 0.9;
      o.lookTY = 0.15;
      o.yaw = 0.25;
    },
    over(o, sc) {
      drawHolds(o, sc.ctx, o.s * 0.9);
    },
  },
  juggle: {
    frame(o, sc) {
      bob(o, sc, 0.02);
      const L = o.toWorld(-1.25, 0.9);
      const R = o.toWorld(1.25, 0.9);
      reach(o, 5, L[0], L[1], 0.2, 0.25);
      reach(o, 2, R[0], R[1], 0.2, 0.25);
      o.lookTX = Math.sin(sc.t * 3.4) * 0.9;
      o.lookTY = -0.4;
    },
    over(o, sc) {
      const kinds: PropKind[] = ["pebble", "pebble2", "pebble3"];
      const [lx, ly] = o.tip(5);
      const [rx, ry] = o.tip(2);
      for (let i = 0; i < 3; i++) {
        const ph = (sc.t * 0.9 + i / 3) % 1;
        const dir = Math.floor(sc.t * 0.9 + i / 3) % 2 === 0;
        const k = dir ? ph : 1 - ph;
        const x = lx + (rx - lx) * k;
        const y = ly + (ry - ly) * k - Math.sin(ph * Math.PI) * o.s * 2.6;
        drawProp(sc.ctx, kinds[i], x, y, o.s * 1.1, sc.t * 3 + i, sc.t);
      }
    },
  },
  camo: {
    frame(o, sc) {
      bob(o, sc, 0.02);
      o.camo = 0.5 + 0.5 * Math.sin(sc.t * 0.8);
      o.setMood(o.camo > 0.5 ? "bored" : "calm");
      o.alpha = 1 - o.camo * 0.5;
      follow(o, sc);
    },
  },
  sleep: {
    setup(o) {
      o.allArms("curl");
      o.snapMood("asleep");
    },
    frame(o, sc) {
      o.x = sc.bx;
      o.y = sc.by + Math.sin(sc.t * 0.8) * o.s * 0.03;
      o.tilt = -0.12;
      if (Math.random() < sc.dt * 0.9) {
        const [x, y] = o.toWorld(-0.6, -0.9);
        sc.fx.bubble(x, y, 2 + Math.random() * 3);
      }
    },
  },
  ink: {
    frame(o, sc) {
      const c = sc.t % 4.2;
      if (c < 0.6) {
        o.setMood("startled");
        o.x += (sc.bx - o.x) * 0.1;
        o.y += (sc.by - o.y) * 0.1;
        lookAt(o, sc, o.x - 100, o.y);
      } else if (c < 0.66 && !o.arms[0].hold) {
        const [x, y] = o.siphon();
        sc.fx.squirt(x, y, -1, 0.3, o.s / 60);
        o.arms[0].hold = "pebble";
        o.vx = o.s * 0.08;
        o.sq = -0.3;
      } else {
        o.arms[0].hold = null;
        o.x += o.vx;
        o.vx *= 0.94;
        o.setMood(c > 2 ? "smug" : "annoyed");
      }
      o.allArms(c > 0.6 && c < 1.6 ? "trail" : "idle");
      o.yaw = 0.35;
    },
  },
  jar: {
    frame(o, sc) {
      const c = sc.t % 7;
      const jx = sc.bx;
      const jy = sc.by + o.s * 0.5;
      if (c < 2.4) {
        o.setMood(c < 1.2 ? "annoyed" : "focused");
        o.sx = 0.82;
        o.sy = 0.82;
        o.x = jx + Math.sin(sc.t * 9) * (c > 1.2 ? 1.5 : 0);
        o.y = jy;
        o.allArms("tuck");
        o.lookTX = 0;
        o.lookTY = -1;
      } else if (c < 4.2) {
        const k = (c - 2.4) / 1.8;
        o.setMood("focused");
        o.sx = 0.82 - Math.sin(k * Math.PI) * 0.4;
        o.sy = 0.82 + Math.sin(k * Math.PI) * 0.4;
        o.x = jx;
        o.y = jy - k * o.s * 1.7;
        o.allArms("droop");
      } else {
        o.sx += (1 - o.sx) * 0.1;
        o.sy += (1 - o.sy) * 0.1;
        o.x = jx + (c - 4.2) * o.s * 0.2;
        o.y = jy - o.s * 1.7 + Math.sin(sc.t) * 2;
        o.setMood("smug");
        o.allArms("idle");
        o.lookTX = -0.8;
        o.lookTY = 0.4;
      }
    },
    over(o, sc) {
      const c = sc.t % 7;
      const lift = c < 2.4 ? (c > 1.2 ? Math.abs(Math.sin(sc.t * 9)) * o.s * 0.05 : 0) : Math.min(1, (c - 2.4) * 2) * o.s * 0.4;
      const rot = c < 2.4 ? 0 : Math.min(1, (c - 2.4) * 2) * -0.9;
      drawJar(sc.ctx, sc.bx, sc.by + o.s * 0.7, o.s * 2.6, o.s * 2.4, lift, rot);
    },
  },
  swim: {
    frame(o, sc) {
      const c = sc.t % 1.4;
      if (c < 0.05) {
        o.vx = o.s * 0.06;
        o.sq = -0.32;
      }
      o.x += o.vx;
      o.vx *= 0.95;
      if (o.x > sc.w + o.s * 3) o.x = -o.s * 3;
      o.y = sc.by + Math.sin(sc.t) * 4;
      o.tilt = 1.25;
      o.allArms("trail");
      o.lookTX = 0;
      o.lookTY = -1;
    },
  },
  grab: {
    frame(o, sc) {
      bob(o, sc, 0.02);
      const tx = sc.pin ? sc.px : sc.bx + o.s * 1.6 + Math.sin(sc.t * 0.9) * o.s * 0.4;
      const ty = sc.pin ? sc.py : sc.by + o.s * 0.9 + Math.cos(sc.t * 1.3) * o.s * 0.3;
      const k = o.pickArm(tx, ty);
      o.arms.forEach((a) => {
        if (a.k !== k && a.mode === "reach") a.mode = "idle";
      });
      reach(o, k, tx, ty, 0.9, 0.18);
      lookAt(o, sc, tx, ty);
      o.setMood("curious");
    },
    over(o, sc) {
      if (sc.pin) return;
      const tx = sc.bx + o.s * 1.6 + Math.sin(sc.t * 0.9) * o.s * 0.4;
      const ty = sc.by + o.s * 0.9 + Math.cos(sc.t * 1.3) * o.s * 0.3;
      sc.ctx.fillStyle = PAL.glow;
      sc.ctx.beginPath();
      sc.ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      sc.ctx.fill();
    },
  },
  hold5: {
    setup(o) {
      const kinds: PropKind[] = ["jar", "pearl", "hourglass", "bottle", "lantern"];
      [5, 6, 1, 2, 0].forEach((k, i) => {
        o.arms[k].hold = kinds[i];
      });
    },
    frame(o, sc) {
      bob(o, sc, 0.03);
      const spots: [number, number][] = [
        [-1.7, 0.2],
        [-1.1, -1.4],
        [1.1, -1.4],
        [1.7, 0.2],
        [0.0, 1.9],
      ];
      [5, 6, 1, 2, 0].forEach((k, i) => {
        const [x, y] = o.toWorld(spots[i][0] + Math.sin(sc.t * 0.8 + i) * 0.12, spots[i][1] + Math.cos(sc.t + i) * 0.1);
        reach(o, k, x, y, 0, 0.16);
        o.arms[k].holdRot = Math.sin(sc.t + i) * 0.15;
      });
      lookAt(o, sc, o.x + Math.sin(sc.t * 0.5) * o.s * 2, o.y - o.s);
    },
    over(o, sc) {
      drawHolds(o, sc.ctx, o.s * 0.75);
    },
  },
  loading: {
    frame(o, sc) {
      bob(o, sc, 0.02);
      o.setMood("focused");
      o.arms.forEach((a, i) => {
        a.mode = Math.sin(sc.t * 2.4 + i * 0.8) > 0 ? "curl" : "idle";
      });
      o.lookTX = Math.sin(sc.t * 2.4) * 0.7;
      o.lookTY = 0.6;
    },
  },
  error: {
    frame(o, sc) {
      bob(o, sc, 0.01);
      o.setMood("annoyed");
      const [x, y] = o.toWorld(0, 1.3);
      reach(o, 1, x + Math.sin(sc.t * 4) * 4, y, 1, 0.2);
      reach(o, 6, x - Math.sin(sc.t * 4) * 4, y + 3, 1, 0.2);
      o.lookTX = 0;
      o.lookTY = 1;
    },
  },
  success: {
    setup(o) {
      o.arms[2].hold = "pearl";
    },
    frame(o, sc) {
      bob(o, sc, 0.04);
      o.setMood("pleased");
      const [x, y] = o.toWorld(1.2, -1.7);
      reach(o, 2, x, y + Math.sin(sc.t * 3) * 3, 0, 0.18);
      o.lookTX = 0.6;
      o.lookTY = -0.7;
    },
    over(o, sc) {
      drawHolds(o, sc.ctx, o.s * 0.6);
    },
  },
  lost: {
    // 404: the jar is empty, the lid is on the floor, one arm is leaving
    setup(o, sc) {
      o.x = sc.w + o.s * 1.2;
      o.y = sc.h * 0.35;
    },
    frame(o, sc) {
      o.x = sc.w + o.s * 1.0 + Math.sin(sc.t * 0.5) * o.s * 0.2;
      o.y = sc.h * 0.3;
      reach(o, 5, sc.w * 0.62 + Math.sin(sc.t * 1.2) * o.s * 0.3, sc.h * 0.62, 0.4, 0.1);
    },
    under(o, sc) {
      drawJar(sc.ctx, sc.w * 0.3, sc.h * 0.6, o.s * 2, o.s * 1.9, 0, 0);
      sc.ctx.save();
      sc.ctx.translate(sc.w * 0.52, sc.h * 0.9);
      sc.ctx.rotate(0.12);
      sc.ctx.fillStyle = PAL.amber;
      sc.ctx.beginPath();
      sc.ctx.roundRect(-o.s * 0.75, -o.s * 0.1, o.s * 1.5, o.s * 0.18, o.s * 0.05);
      sc.ctx.fill();
      sc.ctx.restore();
    },
  },
  empty: {
    frame(o, sc) {
      bob(o, sc, 0.01);
      o.setMood("bored");
      const lift = Math.max(0, Math.sin(sc.t * 0.9)) * o.s * 0.5;
      reach(o, 2, sc.bx + o.s * 1.5, sc.h - o.s * 0.55 - lift, 0.7, 0.15);
      o.lookTX = 0.7;
      o.lookTY = 0.8;
      o.yaw = 0.2;
    },
    under(o, sc) {
      const lift = Math.max(0, Math.sin(sc.t * 0.9)) * o.s * 0.5;
      sc.ctx.fillStyle = "#5a3550";
      sc.ctx.beginPath();
      sc.ctx.ellipse(sc.bx + o.s * 1.6, sc.h - o.s * 0.3 - lift, o.s * 0.75, o.s * 0.38, 0.08 * Math.sin(sc.t), Math.PI, 0);
      sc.ctx.lineTo(sc.bx + o.s * 2.35, sc.h - lift);
      sc.ctx.lineTo(sc.bx + o.s * 0.85, sc.h - lift);
      sc.ctx.fill();
    },
  },
  hello: {
    setup(o) {
      o.arms[2].mode = "wave";
    },
    frame(o, sc) {
      bob(o, sc);
      o.setMood("pleased");
      follow(o, sc);
    },
  },
  mouth: {
    // a don't: the cartoon smile he must never have
    frame(o, sc) {
      bob(o, sc, 0.02);
      follow(o, sc);
    },
    over(o, sc) {
      const [x, y] = o.toWorld(0, 0.12);
      sc.ctx.strokeStyle = "#170a0c";
      sc.ctx.lineWidth = o.s * 0.06;
      sc.ctx.lineCap = "round";
      sc.ctx.beginPath();
      sc.ctx.arc(x, y - o.s * 0.08, o.s * 0.22, 0.35, Math.PI - 0.35);
      sc.ctx.stroke();
    },
  },
  blue: {
    // a don't: off-palette recolour
    setup(o) {
      o.moodRate = 0;
      o.face.color = [58, 120, 214];
    },
    frame(o, sc) {
      bob(o, sc, 0.02);
      follow(o, sc);
    },
  },
  peek: {
    frame(o, sc) {
      o.x = sc.bx;
      o.y = sc.by + Math.sin(sc.t * 0.9) * o.s * 0.04;
      follow(o, sc);
      o.allArms("droop");
    },
  },
};
