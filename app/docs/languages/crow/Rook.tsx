"use client";

// Rook, alive. One crow for the whole book: he stands on whatever the current spread marks with
// [data-cw-perch], flies to the next one when you turn the page, and keeps his own time.
//   pointer near  -> turns to face it, head and eye follow
//   pointer far   -> hops toward it along his perch
//   pointer still -> studies it (curious)
//   pointer fast  -> startles, flaps, settles, pretends it didn't happen
//   click him     -> caws a line (or drops the dot he took from the i, then takes it back)
//   leave him     -> preens, gets bored, drops a pebble
//   night (22-6)  -> asleep until you click
// Everything per frame is written straight to the SVG through refs; React only renders the
// speech bubble and what he's carrying.
import { useCallback, useEffect, useRef, useState } from "react";
import Crow, { EXPRS, SIDE, type Expr, type ExprName } from "./Crow";
import type { ShinyKind } from "./Things";
import { LINES } from "./data";

export type RookCmd =
  | { type: "caw"; line?: string }
  | { type: "say"; line: string }
  | { type: "expr"; expr: ExprName | null }
  | { type: "inspect"; el: Element; kind?: ShinyKind; line?: string }
  | { type: "release"; line?: string }
  | { type: "flap" }
  | { type: "preen" }
  | { type: "pebble" }
  | { type: "night"; on: boolean }
  | { type: "perch" };

export const rook = (cmd: RookCmd) => window.dispatchEvent(new CustomEvent<RookCmd>("cw:rook", { detail: cmd }));
/** what Rook tells the page: the dot came off / went back, a pebble landed */
export type RookNews = { type: "dot"; placed: boolean } | { type: "pebble" };
const news = (n: RookNews) => window.dispatchEvent(new CustomEvent<RookNews>("cw:news", { detail: n }));

