"use client";

import { useEffect, useRef } from "react";
import { drawJar, FX, Octo, PAL, rgb, type Mood, type PropKind } from "./mox";
import { drawHolds } from "./scripts";
import { stage } from "./bus";
import { addTicker, prefersReduced } from "./ticker";

// The live Mox. He lives on one fixed canvas over the page and swims between "perches"
// (elements marked data-oc-perch). Everything he does is decided here, every frame.

const LINES = {
  hello: "Henil's out. I'm Mox. I'll show you around.",
  late: "Up late? Me too. I'll show you around.",
  drag: "Eight arms, and you grab the head.",
  ink: "That was a warning.",
  wake: "I was resting my eyes.",
  camo: "Still there? I'll just blend in, then.",
  jar: "Jars are a suggestion.",
  grab: "Got you.",
  poke: "Hey.",
  fast: "Slow down. Some of us have bones. Not me, but some.",
};

const HOLD_LINES = [
  "Seven agents in here. They caught all ten bugs he planted.",
  "This one went from 17.3% to 44.9% on pass@1. Still growing.",
  "Fifty hours of SQL work. Now eleven.",
  "Emoji, made to order. 40% faster than it started.",
  "Answers in under a second, for 600 people a day.",
];
const HOLD_KINDS: PropKind[] = ["jar", "pearl", "hourglass", "bottle", "lantern"];
const HOLD_ARMS = [5, 6, 1, 2, 0];

type Perch = { el: HTMLElement; size: number; mood: Mood; act: string; ax: number; ay: number };

