"use client";

// Tuck, loose on the page. He lives in document space and stands on real things: any element
// marked data-ledge is a surface (its top edge, read from getBoundingClientRect). The bottom of
// the window is the floor, its sides are walls. He walks, sits on edges with his legs out, drops
// when the floor ends, climbs whatever he bumps into, can be picked up by the tip of his hood and
// swings from it, carries things on his head, reads, naps, wanders off and comes back.
//
// Physics runs every animation frame, but the camera only takes twelve pictures a second: what
// you see moves in stop-motion steps, the way a puppet under a rostrum camera does.
import { useEffect, useRef } from "react";
import { FPS, drawTuck, fit, reduced } from "./draw";
import { INK, frameAt, tipEnd } from "./rig";

export type Cmd =
  | { type: "call"; el?: Element | null }
  | { type: "goto"; el: Element; x: number; then?: string; done?: () => void }
  | { type: "fetch"; item: HTMLElement; slot: HTMLElement; ledge: Element; done?: () => void }
  | { type: "act"; name: "wave" | "read" | "sleep" | "celebrate" | "yawn" | "knock" | "shrug" | "point" }
  | { type: "think"; on: boolean; el?: Element | null }
  | { type: "say"; text: string; ms?: number };

export const tell = (cmd: Cmd) => window.dispatchEvent(new CustomEvent<Cmd>("tp:cmd", { detail: cmd }));
export const LOG = "tp:log";

type Ledge = { el: Element; name: string; l: number; r: number; t: number; b: number };
type Support = { kind: "ledge"; el: Element } | { kind: "floor" } | null;
type Mode =
  | "idle" | "walk" | "sit" | "read" | "fall" | "land" | "climb" | "carried" | "sleep" | "wave" | "think"
  | "celebrate" | "yawn" | "knock" | "peek" | "off" | "pick" | "look" | "shrug" | "point";
type Job =
  | { kind: "fetch"; item: HTMLElement; slot: HTMLElement; ledge: Element; stage: "reach" | "toItem" | "toSlot"; done?: () => void }
  | { kind: "goto"; el: Element; x: number; then?: string; done?: () => void }
  | { kind: "think"; el: Element | null };