type Perch = {
  l: number;
  r: number;
  y: number;
  w: number;
  fx: number;
  face: number;
  /** stays put: no hopping, no turning round (the cover, where he holds the dot over the i) */
  stay: boolean;
  carry: ShinyKind | null;
  carrySize: number;
  ground: string;
  el: Element | null;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function measure(spread: number, override: Element | null): Perch {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const base = W < 760 ? 112 : 164;
  const el = override ?? document.querySelector(`[data-cw-spread="${spread}"] [data-cw-perch]`);
  if (el) {
    const r = el.getBoundingClientRect();
    const fit = Number(el.getAttribute("data-cw-fit") || 0);
    const size = Number(el.getAttribute("data-cw-size") || 0);
    const w = fit ? r.width * fit : size || base;
    const visible = r.width > 0 && r.top > 40 && r.top < H + 4 && r.right > 0 && r.left < W;
    if (visible) {
      const padAttr = el.getAttribute("data-cw-pad");
      const pad = padAttr !== null ? Number(padAttr) : Math.min(r.width / 2, w * 0.25);
      return {
        l: r.left + pad,
        r: r.right - pad,
        y: r.top,
        w,
        fx: Number(el.getAttribute("data-cw-x") ?? 0.5),
        face: Number(el.getAttribute("data-cw-face") || 1),
        stay: el.hasAttribute("data-cw-stay"),
        ground: getComputedStyle(el).getPropertyValue("--cw-ground").trim(),
        carry: (el.getAttribute("data-cw-carry") as ShinyKind) || null,
        carrySize: Number(el.getAttribute("data-cw-carry-size") || 18),
        el,
      };
    }
  }
  return { l: W * 0.62, r: W - base * 0.7, y: H - 8, w: base, fx: 0.8, face: -1, stay: false, carry: null, carrySize: 18, ground: "", el: null };
}

type Bubble = { text: string; key: number } | null;

export default function Rook({ spread }: { spread: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const [bubble, setBubble] = useState<Bubble>(null);
  const [carry, setCarry] = useState<{ kind: ShinyKind; size: number } | null>(null);
  const spreadRef = useRef(spread);
  const api = useRef<{ turned: () => void } | null>(null);
  const bubbleTimer = useRef(0);

  const say = useCallback((text: string, ms = 2600) => {
    setBubble({ text, key: performance.now() });
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), ms);
  }, []);

  useEffect(() => {
    spreadRef.current = spread;
    api.current?.turned();
  }, [spread]);

  useEffect(() => {
    const root = wrap.current;
    const inner = flip.current;
    if (!root || !inner) return;
    const q = (p: string) => root.querySelector<SVGGraphicsElement>(`[data-part="${p}"]`);
    const P = {
      all: q("all"),
      breathe: q("breathe"),
      head: q("head"),
      jaw: q("jaw"),
      pupil: q("pupil"),
      lid: q("lid"),
      low: q("low"),
      shut: q("shut"),
      ruff: q("ruff"),
      wing: q("wing"),
      open: q("wingopen"),
      legs: q("legs"),
      crest: q("crest"),
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hour = new Date().getHours();
    const now0 = performance.now();

    let perch = measure(spreadRef.current, null);
    let override: Element | null = null;
    const s = {
      x: lerp(perch.l, perch.r, perch.fx),
      y: perch.y,
      w: perch.w,
      face: perch.face,
      mode: "idle" as "idle" | "hop" | "fly" | "preen" | "peck",
      from: { x: 0, y: 0, w: 0 },
      to: { x: 0, y: 0, w: 0 },
      t0: 0,
      dur: 0,
      land: -1e9,
      head: -4,
      px: 1.4,
      py: 0.3,
      lid: 0.42,
      tilt: 10,
      low: 0,
      jaw: 0,
      ruff: 0,
      flapUntil: 0,
      cawUntil: 0,
      preenUntil: 0,
      lastAct: now0,
      lastIdleLine: now0,
      still: now0,
      blinkAt: now0 + 1800,
      blinkUntil: 0,
      sleeping: hour >= 22 || hour < 6,
      woke: false,
      expr: null as ExprName | null,
      pointer: { x: -1, y: -1, t: 0, has: false, speed: 0 },
      dotOut: false,
      dotTimer: 0,
      carrying: null as ShinyKind | null,
      pendingPick: null as { kind?: ShinyKind; line?: string } | null,
      pebbleAt: now0 + 22000,
    };

    const setCarryBoth = (c: { kind: ShinyKind; size: number } | null) => {
      s.carrying = c?.kind ?? null;
      setCarry(c);
    };
    setTimeout(() => {
      if (perch.carry) setCarryBoth({ kind: perch.carry, size: perch.carrySize });
      if (s.sleeping) return;
      say(localStorage.getItem("cw-seen") ? LINES.back : LINES.hello, 3200);
      localStorage.setItem("cw-seen", "1");
    }, 900);

    const startMove = (mode: "hop" | "fly", tx: number, ty: number, tw: number, dur: number) => {
      if (reduce) {
        s.x = tx;
        s.y = ty;
        s.w = tw;
        s.mode = "idle";
        return;
      }
      s.mode = mode;
      s.from = { x: s.x, y: s.y, w: s.w };
      s.to = { x: tx, y: ty, w: tw };
      s.t0 = performance.now();
      s.dur = dur;
      if (Math.abs(tx - s.x) > 4) s.face = tx > s.x ? 1 : -1;
    };

    const goHome = (fly: boolean) => {
      perch = measure(spreadRef.current, override);
      const tx = override ? (perch.l + perch.r) / 2 : lerp(perch.l, perch.r, perch.fx);
      const far = Math.hypot(tx - s.x, perch.y - s.y) > 160 || Math.abs(perch.w - s.w) > 2;
      if (fly || far) startMove("fly", tx, perch.y, perch.w, 1000);
      else startMove("hop", tx, perch.y, perch.w, 320);
    };

    api.current = {
      turned: () => {
        // whatever he picked up on the last spread stays there
        if (override && s.carrying && s.carrying !== "dot") setCarryBoth(null);
        override = null;
        // let the page slide in first, then land on the new perch. The dot goes back on the i
        // while he's away.
        if (s.carrying === "dot") {
          setCarryBoth(null);
          news({ type: "dot", placed: true });
        }
        s.flapUntil = performance.now() + 500;
        window.setTimeout(() => {
          goHome(true);
          window.setTimeout(() => {
            if (perch.carry && !s.carrying) {
              setCarryBoth({ kind: perch.carry, size: perch.carrySize });
              if (perch.carry === "dot") news({ type: "dot", placed: false });
            }
          }, reduce ? 0 : 1000);
        }, reduce ? 0 : 520);
      },
    };

    const caw = (line?: string) => {
      s.cawUntil = performance.now() + 700;
      s.lastAct = performance.now();
      say(line ?? pick(LINES.caw));
    };

    const onCmd = (ev: Event) => {
      const c = (ev as CustomEvent<RookCmd>).detail;
      const t = performance.now();
      s.lastAct = t;
      if (s.sleeping && c.type !== "night") {
        s.sleeping = false;
        s.woke = true;
      }
      switch (c.type) {
        case "caw":
          caw(c.line);
          break;
        case "say":
          say(c.line);
          break;
        case "expr":
          s.expr = c.expr;
          break;
        case "flap":
          s.flapUntil = t + 900;
          say(pick(LINES.fast), 1400);
          break;
        case "preen":
          s.preenUntil = t + 2600;
          break;
        case "pebble":
          s.pebbleAt = t;
          break;
        case "night":
          s.sleeping = c.on;
          s.woke = !c.on;
          if (c.on) setBubble(null);
          else say(LINES.woke);
          break;
        case "perch":
          perch = measure(spreadRef.current, override);
          break;
        case "inspect":
          if (override === c.el) break;
          override = c.el;
          s.pendingPick = { kind: c.kind, line: c.line };
          goHome(false);
          break;
        case "release":
          if (!override) break;
          override = null;
          if (s.carrying && s.carrying !== "dot") {
            setCarryBoth(null);
            say(c.line ?? LINES.release, 1600);
          }
          s.pendingPick = null;
          goHome(false);
          break;
      }
    };

    const onMove = (e: PointerEvent) => {
      const t = performance.now();
      const p = s.pointer;
      if (p.has) {
        const dt = Math.max(1, t - p.t);
        const sp = Math.hypot(e.clientX - p.x, e.clientY - p.y) / dt;
        p.speed = lerp(p.speed, sp, 0.35);
      }
      p.x = e.clientX;
      p.y = e.clientY;
      p.t = t;
      p.has = true;
      s.still = t;
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 520) s.lastAct = t;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onMove(e);
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) + Math.abs(e.deltaX) > 120) s.flapUntil = performance.now() + 420;
    };

    const onCrow = () => {
      const t = performance.now();
      s.lastAct = t;
      if (s.sleeping) {
        s.sleeping = false;
        s.woke = true;
        s.cawUntil = t + 500;
        say(LINES.woke);
        return;
      }
      if (s.carrying === "dot" && !s.dotOut) {
        s.dotOut = true;
        setCarryBoth(null);
        news({ type: "dot", placed: true });
        say(LINES.drop);
        window.clearTimeout(s.dotTimer);
        s.dotTimer = window.setTimeout(() => {
          s.preenUntil = performance.now() + 500;
          window.setTimeout(() => {
            s.dotOut = false;
            if (perch.carry === "dot") {
              setCarryBoth({ kind: "dot", size: perch.carrySize });
              news({ type: "dot", placed: false });
              say(LINES.take, 1400);
            }
          }, 420);
        }, 4200);
        return;
      }
      caw();
    };
    const hit = root.querySelector(".cw-rookhit");
    hit?.addEventListener("pointerdown", onCrow);
    window.addEventListener("cw:rook", onCmd);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    const onResize = () => {
      perch = measure(spreadRef.current, override);
      s.x = clamp(s.x, perch.l, perch.r);
      s.y = perch.y;
      s.w = perch.w;
    };
    window.addEventListener("resize", onResize);
    const onScroll = () => {
      remeasure = 0;
    };
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });

    let raf = 0;
    let last = performance.now();
    let remeasure = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(64, t - last);
      last = t;
      const k = dt / 16.7;

      // while flying in, keep aiming at the perch: the page may still be sliding
      if (s.mode === "fly" && t > remeasure) {
        remeasure = t + 90;
        const p = measure(spreadRef.current, override);
        perch = p;
        s.to = { x: override ? (p.l + p.r) / 2 : lerp(p.l, p.r, p.fx), y: p.y, w: p.w };
      }
      if (t > remeasure && s.mode === "idle") {
        remeasure = t + 400;
        const p = measure(spreadRef.current, override);
        if (Math.abs(p.y - perch.y) > 1 || Math.abs(p.w - perch.w) > 1 || Math.abs(p.l - perch.l) > 1) {
          perch = p;
          if (override) s.x = (p.l + p.r) / 2;
          else s.x = clamp(s.x, p.l, p.r);
          s.y = p.y;
          s.w = p.w;
        }
      }

      const p = s.pointer;
      let target: Expr = EXPRS[s.expr ?? (s.sleeping ? "asleep" : "smug")];
      let bodyLift = 0;
      let sx = 1;
      let sy = 1;
      let flapping = t < s.flapUntil;

      // --- movement ---
      if (s.mode === "hop" || s.mode === "fly") {
        const u = clamp((t - s.t0) / s.dur, 0, 1);
        const e = s.mode === "fly" ? ease(u) : u;
        s.x = lerp(s.from.x, s.to.x, e);
        s.w = lerp(s.from.w, s.to.w, e);
        const arc = s.mode === "fly" ? Math.max(90, Math.abs(s.to.y - s.from.y) * 0.4) : 22;
        s.y = lerp(s.from.y, s.to.y, e) - Math.sin(Math.PI * u) * arc;
        if (s.mode === "hop") {
          sy = u < 0.5 ? 1.06 : 0.97;
          sx = 2 - sy;
        } else flapping = true;
        if (u >= 1) {
          s.mode = "idle";
          s.land = t;
          if (!override && perch.stay) s.face = perch.face;
          s.lastAct = t;
          if (s.pendingPick && override) {
            const pp = s.pendingPick;
            s.pendingPick = null;
            s.mode = "peck";
            s.t0 = t;
            window.setTimeout(() => {
              if (pp.kind) setCarryBoth({ kind: pp.kind, size: 22 });
              say(pp.line ?? LINES.pick, 1800);
            }, 260);
          }
        }
      } else if (s.mode === "peck") {
        const u = (t - s.t0) / 520;
        target = { ...target, head: 48 * Math.sin(Math.PI * clamp(u, 0, 1)), lid: 0.1 };
        if (u >= 1) s.mode = "idle";
      }
      // landing squash
      const sinceLand = t - s.land;
      if (sinceLand < 220) {
        const q = Math.sin((sinceLand / 220) * Math.PI);
        sy *= 1 - 0.1 * q;
        sx *= 1 + 0.08 * q;
      }

      // --- sleeping ---
      if (s.sleeping) {
        const b = Math.sin(t / 900);
        sy *= 1 + b * 0.012;
        target = { ...EXPRS.asleep, head: 22 + b * 1.5 };
      } else {
        // pointer
        const eyeX = s.x + (SIDE.eye.x - SIDE.feet.x) * (s.w / 240) * s.face;
        const eyeY = s.y + (SIDE.eye.y - SIDE.feet.y) * (s.w / 240);
        const fresh = p.has && t - p.t < 6000;
        if (fresh && s.mode === "idle" && !override) {
          const dx = p.x - eyeX;
          const dy = p.y - eyeY;
          const dist = Math.hypot(dx, dy);
          if (!perch.stay && dx * s.face < -s.w * 0.5 && dist < 900 && t - s.land > 400) {
            // behind him: turn round with a little hop in place
            s.face = -s.face;
            s.land = t;
          }
          const ang = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
          if (!s.expr) {
            target = { ...target, head: clamp(ang * 0.55, -26, 30), px: 1.6 * Math.cos((ang * Math.PI) / 180), py: 1.6 * Math.sin((ang * Math.PI) / 180) };
            if (t - s.still > 900 && dist < 380) target = { ...EXPRS.curious, head: clamp(ang * 0.55 + 12, -10, 34) };
          }
          // hop toward a pointer that has settled far away
          const gap = p.x - s.x;
          if (!perch.stay && t - s.still > 260 && Math.abs(gap) > s.w * 0.9 && t - s.land > 500 && p.y > perch.y - 420 && p.y < perch.y + 260) {
            const step = Math.sign(gap) * Math.min(s.w * 0.55, Math.abs(gap) - s.w * 0.6);
            const tx = clamp(s.x + step, perch.l, perch.r);
            if (Math.abs(tx - s.x) > 8) startMove("hop", tx, perch.y, s.w, 300);
          }
        }
        // fast pointer near him: startle
        if (p.speed > 2.6 && t - p.t < 80 && Math.hypot(p.x - s.x, p.y - s.y) < 460 && t > s.flapUntil + 1400) {
          s.flapUntil = t + 700;
          p.speed = 0;
          if (Math.random() < 0.6) say(pick(LINES.fast), 1200);
        }
        if (flapping) target = { ...EXPRS.surprised, head: -6 };
        // caw
        if (t < s.cawUntil) {
          const u = 1 - (s.cawUntil - t) / 700;
          target = { ...EXPRS.caw, jaw: 24 * Math.abs(Math.sin(u * Math.PI * 2)) };
        }
        // idle life
        const idle = t - s.lastAct;
        if (s.mode === "idle" && !override && idle > 9000 && t > s.preenUntil + 6000) s.preenUntil = t + 2600;
        if (t < s.preenUntil) {
          const u = 1 - (s.preenUntil - t) / 2600;
          target = { ...target, head: 64 + 6 * Math.sin(t / 60), lid: 0.7, px: 0, py: 1, jaw: 4 * Math.max(0, Math.sin(t / 45)) };
          if (u > 0.9) target = { ...target, head: 20 };
        }
        if (idle > 16000 && t - s.lastIdleLine > 20000) {
          s.lastIdleLine = t;
          say(pick(LINES.idle), 2400);
        }
        if (!override && idle > 22000 && t > s.pebbleAt) {
          s.pebbleAt = t + 30000;
          s.mode = "peck";
          s.t0 = t;
          news({ type: "pebble" });
          dropPebble();
        }
      }

      // blink
      if (!s.sleeping && t > s.blinkAt) {
        s.blinkUntil = t + 130;
        s.blinkAt = t + 2200 + Math.random() * 4200;
      }
      const lidGoal = !reduce && t < s.blinkUntil ? 1 : target.lid;

      // ease toward target
      const a = reduce ? 1 : 1 - Math.pow(1 - 0.22, k);
      const fast = reduce ? 1 : 1 - Math.pow(1 - 0.5, k);
      s.head = lerp(s.head, target.head, a);
      s.px = lerp(s.px, target.px, a);
      s.py = lerp(s.py, target.py, a);
      s.lid = lerp(s.lid, lidGoal, t < s.blinkUntil ? fast : a);
      s.tilt = lerp(s.tilt, target.tilt, a);
      s.low = lerp(s.low, target.low, a);
      s.jaw = lerp(s.jaw, target.jaw, fast);
      s.ruff = lerp(s.ruff, target.ruff, a);

      if (flapping && !reduce && s.mode !== "fly") bodyLift = 10 + Math.sin(t / 40) * 3;

      // --- write ---
      const scale = s.w / 240;
      const h = 200 * scale;
      root.style.width = `${s.w}px`;
      root.style.height = `${h}px`;
      root.style.transform = `translate3d(${s.x - SIDE.feet.x * scale}px, ${s.y - SIDE.feet.y * scale - bodyLift}px, 0)`;
      inner.style.transform = `scaleX(${s.face})`;
      root.style.setProperty("--cw-face", String(s.face));
      // no room above his head: say it beside him instead
      root.classList.toggle("is-cramped", s.y - h < 110);
      if (perch.ground && s.mode === "idle") root.style.setProperty("--cw-ground", perch.ground);
      P.all?.setAttribute("transform", `translate(${SIDE.feet.x} ${SIDE.feet.y}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-SIDE.feet.x} ${-SIDE.feet.y})`);
      const breath = reduce || s.sleeping ? 0 : Math.sin(t / 700) * 0.8;
      P.breathe?.setAttribute("transform", `translate(0 ${breath.toFixed(2)})`);
      P.head?.setAttribute("transform", `rotate(${s.head.toFixed(2)} ${SIDE.neck.x} ${SIDE.neck.y})`);
      P.jaw?.setAttribute("transform", `rotate(${s.jaw.toFixed(2)} ${SIDE.gape.x} ${SIDE.gape.y})`);
      P.pupil?.setAttribute("transform", `translate(${s.px.toFixed(2)} ${s.py.toFixed(2)})`);
      const R = SIDE.eye.r;
      P.lid?.setAttribute("y", (SIDE.eye.y - R + 2 * R * s.lid - 14).toFixed(2));
      P.lid?.setAttribute("transform", `rotate(${s.tilt.toFixed(2)} ${SIDE.eye.x} ${SIDE.eye.y})`);
      P.low?.setAttribute("y", (SIDE.eye.y + R - 2 * R * s.low).toFixed(2));
      if (P.ruff) P.ruff.style.opacity = s.ruff.toFixed(2);
      if (P.shut) P.shut.style.opacity = s.lid > 0.9 ? "1" : "0";
      const showOpen = flapping && !reduce;
      if (P.wing) P.wing.style.opacity = showOpen ? "0" : "1";
      if (P.open) {
        P.open.style.opacity = showOpen ? "1" : "0";
        P.open.style.transform = `scaleY(${showOpen ? Math.sin(t / 55).toFixed(3) : 1})`;
      }
      if (P.legs) P.legs.style.transform = s.mode === "fly" ? "translate(-6px,-14px) rotate(-18deg)" : "";
      // sheen follows the pointer around him
      if (p.has) {
        const hue = 225 + 55 * Math.sin(Math.atan2(p.y - s.y, p.x - s.x) * 1.5 + t / 4000);
        root.style.setProperty("--cw-hue", hue.toFixed(0));
      }
    };

    const dropPebble = () => {
      const peb = document.createElement("span");
      peb.className = "cw-dropped";
      const scale = s.w / 240;
      peb.style.left = `${s.x + (SIDE.bill.x - SIDE.feet.x) * scale * s.face}px`;
      peb.style.top = `${s.y + (SIDE.bill.y - SIDE.feet.y) * scale}px`;
      peb.style.setProperty("--cw-fall", `${(SIDE.feet.y - SIDE.bill.y) * scale}px`);
      document.querySelector(".cw-root")?.appendChild(peb);
      say(LINES.pebble, 1300);
      window.setTimeout(() => peb.remove(), 4200);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      hit?.removeEventListener("pointerdown", onCrow);
      window.removeEventListener("cw:rook", onCmd);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.clearTimeout(s.dotTimer);
      api.current = null;
    };
  }, [say]);

  return (
    <div className="cw-rook" ref={wrap}>
      <div className="cw-rookflip" ref={flip}>
        <Crow live carry={carry?.kind ?? null} carrySize={carry?.size} />
      </div>
      <button type="button" className="cw-rookhit" aria-label="Rook the crow. Click him." />
      {bubble && (
        <p key={bubble.key} className="cw-bubble" role="status">
          {bubble.text}
        </p>
      )}
    </div>
  );
}