export default function MoxLayer() {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    const bubble = sayRef.current;
    if (!cv || !bubble) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = prefersReduced();
    const o = new Octo(3);
    o.reduced = reduced;
    o.moodRate = 4;
    const fx = new FX();
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const perches: Perch[] = Array.from(document.querySelectorAll<HTMLElement>("[data-oc-perch]")).map((el) => ({
      el,
      size: Number(el.dataset.size || 60),
      mood: (el.dataset.mood || "calm") as Mood,
      act: el.dataset.act || "",
      ax: Number(el.dataset.ax || 0.5),
      ay: Number(el.dataset.ay || 0.5),
    }));

    // ---------- speech ----------
    let sayUntil = 0;
    let clock = 0;
    const say = (text: string, ms = 3600) => {
      bubble.textContent = text;
      bubble.dataset.on = "1";
      sayUntil = clock + ms / 1000;
    };
    stage.say = say;

    // ---------- input ----------
    let px = -999;
    let py = -999;
    let pv = 0;
    let dragging = false;
    let dragSince = 0;
    const clicks: number[] = [];
    let lastMoveT = 0;
    const onMove = (e: PointerEvent) => {
      const d = Math.hypot(e.clientX - px, e.clientY - py);
      const dtm = Math.max(1, e.timeStamp - lastMoveT) / 1000;
      lastMoveT = e.timeStamp;
      if (px > -900) pv = pv * 0.7 + (d / dtm) * 0.3;
      px = e.clientX;
      py = e.clientY;
      wakeUp();
    };
    const onDown = (e: PointerEvent) => {
      wakeUp();
      px = e.clientX;
      py = e.clientY;
      if (o.hit(px, py) && o.alpha > 0.3 && jarT < 0) {
        dragging = true;
        dragSince = clock;
        o.setMood("startled");
        e.preventDefault();
        return;
      }
      clicks.push(clock);
      while (clicks.length && clock - clicks[0] > 0.55) clicks.shift();
      const near = Math.hypot(px - o.x, py - o.y) < o.s * 3;
      if (clicks.length >= 2 && near) {
        clicks.length = 0;
        squirt(px, py);
      } else if (near) {
        flinch(0.5);
        if (Math.random() < 0.5) say(LINES.poke, 1400);
      }
    };
    const onUp = () => {
      if (dragging) {
        dragging = false;
        if (clock - dragSince > 0.25) {
          o.setMood("annoyed");
          moodUntil = clock + 2.5;
          forced = "annoyed";
          say(LINES.drag);
        }
      }
    };
    let lastScroll = window.scrollY;
    let sv = 0;
    const onScroll = () => wakeUp(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });

    // ---------- behaviour state ----------
    let idle = 0;
    let state: "awake" | "camo" | "asleep" = "awake";
    let forced: Mood | null = null;
    let moodUntil = 0;
    let fleeUntil = 0;
    let fleeX = 0;
    let fleeY = 0;
    let jarT = -1;
    let jarX = 0;
    let jarY = 0;
    let reachArm = -1;
    let dwell = 0;
    let pulse = 0;
    let holding = false;
    let lastHold = -1;
    let penDown = false;
    let writeArm = 6;
    let spoke = false;
    let spokeHello = false;
    const hello = () => {
      spokeHello = true;
      const h = new Date().getHours();
      say(h >= 23 || h < 5 ? LINES.late : LINES.hello, 4600);
    };

    const wakeUp = (input = true) => {
      if (state === "asleep" && input) {
        flinch(0.8);
        say(LINES.wake, 2600);
      }
      if (input || state !== "awake") idle = 0;
      state = "awake";
    };
    const flinch = (sec: number) => {
      forced = "startled";
      moodUntil = clock + sec;
      o.sq = -0.25;
      o.camo = 0;
    };
    const squirt = (fromX: number, fromY: number) => {
      const [sx, sy] = o.siphon();
      let dx = sx - fromX;
      let dy = sy - fromY;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d;
      dy /= d;
      fx.squirt(sx, sy, -dx * 0.6 + (Math.random() - 0.5) * 0.4, -dy * 0.6 + 0.3, o.s / 60);
      fleeUntil = clock + 1.8;
      fleeX = Math.min(W - o.s * 2, Math.max(o.s * 2, o.x + dx * o.s * 5));
      fleeY = Math.min(H - o.s * 2.5, Math.max(o.s * 2.5, o.y + dy * o.s * 4));
      o.vx += dx * o.s * 0.25;
      o.vy += dy * o.s * 0.25;
      o.sq = -0.35;
      forced = "startled";
      moodUntil = clock + 0.7;
      setTimeout(() => {
        forced = "annoyed";
        moodUntil = clock + 2.2;
        say(LINES.ink, 2600);
      }, 700);
    };

    const choosePerch = () => {
      let best: Perch | null = null;
      let bd = Infinity;
      const mid = H * 0.5;
      for (const p of perches) {
        const r = p.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) continue;
        const cy = r.top + r.height * p.ay;
        const d = Math.abs(cy - mid) - Math.min(r.height, H) * 0.3;
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      return best;
    };

    let current: Perch | null = null;
    const tk = addTicker((dt) => {
      clock += dt;
      // commands from the page
      while (stage.cmds.length) {
        const c = stage.cmds.shift()!;
        wakeUp();
        if (c === "ink") squirt(o.x + o.s * 2, o.y + o.s);
        else if (c === "jar") {
          jarT = 0;
          jarX = o.x;
          jarY = o.y;
        } else if (c === "camo") idle = 11;
        else if (c === "sleep") idle = 26;
        else if (c === "wake") wakeUp();
        else if (c.startsWith("mood:")) {
          forced = c.slice(5) as Mood;
          moodUntil = clock + 3.2;
        }
      }

      // scroll speed
      const sy = window.scrollY;
      sv = sv * 0.85 + (Math.abs(sy - lastScroll) / Math.max(dt, 1 / 120)) * 0.15;
      lastScroll = sy;
      if (sv > 4200 && state === "awake" && !forced) {
        forced = "startled";
        moodUntil = clock + 0.6;
        if (!spoke) {
          say(LINES.fast, 3000);
          spoke = true;
        }
      }

      // idle -> camouflage -> sleep
      idle += dt;
      if (state === "awake" && idle > 10 && !stage.write.on && jarT < 0) {
        state = "camo";
        say(LINES.camo, 3000);
      }
      if (state === "camo" && idle > 24) state = "asleep";

      // where should he be?
      const perch = choosePerch();
      if (perch !== current) {
        current = perch;
        for (const a of o.arms) {
          a.hold = null;
          if (a.mode === "reach") a.mode = "idle";
        }
        holding = false;
      }
      // no perch in view: he waits half off the right edge, peeking in
      let tx = W + o.s * 0.15;
      let ty = H * 0.62;
      let size = W < 700 ? 34 : 46;
      let baseMood: Mood = "calm";
      if (perch) {
        const r = perch.el.getBoundingClientRect();
        tx = r.left + r.width * perch.ax;
        ty = r.top + r.height * perch.ay;
        size = W < 700 ? perch.size * 0.62 : perch.size;
        baseMood = perch.mood;
      }
      const writing = stage.write.on && stage.write.y > 0 && stage.write.y < H;
      if (writing) {
        tx = stage.write.x + o.s * 1.5;
        ty = stage.write.y - o.s * 2.4;
        baseMood = "focused";
      }
      if (clock < fleeUntil) {
        tx = fleeX;
        ty = fleeY;
      }
      if (dragging) {
        tx = px;
        ty = py + o.s * 0.5;
      }
      // a slow drift so he is never parked
      if (!reduced) {
        tx += Math.sin(clock * 0.5) * o.s * 0.25;
        ty += Math.sin(clock * 0.77) * o.s * 0.18;
      }
      o.s += (size - o.s) * (1 - Math.exp(-dt * 2));

      // jar escape overrides everything
      if (jarT >= 0) {
        jarT += dt;
        const c = jarT;
        o.vx = 0;
        o.vy = 0;
        if (c < 2.4) {
          o.sx += (0.8 - o.sx) * 0.2;
          o.sy += (0.8 - o.sy) * 0.2;
          o.x = jarX + Math.sin(clock * 9) * (c > 1.2 ? 1.5 : 0);
          o.y = jarY;
          o.allArms("tuck");
          o.setMood(c < 1.2 ? "annoyed" : "focused");
          o.lookTX = 0;
          o.lookTY = -1;
        } else if (c < 4.2) {
          const k = (c - 2.4) / 1.8;
          o.sx = 0.8 - Math.sin(k * Math.PI) * 0.42;
          o.sy = 0.8 + Math.sin(k * Math.PI) * 0.42;
          o.y = jarY - k * o.s * 1.8;
          o.allArms("droop");
        } else {
          o.sx += (1 - o.sx) * 0.1;
          o.sy += (1 - o.sy) * 0.1;
          o.setMood("smug");
          o.allArms("idle");
          if (c > 4.25 && c < 4.3) say(LINES.jar, 2600);
          if (c > 6) {
            jarT = -1;
            o.sx = 1;
            o.sy = 1;
          }
        }
      } else {
        // swim: pulses of jet with a squash, arms trailing
        const dx = tx - o.x;
        const dy = ty - o.y;
        const dist = Math.hypot(dx, dy);
        if (reduced && !dragging) {
          o.x += dx * Math.min(1, dt * 3);
          o.y += dy * Math.min(1, dt * 3);
        } else if (dragging) {
          o.vx += (dx * 30 - o.vx * 8) * dt;
          o.vy += (dy * 30 - o.vy * 8) * dt;
        } else {
          o.vx += (dx * 2.2 - o.vx * 2.4) * dt;
          o.vy += (dy * 2.2 - o.vy * 2.4) * dt;
          pulse -= dt;
          if (dist > o.s * 1.4 && pulse < 0) {
            const k = Math.min(1, dist / (o.s * 8));
            o.vx += (dx / dist) * o.s * 4 * k;
            o.vy += (dy / dist) * o.s * 4 * k;
            o.sqv -= 5 * k;
            pulse = 0.75;
          }
        }
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        const sp = Math.hypot(o.vx, o.vy);
        const fast = sp > o.s * 3.2 && !writing;
        // mantle leads when swimming fast
        const lead = fast ? Math.atan2(o.vy, o.vx) + Math.PI / 2 : 0;
        let dl = lead - o.tilt;
        while (dl > Math.PI) dl -= Math.PI * 2;
        while (dl < -Math.PI) dl += Math.PI * 2;
        const want = fast ? Math.max(-1.2, Math.min(1.2, o.tilt + dl)) : Math.max(-0.25, Math.min(0.25, o.vx / (o.s * 20)));
        o.tilt += (want - o.tilt) * (1 - Math.exp(-dt * 4));

        // mood
        let mood: Mood = baseMood;
        if (state === "camo") mood = "bored";
        if (state === "asleep") mood = "asleep";
        if (forced && clock < moodUntil) mood = forced;
        else forced = null;
        if (dragging) mood = clock - dragSince < 0.5 ? "startled" : "annoyed";
        o.setMood(mood);
        o.camo += ((state === "camo" ? 1 : state === "asleep" ? 0.55 : 0) - o.camo) * (1 - Math.exp(-dt * (state === "awake" ? 6 : 0.7)));
        o.alpha = 1 - o.camo * 0.62;

        // arms
        const armsBase = dragging ? "spread" : fast ? "trail" : state === "asleep" ? "curl" : "idle";
        const active = perch?.act === "hold" && !fast && !dragging && state === "awake";
        if (active && !holding) {
          HOLD_ARMS.forEach((k, i) => (o.arms[k].hold = HOLD_KINDS[i]));
          holding = true;
        } else if (!active && holding) {
          for (const a of o.arms) {
            a.hold = null;
            if (a.mode === "reach") a.mode = "idle";
          }
          holding = false;
        }
        for (const a of o.arms) {
          if (a.k === reachArm || (holding && a.hold)) continue;
          a.mode = armsBase;
          a.maxStretch = 1.7;
          a.stiff = 0.12;
        }

        // holding his five things, one brought up to the eye when you hover it
        if (holding) {
          const spots: [number, number][] = [
            [-1.85, 0.1],
            [-1.2, -1.5],
            [1.2, -1.5],
            [1.85, 0.1],
            [0.2, 2.0],
          ];
          const hv = stage.hold;
          if (hv !== lastHold && hv >= 0) say(HOLD_LINES[hv], 4200);
          lastHold = hv;
          HOLD_ARMS.forEach((k, i) => {
            const a = o.arms[k];
            a.mode = "reach";
            a.grab = 0;
            a.stiff = 0.16;
            let [x, y] = o.toWorld(spots[i][0] + Math.sin(clock * 0.8 + i) * 0.1, spots[i][1] + Math.cos(clock + i) * 0.08);
            if (hv === i) [x, y] = o.toWorld(hv < 2 || hv === 4 ? -0.95 : 0.95, -0.25);
            a.tx = x;
            a.ty = y;
            a.holdRot = Math.sin(clock + i) * 0.15;
          });
          if (hv >= 0) {
            o.setMood("focused");
            const [ex, ey] = o.toWorld(hv < 2 || hv === 4 ? -0.95 : 0.95, -0.25);
            look(ex, ey);
          }
        }

        // writing: one arm holds the pen
        if (writing && !dragging) {
          if (!penDown) writeArm = o.pickArm(stage.write.x, stage.write.y);
          const k = writeArm;
          const a = o.arms[k];
          a.mode = "reach";
          a.maxStretch = 2.6;
          a.stiff = 0.7;
          a.grab = 0;
          a.tx = stage.write.x;
          a.ty = stage.write.y;
          reachArm = k;
          look(stage.write.x, stage.write.y);
          penDown = true;
        } else if (penDown && !writing) {
          penDown = false;
          reachArm = -1;
          o.arms[writeArm].mode = "idle";
          if (perch?.act === "write") hello();
        }

        // reach for the pointer, then hold on
        const pd = Math.hypot(px - o.x, py - (o.y + o.s * 0.4));
        const canReach = state === "awake" && !dragging && !writing && !holding && !fast && clock > fleeUntil;
        if (canReach && pd < o.s * 3.1 && pd > o.s * 0.9) {
          if (reachArm < 0 || Math.random() < 0.002) reachArm = o.pickArm(px, py);
          const a = o.arms[reachArm];
          a.mode = "reach";
          a.tx = px;
          a.ty = py;
          a.stiff = 0.2;
          a.maxStretch = 1.6;
          const [tipx, tipy] = o.tip(reachArm);
          if (Math.hypot(tipx - px, tipy - py) < o.s * 0.45 && pv < 300) dwell += dt;
          else dwell = Math.max(0, dwell - dt * 2);
          a.grab += ((dwell > 0.6 ? 1 : 0) - a.grab) * (1 - Math.exp(-dt * 5));
          if (dwell > 0.6 && dwell < 0.6 + dt * 1.5) say(LINES.grab, 1400);
          if (pv > 2600 && a.grab > 0.5) {
            dwell = 0;
            a.grab = 0;
            flinch(0.4);
          }
          if (!forced) o.setMood(a.grab > 0.5 ? "pleased" : "curious");
        } else if (reachArm >= 0 && !writing) {
          o.arms[reachArm].mode = "idle";
          o.arms[reachArm].grab = 0;
          reachArm = -1;
          dwell = 0;
        }

        // eyes and a little turn of the head toward you
        if (!writing && !(holding && stage.hold >= 0)) {
          if (state === "asleep") look(o.x, o.y + 100);
          else if (px > -900) look(px, py);
        }
        const wantYaw = fast ? 0 : Math.max(-0.4, Math.min(0.4, (px > -900 ? px - o.x : 0) / (o.s * 9)));
        o.yaw += (wantYaw - o.yaw) * (1 - Math.exp(-dt * 2));

        if (state === "asleep" && Math.random() < dt * 0.8) {
          const [bx, by] = o.toWorld(-0.5, -1);
          fx.bubble(bx, by, 2 + Math.random() * 3);
        }
      }

      // the hello, once the pen is down (or after a moment if there is no pen)
      if (!spokeHello && clock > 5 && !writing && perch?.act === "write") hello();

      o.bg = rgb(PAL.tyrian);
      o.update(dt);
      fx.update(dt);

      // draw
      ctx.clearRect(0, 0, W, H);
      drawSnow(ctx, W, H, clock, sy, reduced);
      fx.draw(ctx);
      o.draw(ctx);
      if (holding) drawHolds(o, ctx, o.s * 0.62);
      if (jarT >= 0) {
        const c = jarT;
        const lift = c < 2.4 ? (c > 1.2 ? Math.abs(Math.sin(clock * 9)) * o.s * 0.05 : 0) : Math.min(1, (c - 2.4) * 2) * o.s * 0.45;
        const rot = c < 2.4 ? 0 : Math.min(1, (c - 2.4) * 2) * -0.9;
        const fade = c > 4.6 ? Math.max(0, 1 - (c - 4.6) / 1.2) : Math.min(1, c * 4);
        ctx.save();
        ctx.globalAlpha = fade;
        drawJar(ctx, jarX, jarY + o.s * 0.2, o.s * 2.5, o.s * 2.3, lift, rot);
        ctx.restore();
      }

      // speech bubble follows him
      if (sayUntil && clock > sayUntil) {
        bubble.dataset.on = "0";
        sayUntil = 0;
      }
      const bw = bubble.offsetWidth;
      const bxp = Math.min(W - bw - 12, Math.max(12, o.x + o.s * 0.9));
      const byp = Math.min(H - 60, Math.max(12, o.y - o.s * 2.1 - bubble.offsetHeight));
      bubble.style.transform = `translate(${bxp}px, ${byp}px)`;
    });

    function look(x: number, y: number) {
      const dx = x - o.x;
      const dy = y - (o.y - o.s * 0.15);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / (o.s * 2.5));
      o.lookTX = (dx / d) * k;
      o.lookTY = (dy / d) * k;
    }

    // place him before the first frame
    const p0 = choosePerch();
    if (p0) {
      const r = p0.el.getBoundingClientRect();
      o.x = r.left + r.width * p0.ax;
      o.y = r.top + r.height * p0.ay;
      o.s = W < 700 ? p0.size * 0.62 : p0.size;
    }

    return () => {
      tk.remove();
      stage.say = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <canvas ref={cvRef} className="oc-layer" aria-hidden="true" />
      <div ref={sayRef} className="oc-say" data-on="0" role="status" aria-live="polite" />
    </>
  );
}

// marine snow: slow specks, a little parallax with the scroll
const SNOW = Array.from({ length: 46 }, (_, i) => {
  const h = (n: number) => {
    const s = Math.sin(n * 91.7 + i * 12.9) * 43758.5;
    return s - Math.floor(s);
  };
  return { x: h(1), y: h(2), r: 0.6 + h(3) * 1.4, sp: 0.2 + h(4) * 0.6, z: 0.2 + h(5) * 0.6 };
});
function drawSnow(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, sy: number, reduced: boolean) {
  ctx.fillStyle = "rgba(242,230,216,0.22)";
  ctx.beginPath();
  for (const p of SNOW) {
    const x = (p.x * W + (reduced ? 0 : Math.sin(t * 0.3 + p.y * 9) * 10)) % W;
    let y = (p.y * H + (reduced ? 0 : t * 6 * p.sp) - sy * p.z) % H;
    if (y < 0) y += H;
    ctx.moveTo(x + p.r, y);
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
  }
  ctx.fill();
}