const G = 1900; // gravity, CSS px/s²
const WALK = 58;
const CLIMB = 30;
const HOLD = tipEnd({ tip: "pinch" }); // where the hood's tip ends, in units
const GREET = () => {
  const h = new Date().getHours();
  if (h < 5) return "It's late. I was asleep.";
  if (h < 12) return "Morning.";
  if (h < 18) return "Afternoon.";
  return "Evening.";
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function Roam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const bubble = sayRef.current!;
    const root = canvas.closest(".tp-root") as HTMLElement;
    const still = reduced();
    const S = () => (innerWidth < 640 ? 2.3 : innerWidth < 1100 ? 2.8 : 3.2);

    /* ------------------------------------------------ world */
    let ledges: Ledge[] = [];
    const scan = () => {
      ledges = [];
      root.querySelectorAll("[data-ledge]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 2) return;
        const cs = getComputedStyle(el);
        const dy = (parseFloat(cs.getPropertyValue("--ledge-dy")) || 0) * parseFloat(cs.fontSize);
        ledges.push({ el, name: (el as HTMLElement).dataset.ledge || "a ledge", l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY + dy, b: r.bottom + scrollY });
      });
    };
    const ledgeOf = (el: Element) => ledges.find((l) => l.el === el);
    const floorY = () => scrollY + innerHeight;

    /* ------------------------------------------------ state */
    const st = {
      x: 0, y: 0, vx: 0, vy: 0, dir: 1 as 1 | -1,
      mode: "fall" as Mode, t: 0, until: Infinity,
      support: null as Support, target: null as number | null, then: "" as string,
      wall: 0, wallEl: null as Element | null,
      expr: "", exprUntil: 0,
      job: null as Job | null, carrying: null as null | { el: HTMLElement; base: DOMRect },
      grab: null as null | { since: number; still: number },
      swing: 0, swingV: 0,
      offSince: -1, lastInput: 0, lastScroll: 0, scrollV: 0, throws: 0,
      sayUntil: 0, parts: [] as { x: number; y: number; vx: number; vy: number; r: number; vr: number; life: number; k: string }[],
      clock: 0,
    };
    const pointer = { x: -999, y: -999, at: -10, vx: 0, vy: 0 };

    const log = (text: string) => window.dispatchEvent(new CustomEvent(LOG, { detail: text }));
    const say = (text: string, ms = 2200) => {
      bubble.textContent = text;
      st.sayUntil = st.clock + ms / 1000;
      bubble.dataset.on = "1";
      bubble.style.rotate = `${rand(-3, 3).toFixed(1)}deg`;
    };
    const where = () => (st.support?.kind === "ledge" ? ledgeOf(st.support.el)?.name ?? "something" : "the floor");
    const set = (mode: Mode, dur = Infinity) => {
      st.mode = mode;
      st.t = 0;
      st.until = dur;
    };
    const flash = (expr: string, s = 0.8) => {
      st.expr = expr;
      st.exprUntil = st.clock + s;
    };

    const bounds = (): [number, number] => {
      const s = S();
      if (st.support?.kind === "ledge") {
        const L = ledgeOf(st.support.el);
        if (L) return [L.l + 5 * s, L.r - 5 * s];
      }
      return [scrollX + 9 * s, scrollX + innerWidth - 9 * s];
    };
    const onScreen = () => {
      const s = S();
      return st.y > scrollY + 4 * s && st.y - 30 * s < scrollY + innerHeight && st.x > scrollX - 6 * s && st.x < scrollX + innerWidth + 6 * s;
    };

    const walkTo = (x: number, then = "") => {
      const [a, b] = bounds();
      st.target = Math.max(a, Math.min(b, x));
      st.then = then;
      if (Math.abs(st.target - st.x) < 3) return arrive();
      st.dir = st.target > st.x ? 1 : -1;
      set("walk");
    };
    const dropIn = (x: number, target?: Ledge | null) => {
      const s = S();
      st.support = null;
      st.x = Math.max(scrollX + 10 * s, Math.min(scrollX + innerWidth - 10 * s, x));
      st.y = scrollY - 4 * s;
      if (target)
        for (const L of ledges)
          if (L !== target && L.t < target.t && L.t + 1 > st.y && st.x >= L.l && st.x <= L.r) st.y = L.t + 1;
      st.vx = 0;
      st.vy = 60;
      set("fall");
      log("Dropping in.");
    };
    const fall = (vx = 0, vy = 0) => {
      st.support = null;
      st.vx = vx;
      st.vy = vy;
      set("fall");
    };

    /* ------------------------------------------------ jobs */
    const ledgeAbove = (el: Element) => el.closest("[data-ledge]") ?? el;
    const center = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.left + scrollX + r.width / 2;
    };
    const startJob = () => {
      const j = st.job;
      if (!j) return;
      if (j.kind === "think") {
        const L = j.el ? ledgeOf(ledgeAbove(j.el)) : null;
        if (L && st.support?.kind === "ledge" && st.support.el === L.el) return walkTo(L.r - 14 * S(), "think");
        if (L && L.t > scrollY && L.t < scrollY + innerHeight) return dropIn(L.r - 14 * S(), L);
        set("think");
        return;
      }
      const shelf = j.kind === "fetch" ? j.ledge : j.el;
      const L = ledgeOf(shelf);
      if (!L) return;
      const tx = j.kind === "fetch" ? (j.stage === "toSlot" ? center(j.slot) : center(j.item)) : j.x;
      if (st.support?.kind === "ledge" && st.support.el === L.el) {
        if (j.kind === "fetch" && j.stage === "reach") j.stage = "toItem";
        return walkTo(tx);
      }
      dropIn(tx + (Math.random() < 0.5 ? -1 : 1) * 30, L);
    };

    const arrive = () => {
      st.target = null;
      const j = st.job;
      const then = st.then;
      st.then = "";
      if (j?.kind === "fetch" && j.stage === "toItem") {
        st.dir = 1;
        set("pick", 0.42);
        return;
      }
      if (j?.kind === "fetch" && j.stage === "toSlot") {
        const c = st.carrying!;
        const slot = j.slot.getBoundingClientRect();
        const dx = slot.left + slot.width / 2 - (c.base.left - scrollX + c.base.width / 2);
        const dy = slot.bottom - (c.base.bottom - scrollY);
        c.el.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
        c.el.dataset.filed = "1";
        c.el.dataset.carried = "";
        j.slot.dataset.filled = "1";
        st.carrying = null;
        st.job = null;
        log(`Filed ${c.el.dataset.label ?? "it"} under ${j.slot.dataset.label ?? "its project"}.`);
        say(pick(["That one's real. I checked.", "Filed.", "Back where it belongs.", "Pinned."]));
        set("celebrate", 1);
        j.done?.();
        return;
      }
      if (j?.kind === "goto") {
        st.job = null;
        if (j.then === "wave") set("wave", 1.4);
        else if (j.then === "knock") set("knock", 1.2);
        else if (j.then === "point") set("point", 1.4);
        else set("look", 1.6);
        j.done?.();
        return;
      }
      if (then === "think") return set("think");
      if (then === "sit") return sitEdge();
      if (then === "read") return sitEdge(true);
      if (then === "drop") return stepOff();
      if (then === "wall") {
        const [a] = bounds();
        st.dir = st.x <= a + 2 ? -1 : 1;
        st.wall = st.dir > 0 ? scrollX + innerWidth : scrollX;
        st.wallEl = null;
        set("climb");
        log("Climbing the window.");
        return;
      }
      set("idle", rand(1, 3));
    };

    const atEdge = (): -1 | 0 | 1 => {
      const [a, b] = bounds();
      if (st.x <= a + 2) return -1;
      if (st.x >= b - 2) return 1;
      return 0;
    };
    const sitEdge = (read = false) => {
      const e = atEdge();
      if (e !== 0) st.dir = e;
      set(read ? "read" : "sit", read ? rand(7, 12) : rand(5, 10));
      log(read ? `Reading on ${where()}. Do not disturb.` : `Sitting on the edge of ${where()}, legs over.`);
    };
    const stepOff = () => {
      if (st.support?.kind !== "ledge") return set("idle", 1);
      st.x += st.dir * 6 * S();
      fall(st.dir * 40, -80);
      log(`Stepped off ${where()}.`);
    };

    /* ------------------------------------------------ deciding */
    const decide = () => {
      if (st.job) return startJob();
      const quiet = st.clock - st.lastInput;
      if (quiet > 28) {
        set("yawn", 1.3);
        st.then = "sleep";
        return;
      }
      const r = Math.random();
      const [a, b] = bounds();
      if (r < 0.42) {
        let x = rand(a, b);
        if (Math.abs(x - st.x) < 50) x = st.x + (Math.random() < 0.5 ? -1 : 1) * 90;
        walkTo(x);
        log(`Walking ${x > st.x ? "right" : "left"} along ${where()}.`);
      } else if (r < 0.56) {
        walkTo(Math.random() < 0.5 ? a : b, "sit");
      } else if (r < 0.63) {
        walkTo(Math.random() < 0.5 ? a : b, "read");
      } else if (r < 0.71 && st.support?.kind === "ledge") {
        walkTo(Math.random() < 0.5 ? a : b, "drop");
      } else if (r < 0.71 && st.support?.kind === "floor") {
        walkTo(Math.random() < 0.5 ? a : b, "wall");
      } else if (r < 0.76 && st.support?.kind === "floor") {
        st.dir = Math.random() < 0.5 ? -1 : 1;
        st.target = st.dir > 0 ? scrollX + innerWidth + 20 * S() : scrollX - 20 * S();
        st.then = "off";
        set("walk");
        log("Bored. Leaving.");
      } else if (r < 0.87) {
        set("look", rand(1.8, 3));
      } else if (r < 0.91) {
        set("yawn", 1.3);
      } else if (r < 0.94) {
        set("shrug", 1.2);
      } else {
        set("idle", rand(1.5, 3.5));
      }
    };

    /* ------------------------------------------------ commands */
    const onCmd = (e: Event) => {
      if (still) return;
      const c = (e as CustomEvent<Cmd>).detail;
      st.lastInput = st.clock;
      if (st.mode === "carried") return;
      if (c.type === "say") return say(c.text, c.ms);
      if (c.type === "act") {
        if (st.mode === "sleep" && c.name !== "sleep") flash("shock", 0.6);
        if (c.name === "read") return walkTo(st.dir > 0 ? bounds()[1] : bounds()[0], "read");
        if (c.name === "sleep") {
          set("yawn", 1.3);
          st.then = "sleep";
          return;
        }
        return set(c.name, c.name === "wave" ? 1.4 : c.name === "celebrate" ? 1.2 : c.name === "knock" ? 1.2 : 1.6);
      }
      if (c.type === "call") {
        const L = c.el ? ledgeOf(ledgeAbove(c.el)) : null;
        st.job = null;
        return dropIn(L ? rand(L.l + 40, L.r - 40) : scrollX + innerWidth * rand(0.3, 0.7), L);
      }
      if (c.type === "fetch") {
        if (st.carrying) return;
        st.job = { kind: "fetch", item: c.item, slot: c.slot, ledge: c.ledge, stage: "reach", done: c.done };
        log(`Fetching ${c.item.dataset.label ?? "a thing"}.`);
        return startJob();
      }
      if (c.type === "goto") {
        st.job = { kind: "goto", el: c.el, x: c.x, then: c.then, done: c.done };
        return startJob();
      }
      if (c.type === "think") {
        if (c.on) {
          if (st.job?.kind === "think") return;
          st.job = { kind: "think", el: c.el ?? null };
          log("Thinking about what you're typing.");
          return startJob();
        }
        if (st.job?.kind === "think") st.job = null;
        if (st.mode === "think") set("idle", 1);
      }
    };

    /* ------------------------------------------------ pointer */
    const hit = (cx: number, cy: number) => {
      if (st.mode === "off") return false;
      const s = S();
      const x = st.x - scrollX;
      const y = st.y - scrollY;
      return cx > x - 8.5 * s && cx < x + 8.5 * s && cy > y - 33 * s && cy < y + 2 * s;
    };
    const wake = () => {
      if (st.mode !== "sleep") return;
      flash("shock", 0.7);
      set("idle", 1.2);
      say("I wasn't asleep.");
      log("Woke up. Denies it.");
    };
    const onMove = (e: PointerEvent) => {
      const now = performance.now() / 1000;
      const dt = Math.max(0.008, now - pointer.at);
      if (pointer.at > 0 && dt < 0.2) {
        pointer.vx = pointer.vx * 0.6 + ((e.clientX - pointer.x) / dt) * 0.4;
        pointer.vy = pointer.vy * 0.6 + ((e.clientY - pointer.y) / dt) * 0.4;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = now;
      st.lastInput = st.clock;
      if (still) return;
      const d = Math.hypot(e.clientX - (st.x - scrollX), e.clientY - (st.y - scrollY - 14 * S()));
      root.classList.toggle("tp-grab", !st.grab && hit(e.clientX, e.clientY));
      if (st.grab) return;
      if (d < 160) wake();
      if (d < 90 && Math.hypot(pointer.vx, pointer.vy) > 1800 && st.support && ["idle", "walk", "look", "sit"].includes(st.mode)) flash("shock", 0.7);
    };
    const onDown = (e: PointerEvent) => {
      st.lastInput = st.clock;
      if (still || e.button !== 0) return;
      if (hit(e.clientX, e.clientY)) {
        e.preventDefault();
        wake();
        st.grab = { since: st.clock, still: st.clock };
        st.swing = 0;
        st.swingV = 0;
        st.support = null;
        if (st.carrying) dropCarry();
        st.job = null;
        set("carried");
        root.classList.add("tp-held");
        log("Picked up by the tip of the hood. Objecting.");
        if (Math.random() < 0.6) say(pick(["Put me down. Politely.", "Hey.", "I can walk.", "That's load-bearing."]), 1600);
        return;
      }
      const d = Math.hypot(e.clientX - (st.x - scrollX), e.clientY - (st.y - scrollY));
      if (d < 320 && ["idle", "look", "sit"].includes(st.mode)) {
        const tx = e.clientX + scrollX;
        st.dir = tx > st.x ? 1 : -1;
        flash("curious", 0.9);
        if (st.mode !== "sit" && Math.abs(e.clientY + scrollY - st.y) < 90 && Math.random() < 0.6) walkTo(tx);
      }
    };
    const onUp = () => {
      if (!st.grab) return;
      st.grab = null;
      root.classList.remove("tp-held");
      const vx = Math.max(-1600, Math.min(1600, pointer.vx * 0.9));
      const vy = Math.max(-1800, Math.min(1400, pointer.vy * 0.9));
      const thrown = Math.hypot(vx, vy) > 700;
      if (thrown) {
        st.throws += 1;
        log(`Thrown. That's ${st.throws}.`);
      } else log("Put down.");
      fall(thrown ? vx : 0, thrown ? vy : 0);
    };
    const dropCarry = () => {
      if (!st.carrying) return;
      st.carrying.el.style.transform = "";
      st.carrying.el.dataset.carried = "";
      st.carrying = null;
    };

    /* ------------------------------------------------ loop */
    let shot = -1;
    const resize = () => {
      fit(canvas, innerWidth, innerHeight);
      scan();
      shot = -1;
    };
    resize();

    const spawn = () => {
      scan();
      const title = ledges.find((l) => l.el.hasAttribute("data-spawn"));
      if (still && title) {
        st.support = { kind: "ledge", el: title.el };
        st.x = title.r - 10 * S();
        st.y = title.t;
        st.dir = 1;
        set("sit");
        return;
      }
      dropIn(title ? title.r - 14 * S() : scrollX + innerWidth * 0.6);
      st.then = "greet";
    };
    let spawned = false;
    const spawnOnce = () => {
      if (spawned) return;
      spawned = true;
      spawn();
    };
    st.mode = "off";
    st.until = Infinity;
    document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(spawnOnce)));
    const spawnTimer = setTimeout(spawnOnce, 1500);

    let raf = 0;
    let last = performance.now();
    let scanT = 0;
    let lastScrollY = scrollY;
    let lastScrollX = scrollX;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      st.clock += dt;
      st.t += dt;
      const s = S();

      const sv = (scrollY - lastScrollY) / Math.max(dt, 0.001);
      const moved = scrollY !== lastScrollY || scrollX !== lastScrollX;
      lastScrollY = scrollY;
      lastScrollX = scrollX;
      st.scrollV = st.scrollV * 0.8 + sv * 0.2;
      if (Math.abs(sv) > 1) {
        st.lastScroll = st.clock;
        st.lastInput = st.clock;
      }

      scanT -= dt;
      if (scanT <= 0) {
        scan();
        scanT = 0.4;
      }

      if (st.support?.kind === "floor") st.y = floorY();
      if (st.support?.kind === "ledge") {
        const L = ledgeOf(st.support.el);
        if (!L) fall();
        else {
          st.y = L.t;
          if (st.x < L.l - 2 * s || st.x > L.r + 2 * s) fall(0, 0);
        }
      }

      if (!still) step(dt, s);

      if (!still && st.mode !== "off" && st.mode !== "carried") {
        if (!onScreen()) {
          if (st.offSince < 0) st.offSince = st.clock;
          if (st.clock - st.offSince > 1.6 && st.clock - st.lastScroll > 0.45) {
            st.offSince = -1;
            if (st.carrying) dropCarry();
            if (st.job?.kind === "fetch") st.job.stage = "reach";
            if (Math.random() < 0.55 || st.job) {
              const vis = ledges.filter((l) => l.t > scrollY + 80 && l.t < scrollY + innerHeight - 40 && l.r - l.l > 120);
              const L = vis.length ? pick(vis) : null;
              dropIn(L ? rand(L.l + 30, L.r - 30) : scrollX + rand(0.2, 0.8) * innerWidth);
              if (!st.job) log("Followed you down the page.");
            } else peekIn();
          }
        } else st.offSince = -1;
      }

      // the camera: a new picture twelve times a second, or whenever the page itself moved
      const n = Math.floor(st.clock * FPS);
      if (n !== shot || moved || st.mode === "carried") {
        shot = n;
        draw(s, n);
      }
      raf = requestAnimationFrame(tick);
    };

    const peekIn = () => {
      const s = S();
      st.support = { kind: "floor" };
      st.dir = Math.random() < 0.5 ? 1 : -1;
      st.x = st.dir > 0 ? scrollX - 2 * s : scrollX + innerWidth + 2 * s;
      st.y = floorY();
      set("peek", 1.8);
      log("Peeking back in.");
    };

    const step = (dt: number, s: number) => {
      if (st.support?.kind === "ledge" && Math.abs(st.scrollV) > 2600 && ["idle", "walk", "look", "sit", "read"].includes(st.mode)) {
        flash("shock", 0.8);
        if (Math.abs(st.scrollV) > 5200) {
          fall(0, -200);
          log("Scrolled off. Rude.");
          say("Whoa.", 1200);
        }
      }

      switch (st.mode) {
        case "fall": {
          const prev = st.y;
          st.vy += G * dt;
          st.vx *= 1 - 0.6 * dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          const lw = scrollX + 9 * s;
          const rw = scrollX + innerWidth - 9 * s;
          if (st.x < lw || st.x > rw) {
            st.x = st.x < lw ? lw : rw;
            if (Math.abs(st.vx) > 500) {
              st.vx *= -0.35;
              flash("struggle", 0.5);
            } else st.vx = 0;
          }
          if (st.vy > 0) {
            let best: Ledge | null = null;
            for (const L of ledges) {
              if (st.x < L.l + 3 * s || st.x > L.r - 3 * s) continue;
              if (prev <= L.t + 0.5 && st.y >= L.t && (!best || L.t < best.t)) best = L;
            }
            if (best) return land({ kind: "ledge", el: best.el }, best.t);
            if (st.y >= floorY()) return land({ kind: "floor" }, floorY());
          }
          return;
        }
        case "land":
          if (st.t >= st.until) after();
          return;
        case "carried": {
          const g = st.grab!;
          // he hangs from the tip: the tip sits on the pointer, the rest of him swings
          const flip = st.dir < 0 ? -1 : 1;
          st.x = pointer.x + scrollX - HOLD[0] * s * flip;
          st.y = pointer.y + scrollY - HOLD[1] * s;
          // a pendulum: pulled sideways by the pointer's speed, settling with a little overshoot
          const push = Math.max(-50, Math.min(50, pointer.vx * 0.028));
          st.swingV += ((push - st.swing) * 60 - st.swingV * 5) * dt;
          st.swing = Math.max(-60, Math.min(60, st.swing + st.swingV * dt));
          if (Math.hypot(pointer.vx, pointer.vy) > 60) g.still = st.clock;
          pointer.vx *= 1 - Math.min(1, dt * 6);
          return;
        }
        case "walk": {
          if (st.support?.kind === "floor") {
            for (const L of ledges) {
              if (L.t > st.y - 14 * s || L.b < st.y - 2 * s || L.t < scrollY + 30) continue;
              const edge = st.dir > 0 ? L.l : L.r;
              const front = st.x + st.dir * 7 * s;
              if ((st.dir > 0 && st.x < edge && front >= edge) || (st.dir < 0 && st.x > edge && front <= edge)) {
                if (st.then === "off" || Math.random() < 0.35) break;
                st.wall = edge;
                st.wallEl = L.el;
                st.target = null;
                set("climb");
                log(`Climbing ${L.name}.`);
                return;
              }
            }
          }
          const speed = (st.carrying ? 0.9 : 1) * WALK * (s / 3);
          if (st.then === "off") {
            st.x += st.dir * speed * dt;
            if (st.x < scrollX - 14 * s || st.x > scrollX + innerWidth + 14 * s) {
              set("off", rand(3, 6));
              log("Off screen.");
            }
            return;
          }
          if (st.target == null) return set("idle", 1);
          st.dir = st.target > st.x ? 1 : -1;
          st.x += st.dir * speed * dt;
          if ((st.dir > 0 && st.x >= st.target) || (st.dir < 0 && st.x <= st.target)) {
            st.x = st.target;
            return arrive();
          }
          return;
        }
        case "climb": {
          st.support = null;
          st.y -= CLIMB * (s / 3) * dt;
          st.x = st.wall - st.dir * 7.5 * s;
          if (st.wallEl) {
            const L = ledgeOf(st.wallEl);
            if (!L) return fall();
            st.wall = st.dir > 0 ? L.l : L.r;
            if (st.y <= L.t) {
              st.y = L.t;
              st.x = st.dir > 0 ? L.l + 7 * s : L.r - 7 * s;
              st.support = { kind: "ledge", el: L.el };
              set("idle", 0.8);
              flash("happy", 0.8);
              log(`Made it onto ${L.name}.`);
            }
          } else {
            st.wall = st.dir > 0 ? scrollX + innerWidth : scrollX;
            if (st.t > rand(2.5, 5) || st.y < scrollY + innerHeight * 0.25) {
              fall(-st.dir * 140, -260);
              log("Let go of the window.");
            }
          }
          return;
        }
        case "pick": {
          if (st.t >= st.until) {
            const j = st.job;
            if (j?.kind !== "fetch") return set("idle", 1);
            j.item.style.transform = "";
            const base = j.item.getBoundingClientRect();
            st.carrying = { el: j.item, base: new DOMRect(base.left + scrollX, base.top + scrollY, base.width, base.height) };
            j.item.dataset.carried = "1";
            j.stage = "toSlot";
            walkTo(center(j.slot));
            log(`Carrying ${j.item.dataset.label ?? "it"} to ${j.slot.dataset.label ?? "where it goes"}.`);
          }
          return;
        }
        case "peek":
          if (st.t >= st.until) {
            st.target = st.dir > 0 ? scrollX + rand(80, innerWidth * 0.5) : scrollX + innerWidth - rand(80, innerWidth * 0.5);
            set("walk");
          }
          return;
        case "off":
          if (spawned && st.t >= st.until) peekIn();
          return;
        case "think":
          return;
        case "sleep":
          if (Math.random() < dt * 0.8) puff(st.x + st.dir * 5 * s, st.y - 26 * s, "z");
          return;
        default:
          if (st.t >= st.until) after();
      }
    };

    const after = () => {
      const m = st.mode;
      const then = st.then;
      if (m === "land" && then === "greet") {
        st.then = "";
        st.dir = -1;
        set("wave", 1.6);
        say(GREET(), 2600);
        return;
      }
      if (m === "land" && st.job) return startJob();
      if (m === "yawn" && then === "sleep") {
        st.then = "";
        set("sleep");
        log("Asleep. Move the pointer to find out what happens.");
        return;
      }
      if (st.job) return startJob();
      if (m === "sit" || m === "read") {
        if (Math.random() < 0.35 && st.support?.kind === "ledge") return stepOff();
        return set("idle", rand(0.8, 2));
      }
      decide();
    };

    const land = (sup: Support, y: number) => {
      const hard = st.vy > 1150;
      st.y = y;
      st.support = sup;
      st.vx = 0;
      st.vy = 0;
      set("land", hard ? 0.7 : 0.3);
      if (hard) {
        flash("struggle", 0.9);
        if (Math.random() < 0.7) say(pick(["Rude.", "I'll allow it.", "Ow. Fine.", "Creased."]), 1500);
      }
      for (let i = 0; i < 7; i++) puff(st.x + (i - 3) * 6, st.y - 2, "bit");
      log(`Landed on ${where()}.`);
    };

    const puff = (x: number, y: number, k: string) => {
      st.parts.push({
        x, y,
        vx: k === "z" ? rand(4, 12) * st.dir : (x - st.x) * rand(3, 6),
        vy: k === "z" ? -16 : rand(-70, -30),
        r: rand(0, 6), vr: rand(-6, 6),
        life: k === "z" ? 2.6 : 0.7, k,
      });
    };

    /* ------------------------------------------------ drawing */
    let lastDraw = performance.now();
    const font = getComputedStyle(root).getPropertyValue("--tp-stencil").trim() || "sans-serif";
    const draw = (s: number, n: number) => {
      const nowMs = performance.now();
      const dt = Math.min(0.2, (nowMs - lastDraw) / 1000);
      lastDraw = nowMs;
      const ctx = fit(canvas, innerWidth, innerHeight);
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      // confetti from landings, cut-paper z's from naps
      st.parts = st.parts.filter((p) => (p.life -= dt) > 0);
      for (const p of st.parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.k === "bit") p.vy += 260 * dt;
        p.r += p.vr * dt;
        const sx = p.x - scrollX;
        const sy = p.y - scrollY;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(p.r);
        if (p.k === "z") {
          ctx.fillStyle = INK.bond;
          ctx.fillRect(-1.6 * s, -2 * s, 3.4 * s, 3.8 * s);
          ctx.fillStyle = INK.carbon;
          ctx.font = `800 ${Math.round(3.6 * s)}px ${font}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("z", 0.1 * s, 0);
        } else {
          ctx.fillStyle = Math.round(p.r * 10) % 2 ? INK.gum : INK.chip;
          ctx.fillRect(-s * 0.7, -s * 0.45, s * 1.4, s * 0.9);
        }
        ctx.restore();
      }

      if (st.mode === "off") return;
      const { anim, expr, flip } = look();
      const pose = frameAt(anim, st.t);
      const sx = st.x - scrollX;
      const sy = st.y - scrollY;
      drawTuck(ctx, pose, sx, sy, s, { flip, expr, n: still ? 0 : n, swing: st.mode === "carried" ? st.swing * (flip ? -1 : 1) : 0 });

      // carried thing rides on his hood
      if (st.carrying) {
        const c = st.carrying;
        const lift = anim === "carry" && pose.y ? pose.y * s : 0;
        const dx = st.x - (c.base.left + c.base.width / 2);
        const dy = st.y - 27.6 * s + lift - c.base.bottom;
        c.el.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px) rotate(${(((n % 4) - 1.5) * 1.2).toFixed(1)}deg)`;
      }

      // think: three paper chips, laid one at a time
      if (st.mode === "think") {
        const k = Math.floor(st.t * 2) % 4;
        for (let i = 0; i < k; i++) {
          const x = sx + (flip ? -1 : 1) * (8 + i * 3.4) * s;
          const y = sy - (31 + i * 2.6) * s;
          ctx.fillStyle = "rgba(22,18,40,.25)";
          ctx.beginPath();
          ctx.arc(x + 1, y + 1.5, (0.9 + i * 0.35) * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = i === 2 ? INK.gum : INK.bond;
          ctx.beginPath();
          ctx.arc(x, y, (0.9 + i * 0.35) * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (bubble.dataset.on === "1") {
        if (st.clock > st.sayUntil || !onScreen()) bubble.dataset.on = "";
        const bx = Math.max(110, Math.min(innerWidth - 110, sx));
        bubble.style.transform = `translate(${Math.round(bx)}px, ${Math.round(sy - 38 * s)}px) translate(-50%, -100%)`;
      }
    };

    const look = (): { anim: string; expr?: string; flip: boolean } => {
      const flip = st.dir < 0;
      let expr: string | undefined;
      if (st.clock < st.exprUntil) expr = st.expr;
      const m = st.mode;
      const blink = st.clock % 4.1 < 0.17 || st.clock % 6.7 < 0.09;
      switch (m) {
        case "walk":
          return { anim: st.carrying ? "carry" : "walk", expr: expr ?? (st.carrying ? "up" : blink ? "blink" : undefined), flip };
        case "fall":
          return { anim: "fall", expr: expr ?? "shock", flip };
        case "land":
          return { anim: "land", expr: expr ?? "shut", flip };
        case "carried": {
          const g = st.grab;
          const held = g ? st.clock - g.since : 0;
          const quiet = g ? st.clock - g.still : 0;
          if (held < 0.6) return { anim: "carried", expr: "shock", flip };
          if (quiet > 2.2) return { anim: "carried", expr: blink ? "blink" : "flat", flip };
          return { anim: "struggle", flip };
        }
        case "pick":
          return { anim: "land", expr: "down", flip };
        case "peek":
          return { anim: "peek", flip };
        case "climb":
          return { anim: "climb", flip };
        case "sit":
          return { anim: "sit", expr: expr ?? eyes(blink), flip };
        case "look": {
          const e = Math.floor(st.t / 0.7) % 3 === 1 ? "back" : Math.floor(st.t / 0.7) % 3 === 2 ? "up" : "right";
          return { anim: "idle", expr: expr ?? e, flip };
        }
        case "idle":
          return { anim: "idle", expr: expr ?? eyes(blink), flip };
        default:
          return { anim: m, expr, flip };
      }
    };
    const eyes = (blink: boolean) => {
      if (blink) return "blink";
      if (st.clock - st.lastInput > 4 || pointer.at < 0) return undefined;
      const s = S();
      const dx = pointer.x - (st.x - scrollX);
      const dy = pointer.y - (st.y - scrollY - 20 * s);
      if (Math.hypot(dx, dy) < 40) return "curious";
      if (dy < -Math.abs(dx) * 0.8) return "up";
      if (dy > Math.abs(dx) * 1.2) return "down";
      if (Math.abs(dx) < 30) return undefined;
      const ahead = Math.sign(dx) === st.dir;
      if (!ahead && st.mode === "idle" && Math.abs(dx) > 120) st.dir = st.dir > 0 ? -1 : 1;
      return ahead ? "right" : "back";
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("tp:cmd", onCmd);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const onKey = () => {
      st.lastInput = st.clock;
      wake();
    };
    window.addEventListener("keydown", onKey);
    // test hook for screenshots: lets a script inspect or nudge him
    (window as unknown as { __tuck?: unknown }).__tuck = { st, say, set, dropIn, fall, scan, ledges: () => ledges };
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(spawnTimer);
      spawned = true;
      window.removeEventListener("resize", resize);
      window.removeEventListener("tp:cmd", onCmd);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="tp-world" aria-hidden />
      <div ref={sayRef} className="tp-say" role="status" aria-live="polite" />
    </>
  );
}
